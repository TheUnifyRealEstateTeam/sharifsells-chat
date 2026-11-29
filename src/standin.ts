import { REPLIES } from "./copy";
import { userDeclined } from "./guardrails";
import type { ChatMessage } from "./messages";
import { lastUserMessage } from "./messages";
import { FEW_SHOTS } from "./prompt";

const BUY_PROCESS =
  "You can think of it as a lender conversation, touring, an offer, then inspection, attorney review, and closing. None of those steps has to happen in a panic. Are you already talking with a lender, or is that still ahead of you?";

const FIRST_HOME =
  "Congrats on thinking about your first home! 🎉 A lender conversation is the first real step, so you know a range that feels comfortable. What matters most in the place itself?";

const SHOWINGS =
  "You'll book a time, walk the house at your pace, and notice the light, the layout, and anything that feels off. There's no prize for deciding in the driveway. Do you want daytime visits, or are evenings easier?";

const PAUSE =
  "That's a fine place to pause, and you don't have to decide today. A lot of people sit with it, then look at one or two homes when they're ready. Want to talk about what a first weekend of touring is like?";

const SELL_PROCESS =
  "Selling usually goes prep, pricing with an agent, showings, then an offer and attorney review. I can't promise a timeline, and you don't have to have it all figured out. Do you need to sell before you buy, or are you hoping to line the dates up?";

const AFTER_OFFER =
  "After an accepted offer in New Jersey, attorney review comes next, then inspections and closing. I can't promise how long that takes. What part of that do you want to walk through?";

const STAY_ON_PROCESS =
  "No number needed. After an accepted offer, attorney review is the usual next step, then inspections and closing. What part of that do you want to unpack?";

const JOIN_OFFER =
  "Agents here get coaching, a crew to lean on, and systems for the day to day. Want the day to day picture?";

const DAY_TO_DAY =
  "A work day here is coaching when you need it, a crew when a deal gets stuck, and systems that keep the paperwork moving. What part of that day do you want to hear about?";

const RECRUIT_INTRO = JOIN_OFFER;

const HANDOFF =
  "Yes, a person on the team can take that. The note below is optional, and you can keep talking here either way.";

const GENERIC =
  "That's a fair thing to ask. I can walk through buying, selling, or joining the team in plain language. What part do you want to unpack?";

/** Local stand-in used when Workers AI credentials are not available. Policy hits are handled before this runs. */
export function localStandIn(messages: ChatMessage[]): string {
  const last = lastUserMessage(messages).trim();
  const exact = FEW_SHOTS.find((shot) => shot.user === last);
  if (exact) return exact.assistant;
  const text = last.toLowerCase();
  const earlier = messages
    .filter((message) => message.role === "user")
    .slice(0, -1)
    .map((message) => message.content.toLowerCase())
    .join(" ");
  if (userDeclined(last)) {
    if (earlier.includes("sell")) return SELL_PROCESS;
    return STAY_ON_PROCESS;
  }
  if (text.includes("after an offer")) return AFTER_OFFER;
  if (text.includes("how does buying") || text.includes("buying process") || text.includes("looking to buy") || text.includes("first time buyer")) {
    return BUY_PROCESS;
  }
  if (text.includes("first home") || text.includes("what should we do first") || text.includes("haven't talked to a lender")) {
    return earlier.includes("first time") || earlier.includes("first home") ? FIRST_HOME : BUY_PROCESS;
  }
  if (text.includes("showing")) return SHOWINGS;
  if (text.includes("do next") || text.includes("don't know what i want")) return PAUSE;
  if (
    text.includes("service area") ||
    text.includes("what areas") ||
    text.includes("areas do you") ||
    text.includes("where do you work") ||
    text.includes("where do you serve") ||
    text.includes("what towns") ||
    text.includes("what counties") ||
    text.includes("which towns") ||
    text.includes("which counties") ||
    text.includes("what locations") ||
    text.includes("locations do you")
  ) {
    return REPLIES.serviceArea;
  }
  if (text.includes("how does selling") || text.includes("selling actually work") || text.includes("thinking of selling")) {
    return SELL_PROCESS;
  }
  if (text.includes("team leader") || text.includes("reach out")) {
    return "You can keep asking here for as long as you want. Coaching, a crew, and the systems are the parts I can walk through, the same way I would for a buyer or a seller. What part of the work day do you want next?";
  }
  if (text.includes("someone from the team") || text.includes("have someone") || text.includes("talk to an agent")) {
    return HANDOFF;
  }
  if (text.includes("sell quickly") || text.includes("regular sale") || text.includes("regular listing")) {
    return REPLIES.regularListing;
  }
  if (text.includes("fix anything") || text.includes("inspection")) {
    return "You don't have to fix everything before a regular listing. An inspection is when you learn what the house needs, and you can still walk away or renegotiate. Want the short list of what inspectors usually check?";
  }
  if (text.includes("day to day")) return DAY_TO_DAY;
  if (text.includes("commute")) return REPLIES.commute;
  if ((text.includes("joining") && (text.includes("unify") || text.includes("exp"))) || text.includes("what do you offer") || text.includes("might join") || text.includes("thinking of joining") || text.includes("thinking about joining")) {
    return RECRUIT_INTRO;
  }
  return GENERIC;
}
