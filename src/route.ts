import { composeReply, modelFromBindings } from "./chat";
import { COPY } from "./copy";
import { postFubEvent, buildFubEvent, fubConfigFrom } from "./fub";
import { attributionFromRequest } from "./sites";
import {
  PayloadError,
  corsHeaders,
  errorBody,
  isAllowedOrigin,
  json,
  payloadReply,
  readJson,
  allowedOrigins,
} from "./http";
import { validateLead } from "./lead";
import { LIMITS } from "./limits";
import { isChatMessage, userMessages, type ChatMessage } from "./messages";
import { previewHtml } from "./preview";
import { SlidingWindowLimiter, clientIp } from "./rate-limit";
import { nextSession, readSession, signSession } from "./session";
import type { Bindings } from "./types";
import { logoResponse } from "./logo";
import { buildWidgetScript, widgetStyles } from "./widget";
import type { Model } from "./chat";

export type RouteDeps = {
  now?: () => number;
  fetch?: typeof fetch;
  ipWindow?: SlidingWindowLimiter;
  model?: Model;
};

const sharedWindow = new SlidingWindowLimiter();

export async function route(request: Request, env: Bindings, deps: RouteDeps = {}): Promise<Response> {
  const url = new URL(request.url);
  const origin = request.headers.get("Origin");
  const allowed = allowedOrigins(env);
  const now = deps.now ?? (() => Date.now());

  if (request.method === "OPTIONS" && (url.pathname === "/api/chat" || url.pathname === "/api/lead")) {
    if (!isAllowedOrigin(origin, allowed)) return new Response(null, { status: 403 });
    return new Response(null, { status: 204, headers: corsHeaders(origin, allowed) });
  }

  if (request.method === "GET" && url.pathname === "/widget.js") {
    return script(buildWidgetScript(Boolean(env.FUB_API_KEY)));
  }
  if (request.method === "GET" && (url.pathname === "/logo-white.png" || url.pathname === "/logo-white@2x.png")) {
    return logoResponse(url.pathname.endsWith("@2x.png") ? "2x" : "1x");
  }
  if (request.method === "GET" && url.pathname === "/widget.css") {
    return new Response(widgetStyles(), {
      headers: {
        "Content-Type": "text/css; charset=utf-8",
        "Cache-Control": "public, max-age=60",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }
  if (request.method === "GET" && (url.pathname === "/" || url.pathname === "/preview")) {
    const body = url.pathname === "/preview" ? previewHtml() : rootHtml();
    return new Response(body, {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex",
      },
    });
  }

  if (request.method === "POST" && (url.pathname === "/api/chat" || url.pathname === "/api/lead")) {
    const headers = corsHeaders(origin, allowed);
    if (!isAllowedOrigin(origin, allowed)) {
      return json(errorBody(COPY.originBlocked, "origin"), 403, headers);
    }
    if (!env.FUB_API_KEY) {
      return json(errorBody(COPY.unconfigured, "unconfigured"), 503, headers);
    }
    const limit = await allowIp(request, env, deps.ipWindow ?? sharedWindow);
    if (!limit.ok) return json(errorBody(COPY.rateLimited, "rate_limit"), 429, headers);
    try {
      if (url.pathname === "/api/chat") return await handleChat(request, env, headers, now(), deps.model);
      return await handleLead(request, env, headers, now(), deps.fetch);
    } catch (error) {
      if (error instanceof PayloadError) {
        return json(errorBody(payloadReply(error), error.code), error.code === "invalid" ? 400 : 413, headers);
      }
      console.error(JSON.stringify({ event: "request_error", detail: error instanceof Error ? error.message : "unknown" }));
      return json(errorBody(COPY.aiDown, "error"), 500, headers);
    }
  }

  return json(errorBody(COPY.originBlocked, "not_found"), 404);
}

async function handleChat(
  request: Request,
  env: Bindings,
  headers: Headers,
  now: number,
  modelOverride?: Model,
): Promise<Response> {
  const body = (await readJson(request)) as Record<string, unknown>;
  const parsed = parseMessages(body.messages);
  if (!parsed.ok) return json(errorBody(parsed.reply, parsed.error), parsed.status, headers);
  const session = await readSession(typeof body.session === "string" ? body.session : undefined, env.FUB_API_KEY ?? "", now);
  const userCount = userMessages(parsed.messages).length;
  if (userCount > LIMITS.maxUserMessages || (session?.n ?? 0) >= LIMITS.maxUserMessages) {
    return json(errorBody(COPY.tooMany, "session_limit"), 429, headers);
  }
  const dismissed = body.leadDismissed === true || Boolean(session?.declined);
  const result = await composeReply({
    messages: parsed.messages,
    model: modelOverride ?? modelFromBindings(env),
    offered: Boolean(session?.offered),
    dismissed,
  });
  const token = await signSession(
    nextSession(session, userCount, result.leadOffer, result.declined || dismissed, now),
    env.FUB_API_KEY ?? "",
  );
  console.log(JSON.stringify({ event: "chat", source: result.source, leadOffer: result.leadOffer, notes: result.notes }));
  return json(
    {
      reply: result.reply,
      session: token,
      leadOffer: result.leadOffer,
      fallback: result.fallback,
      messagesLeft: Math.max(0, LIMITS.maxUserMessages - userCount),
    },
    200,
    headers,
  );
}

async function handleLead(
  request: Request,
  env: Bindings,
  headers: Headers,
  now: number,
  fetchImpl: typeof fetch = fetch,
): Promise<Response> {
  const decision = validateLead(await readJson(request), now);
  if (!decision.ok) {
    if ("suppressed" in decision) {
      console.log(JSON.stringify({ event: "lead_suppressed" }));
      return json({ ok: true, suppressed: true, thankYou: COPY.thankYou }, 200, headers);
    }
    return json(errorBody(decision.reply, decision.error), decision.status, headers);
  }
  const config = fubConfigFrom(env);
  const attribution = attributionFromRequest(request, decision.lead.pageUrl);
  const lead = { ...decision.lead, siteHost: attribution.site ?? attribution.host };
  const event = buildFubEvent(lead, config);
  const result = await postFubEvent(event, config, fetchImpl);
  if (!result.ok) {
    console.error(JSON.stringify({ event: "fub_error", status: result.status, detail: result.detail }));
    return json({ ok: false, thankYou: COPY.leadFailed, reply: COPY.leadFailed }, 200, headers);
  }
  console.log(
    JSON.stringify({
      event: "lead",
      intent: lead.intent,
      type: event.type,
      site: lead.siteHost,
      status: result.status,
    }),
  );
  return json({ ok: true, thankYou: COPY.thankYou, lead_type: lead.intent }, 200, headers);
}

function parseMessages(value: unknown): { ok: true; messages: ChatMessage[] } | { ok: false; status: number; error: string; reply: string } {
  if (!Array.isArray(value) || value.length === 0 || value.length > 24) {
    return { ok: false, status: 400, error: "messages", reply: COPY.softFallback };
  }
  const messages: ChatMessage[] = [];
  for (const item of value) {
    if (!isChatMessage(item)) return { ok: false, status: 400, error: "messages", reply: COPY.softFallback };
    const content = item.content.trim();
    const max = item.role === "user" ? LIMITS.maxChars : LIMITS.maxAssistantChars;
    if (!content || content.length > max) {
      return {
        ok: false,
        status: 400,
        error: "length",
        reply: item.role === "user" && content.length > LIMITS.maxChars ? COPY.messageTooLong : COPY.softFallback,
      };
    }
    messages.push({ role: item.role, content });
  }
  if (messages[messages.length - 1]?.role !== "user") {
    return { ok: false, status: 400, error: "messages", reply: COPY.softFallback };
  }
  return { ok: true, messages };
}

async function allowIp(
  request: Request,
  env: Bindings,
  window: SlidingWindowLimiter,
): Promise<{ ok: boolean }> {
  const ip = clientIp(request);
  if (!window.check(`post:${ip}`).ok) return { ok: false };
  if (env.IP_RATE_LIMITER) {
    const result = await env.IP_RATE_LIMITER.limit({ key: ip });
    if (!result.success) return { ok: false };
  }
  return { ok: true };
}

function script(body: string): Response {
  return new Response(body, {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "public, max-age=60",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

function rootHtml(): string {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Sharifsells chat</title></head><body><p>Sharifsells chat worker. Embed <code>/widget.js</code> on sharifsells.com. A styled preview is at <a href="/preview">/preview</a>.</p></body></html>`;
}
