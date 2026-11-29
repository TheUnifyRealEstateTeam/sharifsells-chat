export const LIMITS = {
  maxChars: 500,
  maxUserMessages: 10,
  maxAssistantChars: 4000,
  maxPostsPerIp: 20,
  windowMs: 10 * 60 * 1000,
  minLeadMs: 4000,
  maxLeadAgeMs: 24 * 60 * 60 * 1000,
  clockSkewMs: 60 * 1000,
  maxBodyBytes: 80_000,
  sessionTtlMs: 12 * 60 * 60 * 1000,
  offerAfterUserMessages: 4,
} as const;

export const DEFAULT_MODEL = "@cf/meta/llama-3.1-8b-instruct-fp8-fast";

export const PRODUCTION_ORIGINS = [
  "https://sharifsells.com",
  "https://www.sharifsells.com",
  "https://theunifyteam.com",
  "https://www.theunifyteam.com",
  "https://stunningnjhomes.com",
  "https://www.stunningnjhomes.com",
] as const;
