import { describe, expect, it, vi } from "vitest";
import { COPY } from "../src/copy";
import {
  basicAuthHeader,
  buildFubEvent,
  buildLeadMessage,
  eventTypeFor,
  fubConfigFrom,
  postFubEvent,
} from "../src/fub";
import { validateLead } from "../src/lead";
import type { FubConfig, LeadInput } from "../src/types";

const config: FubConfig = {
  apiKey: "fub-test-key",
  source: "Sharifsells.com AI Chat",
  sourceRecruiting: "Sharifsells.com AI Chat Recruiting",
  tagRecruit: "Recruit",
  system: "SharifsellsChat",
};

const now = Date.parse("2026-11-29T12:00:00Z");

function lead(overrides: Partial<LeadInput> = {}): LeadInput {
  return {
    intent: "buyer",
    name: "Alex Rivera",
    email: "alex@example.com",
    phone: "6095550133",
    timeline: "this spring",
    towns: "Mercer County",
    priceRange: "a comfortable monthly payment",
    consent: true,
    transcript: [
      { role: "user", content: "We're looking in Mercer County." },
      { role: "assistant", content: "You can think of it as a lender conversation." },
    ],
    pageUrl: "https://www.sharifsells.com/homes",
    startedAt: now - 10_000,
    ...overrides,
  };
}

describe("Follow Up Boss payloads", () => {
  it("builds a buyer property inquiry with towns, price, timeline, and the transcript", () => {
    const input = lead();
    const event = buildFubEvent(input, config);
    expect(event.type).toBe("Property Inquiry");
    expect(event.source).toBe("Sharifsells.com AI Chat");
    expect(event.system).toBe("SharifsellsChat");
    expect(event.person).toEqual({
      name: "Alex Rivera",
      firstName: "Alex",
      lastName: "Rivera",
      emails: [{ value: "alex@example.com" }],
      phones: [{ value: "6095550133" }],
    });
    expect(event.property).toBeUndefined();
    expect(event.sourceUrl).toBe("https://www.sharifsells.com/homes");
    expect(event.message).toContain("Intent: Buyer");
    expect(event.message).toContain("Timeline: this spring");
    expect(event.message).toContain("Towns: Mercer County");
    expect(event.message).toContain("Price range: a comfortable monthly payment");
    expect(event.message).toContain("Visitor: We're looking in Mercer County.");
    expect(event.message).toContain("Assistant: You can think of it as a lender conversation.");
  });

  it("uses General Inquiry when a buyer has not named a place, price, or address", () => {
    const input = lead({ towns: undefined, priceRange: undefined, address: undefined });
    expect(eventTypeFor(input)).toBe("General Inquiry");
    expect(buildLeadMessage(input)).not.toContain("Price range:");
  });

  it("builds a seller inquiry with the property address", () => {
    const event = buildFubEvent(
      lead({
        intent: "seller",
        address: "10 Example Lane, Princeton, NJ 08540",
        towns: "Princeton",
        priceRange: undefined,
      }),
      config,
    );
    expect(event.type).toBe("Seller Inquiry");
    expect(event.source).toBe("Sharifsells.com AI Chat");
    expect(event.property).toEqual({
      street: "10 Example Lane",
      city: "Princeton",
      state: "NJ",
      code: "08540",
    });
    expect(event.message).toContain("Property address: 10 Example Lane, Princeton, NJ 08540");
  });

  it("builds a recruiting event with the configured source and tag", () => {
    const custom = fubConfigFrom({
      FUB_API_KEY: "k",
      FUB_SOURCE: "Custom Chat",
      FUB_SOURCE_RECRUITING: "Custom Recruiting",
      FUB_TAG_RECRUIT: "JoinUs",
      FUB_SYSTEM: "CustomSystem",
    });
    const event = buildFubEvent(lead({ intent: "recruit", priceRange: undefined, towns: undefined }), custom);
    expect(event.type).toBe("General Inquiry");
    expect(event.source).toBe("Custom Recruiting");
    expect(event.system).toBe("CustomSystem");
    expect(event.person.tags).toEqual(["JoinUs"]);
    expect(event.message).toContain("Intent: Agent recruiting");
  });

  it("puts brokerage and years in the recruiting note and leaves out buyer fields", () => {
    const event = buildFubEvent(
      lead({
        intent: "recruit",
        brokerage: "Example Realty",
        yearsLicensed: "6",
        recruitNote: "How the systems work",
        towns: "Princeton",
        priceRange: "a range",
        address: "1 Main St",
      }),
      config,
    );
    expect(event.source).toBe("Sharifsells.com AI Chat Recruiting");
    expect(event.person.tags).toEqual(["Recruit"]);
    expect(event.property).toBeUndefined();
    expect(event.message).toContain("Current brokerage: Example Realty");
    expect(event.message).toContain("Years licensed: 6");
    expect(event.message).toContain("What they want to know: How the systems work");
    expect(event.message).not.toContain("Towns:");
    expect(event.message).not.toContain("Price range:");
    expect(event.message).not.toContain("Property address:");
  });

  it("posts with basic auth, an empty password, and the X-System header", async () => {
    const fetchImpl = vi.fn(async () => new Response("{}", { status: 201 }));
    const event = buildFubEvent(lead(), config);
    const result = await postFubEvent(event, config, fetchImpl);
    expect(result).toEqual({ ok: true, status: 201 });
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe("https://api.followupboss.com/v1/events");
    const headers = new Headers(init?.headers);
    expect(headers.get("Authorization")).toBe(basicAuthHeader("fub-test-key"));
    expect(headers.get("Authorization")).toBe(`Basic ${btoa("fub-test-key:")}`);
    expect(headers.get("X-System")).toBe("SharifsellsChat");
    expect(JSON.parse(String(init?.body))).toMatchObject({ type: "Property Inquiry" });
  });

  it("treats a non 200 response as a failure and does not hide the status", async () => {
    const fetchImpl = vi.fn(async () => new Response(null, { status: 204 }));
    const result = await postFubEvent(buildFubEvent(lead(), config), config, fetchImpl);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.status).toBe(204);
  });
});

describe("lead checks", () => {
  it("requires consent before a phone number and allows email alone", () => {
    const phone = validateLead({ ...lead(), consent: false }, now);
    expect(phone.ok).toBe(false);
    if (!phone.ok && "status" in phone) expect(phone.reply).toBe(COPY.consentRequired);

    const emailOnly = validateLead({ ...lead(), phone: "", consent: false }, now);
    expect(emailOnly.ok).toBe(true);
  });

  it("rejects a submission that is faster than the minimum and a filled honeypot", () => {
    const fast = validateLead({ ...lead(), startedAt: now - 500 }, now);
    expect(fast.ok).toBe(false);
    const bot = validateLead({ ...lead(), company_website: "https://spam.example" }, now);
    expect(bot).toEqual({ ok: false, suppressed: true });
  });

  it("marks a worth question as a seller even if the form says buyer", () => {
    const decision = validateLead(
      {
        ...lead({
          intent: "buyer",
          transcript: [{ role: "user", content: "What's my home worth?" }],
        }),
      },
      now,
    );
    expect(decision.ok).toBe(true);
    if (decision.ok) expect(decision.lead.intent).toBe("seller");
  });
});
