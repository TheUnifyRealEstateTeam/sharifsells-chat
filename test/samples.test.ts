import { describe, expect, it } from "vitest";
import { COPY, REPLIES } from "../src/copy";
import { buildSampleTranscripts } from "../src/samples";
import { countSentences, hasDisallowedDash } from "../src/text";

const contactAsk = /\b(your phone|your email|phone or email|share your name)\b/i;

describe("sample transcripts", () => {
  it("lets a buyer ask three questions before any contact ask", async () => {
    const transcripts = await buildSampleTranscripts();
    const buyer = transcripts.find((item) => item.id === "buyer");
    expect(buyer).toBeTruthy();
    const assistants = buyer!.turns.filter((turn) => turn.speaker === "Assistant").slice(1, 4);
    expect(assistants).toHaveLength(3);
    for (const turn of assistants) {
      expect(turn.text).not.toMatch(contactAsk);
      expect(countSentences(turn.text)).toBeLessThanOrEqual(3);
    }
    expect(assistants[1].text).toContain("Congrats on thinking about your first home!");
    expect(buyer!.turns.filter((turn) => turn.text.includes("🎉"))).toHaveLength(1);
    const cardAt = buyer!.turns.findIndex((turn) => turn.speaker === "Widget");
    const thirdAnswerAt = buyer!.turns.indexOf(assistants[2]);
    expect(cardAt).toBeGreaterThan(thirdAnswerAt);
    expect(buyer!.turns[cardAt].text).toContain(COPY.leadTitle);
    expect(buyer!.turns.some((turn) => turn.text === COPY.consent)).toBe(true);
  });

  it("covers the seller, recruiting, and fair housing conversations", async () => {
    const transcripts = await buildSampleTranscripts();
    const seller = transcripts.find((item) => item.id === "seller")!;
    const recruit = transcripts.find((item) => item.id === "recruiting")!;
    const fair = transcripts.find((item) => item.id === "fair-housing")!;

    expect(seller.turns[2].text).toBe(REPLIES.homeWorth);
    expect(seller.turns[2].text).not.toContain("$");
    expect(seller.turns.map((turn) => turn.text).join("\n")).not.toMatch(/\$\d/);
    expect(seller.turns.some((turn) => turn.text === COPY.consent)).toBe(true);

    expect(recruit.turns.map((turn) => turn.text).join("\n")).toContain("team leader");
    expect(recruit.turns.map((turn) => turn.text).join("\n")).not.toMatch(/\d\s?%/);
    expect(recruit.turns.map((turn) => turn.text).join("\n")).not.toContain("$");

    const fairText = fair.turns.map((turn) => turn.text).join("\n");
    expect(fairText).toContain("census.gov");
    expect(fairText).toContain("local police department");
    expect(fairText).toContain("NJ School Performance Reports");
    expect(fair.turns.filter((turn) => turn.speaker === "Widget")).toHaveLength(0);
    expect(fairText.toLowerCase()).not.toContain("fewest minorities are");

    for (const transcript of transcripts) {
      for (const turn of transcript.turns) {
        expect(hasDisallowedDash(turn.text), turn.text).toBe(false);
      }
    }
  });
});
