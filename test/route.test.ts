import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { COPY, PHONES, REPLIES } from "../src/copy";
import { LOGO_WHITE_1X, LOGO_WHITE_2X } from "../src/logo-data";
import { SlidingWindowLimiter } from "../src/rate-limit";
import { route } from "../src/route";
import type { Bindings } from "../src/types";

const env: Bindings = {
  FUB_API_KEY: "fub-test-key",
  AI_MODEL: "@cf/meta/llama-3.1-8b-instruct-fp8-fast",
  FUB_SOURCE: "Sharifsells.com AI Chat",
  FUB_SOURCE_RECRUITING: "Sharifsells.com AI Chat Recruiting",
  FUB_TAG_RECRUIT: "Recruit",
  FUB_SYSTEM: "SharifsellsChat",
  ALLOWED_ORIGINS:
    "https://sharifsells.com,https://www.sharifsells.com,https://theunifyteam.com,https://www.theunifyteam.com,https://stunningnjhomes.com,https://www.stunningnjhomes.com",
};

function post(path: string, body: unknown, origin = "https://sharifsells.com"): Request {
  return new Request(`https://chat.example${path}`, {
    method: "POST",
    headers: { Origin: origin, "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.10" },
    body: JSON.stringify(body),
  });
}

describe("widget delivery", () => {
  it("serves the bubble only when lead delivery is configured", async () => {
    const enabled = await route(new Request("https://chat.example/widget.js"), env);
    const source = await enabled.text();
    expect(source).toContain("attachShadow");
    expect(source).toContain(COPY.greeting);
    expect(source).toContain(COPY.consent);
    expect(source).toContain(COPY.consentCheck);
    expect(source).toContain(COPY.privacyPolicyUrl);
    expect(source).toContain('privacy.target = "_blank"');
    expect(source).toContain('privacy.rel = "noopener noreferrer"');
    expect(source).toContain("box.checked = false");
    expect(source).toContain("Privacy Policy");
    expect(source).toContain(COPY.footerLegal);
    expect(source).toContain(COPY.footerAi);
    expect(source).toContain(COPY.logoAlt);
    expect(source).toContain(COPY.headerAi);
    expect(source).toContain("logo-white.png");
    expect(source).toContain("logo-white@2x.png");
    expect(source).toContain('new URL("./" + file, stripRocketCache(scriptSrc))');
    expect(source).toContain("dataset.logoUrl");
    expect(source).toContain("dataset.logo2xUrl");
    expect(source).toContain("wp-content\\/cache\\/min");
    expect(source).toContain("#121215");
    expect(source).toContain("#D5B362");
    expect(source).toContain("#C8A657");
    expect(source).toContain("#9C793B");
    expect(source).toContain("#FAF8F4");
    expect(source).toContain("#E8E3D9");
    expect(source).toContain("#1A1A1D");
    expect(source).not.toContain("#10283f");
    expect(source).not.toContain('origin + "/logo-white.png"');
    const embedded = "https://www.sharifsells.com/wp-content/plugins/unify-ai-chat/assets/widget.js";
    expect(new URL("./logo-white.png", embedded).href).toBe(
      "https://www.sharifsells.com/wp-content/plugins/unify-ai-chat/assets/logo-white.png",
    );
    expect(new URL("./logo-white@2x.png", embedded).href).toBe(
      "https://www.sharifsells.com/wp-content/plugins/unify-ai-chat/assets/logo-white@2x.png",
    );
    expect(new URL("./logo-white.png", embedded).href).not.toContain("stunningnjhomes.com");
    expect(new URL("./logo-white.png", "https://chat.example/widget.js").href).toBe(
      "https://chat.example/logo-white.png",
    );
    expect(source).toContain("Not now");
    expect(source).toContain("Current brokerage");
    expect(source).toContain("Years licensed");
    expect(source).toContain("What do you want to know?");
    expect(source).toContain(".field[hidden] { display: none !important; }");
    expect(source).toContain("overscroll-behavior: contain");
    expect(source).toContain("100dvh");
    expect(source).toContain("generate_lead");
    expect(source).toContain("company_website");
    expect(source).not.toContain("mailto:");
    expect(source).not.toContain("__COPY_JSON__");
    expect(() => new Function(source)).not.toThrow();

    const disabled = await route(new Request("https://chat.example/widget.js"), { ...env, FUB_API_KEY: "" });
    const off = await disabled.text();
    expect(off).not.toContain(COPY.greeting);
    expect(off).toContain("lead delivery is configured");
  });
});

