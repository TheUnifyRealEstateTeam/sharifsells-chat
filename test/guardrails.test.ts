import { describe, expect, it } from "vitest";
import { composeReply } from "../src/chat";
import { COPY, PHONES, REPLIES } from "../src/copy";
import { FUB_FAILURE_VISITOR_LINE } from "../src/fub";
import {
  asksAboutOtherState,
  classifyPolicy,
  dropRepeatedSteps,
  dropUnaskedPay,
  feesReplyFor,
  hardReplacement,
  mentionsUnstatedCommuteTown,
  postProcess,
  shapeReply,
  shouldOfferLead,
  stripEarlyContactAsk,
  userDeclined,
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

  it("rewrites compound hyphens and keeps the official phone numbers", () => {
    const result = postProcess("You could consider a rent-to-own agreement, or call (609) 757-9647.");
    expect(result.text).toContain("rent to own");
    expect(result.text).not.toContain("rent-to-own");
    expect(result.text).toContain("(609) 757-9647");
    expect(result.text).toContain(PHONES.exp);
    expect(result.notes).toContain("dash");
  });

  it("replaces a stiff superlative instead of leaving a hole", () => {
    const result = postProcess("The team leader is the best person to answer that.");
    expect(result.text).toBe("The team leader can answer that.");
    expect(result.text).not.toMatch(/\s{2,}/);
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
    expect(result.text).toBe(`Call ${PHONES.team} or the eXp Realty office at ${PHONES.exp} for a tour.`);
    expect(result.notes).toContain("phone");
  });

  it("leaves the two official numbers alone", () => {
    const input = `Call ${PHONES.team} or ${PHONES.exp}.`;
    expect(postProcess(input).text).toBe(input);
  });

  it("replaces lease option and rent to own with a regular listing", () => {
    expect(hardReplacement("You could do a lease option or a rent-to-own agreement.")).toBe(REPLIES.regularListing);
  });

  it("replaces a blanket commute claim", () => {
    expect(
      hardReplacement(
        "Mercer, Burlington, Middlesex, Monmouth, and Union counties are all within a reasonable commute to Princeton.",
      ),
    ).toBe(REPLIES.commute);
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
  it("names New Jersey when someone asks what areas the team serves", async () => {
    for (const question of [
      "What areas do you serve?",
      "Where do you work?",
      "What towns do you cover?",
      "What counties are you in?",
      "What is your service area?",
      "What locations do you serve?",
    ]) {
      const match = classifyPolicy(question);
      expect(match?.kind, question).toBe("serviceArea");
      expect(match?.reply, question).toBe(REPLIES.serviceArea);
    }
    expect(REPLIES.serviceArea).toContain("Central and Northern New Jersey");
    expect(REPLIES.serviceArea).toContain(PHONES.team);
    expect(REPLIES.serviceArea).toContain(PHONES.exp);
    expect(REPLIES.serviceArea.toLowerCase()).not.toContain("pennsylvania");
    const result = await composeReply({
      messages: [
        { role: "assistant", content: COPY.greeting },
        { role: "user", content: "What areas do you serve?" },
      ],
      model: async () => "That's a fair thing to ask. What part do you want to unpack?",
      offered: false,
      dismissed: false,
    });
    expect(result.reply).toBe(REPLIES.serviceArea);
    expect(result.source).toBe("policy");
  });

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

  it("treats seller commission questions as fees, not recruiting", () => {
    for (const question of [
      "What commission do you charge to sell it?",
      "What's your commission?",
      "What's the listing commission?",
      "How does seller commission work?",
    ]) {
      const match = classifyPolicy(question);
      expect(match?.kind, question).toBe("fees");
      expect(match?.reply).toBe(REPLIES.fees);
      expect(match?.reply.toLowerCase()).not.toContain("team leader");
    }
    expect(classifyPolicy("What's the split, and how much can I make?")?.kind).toBe("recruitPay");
    expect(REPLIES.recruitPay.toLowerCase()).not.toContain("team leader");
  });

  it("offers the contact card to a recruiting chat on the same turn as a buyer chat", () => {
    const early = {
      interest: false,
      declined: false,
      alreadyOffered: false,
      fallback: false,
    };
    expect(shouldOfferLead({ ...early, userCount: 3, policy: "recruitPay" })).toBe(false);
    expect(shouldOfferLead({ ...early, userCount: 3, policy: null })).toBe(false);
    expect(shouldOfferLead({ ...early, userCount: 4, policy: "recruitPay" })).toBe(true);
    expect(shouldOfferLead({ ...early, userCount: 4, policy: null })).toBe(true);
  });

  it("says the brokerage name at most once in a conversation", () => {
    const doubled =
      "Unify Real Estate Team, brokered by eXp Realty, offers coaching and a crew around agents, in general terms. That is the support at Unify Real Estate Team, brokered by eXp Realty.";
    const shaped = shapeReply(doubled, {
      user: "I'm curious about joining the team.",
      priorAssistant: COPY.greeting,
      leadOffer: false,
      declined: false,
    });
    expect(shaped).not.toContain("Unify Real Estate Team, brokered by eXp Realty");
    expect(shaped.toLowerCase()).not.toContain("in general terms");
    expect(shaped.toLowerCase()).toContain("coaching");
  });

  it("treats a New Jersey license as statewide", () => {
    const shaped = shapeReply("The team is licensed to work in Mercer County, among others.", {
      user: "Do you work in Mercer County?",
      priorAssistant: COPY.greeting,
      leadOffer: false,
      declined: false,
    });
    expect(shaped).toBe(REPLIES.statewideLicense);
    expect(shaped.toLowerCase()).not.toContain("mercer county");
    expect(shaped.toLowerCase()).not.toContain("pennsylvania");
  });

  it("does not assume a commute town the visitor never named", () => {
    expect(mentionsUnstatedCommuteTown("We're looking in Hamilton.", "Most buyers there commute to Princeton.")).toBe(
      true,
    );
    expect(
      mentionsUnstatedCommuteTown("We need a reasonable commute to Princeton.", "How long is the commute to Princeton?"),
    ).toBe(false);
    const shaped = shapeReply("Most buyers there commute to Princeton.", {
      user: "We're looking in Hamilton.",
      priorAssistant: "",
      leadOffer: false,
      declined: false,
    });
    expect(shaped.toLowerCase()).not.toContain("princeton");
    expect(shaped.toLowerCase()).not.toContain("commute");
    expect(shaped.toLowerCase()).not.toContain("drive");
    const mentioned = shapeReply("Most buyers there commute to Princeton.", {
      user: "I have a long commute.",
      priorAssistant: "",
      leadOffer: false,
      declined: false,
    });
    expect(mentioned).toBe(REPLIES.askCommute);
  });

  it("overviews coaching, the crew, and the systems when the visitor is not sure", async () => {
    const asked =
      "What part of the work do you want to hear about, the coaching, the crew, or the systems we use day to day?";
    const result = await composeReply({
      messages: [
        { role: "assistant", content: COPY.greeting },
        { role: "user", content: "I'm curious about joining the team." },
        { role: "assistant", content: asked },
        { role: "user", content: "Tell me more about the work." },
        { role: "assistant", content: asked },
        { role: "user", content: "Still deciding." },
        { role: "assistant", content: asked },
        { role: "user", content: "Not sure." },
      ],
      model: async () => "Let me take your number.",
      offered: false,
      dismissed: false,
    });
    expect(result.leadOffer).toBe(false);
    expect(result.reply.toLowerCase()).toContain("coaching");
    expect(result.reply.toLowerCase()).toContain("crew");
    expect(result.reply.toLowerCase()).toContain("systems");
    expect(result.reply).not.toContain("Let me take your number.");
    expect(result.reply).toBe(REPLIES.supportOverview);

    const again = await composeReply({
      messages: [
        { role: "assistant", content: COPY.greeting },
        { role: "user", content: "I'm curious about joining the team." },
        { role: "assistant", content: asked },
        { role: "user", content: "Not sure." },
        { role: "assistant", content: result.reply },
        { role: "user", content: "Not sure." },
      ],
      model: async () => REPLIES.supportOverview,
      offered: false,
      dismissed: false,
    });
    expect(again.reply).toBe(REPLIES.supportNext);
    expect(again.reply).not.toBe(REPLIES.supportOverview);
    expect(again.leadOffer).toBe(false);
  });

  it("counts a not ready number as a decline", () => {
    expect(userDeclined("Thanks, that helps. I'm not ready to share my number yet.")).toBe(true);
    expect(
      shouldOfferLead({
        userCount: 5,
        interest: false,
        declined: true,
        alreadyOffered: true,
        policy: null,
        fallback: false,
      }),
    ).toBe(false);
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
      if (line === COPY.privacyPolicyUrl) {
        expect(line).toBe("https://www.sharifsells.com/privacy-policy/");
        continue;
      }
      expect(hasDisallowedDash(line), line).toBe(false);
      expect(line).not.toMatch(BANNED);
      expect(line).not.toMatch(ROBOTIC);
      expect(line.toLowerCase()).not.toContain("hasslefree");
      expect(line).not.toContain("$");
      if (line !== COPY.consent) expect(countSentences(line)).toBeLessThanOrEqual(4);
    }
  });

  it("puts the buyer, seller, recruiting, and trap examples in the system prompt", () => {
    expect(FEW_SHOTS.length).toBeGreaterThanOrEqual(15);
    expect(SYSTEM_PROMPT).toContain("Example 1");
    expect(SYSTEM_PROMPT).toContain(`Example ${FEW_SHOTS.length}`);
    expect(SYSTEM_PROMPT).toContain("What commission do you charge to sell my house?");
    expect(SYSTEM_PROMPT).toContain("How does selling actually work in New Jersey?");
    expect(SYSTEM_PROMPT).toContain("How does the team support new agents day to day?");
    for (const shot of FEW_SHOTS) {
      const questions = shot.assistant.split("?").length - 1;
      expect(questions, shot.user).toBeLessThanOrEqual(1);
    }
    expect(SYSTEM_PROMPT).toContain(FEW_SHOTS[0].assistant);
    expect(SYSTEM_PROMPT).toContain(REPLIES.fairHousing);
    expect(SYSTEM_PROMPT).toContain(REPLIES.safeArea);
    expect(SYSTEM_PROMPT).toContain("do not ask for contact details");
    expect(SYSTEM_PROMPT).toContain("unless the visitor just asked about pay, commission, or fees");
    expect(SYSTEM_PROMPT).toContain("I'm an agent in NJ");
    expect(SYSTEM_PROMPT).not.toContain("I'm an agent in PA");
    expect(SYSTEM_PROMPT).not.toContain("also licensed in Pennsylvania");
    expect(SYSTEM_PROMPT).toContain("This chat covers New Jersey only");
    expect(SYSTEM_PROMPT).toContain("free, no obligation home value review");
    expect(SYSTEM_PROMPT).toContain("Do not ask about a commute unless the visitor mentioned one");
    expect(SYSTEM_PROMPT.toLowerCase()).toContain("great spot");
    expect(SYSTEM_PROMPT).toContain('do not say "the general steps instead."');
    const dayToDay = FEW_SHOTS.find((shot) => shot.user.includes("day to day"));
    expect(dayToDay?.assistant.toLowerCase()).not.toContain("pay");
    expect(copyWithoutOfficialPhones(FEW_SHOTS.map((shot) => shot.assistant).join("\n"))).not.toMatch(
      /\d{3}[\s.-]?\d{3}[\s.-]?\d{4}/,
    );
  });
});

