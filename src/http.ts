import { COPY } from "./copy";
import { LIMITS, PRODUCTION_ORIGINS } from "./limits";

export function allowedOrigins(env: { ALLOWED_ORIGINS?: string }): string[] {
  const configured = env.ALLOWED_ORIGINS?.split(",").map((origin) => origin.trim()).filter(Boolean);
  return configured && configured.length > 0 ? configured : [...PRODUCTION_ORIGINS];
}

export function isAllowedOrigin(origin: string | null, allowed: string[]): boolean {
  if (!origin) return false;
  if (allowed.includes(origin)) return true;
  try {
    const url = new URL(origin);
    return url.protocol === "http:" && (url.hostname === "localhost" || url.hostname === "127.0.0.1");
  } catch {
    return false;
  }
}

export function corsHeaders(origin: string | null, allowed: string[]): Headers {
  const headers = new Headers();
  if (origin && isAllowedOrigin(origin, allowed)) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Vary", "Origin");
    headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
    headers.set("Access-Control-Allow-Headers", "Content-Type");
    headers.set("Access-Control-Max-Age", "86400");
  }
  return headers;
}

export function json(body: unknown, status: number, extra?: Headers): Response {
  const headers = extra ?? new Headers();
  headers.set("Content-Type", "application/json; charset=utf-8");
  headers.set("Cache-Control", "no-store");
  headers.set("X-Content-Type-Options", "nosniff");
  return new Response(JSON.stringify(body), { status, headers });
}

export function errorBody(reply: string, error: string): { error: string; reply: string } {
  return { error, reply };
}

export async function readJson(request: Request): Promise<unknown> {
  const claimed = Number(request.headers.get("content-length") || 0);
  if (claimed > LIMITS.maxBodyBytes) {
    throw new PayloadError();
  }
  const text = await request.text();
  if (text.length > LIMITS.maxBodyBytes) throw new PayloadError();
  try {
    return JSON.parse(text);
  } catch {
    throw new PayloadError("invalid");
  }
}

export class PayloadError extends Error {
  constructor(readonly code: "too_large" | "invalid" = "too_large") {
    super(code);
  }
}

export function payloadReply(error: PayloadError): string {
  return error.code === "invalid" ? COPY.softFallback : COPY.messageTooLong;
}
