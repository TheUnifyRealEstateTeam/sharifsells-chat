import { PHONES } from "./copy";
import type { ChatMessage } from "./messages";
import { canonicalSiteHost, SITE_SOURCES } from "./sites";
import type { FubConfig, LeadInput, LeadIntent } from "./types";

export type FubProperty = {
  street: string;
  city?: string;
  state?: string;
  code?: string;
};

export type FubEvent = {
  source: string;
  system: string;
  type: "Property Inquiry" | "General Inquiry" | "Seller Inquiry";
  message: string;
  person: {
    name: string;
    firstName: string;
    lastName?: string;
    emails?: { value: string }[];
    phones?: { value: string }[];
    tags?: string[];
  };
  property?: FubProperty;
  sourceUrl?: string;
};

const INTENT_LABEL: Record<LeadIntent, string> = {
  buyer: "Buyer",
  seller: "Seller",
  recruit: "Agent recruiting",
};

export function fubConfigFrom(env: {
  FUB_API_KEY?: string;
  FUB_SOURCE?: string;
  FUB_SOURCE_RECRUITING?: string;
  FUB_TAG_RECRUIT?: string;
  FUB_SYSTEM?: string;
}): FubConfig {
  return {
    apiKey: env.FUB_API_KEY ?? "",
    source: env.FUB_SOURCE?.trim() || "Sharifsells.com AI Chat",
    sourceRecruiting: env.FUB_SOURCE_RECRUITING?.trim() || "Sharifsells.com AI Chat Recruiting",
    tagRecruit: env.FUB_TAG_RECRUIT?.trim() || "Recruit",
    system: env.FUB_SYSTEM?.trim() || "SharifsellsChat",
  };
}

export function eventTypeFor(input: LeadInput): FubEvent["type"] {
  if (input.intent === "seller") return "Seller Inquiry";
  if (input.intent === "recruit") return "General Inquiry";
  if (input.towns?.trim() || input.address?.trim() || input.priceRange?.trim()) return "Property Inquiry";
  return "General Inquiry";
}

export function splitName(name: string): { firstName: string; lastName?: string } {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return { firstName: parts[0] ?? name.trim() };
  return { firstName: parts[0], lastName: parts.slice(1).join(" ") };
}

export function parseAddress(raw: string): FubProperty {
  const trimmed = raw.trim();
  const match = trimmed.match(/^(.*?),\s*([^,]+),\s*([A-Za-z]{2})(?:\s+(\d{5}))?$/);
  if (!match) return { street: trimmed };
  return {
    street: match[1].trim(),
    city: match[2].trim(),
    state: match[3].toUpperCase(),
    code: match[4],
  };
}

export function allowedPageUrl(value: string | undefined): string | undefined {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return undefined;
    if (!canonicalSiteHost(url.hostname)) return undefined;
    return url.toString();
  } catch {
    return undefined;
  }
}

export function sourcesForLead(
  input: LeadInput,
  config: FubConfig,
): { source: string; sourceRecruiting: string } {
  const site = canonicalSiteHost(input.siteHost);
  if (site) return SITE_SOURCES[site];
  return { source: config.source, sourceRecruiting: config.sourceRecruiting };
}

export function buildLeadMessage(input: LeadInput): string {
  const lines = [`Intent: ${INTENT_LABEL[input.intent]}`];
  if (input.intent === "recruit") {
    lines.push(`Current brokerage: ${cleanField(input.brokerage) || "not given"}`);
    lines.push(`Years licensed: ${cleanField(input.yearsLicensed) || "not given"}`);
    if (cleanField(input.recruitNote)) lines.push(`What they want to know: ${cleanField(input.recruitNote)}`);
  } else {
    lines.push(`Timeline: ${cleanField(input.timeline) || "not given"}`);
    lines.push(`Towns: ${cleanField(input.towns) || "not given"}`);
    if (cleanField(input.priceRange)) lines.push(`Price range: ${cleanField(input.priceRange)}`);
    if (cleanField(input.address)) lines.push(`Property address: ${cleanField(input.address)}`);
  }
  lines.push(`Consent to call or text: ${input.consent ? "yes" : "no"}`);
  const page = allowedPageUrl(input.pageUrl);
  const site = canonicalSiteHost(input.siteHost) || (page ? canonicalSiteHost(new URL(page).hostname) : undefined);
  lines.push(`Site: ${site || cleanField(input.siteHost) || "not given"}`);
  lines.push(`Page: ${page || "not given"}`);
  lines.push("", "Transcript:", formatTranscript(input.transcript));
  return lines.join("\n");
}

function cleanField(value: string | undefined): string {
  return (value ?? "").replace(/\s+/g, " ").trim();
}

export function formatTranscript(transcript: ChatMessage[]): string {
  if (transcript.length === 0) return "(no chat, fallback form)";
  return transcript
    .map((message) => {
      const speaker = message.role === "user" ? "Visitor" : "Assistant";
      return `${speaker}: ${message.content.replace(/\s+/g, " ").trim()}`;
    })
    .join("\n");
}

export function buildFubEvent(input: LeadInput, config: FubConfig): FubEvent {
  const name = input.name.trim();
  const { firstName, lastName } = splitName(name);
  const type = eventTypeFor(input);
  const sources = sourcesForLead(input, config);
  const event: FubEvent = {
    source: input.intent === "recruit" ? sources.sourceRecruiting : sources.source,
    system: config.system,
    type,
    message: buildLeadMessage(input),
    person: {
      name,
      firstName,
      ...(lastName ? { lastName } : {}),
      ...(input.email ? { emails: [{ value: input.email.trim() }] } : {}),
      ...(input.phone ? { phones: [{ value: input.phone.trim() }] } : {}),
      ...(input.intent === "recruit" && config.tagRecruit ? { tags: [config.tagRecruit] } : {}),
    },
  };
  if (input.address?.trim() && (input.intent === "seller" || input.intent === "buyer")) {
    event.property = parseAddress(input.address);
  }
  const page = allowedPageUrl(input.pageUrl);
  if (page) event.sourceUrl = page;
  return event;
}

export function basicAuthHeader(apiKey: string): string {
  const bytes = new TextEncoder().encode(`${apiKey}:`);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return `Basic ${btoa(binary)}`;
}

export type FubResult =
  | { ok: true; status: number }
  | { ok: false; status: number; detail: string };

export async function postFubEvent(
  event: FubEvent,
  config: FubConfig,
  fetchImpl: typeof fetch = fetch,
): Promise<FubResult> {
  try {
    const response = await fetchImpl("https://api.followupboss.com/v1/events", {
      method: "POST",
      headers: {
        Authorization: basicAuthHeader(config.apiKey),
        "Content-Type": "application/json",
        "X-System": config.system,
      },
      body: JSON.stringify(event),
      signal: AbortSignal.timeout(8000),
    });
    if (response.status === 200 || response.status === 201) return { ok: true, status: response.status };
    let detail = "";
    try {
      detail = (await response.text()).slice(0, 300);
    } catch (readError) {
      detail = readError instanceof Error ? readError.message : "unreadable body";
    }
    return { ok: false, status: response.status, detail };
  } catch (error) {
    const detail = error instanceof Error ? error.message : "fetch failed";
    return { ok: false, status: 0, detail };
  }
}

export const FUB_FAILURE_VISITOR_LINE = `Call or text the team line ${PHONES.team} or the eXp Realty office at ${PHONES.exp}.`;