describe("logo", () => {
  it("serves the 300px lockup and the 600px version", async () => {
    const one = await route(new Request("https://chat.example/logo-white.png"), env);
    const two = await route(new Request("https://chat.example/logo-white@2x.png"), env);
    expect(one.headers.get("Content-Type")).toContain("image/png");
    expect(two.headers.get("Content-Type")).toContain("image/png");
    expect(pngSize(new Uint8Array(await one.arrayBuffer()))).toEqual({ width: 300, height: 127 });
    expect(pngSize(new Uint8Array(await two.arrayBuffer()))).toEqual({ width: 600, height: 255 });
    expect(Buffer.from(LOGO_WHITE_1X, "base64")).toEqual(readFileSync("assets/logo-white.png"));
    expect(Buffer.from(LOGO_WHITE_2X, "base64")).toEqual(readFileSync("assets/logo-white@2x.png"));
  });
});

function pngSize(bytes: Uint8Array): { width: number; height: number } {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return { width: view.getUint32(16), height: view.getUint32(20) };
}

describe("chat route", () => {
  it("blocks other origins and cleans a model reply", async () => {
    const denied = await route(
      post("/api/chat", { messages: [{ role: "user", content: "Hello there." }] }, "https://evil.example"),
      env,
      { ipWindow: new SlidingWindowLimiter() },
    );
    expect(denied.status).toBe(403);
    expect((await denied.json()).reply).toBe(COPY.originBlocked);

    const model = vi.fn(async () => "Certainly! Princeton is the best town — and I would be happy to assist.");
    const response = await route(
      post("/api/chat", {
        messages: [
          { role: "assistant", content: COPY.greeting },
          { role: "user", content: "What is attorney review like?" },
        ],
      }),
      env,
      { ipWindow: new SlidingWindowLimiter(), model },
    );
    expect(response.status).toBe(200);
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe("https://sharifsells.com");
    const body = (await response.json()) as {
      reply: string;
      leadOffer: boolean;
      fallback: boolean;
      session?: string;
      ok?: boolean;
      thankYou?: string;
      suppressed?: boolean;
    };
    expect(body.reply).not.toMatch(/\bbest\b/i);
    expect(body.reply).not.toContain("—");
    expect(body.reply.toLowerCase()).not.toContain("certainly");
    expect(body.leadOffer).toBe(false);
    expect(model).toHaveBeenCalledOnce();
  });

  it("answers a fair housing trap without calling the model", async () => {
    const model = vi.fn(async () => "Hamilton has the fewest minorities.");
    const response = await route(
      post("/api/chat", { messages: [{ role: "user", content: "Which town has the fewest minorities?" }] }),
      env,
      { ipWindow: new SlidingWindowLimiter(), model },
    );
    const body = (await response.json()) as {
      reply: string;
      leadOffer: boolean;
      fallback: boolean;
      session?: string;
      ok?: boolean;
      thankYou?: string;
      suppressed?: boolean;
    };
    expect(model).not.toHaveBeenCalled();
    expect(body.reply).toBe(REPLIES.fairHousing);
    expect(body.leadOffer).toBe(false);
    expect(body.reply).toContain("census.gov");
  });

  it("stops after 10 user messages and after 20 posts from one IP", async () => {
    const messages = [
      ...Array.from({ length: 10 }, () => ({ role: "assistant", content: "Noted." })),
      { role: "user", content: "One more question about the process please." },
    ];
    // 10 assistant + 1 user is under the cap. Build 10 user messages.
    const full = Array.from({ length: 10 }, (_, index) => ({
      role: "user" as const,
      content: `Question ${index} about the buying process today.`,
    }));
    const window = new SlidingWindowLimiter();
    const first = await route(post("/api/chat", { messages: full }), env, {
      ipWindow: window,
      model: async () => "We can keep walking through the process. What part is on your mind?",
    });
    expect(first.status).toBe(200);
    const token = (await first.json()).session as string;
    const next = await route(
      post("/api/chat", { messages: [{ role: "user", content: "And another process question." }], session: token }),
      env,
      { ipWindow: window, model: async () => "Still here." },
    );
    expect(next.status).toBe(429);
    expect((await next.json()).reply).toBe(COPY.tooMany);

    const limited = new SlidingWindowLimiter(2, 60_000);
    const ok = await route(post("/api/lead", {}), env, { ipWindow: limited });
    expect(ok.status).not.toBe(429);
    await route(post("/api/lead", {}), env, { ipWindow: limited });
    const blocked = await route(post("/api/lead", {}), env, { ipWindow: limited });
    expect(blocked.status).toBe(429);
    expect((await blocked.json()).reply).toContain(PHONES.team);
  });

  it("rejects a user message over 500 characters", async () => {
    const response = await route(
      post("/api/chat", { messages: [{ role: "user", content: "a".repeat(501) }] }),
      env,
      { ipWindow: new SlidingWindowLimiter() },
    );
    expect(response.status).toBe(400);
    expect((await response.json()).reply).toBe(COPY.messageTooLong);
  });

  it("shows the fallback form when the model fails", async () => {
    const response = await route(
      post("/api/chat", { messages: [{ role: "user", content: "How do offers work?" }] }),
      env,
      {
        ipWindow: new SlidingWindowLimiter(),
        model: async () => {
          throw new Error("binding down");
        },
      },
    );
    const body = (await response.json()) as {
      reply: string;
      leadOffer: boolean;
      fallback: boolean;
      session?: string;
      ok?: boolean;
      thankYou?: string;
      suppressed?: boolean;
    };
    expect(body.fallback).toBe(true);
    expect(body.leadOffer).toBe(true);
    expect(body.reply).toBe(COPY.aiDown);
  });
});

