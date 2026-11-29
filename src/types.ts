import type { ChatMessage } from "./messages";

export type Bindings = {
  AI?: {
    run: (model: string, input: Record<string, unknown>) => Promise<unknown>;
  };
  FUB_API_KEY?: string;
  AI_MODEL?: string;
  FUB_SOURCE?: string;
  FUB_SOURCE_RECRUITING?: string;
  FUB_TAG_RECRUIT?: string;
  FUB_SYSTEM?: string;
  ALLOWED_ORIGINS?: string;
  IP_RATE_LIMITER?: {
    limit: (opts: { key: string }) => Promise<{ success: boolean }>;
  };
};

export type LeadIntent = "buyer" | "seller" | "recruit";

export type LeadInput = {
  intent: LeadIntent;
  name: string;
  phone?: string;
  email?: string;
  timeline?: string;
  towns?: string;
  priceRange?: string;
  address?: string;
  brokerage?: string;
  yearsLicensed?: string;
  recruitNote?: string;
  consent: boolean;
  transcript: ChatMessage[];
  pageUrl?: string;
  siteHost?: string;
  company_website?: string;
  startedAt?: number;
};

export type FubConfig = {
  apiKey: string;
  source: string;
  sourceRecruiting: string;
  tagRecruit: string;
  system: string;
};
