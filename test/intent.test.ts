import { describe, expect, it } from "vitest";
import { CARD_RECRUIT, CARD_SELLER, inferCardIntent } from "../src/intent";
import { resolveIntent } from "../src/lead";
import { buildWidgetScript } from "../src/widget";

const sellers = [
  "I'm thinking of selling my house in Hamilton",
  "We're selling this spring",
  "We sold the house last year",
  "I want to sell",
  "Can you list my home?",
  "Can you list my house?",
  "I'm listing my place in Hamilton",
  "What's it worth?",
  "What's the home value?",
];

const buyers = [
  "I saw a listing",
  "I saw a listing in Hamilton",
  "Any listings in Princeton?",
  "Show me listings in Princeton",
  "I'm looking to buy a home",
];

describe("contact card intent", () => {
  it("maps selling language to the seller card", () => {
    for (const line of sellers) {
      expect(inferCardIntent([line]), line).toBe("seller");
    }
  });

  it("keeps listing searches on the buyer card", () => {
    for (const line of buyers) {
      expect(inferCardIntent([line]), line).toBe("buyer");
    }
  });

  it("uses the same seller and recruiting patterns in the widget", () => {
    const source = buildWidgetScript(true);
    expect(source).toContain(CARD_SELLER.toString());
    expect(source).toContain(CARD_RECRUIT.toString());
    expect(source).not.toContain("(sell|worth|home value)");
  });

  it("corrects a buyer selection when the transcript is about selling, and leaves a listing search as buying", () => {
    expect(
      resolveIntent("buyer", [{ role: "user", content: "I'm thinking of selling my house in Hamilton" }]),
    ).toBe("seller");
    expect(resolveIntent("buyer", [{ role: "user", content: "I saw a listing" }])).toBe("buyer");
    expect(resolveIntent("buyer", [{ role: "user", content: "Any listings in Princeton?" }])).toBe("buyer");
  });
});
