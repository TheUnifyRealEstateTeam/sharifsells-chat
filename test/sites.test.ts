import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { COPY, privacyPolicyFor } from "../src/copy";
import { allowedOrigins } from "../src/http";
import { PRODUCTION_ORIGINS } from "../src/limits";
import { route } from "../src/route";
import { SlidingWindowLimiter } from "../src/rate-limit";
import { attributionFromRequest, SITE_SOURCES } from "../src/sites";
import type { Bindings } from "../src/types";

const env: Bindings = {
  FUB_API_KEY: "fub-test-key",
  FUB_SOURCE: "Sharifsells.com AI Chat",
  FUB_SOURCE_RECRUITING: "Sharifsells.com AI Chat Recruiting",
  FUB_TAG_RECRUIT: "Recruit",
  FUB_SYSTEM: "SharifsellsChat",
};

const sites = [
  {
    host: "sharifsells.com",
    origin: "https://www.sharifsells.com",
    page: "https://www.sharifsells.com/homes",
    source: SITE_SOURCES["sharifsells.com"].source,
    recruiting: SITE_SOURCES["sharifsells.com"].sourceRecruiting,
  },
  {
    host: "theunifyteam.com",
    origin: "https://theunifyteam.com",
    page: "https://www.theunifyteam.com/join",
    source: SITE_SOURCES["theunifyteam.com"].source,
    recruiting: SITE_SOURCES["theunifyteam.com"].sourceRecruiting,
  },
  {
    host: "stunningnjhomes.com",
    origin: "https://www.stunningnjhomes.com",
    page: "https://stunningnjhomes.com/listings",
    source: SITE_SOURCES["stunningnjhomes.com"].source,
    recruiting: SITE_SOURCES["stunningnjhomes.com"].sourceRecruiting,
  },
] as const;

function leadRequest(origin: string, body: unknown, referer?: string): Request {
  const headers: Record<string, string> = {
    Origin: origin,
    "Content-Type": "application/json",
    "CF-Connecting-IP": "203.0.113.40",
  };
  if (referer) headers.Referer = referer;
  return new Request("https://chat.theunifyteam.com/api/lead", {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
}

function leadBody(intent: "buyer" | "seller" | "recruit", pageUrl: string) {
  return {
    intent,
    name: "Alex Rivera",
    email: "alex@example.com",
    consent: false,
    startedAt: Date.now() - 10_000,
    company_website: "",
    transcript: [{ role: "user", content: "Hello from the site." }],
    pageUrl,
    ...(intent === "seller" ? { address: "10 Example Lane, Princeton, NJ 08540" } : {}),
  };
}

async function postedSource(request: Request): Promise<{
  source: string;
  message: string;
  sourceUrl?: string;
  person?: { tags?: string[] };
}> {
  const fetchImpl = vi.fn(async () => new Response("{}", { status: 201 }));
  const response = await route(request, env, { ipWindow: new SlidingWindowLimiter(), fetch: fetchImpl });
  expect(response.status).toBe(200);
  expect(fetchImpl).toHaveBeenCalledOnce();
  const payload = JSON.parse(String(fetchImpl.mock.calls[0][1]?.body));
  return payload;
}

describe("three Unify sites", () => {
  it("allows all six production origins by default", () => {
    expect(allowedOrigins({})).toEqual([...PRODUCTION_ORIGINS]);
    expect(PRODUCTION_ORIGINS).toEqual([
      "https://sharifsells.com",
      "https://www.sharifsells.com",
      "https://theunifyteam.com",
      "https://www.theunifyteam.com",
      "https://stunningnjhomes.com",
      "https://www.stunningnjhomes.com",
    ]);
    const wrangler = readFileSync("wrangler.jsonc", "utf8");
    for (const origin of PRODUCTION_ORIGINS) expect(wrangler).toContain(origin);
  });

  it("attributes buyer, seller, and recruiting leads to the site that sent them", async () => {
    for (const site of sites) {
      const buyer = await postedSource(leadRequest(site.origin, leadBody("buyer", site.page)));
      expect(buyer.source, site.host).toBe(site.source);
      expect(buyer.message).toContain(`Site: ${site.host}`);
      expect(buyer.message).toContain(`Page: ${site.page}`);
      expect(buyer.sourceUrl).toBe(site.page);
      expect(buyer.person?.tags).toBeUndefined();

      const seller = await postedSource(leadRequest(site.origin, leadBody("seller", site.page)));
      expect(seller.source, site.host).toBe(site.source);
      expect(seller.message).toContain(`Site: ${site.host}`);
      expect(seller.message).toContain("Property address:");

      const recruit = await postedSource(leadRequest(site.origin, leadBody("recruit", site.page)));
      expect(recruit.source, site.host).toBe(site.recruiting);
      expect(recruit.message).toContain(`Site: ${site.host}`);
      expect(recruit.message).toContain(`Page: ${site.page}`);
      expect(recruit.person?.tags).toEqual(["Recruit"]);
    }
  });

  it("uses the Referer host when Origin is only the local preview", async () => {
    const body = leadBody("buyer", "https://www.theunifyteam.com/join");
    delete (body as { pageUrl?: string }).pageUrl;
    const request = leadRequest("http://127.0.0.1:8787", body, "https://www.theunifyteam.com/join");
    const payload = await postedSource(request);
    expect(payload.source).toBe(SITE_SOURCES["theunifyteam.com"].source);
    expect(payload.message).toContain("Site: theunifyteam.com");
    expect(payload.message).toContain("Page: not given");
  });

  it("prefers Origin over Referer", () => {
    const request = new Request("https://chat.theunifyteam.com/api/lead", {
      method: "POST",
      headers: {
        Origin: "https://sharifsells.com",
        Referer: "https://www.stunningnjhomes.com/listings",
      },
    });
    expect(attributionFromRequest(request, "https://www.stunningnjhomes.com/listings").site).toBe("sharifsells.com");
  });

  it("rejects a site that is not one of the three", async () => {
    const response = await route(
      leadRequest("https://evil.example", leadBody("buyer", "https://evil.example/page")),
      env,
      { ipWindow: new SlidingWindowLimiter() },
    );
    expect(response.status).toBe(403);
    expect((await response.json()).reply).toBe("This chat is only available on Unify Real Estate Team websites.");
    expect(COPY.originBlocked).toBe("This chat is only available on Unify Real Estate Team websites.");
  });

  it("keeps the shared privacy policy and allows a later per-site override", () => {
    expect(privacyPolicyFor("www.sharifsells.com")).toBe("https://www.sharifsells.com/privacy-policy/");
    expect(privacyPolicyFor("theunifyteam.com")).toBe(COPY.privacyPolicyUrl);
    expect(privacyPolicyFor("www.stunningnjhomes.com")).toBe(COPY.privacyPolicyUrl);
    expect(
      privacyPolicyFor("theunifyteam.com", {
        "theunifyteam.com": "https://www.theunifyteam.com/privacy",
      }),
    ).toBe("https://www.theunifyteam.com/privacy");
  });
});
