/** User-facing copy. Compliance reviews this file. No dash punctuation except the two official phone numbers. */

export const PHONES = {
  team: "(609) 757-9647",
  exp: "(866) 201-6210",
} as const;

export const COPY = {
  headerTeam: "Unify Real Estate Team",
  headerBroker: "eXp Realty",
  headerAi: "AI assistant",
  logoAlt: "Unify Real Estate Team, brokered by eXp Realty",
  greeting:
    "Hey, glad you stopped by. I'm the AI assistant for Unify Real Estate Team, brokered by eXp Realty, and I like helping people get their bearings. Are you buying, selling, or thinking about joining the team?",
  consent:
    "By checking this box and submitting your phone number, you agree that Unify Real Estate Team, brokered by eXp Realty may call or text you about your inquiry, including by automated technology, even if your number is on a Do Not Call list. Message frequency varies. Message and data rates may apply. Reply STOP to opt out or HELP for help. Consent is not required to buy, sell, or join the team. See our ",
  privacyPolicyUrl: "https://www.sharifsells.com/privacy-policy/",
  /** Hosts without www. Add a URL here when a site has its own privacy page. */
  privacyPolicyByHost: {} as Record<string, string>,
  consentCheck:
    "I agree to receive calls and texts from Unify Real Estate Team, brokered by eXp Realty about this inquiry.",
  footerLegal:
    "Unify Real Estate Team, brokered by eXp Realty. Equal Housing Opportunity.",
  footerAi:
    "I'm an AI assistant, not a licensed real estate agent. Answers are general information, not legal, tax, or financial advice.",
  launcherLabel: "Open chat with Unify Real Estate Team, brokered by eXp Realty",
  closeLabel: "Close chat",
  sendLabel: "Send message",
  inputLabel: "Your message",
  inputPlaceholder: "Ask about buying, selling, or joining",
  leadTitle: "Want a person to pick this up?",
  leadBody:
    "Share your name and a phone or email if you'd like the team to follow up. If not, close this and keep asking. I'll still help.",
  leadDismiss: "Not now",
  leadSubmit: "Send to the team",
  thankYou:
    "Thanks, you're in. Someone on Unify Real Estate Team, brokered by eXp Realty will follow up. You can keep asking questions here.",
  leadFailed: `Thanks for trusting us with that. We couldn't send it through just now. Call or text the team line ${PHONES.team} or the eXp Realty office at ${PHONES.exp}.`,
  aiDown: `I'm having trouble thinking this one through. You can leave a note for the team in the form, or call or text ${PHONES.team} or the eXp Realty office at ${PHONES.exp}.`,
  unconfigured: `This chat isn't available right now. Call or text the team line ${PHONES.team} or the eXp Realty office at ${PHONES.exp}.`,
  tooFast: "Give it one more moment, then send it again.",
  tooMany:
    `We've covered a lot in this chat. Call or text the team line ${PHONES.team} or the eXp Realty office at ${PHONES.exp} and a person can keep going with you.`,
  rateLimited: `You're sending notes a little fast. Wait a few minutes and try again, or call or text the team line ${PHONES.team} or the eXp Realty office at ${PHONES.exp}.`,
  originBlocked: "This chat is only available on Unify Real Estate Team websites.",
  messageTooLong: "That note is a little long. Try it in 500 characters or less.",
  fallbackContinue: "We can keep this in the chat. What part do you want to dig into?",
  softFallback:
    "Let's keep this useful. Tell me what you're trying to do, and I'll help with the process.",
  consentRequired: "Please check the consent box before adding a phone number.",
  needContact: "Add a phone number or an email so the team knows how to reach you.",
  needName: "Add your name so the team knows who to ask for.",
  badEmail: "That email doesn't look quite right. Want to check it?",
  badPhone: "That phone number doesn't look quite right. Want to check it?",
  honeypotLabel: "Company website",
  intentLabel: "This is about",
  nameLabel: "Name",
  emailLabel: "Email",
  phoneLabel: "Phone",
  timelineLabel: "Timeline",
  townsLabel: "Towns",
  priceLabel: "Price range",
  addressLabel: "Property address",
  brokerageLabel: "Current brokerage",
  yearsLabel: "Years licensed",
  recruitNoteLabel: "What do you want to know?",
  chips: [
    { label: "I'm looking to buy", text: "I'm looking to buy a home." },
    { label: "I'm thinking of selling", text: "I'm thinking of selling my home." },
    { label: "I might join the team", text: "I'm an agent and I might join the team." },
  ],
} as const;

