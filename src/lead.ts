import { COPY } from "./copy";
import { LIMITS } from "./limits";
import { isChatMessage, type ChatMessage } from "./messages";
import { digitsOnly } from "./text";
import type { LeadInput, LeadIntent } from "./types";

export type LeadDecision =
  | { ok: true; lead: LeadInput }
  | { ok: false; suppressed: true }
  | { ok: false; status: number; error: string; reply: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NAME = /^[\p{L}][\p{L}\s.'-]{1,79}$/u;

export function resolveIntent(requested: unknown, transcript: ChatMessage[]): LeadIntent {
  const blob = transcript
    .filter((message) => message.role === "user")
    .map((message) => message.content)
    .join("\n");
  const recruit = /\b(join(?:ing)?|recruit|i'm an agent|i am an agent)\b/i.test(blob);
  const seller = /\b(home worth|house worth|home value|sell(?:ing)? my|i'm thinking of selling|thinking of selling)\b/i.test(
    blob,
  );
  if (requested === "recruit") return "recruit";
  if (requested === "seller") return "seller";
  if (requested === "buyer") {
    if (recruit && !seller) return "recruit";
    if (seller) return "seller";
    return "buyer";
  }
  if (recruit) return "recruit";
  if (seller) return "seller";
  return "buyer";
}

export function validateLead(body: unknown, now: number): LeadDecision {
  if (!body || typeof body !== "object") {
    return { ok: false, status: 400, error: "invalid", reply: COPY.needName };
  }
  const record = body as Record<string, unknown>;
  if (typeof record.company_website === "string" && record.company_website.trim() !== "") {
    return { ok: false, suppressed: true };
  }
  const startedAt = typeof record.startedAt === "number" ? record.startedAt : NaN;
  if (!Number.isFinite(startedAt)) {
    return { ok: false, status: 400, error: "timing", reply: COPY.tooFast };
  }
  const elapsed = now - startedAt;
  if (elapsed < LIMITS.minLeadMs || startedAt > now + LIMITS.clockSkewMs || elapsed > LIMITS.maxLeadAgeMs) {
    return { ok: false, status: 400, error: "timing", reply: COPY.tooFast };
  }

  const name = clean(record.name, 80);
  if (!NAME.test(name)) {
    return { ok: false, status: 400, error: "name", reply: COPY.needName };
  }
  const email = clean(record.email, 120);
  const phone = clean(record.phone, 40);
  if (email && !EMAIL.test(email)) {
    return { ok: false, status: 400, error: "email", reply: COPY.badEmail };
  }
  if (phone && !validPhone(phone)) {
    return { ok: false, status: 400, error: "phone", reply: COPY.badPhone };
  }
  if (!email && !phone) {
    return { ok: false, status: 400, error: "contact", reply: COPY.needContact };
  }
  if (phone && record.consent !== true) {
    return { ok: false, status: 400, error: "consent", reply: COPY.consentRequired };
  }

  const transcript = parseTranscript(record.transcript);
  if (transcript === null) {
    return { ok: false, status: 400, error: "transcript", reply: COPY.softFallback };
  }

  return {
    ok: true,
    lead: {
      intent: resolveIntent(record.intent, transcript),
      name,
      email: email || undefined,
      phone: phone || undefined,
      timeline: clean(record.timeline, 200) || undefined,
      towns: clean(record.towns, 200) || undefined,
      priceRange: clean(record.priceRange, 200) || undefined,
      address: clean(record.address, 200) || undefined,
      brokerage: clean(record.brokerage, 120) || undefined,
      yearsLicensed: clean(record.yearsLicensed, 40) || undefined,
      recruitNote: clean(record.recruitNote, 300) || undefined,
      consent: record.consent === true,
      transcript,
      pageUrl: typeof record.pageUrl === "string" ? record.pageUrl.slice(0, 500) : undefined,
      startedAt,
    },
  };
}

function clean(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, max);
}

function validPhone(phone: string): boolean {
  const digits = digitsOnly(phone);
  return digits.length === 10;
}

function parseTranscript(value: unknown): ChatMessage[] | null {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > 24) return null;
  const messages: ChatMessage[] = [];
  for (const item of value) {
    if (!isChatMessage(item)) return null;
    const content = item.content.replace(/[<>]/g, "").trim();
    const max = item.role === "user" ? LIMITS.maxChars : LIMITS.maxAssistantChars;
    if (!content || content.length > max) return null;
    messages.push({ role: item.role, content });
  }
  return messages;
}
