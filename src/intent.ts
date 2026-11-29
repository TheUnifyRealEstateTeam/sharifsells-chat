import type { LeadIntent } from "./types";

/** User text that should open the joining card. */
export const CARD_RECRUIT =
  /\b(?:join\w*|recruit\w*|agent|brokerage)\b/i;

/**
 * Seller intent. "listing" and "listings" alone stay buyer
 * ("saw a listing", "listings in Princeton"). "listing my" and
 * "list my home/house" are sellers.
 */
export const CARD_SELLER =
  /\b(?:selling|sold|sell|listing my|list my (?:home|house)|home value|worth)\b/i;

export function inferCardIntent(userTexts: string[]): LeadIntent {
  const blob = userTexts.join(" ");
  if (CARD_RECRUIT.test(blob)) return "recruit";
  if (CARD_SELLER.test(blob)) return "seller";
  return "buyer";
}