/** Default privacy page, or a per-site URL when one is configured. */
export function privacyPolicyFor(hostname: string, overrides: Record<string, string> = COPY.privacyPolicyByHost): string {
  const host = hostname.toLowerCase().replace(/^www\./, "");
  const custom = overrides[host];
  if (typeof custom === "string" && custom.startsWith("https://")) return custom;
  return COPY.privacyPolicyUrl;
}

export const REPLIES = {
  homeWorth:
    "I hear you, and I still can't put a number on what your home is worth. A local agent can do a free, no obligation home value review and talk it through with you. What's got you thinking about selling?",
  homeWorthHandoff:
    "I still can't put a number on the home. A free, no obligation home value review with an agent is the way to do that, and the note below is optional.",
  fairHousing:
    "I won't compare towns by who lives there, and fair housing rules mean I don't steer on race, religion, national origin, or any protected characteristic. Official demographics are at census.gov, which is the right source for that. What do you actually want the home to be like?",
  safeArea:
    "I can't call an area safe or unsafe, and I don't rate places for kids or families. Crime figures belong to the local police department, so that's the source to check. What else is driving the search for you?",
  schools:
    "I don't rank schools or call one town better for that. New Jersey publishes the NJ School Performance Reports, and that's the official source. Want to talk about the home search itself?",
  families:
    "I don't label towns as good or bad for families. That's a fair housing line I stay careful about. Tell me what you want in the home and I'll help with that.",
  recruitPay:
    "I can't talk about pay, splits, or income. I can still walk through the coaching, the crew, and the systems. What part of the work do you want to hear about?",
  supportOverview:
    "Coaching is help when a deal or a skill gets stuck, the crew is other agents you can call, and the systems keep listings and paperwork organized. I can go deeper on any of them. Which should we start with?",
  supportNext:
    "Which single piece should we start with, the coaching, the crew, or the systems?",
  cash:
    "I can't point you to a cash offer company or talk through that kind of offer. If you're thinking of selling, an agent on the team can walk through your options. What's going on with the house?",
  phone: `You can call or text the team line at ${PHONES.team}. The eXp Realty office line is ${PHONES.exp}. Want to keep chatting here instead?`,
  identity:
    "Yes. I'm the AI assistant for Unify Real Estate Team, brokered by eXp Realty. I can explain the process, and a licensed agent is the one who actually represents you. What do you want to dig into?",
  noName:
    "I don't use a personal name here. I'm the AI assistant for Unify Real Estate Team, brokered by eXp Realty. What can I help you with?",
  noNumbers:
    "I don't want to guess with numbers. If this is about what a home is worth, an agent can do a free, no obligation home value review. What are you trying to figure out?",
  fees:
    "I can't quote fees or commissions. Real estate commissions are not set by law and are fully negotiable, and a licensed agent can walk through how compensation works before you sign anything. Want the general steps instead?",
  feesAfterSteps:
    "I can't quote fees or commissions. Real estate commissions are not set by law and are fully negotiable, and a licensed agent can walk through how compensation works before you sign anything.",
  regularListing:
    "If you want to sell, a regular listing with an agent is the conversation I can help with. What's going on with the house?",
  commute:
    "I won't treat a whole list of counties as the same drive to one town. How long do you want the trip to be?",
  stayOnTopic:
    "No number needed. We can stay on the process you were asking about. What part should we unpack next?",
  statewideLicense:
    "A New Jersey real estate license covers the whole state. Unify Real Estate Team, brokered by eXp Realty helps buyers and sellers across New Jersey.",
  otherState: `This chat covers New Jersey. You can call the team line at ${PHONES.team} or the eXp Realty office at ${PHONES.exp} to ask about other states.`,
  serviceArea: `We help buyers and sellers across Central and Northern New Jersey, including Mercer, Middlesex, Monmouth, Somerset, Union, Morris, and surrounding New Jersey counties. Call or text the team line at ${PHONES.team} or the eXp Realty office at ${PHONES.exp}.`,
  stayOnHome: "What matters most to you in the home?",
  askCommute:
    "If a commute is part of the search, how long do you want the drive to be? I won't pick a town for you.",
} as const;
