import { LIMITS } from "./limits";

export type SessionState = {
  n: number;
  exp: number;
  offered: boolean;
  declined: boolean;
};

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(value: string): Uint8Array {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((value.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function hmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

export async function signSession(state: SessionState, secret: string): Promise<string> {
  const body = bytesToBase64Url(new TextEncoder().encode(JSON.stringify(state)));
  const key = await hmacKey(secret);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(body));
  return `${body}.${bytesToBase64Url(new Uint8Array(sig))}`;
}

export async function readSession(
  token: string | undefined,
  secret: string,
  now: number,
): Promise<SessionState | null> {
  if (!token || !secret) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  try {
    const key = await hmacKey(secret);
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      base64UrlToBytes(sig),
      new TextEncoder().encode(body),
    );
    if (!valid) return null;
    const parsed = JSON.parse(new TextDecoder().decode(base64UrlToBytes(body))) as SessionState;
    if (typeof parsed.n !== "number" || typeof parsed.exp !== "number") return null;
    if (parsed.exp < now) return null;
    return {
      n: parsed.n,
      exp: parsed.exp,
      offered: Boolean(parsed.offered),
      declined: Boolean(parsed.declined),
    };
  } catch {
    return null;
  }
}

export function nextSession(
  current: SessionState | null,
  userCount: number,
  offered: boolean,
  declined: boolean,
  now: number,
): SessionState {
  return {
    n: Math.max(current?.n ?? 0, userCount),
    exp: now + LIMITS.sessionTtlMs,
    offered: offered || Boolean(current?.offered),
    declined,
  };
}
