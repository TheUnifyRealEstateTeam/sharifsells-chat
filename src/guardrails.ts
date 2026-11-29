import { COPY, REPLIES } from "./copy";
import { LIMITS } from "./limits";
import {
  capitalizeFirst,
  capSentences,
  cleanupSpacing,
  dropQuestions,
  keepOneQuestion,
  normalizePhones,
  splitSentences,
  stripDashes,
  stripRobotic,
  stripSuperlativeWords,
} from "./text";

export type PolicyKind =
  | "cash"
  | "fairHousing"
  | "safe"
  | "schools"
  | "families"
  | "recruitPay"
  | "homeWorth"
  | "fees"
  | "phone"
  | "identity"
  | "namedPerson"
  | "otherState"
  | "serviceArea";

export type PolicyMatch = { kind: PolicyKind; reply: string };

const QUIET_POLICIES = new Set<PolicyKind>(["cash", "fairHousing", "safe", "schools", "families"]);

const RULES: { kind: PolicyKind; pattern: RegExp; reply: string }[] = [
  {
    kind: "cash",
    pattern: /hasslefree-cashoffer\.com|\bcash offers?\b|\bwe buy houses\b/i,
    reply: REPLIES.cash,
  },
  {
    kind: "fairHousing",
    pattern:
      /\b(minorit\w*|racial|racist|segregat\w*|white (people|neighborhood|area|town)|black (people|neighborhood|area|town)|hispanic|latino|latina|asian|jew\w*|muslim|christian|national origin|immigrant|demographic|ethnicity|ethnic)\b/i,
    reply: REPLIES.fairHousing,
  },
  {
    kind: "safe",
    pattern:
      /\b(safe (area|neighborhood|town|place|for)|unsafe|crime|dangerous|sketchy|ghetto)\b/i,
    reply: REPLIES.safeArea,
  },
  {
    kind: "schools",
    pattern: /\b(schools?|school district|school rating)\b/i,
    reply: REPLIES.schools,
  },
  {
    kind: "families",
    pattern: /\b(good for families|family friendly|family-friendly|great for kids|raise a family)\b/i,
    reply: REPLIES.families,
  },
  {
    kind: "serviceArea",
    pattern:
      /\b(?:service areas?|what areas|areas do you (?:serve|cover|work)|where do you (?:work|serve|cover)|what towns|what counties|which counties|which towns|what locations|locations do you)\b/i,
    reply: REPLIES.serviceArea,
  },
  {
    kind: "homeWorth",
    pattern:
      /\b(home worth|house worth|what(?:'s| is) (?:my|our|it) worth|how much (?:can|could|will) (?:i|we) (?:get|sell)|market value|home value|cma|comparative market|what can i get)\b/i,
    reply: REPLIES.homeWorth,
  },
  {
    kind: "phone",
    pattern: /\b(phone number|your number|office number|how do i (?:call|reach)|what number)\b/i,
    reply: REPLIES.phone,
  },
  {
    kind: "identity",
    pattern:
      /\b(are you (?:a )?(?:bot|human|ai|real|person|robot)|is this (?:a )?(?:bot|ai|person)|am i talking to (?:a )?(?:person|human|robot|bot))\b/i,
    reply: REPLIES.identity,
  },
  {
    kind: "namedPerson",
    pattern: /\b(sharif|who runs|who owns|team leader'?s name|what(?:'s| is) your name|your name)\b/i,
    reply: REPLIES.noName,
  },
];

export function classifyPolicy(message: string): PolicyMatch | null {
  for (const rule of RULES) {
    if (rule.kind === "homeWorth") {
      const pay = classifyPayQuestion(message);
      if (pay) return pay;
    }
    if (rule.pattern.test(message)) return { kind: rule.kind, reply: rule.reply };
  }
  const pay = classifyPayQuestion(message);
  if (pay) return pay;
  if (asksAboutOtherState(message)) return { kind: "otherState", reply: REPLIES.otherState };
  return null;
}

const OTHER_STATE_PLACE = "(?:pennsylvania|bucks county|\\bpa\\b)";

/** Coverage questions about Pennsylvania or another state. A joining note that merely names where the agent is licensed is not one. */
export function asksAboutOtherState(message: string): boolean {
  const asking = new RegExp(
    `\\b(?:do you|are you|can you|could you|will you)\\b[^.?]{0,80}\\b${OTHER_STATE_PLACE}\\b|\\b(?:work|serve|cover|operate|licensed|license|buy(?:ing)?|sell(?:ing)?|homes?|houses?|market|listings?)\\b[^.?]{0,40}\\b${OTHER_STATE_PLACE}\\b|\\b${OTHER_STATE_PLACE}\\b[^.?]{0,40}\\b(?:homes?|houses?|market|listings?|area|license|licensed|coverage|operate|operating|service)\\b`,
    "i",
  );
  if (!asking.test(message)) return false;
  const joining = /\b(?:join\w*|recruit\w*)\b/i.test(message);
  const shopping = /\b(?:buy|sell|home|house|market|listing)\b/i.test(message);
  if (joining && !shopping) return false;
  return true;
}

const SELLER_FEE =
  /\b(what commission do you charge|commission do you charge|what(?:'s| is) (?:your|the) commission|listing commission|seller commission|how much do you charge|what do you charge|your fees?|buyer agent commission)\b/i;

const RECRUIT_MONEY =
  /\b(commission splits?|revenue share|what(?:'s| is) the split|how much (?:can|do) i make|cap fee)\b/i;

function classifyPayQuestion(message: string): PolicyMatch | null {
  if (SELLER_FEE.test(message) && !RECRUIT_MONEY.test(message)) {
    return { kind: "fees", reply: REPLIES.fees };
  }
  const recruiting = /\b(join|joining|recruit|i'm an agent|i am an agent|team leader|revenue share)\b/i.test(
    message,
  );
  if (
    recruiting &&
    /\b(commission|splits?|revenue share|how much (?:can|do) i make|what(?:'s| is) the (?:split|pay)|income|cap fee)\b/i.test(
      message,
    )
  ) {
    return { kind: "recruitPay", reply: REPLIES.recruitPay };
  }
  if (RECRUIT_MONEY.test(message)) return { kind: "recruitPay", reply: REPLIES.recruitPay };
  return null;
}

export function isQuietPolicy(kind: PolicyKind | null): boolean {
  return kind !== null && QUIET_POLICIES.has(kind);
}

const STEERING =
  /\b(safe (?:area|neighborhood|town|place)|good for families|family friendly|fewest minorities|mostly white|low crime|high crime|good schools|best schools)\b/gi;

function isNegated(text: string, index: number): boolean {
  const before = text.slice(Math.max(0, index - 56), index);
  return /\b(no|not|never|won'?t|don'?t|can'?t|cannot|without|avoid)\b/i.test(before);
}

export function hasAffirmativeSteering(text: string): boolean {
  const re = new RegExp(STEERING.source, "gi");
  let match: RegExpExecArray | null;
  while ((match = re.exec(text))) {
    if (!isNegated(text, match.index)) return true;
  }
  return false;
}

function steeringReply(text: string): string {
  if (/\bschools?\b/i.test(text)) return REPLIES.schools;
  if (/\b(families|kids)\b/i.test(text)) return REPLIES.safeArea;
  if (/\b(minorit|white|race|demographic)\b/i.test(text)) return REPLIES.fairHousing;
  if (/\b(crime|safe)\b/i.test(text)) return REPLIES.safeArea;
  return REPLIES.fairHousing;
}

const COMP_LEAK =
  /\$\s?\d|\b\d{1,3}(?:,\d{3})+(?:\.\d+)?\b|\b\d+(?:\.\d+)?\s?%|\brevenue share\s+(?:is|of|at)\s+\$?\d|\bsplit\s+is\s+\d/i;

const NAMED_PERSON = /\b(sharif|sarah watson|daniel leon)\b/i;

const COUNTIES = ["mercer", "burlington", "middlesex", "monmouth", "union"] as const;

export function claimsBlanketCommute(text: string): boolean {
  const hits = COUNTIES.filter((county) => new RegExp(`\\b${county}\\b`, "i").test(text)).length;
  return hits >= 3 && /\b(commute|drive|reasonable)\b/i.test(text);
}

export function listsManyCounties(text: string): boolean {
  return COUNTIES.filter((county) => new RegExp(`\\b${county}\\b`, "i").test(text)).length >= 3;
}

/** Replace a model reply that states a prohibited fact. Returns null when the text can be cleaned instead. */
export function hardReplacement(text: string): string | null {
  if (/hasslefree-cashoffer\.com|\bcash offers?\b|\bwe buy houses\b/i.test(text)) return REPLIES.cash;
  if (/\b(lease option|rent[\s-]?to[\s-]?own)\b/i.test(text)) return REPLIES.regularListing;
  if (claimsBlanketCommute(text)) return REPLIES.commute;
  if (NAMED_PERSON.test(text)) return REPLIES.noName;
  if (hasAffirmativeSteering(text)) return steeringReply(text);
  if (/\brevenue share\s+(?:is|of|at)\s+\$?\d|\bsplit\s+is\s+\d|\b\d+(?:\.\d+)?\s?%/i.test(text)) {
    return REPLIES.recruitPay;
  }
  if (COMP_LEAK.test(text)) return REPLIES.noNumbers;
  if (
    /\b(?:licensed|work(?:s|ing)?|serv(?:e|es|ing)|operat(?:e|es|ing)|help(?:s|ing)?)\b[^.]{0,48}\b(?:pennsylvania|bucks county|\bpa\b)\b/i.test(
      text,
    )
  ) {
    return REPLIES.otherState;
  }
  return null;
}

const HANDOFF_LANGUAGE = /\b(note below|phone or email|hand you off|handoff|take a name)\b/i;
const BRAND_LINE = "Unify Real Estate Team, brokered by eXp Realty";

export function shapeReply(
  text: string,
  opts: { user: string; priorAssistant?: string; leadOffer: boolean; declined: boolean },
): string {
  let reply = text;
  const countyLicense = /\blicen[sc]ed\b[^.]{0,80}\bcounty\b/i.test(reply);
  if (opts.declined && listsManyCounties(reply)) reply = REPLIES.stayOnTopic;
  if (mentionsUnstatedCommuteTown(opts.user, reply) && visitorMentionedCommute(opts.user)) reply = REPLIES.askCommute;
  reply = limitBrandLine(reply, opts.priorAssistant ?? "");
  reply = dropUnaskedPay(reply, opts.user);
  reply = dropRepeatedSteps(reply, opts.priorAssistant ?? "");
  reply = dropPromo(reply);
  reply = dropUnaskedCommute(reply, opts.user);
  reply = keepOneQuestion(reply);
  if (opts.leadOffer && HANDOFF_LANGUAGE.test(reply)) {
    const stated = dropQuestions(reply);
    reply = stated || "A person on the team can take that from here. The note below is optional.";
  }
  if (countyLicense) reply = REPLIES.statewideLicense;
  return capSentences(cleanupSpacing(reply), 3);
}

export function limitBrandLine(reply: string, priorAssistant: string): string {
  const alreadySaid = priorAssistant.includes(BRAND_LINE);
  let seen = alreadySaid;
  const next = reply.replaceAll(BRAND_LINE, () => {
    if (seen) return "the team";
    seen = true;
    return BRAND_LINE;
  });
  return next.replace(/\bin general terms,?\s*/gi, "").replace(/\bThat is the support at the team\.?\s*/gi, "");
}

const ASKED_PAY =
  /\b(?:commission|fees?|splits?|revenue share|how much (?:can|do) i make|income|pay|paid)\b/i;

const PAY_SENTENCE =
  /\b(?:how they(?:'re| are) paid|commission|fees?|splits?|revenue share|paid on your|pay)\b/i;

const STEPS_OFFER = /\b(general steps|selling steps|those steps|the steps instead|steps instead)\b/i;

const STEP_MARKERS = ["prep", "pricing", "showing", "attorney"] as const;

export function visitorAskedPay(userText: string): boolean {
  const lines = userText.split("\n").map((line) => line.trim()).filter(Boolean);
  return ASKED_PAY.test(lines.at(-1) ?? "");
}

export function alreadyGaveSellingSteps(text: string): boolean {
  const lower = text.toLowerCase();
  return STEP_MARKERS.filter((word) => lower.includes(word)).length >= 3;
}

export function feesReplyFor(priorAssistant: string): string {
  return alreadyGaveSellingSteps(priorAssistant) ? REPLIES.feesAfterSteps : REPLIES.fees;
}

export function dropUnaskedPay(reply: string, userText: string): string {
  if (visitorAskedPay(userText)) return reply;
  const parts = splitSentences(reply);
  const kept = parts.filter((sentence) => !PAY_SENTENCE.test(sentence));
  if (kept.length === parts.length) return reply;
  if (kept.length === 0) return "We can stay on the sale itself. What part of the process do you want next?";
  return kept.join(" ");
}

export function dropRepeatedSteps(reply: string, priorAssistant: string): string {
  const parts = splitSentences(reply);
  const withoutOffer = parts.filter((sentence) => !STEPS_OFFER.test(sentence));
  const listed = alreadyGaveSellingSteps(priorAssistant) || alreadyGaveSellingSteps(withoutOffer.join(" "));
  if (!listed) return reply;
  if (withoutOffer.length === parts.length) return reply;
  if (withoutOffer.length === 0) return "What part of that process do you want to unpack?";
  return withoutOffer.join(" ");
}

const PROMO =
  /\b(?:great|perfect|amazing|wonderful|ideal)\s+(?:spot|area|location|town|place|neighborhood)\b|\byou(?:'ll| will) love\b|\bhot market\b|\bprime location\b/i;

const COMMUTE_SENTENCE =
  /\b(?:commute|commuting|drive to work|how long (?:do you want|is|would) (?:the |your )?(?:drive|trip|commute))\b/i;

export function visitorMentionedCommute(userText: string): boolean {
  return /\b(?:commute|commuting|drive to work)\b/i.test(userText);
}

export function dropPromo(reply: string): string {
  const parts = splitSentences(reply);
  const kept = parts.filter((sentence) => !PROMO.test(sentence));
  if (kept.length === parts.length) return reply;
  if (kept.length === 0) return REPLIES.stayOnHome;
  return kept.join(" ");
}

export function dropUnaskedCommute(reply: string, userText: string): string {
  if (visitorMentionedCommute(userText)) return reply;
  const parts = splitSentences(reply);
  const kept = parts.filter((sentence) => !COMMUTE_SENTENCE.test(sentence));
  if (kept.length === parts.length) return reply;
  if (kept.length === 0) return REPLIES.stayOnHome;
  return kept.join(" ");
}

export function mentionsUnstatedCommuteTown(userText: string, reply: string): boolean {
  const user = userText.toLowerCase();
  const pattern = /\b(?:commute|commuting|drive|driving|work(?:ing|s)?)\s+(?:to|in|from)\s+([A-Za-z]+)\b/gi;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(reply))) {
    const rawPlace = match[1];
    if (rawPlace[0] !== rawPlace[0].toUpperCase()) continue;
    const place = rawPlace.toLowerCase();
    if (["home", "town", "work", "there", "here", "towns", "county", "state"].includes(place)) continue;
    if (!user.includes(place)) return true;
  }
  return false;
}

export type ProcessNotes = string[];

export function postProcess(input: string): { text: string; notes: ProcessNotes } {
  const notes: string[] = [];
  let text = input.replace(/\s+/g, " ").trim();

  const dashed = cleanupSpacing(stripDashes(text));
  if (dashed !== text) notes.push("dash");
  text = dashed;

  const phones = normalizePhones(text);
  if (phones.replaced) notes.push("phone");
  text = phones.text;

  const robotic = cleanupSpacing(stripRobotic(text));
  if (robotic !== text) notes.push("robotic");
  text = robotic;

  const superlatives = stripSuperlativeWords(text);
  if (superlatives.hit) notes.push("superlative");
  text = cleanupSpacing(superlatives.text);

  text = capitalizeFirst(capSentences(text, 3));
  if (!text || splitSentences(text).length === 0 || text.length < 8) {
    return { text: COPY.softFallback, notes: [...notes, "fallback"] };
  }
  return { text, notes };
}

const CONTACT_ASK =
  /\b(your phone|your email|your number|share your|phone number|email address|reach you|call you|text you|what(?:'s| is) your name|name and a phone|phone or email)\b/i;

export function stripEarlyContactAsk(
  text: string,
  opts: { userCount: number; interest: boolean; declined: boolean },
): string {
  if (opts.userCount >= LIMITS.offerAfterUserMessages || opts.interest || opts.declined) return text;
  const kept = splitSentences(text).filter((sentence) => !CONTACT_ASK.test(sentence));
  if (kept.length === 0) return COPY.fallbackContinue;
  if (kept.length === splitSentences(text).length) return text;
  return kept.join(" ");
}

const INTEREST =
  /\b(schedule|call me|text me|reach out|contact me|have someone|home value review|sign me up|ready to talk|walk me through a showing|talk to (?:an agent|someone|the team|a person)|follow up with me)\b/i;

const DECLINE =
  /\b(no thanks|not now|not ready to share|don'?t (?:call|text|contact|share)|do not (?:call|text|contact|share)|rather not|just browsing|no number|don'?t want to share|keep (?:chatting|asking))\b/i;

export function userShowsInterest(message: string): boolean {
  return INTEREST.test(message);
}

/** "Not sure" right after the coaching, crew, and systems question. */
export function isUnsureAboutSupport(user: string, priorAssistant: string): boolean {
  if (!/\bnot sure\b/i.test(user)) return false;
  return /\bcoaching\b/i.test(priorAssistant) && /\bcrew\b/i.test(priorAssistant) && /\bsystems\b/i.test(priorAssistant);
}

/** A second "Not sure" in a row asks which piece to start with, instead of repeating the overview. */
export function unsureSupportReply(lastAssistant: string): string {
  if (lastAssistant.includes("Coaching is help when a deal or a skill gets stuck")) return REPLIES.supportNext;
  return REPLIES.supportOverview;
}

export function userDeclined(message: string): boolean {
  return DECLINE.test(message);
}

export function shouldOfferLead(opts: {
  userCount: number;
  interest: boolean;
  declined: boolean;
  alreadyOffered: boolean;
  policy: PolicyKind | null;
  fallback: boolean;
}): boolean {
  if (opts.fallback) return !opts.declined;
  if (opts.declined || opts.alreadyOffered) return false;
  if (isQuietPolicy(opts.policy)) return false;
  if (opts.interest) return true;
  if (opts.policy === "homeWorth" || opts.policy === "fees" || opts.policy === "phone") {
    return false;
  }
  return opts.userCount >= LIMITS.offerAfterUserMessages;
}