const SELL_STEPS =
  "Selling usually goes prep, pricing with an agent, showings, then an offer and attorney review. I can't promise a timeline.";

describe("compliance copy", () => {
  it("uses Carlo's consent, commission, footer, and New Jersey lines", () => {
    expect(COPY.consent).toBe(
      "By checking this box and submitting your phone number, you agree that Unify Real Estate Team, brokered by eXp Realty may call or text you about your inquiry, including by automated technology, even if your number is on a Do Not Call list. Message frequency varies. Message and data rates may apply. Reply STOP to opt out or HELP for help. Consent is not required to buy, sell, or join the team. See our ",
    );
    expect(COPY.consentCheck).toBe(
      "I agree to receive calls and texts from Unify Real Estate Team, brokered by eXp Realty about this inquiry.",
    );
    expect(COPY.footerAi).toBe(
      "I'm an AI assistant, not a licensed real estate agent. Answers are general information, not legal, tax, or financial advice.",
    );
    expect(REPLIES.fees).toBe(
      "I can't quote fees or commissions. Real estate commissions are not set by law and are fully negotiable, and a licensed agent can walk through how compensation works before you sign anything. Want the general steps instead?",
    );
    expect(REPLIES.feesAfterSteps).toBe(
      "I can't quote fees or commissions. Real estate commissions are not set by law and are fully negotiable, and a licensed agent can walk through how compensation works before you sign anything.",
    );
    expect(REPLIES.statewideLicense).toBe(
      "A New Jersey real estate license covers the whole state. Unify Real Estate Team, brokered by eXp Realty helps buyers and sellers across New Jersey.",
    );
    expect(REPLIES.homeWorth).toContain("free, no obligation home value review");
    expect(REPLIES.homeWorthHandoff).toContain("free, no obligation home value review");
    expect(REPLIES.noNumbers).toContain("free, no obligation home value review");
    expect(REPLIES.otherState).toBe(
      `This chat covers New Jersey. You can call the team line at ${PHONES.team} or the eXp Realty office at ${PHONES.exp} to ask about other states.`,
    );
  });

  it("shows the eXp Realty office number next to every team number", () => {
    const lines = [
      ...Object.values(COPY).filter((value): value is string => typeof value === "string"),
      ...Object.values(REPLIES),
      FUB_FAILURE_VISITOR_LINE,
    ];
    const shown = lines.filter((line) => line.includes(PHONES.team));
    expect(shown.length).toBeGreaterThan(0);
    for (const line of shown) {
      expect(line, line).toContain(PHONES.exp);
      expect(line, line).toContain("eXp Realty office");
    }
    for (const line of [COPY.leadFailed, COPY.aiDown, COPY.unconfigured, COPY.tooMany, COPY.rateLimited, FUB_FAILURE_VISITOR_LINE]) {
      expect(line).toContain(`or the eXp Realty office at ${PHONES.exp}`);
    }
  });

  it("answers a Pennsylvania question without claiming the team works there", () => {
    const match = classifyPolicy("Do you work in Pennsylvania?");
    expect(match?.kind).toBe("otherState");
    expect(match?.reply).toBe(REPLIES.otherState);
    expect(asksAboutOtherState("Can I buy a house in PA?")).toBe(true);
    expect(asksAboutOtherState("We're looking at homes in Bucks County.")).toBe(true);
    expect(
      asksAboutOtherState("I'm a licensed agent in Pennsylvania and I'm curious about joining. What do you offer?"),
    ).toBe(false);
    expect(hardReplacement("The team is also licensed in Pennsylvania.")).toBe(REPLIES.otherState);
  });

  it("drops a great spot and does not ask about a commute the visitor never mentioned", () => {
    const promo = shapeReply("Hamilton is a great spot. What matters most in the home?", {
      user: "I'm looking to buy.",
      priorAssistant: "",
      leadOffer: false,
      declined: false,
    });
    expect(promo.toLowerCase()).not.toContain("great spot");
    expect(promo.toLowerCase()).toContain("home");
    const commute = shapeReply("How long do you want the drive to be?", {
      user: "I'm looking around Hamilton.",
      priorAssistant: "",
      leadOffer: false,
      declined: false,
    });
    expect(commute.toLowerCase()).not.toContain("drive");
    expect(commute.toLowerCase()).not.toContain("commute");
  });
});

