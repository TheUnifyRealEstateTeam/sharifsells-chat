import { PHONES } from "./copy";

const SENTENCE_SPLIT = /(?<=[.!?])\s+/;

/** N.J.A.C. 11:5-6.1: a team number is never shown without the brokerage office number. */
export function pairOfficePhone(text: string): string {
  if (!text.includes(PHONES.team) || text.includes(PHONES.exp)) return text;
  return text.replaceAll(PHONES.team, `${PHONES.team} or the eXp Realty office at ${PHONES.exp}`);
}

export function splitSentences(text: string): string[] {
  return text
    .replace(/\s+/g, " ")
    .trim()
    .split(SENTENCE_SPLIT)
    .map((part) => part.trim())
    .filter(Boolean);
}

export function countSentences(text: string): number {
  return splitSentences(text).length;
}

export function capSentences(text: string, max = 3): string {
  const parts = splitSentences(text);
  if (parts.length <= max) return text.trim();
  const question = [...parts].reverse().find((part) => part.includes("?"));
  const head = parts.slice(0, max - 1);
  if (question && !head.includes(question)) {
    return [...head, question].join(" ");
  }
  return parts.slice(0, max).join(" ");
}

export function cleanupSpacing(text: string): string {
  return text
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\s+,/g, ",")
    .replace(/,\s*,+/g, ",")
    .replace(/,\s*([.!?])/g, "$1")
    .replace(/\s+([.!?])/g, "$1")
    .replace(/([.!?]){2,}/g, "$1")
    .replace(/\(\s+/g, "(")
    .replace(/\s+\)/g, ")")
    .replace(/^[,\s]+/, "")
    .replace(/\s+$/, "")
    .trim();
}

export function capitalizeFirst(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return trimmed;
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

const PHONE_PATTERN =
  /(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/g;

const ALLOWED_PHONES: Record<string, string> = {
  "6097579647": "(609) 757-9647",
  "8662016210": "(866) 201-6210",
};

/** Unicode dashes, spaced hyphens, and leftover compound hyphens. Official phone numbers keep their hyphens. */
export function stripDashes(text: string): string {
  const saved: string[] = [];
  PHONE_PATTERN.lastIndex = 0;
  const shielded = text.replace(PHONE_PATTERN, (match) => {
    const canonical = ALLOWED_PHONES[digitsOnly(match)] ?? match;
    saved.push(canonical);
    return `\u0000${saved.length - 1}\u0000`;
  });
  const rewritten = shielded
    .replace(/[\u2012\u2013\u2014\u2015]/g, ", ")
    .replace(/\s+-\s+/g, ", ")
    .replace(/-/g, " ");
  return rewritten.replace(/\u0000(\d+)\u0000/g, (_match, index: string) => saved[Number(index)] ?? "");
}

const ROBOTIC = [
  /\bas an ai,? ?/gi,
  /\bi'd be happy to assist[.!]?\s*/gi,
  /\bi would be happy to assist[.!]?\s*/gi,
  /\bi am happy to assist[.!]?\s*/gi,
];

export function stripRobotic(text: string): string {
  let next = text;
  for (const pattern of ROBOTIC) next = next.replace(pattern, "");
  next = next.replace(/(^|[.!?]\s+)Certainly[,!]?\s*/g, "$1");
  next = next.replace(/^Certainly[,!]?\s*/i, "");
  return next;
}

const SUPERLATIVE =
  /\b(best|number one|top|guaranteed|guarantee|sell fast)\b|#1\b/gi;

export function stripSuperlativeWords(text: string): { text: string; hit: boolean } {
  let next = text;
  next = next.replace(/\bis the best person to\b/gi, "can");
  next = next.replace(/\bthe best person\b/gi, "someone who can help");
  next = next.replace(/\bbest person\b/gi, "someone who can help");
  next = next.replace(/\btop priority\b/gi, "priority");
  const replaced = next.replace(SUPERLATIVE, "");
  if (replaced === text) return { text, hit: false };
  const sentences = splitSentences(replaced);
  const kept = sentences.filter((sentence) => !sentenceCollapsed(cleanupSpacing(sentence)));
  return { text: kept.join(" "), hit: true };
}

/** Keep the first question and drop any later question sentences. */
export function keepOneQuestion(text: string): string {
  const parts = splitSentences(text);
  let seenQuestion = false;
  const kept: string[] = [];
  for (const part of parts) {
    if (part.includes("?")) {
      if (seenQuestion) continue;
      seenQuestion = true;
    }
    kept.push(part);
  }
  return kept.join(" ");
}

export function dropQuestions(text: string): string {
  const kept = splitSentences(text).filter((part) => !part.includes("?"));
  return kept.join(" ");
}

function sentenceCollapsed(sentence: string): boolean {
  const words = sentence
    .replace(/[^\p{L}\p{N}\s']/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
  if (words.length < 4) return true;
  return /\b(is|are|was|were|to|and|or|the|a|an)\s*[.!?]?$/i.test(sentence.trim());
}

export function digitsOnly(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("1")) return digits.slice(1);
  return digits;
}

export function normalizePhones(text: string): { text: string; replaced: boolean } {
  let replaced = false;
  PHONE_PATTERN.lastIndex = 0;
  const next = text.replace(PHONE_PATTERN, (match) => {
    const canonical = ALLOWED_PHONES[digitsOnly(match)];
    if (canonical) return canonical;
    replaced = true;
    return PHONES.team;
  });
  return { text: pairOfficePhone(next), replaced };
}

export function hasUnknownPhone(text: string): boolean {
  PHONE_PATTERN.lastIndex = 0;
  const matches = text.match(PHONE_PATTERN) ?? [];
  return matches.some((match) => !ALLOWED_PHONES[digitsOnly(match)]);
}

const DASH_CHARS = /[\u2010\u2011\u2012\u2013\u2014\u2015\u2212\uFE58\uFE63\uFF0D-]/u;

export function copyWithoutOfficialPhones(text: string): string {
  return text.split("(609) 757-9647").join(" ").split("(866) 201-6210").join(" ");
}

export function hasDisallowedDash(text: string): boolean {
  return DASH_CHARS.test(copyWithoutOfficialPhones(text));
}