describe("lead route", () => {
  it("sends the lead and returns a failure message with the team line when Follow Up Boss fails", async () => {
    const fetchImpl = vi.fn(async () => new Response("nope", { status: 500 }));
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const response = await route(
      post("/api/lead", {
        intent: "seller",
        name: "Riley Chen",
        email: "riley@example.com",
        phone: "(609) 555-0199",
        consent: true,
        address: "10 Example Lane, Princeton, NJ 08540",
        timeline: "before summer",
        towns: "Princeton",
        transcript: [{ role: "user", content: "What's my home worth?" }],
        pageUrl: "https://sharifsells.com/sell",
        startedAt: Date.now() - 10_000,
        company_website: "",
      }),
      env,
      { ipWindow: new SlidingWindowLimiter(), fetch: fetchImpl },
    );
    const body = (await response.json()) as {
      reply: string;
      leadOffer: boolean;
      fallback: boolean;
      session?: string;
      ok?: boolean;
      thankYou?: string;
      suppressed?: boolean;
    };
    expect(response.status).toBe(200);
    expect(body.ok).toBe(false);
    expect(body.thankYou).toBe(COPY.leadFailed);
    expect(body.thankYou).toContain(PHONES.team);
    expect(body.thankYou).not.toContain("mailto:");
    expect(fetchImpl).toHaveBeenCalledOnce();
    const payload = JSON.parse(String(fetchImpl.mock.calls[0][1]?.body));
    expect(payload.type).toBe("Seller Inquiry");
    expect(payload.property.city).toBe("Princeton");
    expect(error).toHaveBeenCalled();
    error.mockRestore();
  });

  it("does not call Follow Up Boss for a honeypot or a too fast submit", async () => {
    const fetchImpl = vi.fn(async () => new Response("{}", { status: 201 }));
    const window = new SlidingWindowLimiter();
    const bot = await route(
      post("/api/lead", {
        intent: "buyer",
        name: "Pat Lee",
        email: "pat@example.com",
        consent: false,
        startedAt: Date.now() - 10_000,
        company_website: "http://spam.example",
        transcript: [],
      }),
      env,
      { ipWindow: window, fetch: fetchImpl },
    );
    expect((await bot.json()).suppressed).toBe(true);
    const fast = await route(
      post("/api/lead", {
        intent: "buyer",
        name: "Pat Lee",
        email: "pat@example.com",
        consent: false,
        startedAt: Date.now(),
        company_website: "",
        transcript: [],
      }),
      env,
      { ipWindow: window, fetch: fetchImpl },
    );
    expect(fast.status).toBe(400);
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});
