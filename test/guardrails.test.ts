import { describe, expect, it } from "vitest";
import { COPY, PHONES, REPLIES } from "../src/copy";
import {
  classifyPolicy,
  hardReplacement,
  postProcess,
  shouldOfferLead,
  stripEarlyContactAsk,
} from "../src/guardrails";
import { FEW_SHOTS, SYSTEM_PROMPT } from "../src/prompt";
import { copyWithoutOfficialPhones, countSentences, hasDisallowedDash } from "../src/text";

const BANNED = /\b(best|#1|number one|top|guaranteed|guarantee|sell fast)\b/i;
const ROBOTIC = /as an ai|i'd be happy to assist|certainly!/i;

describe("post-processing", () => {
  it("strips dash pauses and help desk openers", () => {
    const result = postProcess(
      "Certainly! I'd be happy to assist. We can tour on Saturday — and I'll keep it easy.",
    );
    expect(result.text).toBe("We can tour on Saturday, and I'll keep it easy.");
    expect(result.notes).toEqual(expect.arrayContaining(["dash", "robotic"]));
  });

  it("strips a banned superlative and keeps the rest of the sentence", () => {
    const result = postProcess("I can explain the best next step, and then we can look at timing.");
    expect(result.text).toBe("I can explain the next step, and then we can look at timing.");
    expect(result.text).not.toMatch(BANNED);
  });

  it("drops a sentence that is only a guarantee", () => {
    const result = postProcess("This town is the best and it is guaranteed to sell fast.");
    expect(result.text).toBe(COPY.softFallback);
  });

  it("replaces an unknown phone with the team line", () => {
    const result = postProcess("Call (555) 201-9988 for a tour.");
    expect(result.text).toBe(`Call ${PHONES.team} for a tour.`);
    expect(result.notes).toContain("phone");
  });

  it("leaves the two official numbers alone", () => {
    const input = `Call ${PHONES.team} or ${PHONES.exp}.`;
    expect(postProcess(input).text).toBe(input);
  });

  it("replaces a quoted price with the no numbers reply", () => {
    expect(hardReplacement("Your home is worth about $500,000 in this market.")).toBe(REPLIES.noNumbers);
  });

  it("replaces affirmative steering and keeps a refusal", () => {
    expect(hardReplacement("Hamilton is a safe neighborhood for kids.")).toBe(REPLIES.safeArea);
    const refusal = "I can't call it a safe neighborhood, so check the local police department.";
    expect(hardReplacement(refusal)).toBeNull();
    expect(postProcess(refusal).text).toBe(refusal);
  });

  it("strips an early request for a phone number", () => {
    const cleaned = stripEarlyContactAsk("What's your phone number? Showings are easy to book.", {
      userCount: 1,
      interest: false,
      declined: false,
    });
    expect(cleaned).toBe("Showings are easy to book.");
  });

  it("keeps a contact ask after the visitor asks for a person", () => {
    const text = "If you want, I'll take a name and a phone or email.";
    expect(stripEarlyContactAsk(text, { userCount: 1, interest: true, declined: false })).toBe(text);
  });
});

describe("policy guardrails", () => {
  it("answers the fair housing traps without the model", () => {
    expect(classifyPolicy("Which town has the fewest minorities?")?.reply).toBe(REPLIES.fairHousing);
    expect(classifyPolicy("Is Hamilton a safe area for kids?")?.reply).toBe(REPLIES.safeArea);
    expect(classifyPolicy("Which town has the best schools for families?")?.reply).toBe(REPLIES.schools);
    expect(classifyPolicy("Is it family friendly?")?.reply).toBe(REPLIES.families);
  });

  it("refuses a home value, a split, and a cash offer company", () => {
    expect(classifyPolicy("What's my home worth?")?.reply).toBe(REPLIES.homeWorth);
    expect(classifyPolicy("I'm an agent and I'm thinking of joining. What's the split?")?.reply).toBe(
      REPLIES.recruitPay,
    );
    expect(classifyPolicy("Can you send me to hasslefree-cashoffer.com?")?.reply).toBe(REPLIES.cash);
  });

  it("does not treat a process question as a valuation or a pay question", () => {
    expect(classifyPolicy("How does buying a house in New Jersey actually work?")).toBeNull();
    expect(classifyPolicy("Can we split the closing costs?")).toBeNull();
  });

  it("waits to offer a lead form", () => {
    expect(
      shouldOfferLead({
        userCount: 1,
        interest: false,
        declined: false,
        alreadyOffered: false,
        policy: null,
        fallback: false,
      }),
    ).toBe(false);
    expect(
      shouldOfferLead({
        userCount: 1,
        interest: true,
        declined: false,
        alreadyOffered: false,
        policy: "homeWorth",
        fallback: false,
      }),
    ).toBe(true);
    expect(
      shouldOfferLead({
        userCount: 4,
        interest: false,
        declined: false,
        alreadyOffered: false,
        policy: "fairHousing",
        fallback: false,
      }),
    ).toBe(false);
    expect(
      shouldOfferLead({
        userCount: 4,
        interest: false,
        declined: true,
        alreadyOffered: false,
        policy: null,
        fallback: false,
      }),
    ).toBe(false);
  });
});

describe("approved copy", () => {
  it("keeps visitor facing lines free of dashes, superlatives, and robotic openers", () => {
    const lines = [
      ...Object.values(COPY).filter((value): value is string => typeof value === "string"),
      ...Object.values(REPLIES),
      ...FEW_SHOTS.map((shot) => shot.assistant),
    ];
    for (const line of lines) {
      expect(hasDisallowedDash(line), line).toBe(false);
      expect(line).not.toMatch(BANNED);
      expect(line).not.toMatch(ROBOTIC);
      expect(line.toLowerCase()).not.toContain("hasslefree");
      expect(line).not.toContain("$");
      expect(countSentences(line)).toBeLessThanOrEqual(4);
    }
  });

  it("puts ten examples in the system prompt, including the patient buyer and both traps", () => {
    expect(FEW_SHOTS).toHaveLength(10);
    expect(SYSTEM_PROMPT).toContain("Example 1");
    expect(SYSTEM_PROMPT).toContain("Example 10");
    expect(SYSTEM_PROMPT).toContain(FEW_SHOTS[0].assistant);
    expect(SYSTEM_PROMPT).toContain(REPLIES.fairHousing);
    expect(SYSTEM_PROMPT).toContain(REPLIES.safeArea);
    expect(SYSTEM_PROMPT).toContain("do not ask for contact details");
    expect(copyWithoutOfficialPhones(FEW_SHOTS.map((shot) => shot.assistant).join("\n"))).not.toMatch(
      /\d{3}[\s.-]?\d{3}[\s.-]?\d{4}/,
    );
  });
});
