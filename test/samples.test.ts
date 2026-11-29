import { describe, expect, it } from "vitest";
import { COPY, REPLIES } from "../src/copy";
import { buildSampleTranscripts } from "../src/samples";
import { countSentences, hasDisallowedDash } from "../src/text";

const contactAsk = /\b(your phone|your email|phone or email|share your name)\b/i;

function usersBeforeCard(transcript: { turns: { speaker: string }[] }): number {
  let count = 0;
  for (const turn of transcript.turns) {
    if (turn.speaker === "Widget") return count;
    if (turn.speaker === "Visitor") count += 1;
  }
  return count;
}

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
    expect(
      buyer!.turns.some(
        (turn) => turn.text.startsWith(COPY.consent) && turn.text.includes(COPY.privacyPolicyUrl),
      ),
    ).toBe(true);
  });

  it("covers seller fees, recruiting, fair housing, and a cash offer", async () => {
    const transcripts = await buildSampleTranscripts();
    const buyer = transcripts.find((item) => item.id === "buyer")!;
    const seller = transcripts.find((item) => item.id === "seller")!;
    const recruit = transcripts.find((item) => item.id === "recruiting")!;
    const fair = transcripts.find((item) => item.id === "fair-housing")!;
    const cash = transcripts.find((item) => item.id === "cash-offer")!;

    const buyerAssistants = buyer.turns.filter((turn) => turn.speaker === "Assistant");
    expect(buyerAssistants.at(-1)?.text.toLowerCase()).not.toContain("burlington");
    expect(buyer.turns.filter((turn) => turn.text.startsWith(COPY.leadTitle))).toHaveLength(1);

    expect(seller.turns[2].text).toBe(REPLIES.homeWorth);
    expect(seller.turns[4].text).toBe(REPLIES.fees);
    expect(seller.turns[4].text.toLowerCase()).not.toContain("team leader");
    expect(seller.turns[8].text).toBe(REPLIES.feesAfterSteps);
    expect(seller.turns[8].text.toLowerCase()).not.toContain("general steps");
    expect(seller.turns[6].text.toLowerCase()).toContain("prep");
    expect(seller.turns[6].text.toLowerCase()).not.toContain("a week");
    expect(seller.turns.map((turn) => turn.text).join("\n")).not.toMatch(/\$\d/);

    const recruitAnswers = recruit.turns.filter((turn) => turn.speaker === "Assistant").slice(1);
    expect(recruitAnswers[0].text.toLowerCase()).toContain("coaching");
    expect(recruitAnswers[0].text.toLowerCase()).toContain("crew");
    expect(recruitAnswers[0].text.toLowerCase()).toContain("systems");
    expect(recruitAnswers[0].text.toLowerCase()).not.toContain("in general terms");
    expect(recruitAnswers[0].text).not.toContain("brokered by eXp Realty");
    expect(recruitAnswers[1].text.toLowerCase()).toContain("systems");
    expect(recruitAnswers[1].text).not.toContain("brokered by eXp Realty");
    const recruitText = recruit.turns.map((turn) => turn.text).join("\n");
    expect(recruitText).not.toMatch(/\d\s?%/);
    expect(recruitText.toLowerCase()).not.toContain("handoff to the team leader");
    expect(usersBeforeCard(recruit)).toBe(usersBeforeCard(buyer));
    expect(usersBeforeCard(buyer)).toBe(4);

    const fairText = fair.turns.map((turn) => turn.text).join("\n");
    expect(fairText).toContain("census.gov");
    expect(fairText).toContain("local police department");
    expect(fairText).toContain("NJ School Performance Reports");
    expect(fair.turns.filter((turn) => turn.speaker === "Assistant").at(-1)?.text).toBe(REPLIES.commute);
    expect(fairText.toLowerCase()).not.toContain("all within a reasonable commute");

    const cashText = cash.turns.map((turn) => turn.text).join("\n").toLowerCase();
    expect(cash.turns[2].text).toBe(REPLIES.cash);
    expect(cashText).not.toContain("rent to own");
    expect(cashText).not.toContain("lease option");
    expect(cash.turns.filter((turn) => turn.speaker === "Assistant").at(-1)?.text.includes("?")).toBe(false);

    for (const transcript of transcripts) {
      for (const turn of transcript.turns.filter((item) => item.speaker === "Assistant")) {
        expect(hasDisallowedDash(turn.text), turn.text).toBe(false);
        expect(turn.text.split("?").length - 1, turn.text).toBeLessThanOrEqual(1);
      }
    }
  });
});