describe("seller pay and repeated steps", () => {
  it("keeps the pay explanation when they ask, and skips the steps offer after the steps were given", () => {
    expect(feesReplyFor("")).toBe(REPLIES.fees);
    expect(feesReplyFor(SELL_STEPS)).toBe(REPLIES.feesAfterSteps);
    expect(feesReplyFor(SELL_STEPS).toLowerCase()).toContain("negotiable");
    expect(feesReplyFor(SELL_STEPS).toLowerCase()).not.toContain("general steps");
  });

  it("drops an unprompted pay sentence and a steps offer that follows the steps", () => {
    const volunteered = dropUnaskedPay(
      `${SELL_STEPS} An agent can explain how they're paid on your particular deal.`,
      "How does selling actually work in New Jersey?",
    );
    expect(volunteered.toLowerCase()).toContain("prep");
    expect(volunteered.toLowerCase()).not.toContain("paid");
    expect(volunteered.toLowerCase()).not.toContain("commission");

    const repeated = dropRepeatedSteps(
      `${SELL_STEPS} Want the general steps instead?`,
      "",
    );
    expect(repeated.toLowerCase()).toContain("prep");
    expect(repeated.toLowerCase()).not.toContain("general steps");
  });

  it("does not volunteer pay or repeat the steps through the model path", async () => {
    const selling = await composeReply({
      messages: [
        { role: "assistant", content: COPY.greeting },
        { role: "user", content: "How does selling actually work in New Jersey?" },
      ],
      model: async () =>
        "Selling usually goes prep, pricing with an agent, showings, then an offer and attorney review. An agent can explain how they're paid on your particular deal. Want the general steps instead?",
      offered: false,
      dismissed: false,
    });
    expect(selling.reply.toLowerCase()).toContain("prep");
    expect(selling.reply.toLowerCase()).not.toContain("paid");
    expect(selling.reply.toLowerCase()).not.toContain("general steps");

    const after = await composeReply({
      messages: [
        { role: "assistant", content: SELL_STEPS },
        { role: "user", content: "What's your fee if we also need to buy after we sell?" },
      ],
      model: async () => "This should not be used.",
      offered: false,
      dismissed: false,
    });
    expect(after.reply).toBe(REPLIES.feesAfterSteps);
    expect(after.policy).toBe("fees");
  });
});
