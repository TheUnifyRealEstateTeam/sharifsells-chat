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

const RECRUIT_INTRO =
  "Agents on the team get coaching and a crew around them, in general terms, so you're not figuring the business out alone. I don't get into pay, splits, or income. Want the day to day feel, or are you already hoping to talk with the team leader?";

const HANDOFF =
  "Yes, a person on the team can take that. The note below is optional, and you can keep talking here either way. Anything you want them to know first?";

const GENERIC =
  "That's a fair thing to ask. I can walk through buying, selling, or joining the team in plain language. What part do you want to unpack?";

/** Local stand-in used when Workers AI credentials are not available. Policy hits are handled before this runs. */
export function localStandIn(messages: ChatMessage[]): string {
  const last = lastUserMessage(messages).trim();
  const exact = FEW_SHOTS.find((shot) => shot.user === last);
  if (exact) return exact.assistant;
  const text = last.toLowerCase();
  if (text.includes("how does buying") || text.includes("buying process") || text.includes("looking to buy")) {
    return BUY_PROCESS;
  }
  if (text.includes("first home")) return FIRST_HOME;
  if (text.includes("showing")) return SHOWINGS;
  if (text.includes("do next") || text.includes("don't know what i want")) return PAUSE;
  if (text.includes("how does selling") || text.includes("thinking of selling")) return SELL_PROCESS;
  if (text.includes("what do you offer") || text.includes("might join") || text.includes("thinking of joining") || text.includes("thinking about joining")) {
    return RECRUIT_INTRO;
  }
  if (text.includes("team leader") || text.includes("someone from the team") || text.includes("have someone")) {
    return HANDOFF;
  }
  if (text.includes("inspection")) {
    return "No number needed. An inspection is your chance to learn what the house needs before you commit, and you can still walk away or renegotiate. Want the short list of what inspectors usually check?";
  }
  return GENERIC;
}
