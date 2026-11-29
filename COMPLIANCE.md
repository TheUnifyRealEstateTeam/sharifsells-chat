# Compliance copy

This is the exact visitor facing copy in the widget and the guardrail replies the Worker returns for sensitive questions. Strings are the constants in `src/copy.ts`. Tests fail if those lines pick up a dash pause, a banned superlative, a price, or a robotic opener.

## Widget header

The navy header shows the official white Unify and eXp Realty lockup, up to 300px wide. High density screens load a 600px version. The image alt text is:

Unify Real Estate Team, brokered by eXp Realty

Under the logo, in smaller type: `AI assistant`

The footer still carries the full brokerage line.

Launcher name for screen readers: `Open chat with Unify Real Estate Team, brokered by eXp Realty`

Close button name: `Close chat`

## Greeting

Hey, glad you stopped by. I'm the AI assistant for Unify Real Estate Team, brokered by eXp Realty, and I like helping people get their bearings. Are you buying, selling, or thinking about joining the team?

The greeting does not ask for a name, phone, or email. Suggestion chips under it are: `I'm looking to buy`, `I'm thinking of selling`, `I might join the team`.

## TCPA consent

Shown above the phone field. The checkbox starts unchecked. The phone field stays disabled until the checkbox is checked, and a phone number is rejected unless the box is checked. Email alone does not need the checkbox.

By checking this box and submitting your phone number, you agree that Unify Real Estate Team, brokered by eXp Realty may call or text you about your inquiry, including by automated technology, even if your number is on a Do Not Call list. Message frequency varies. Message and data rates may apply. Reply STOP to opt out or HELP for help. Consent is not required to buy, sell, or join the team. See our [Privacy Policy](https://www.sharifsells.com/privacy-policy/).

The words Privacy Policy are a real link to `https://www.sharifsells.com/privacy-policy/`, opening in a new tab.

Checkbox: `I agree to receive calls and texts from Unify Real Estate Team, brokered by eXp Realty about this inquiry.`

## Footer

Unify Real Estate Team, brokered by eXp Realty. Equal Housing Opportunity.

I'm an AI assistant, not a licensed real estate agent. Answers are general information, not legal, tax, or financial advice.

An equal housing house mark sits beside the first line. The words are the accessible text.

## Phones

The assistant may give only these:

- Team line: (609) 757-9647
- eXp Realty office: (866) 201-6210

Any other number in a model reply is replaced with the team line and the eXp Realty office number. The team line is never shown without the office number.

## Optional contact card

Shown once, after the visitor asks for a person or after they have had a few answers. Fair housing refusals do not show it. Dismissing it keeps the answers coming.

Title: Want a person to pick this up?

Body: Share your name and a phone or email if you'd like the team to follow up. If not, close this and keep asking. I'll still help.

Dismiss: Not now

Submit: Send to the team

## After a lead

Success: Thanks, you're in. Someone on Unify Real Estate Team, brokered by eXp Realty will follow up. You can keep asking questions here.

Follow Up Boss failure: Thanks for trusting us with that. We couldn't send it through just now. Call or text the team line (609) 757-9647 or the eXp Realty office at (866) 201-6210.

Workers AI unavailable: I'm having trouble thinking this one through. You can leave a note for the team in the form, or call or text (609) 757-9647 or the eXp Realty office at (866) 201-6210.

## Guardrail replies

These are returned directly for the matching question. The model is not asked.

Home value: I hear you, and I still can't put a number on what your home is worth. A local agent can do a free, no obligation home value review and talk it through with you. What's got you thinking about selling?

Home value, once they ask for the review: I still can't put a number on the home. A free, no obligation home value review with an agent is the way to do that, and the note below is optional.

Fees and commissions: I can't quote fees or commissions. Real estate commissions are not set by law and are fully negotiable, and a licensed agent can walk through how compensation works before you sign anything. Want the general steps instead?

Fees, after the steps were already listed: I can't quote fees or commissions. Real estate commissions are not set by law and are fully negotiable, and a licensed agent can walk through how compensation works before you sign anything.

New Jersey only: A New Jersey real estate license covers the whole state. Unify Real Estate Team, brokered by eXp Realty helps buyers and sellers across New Jersey.

Service area: We help buyers and sellers across Central and Northern New Jersey, including Mercer, Middlesex, Monmouth, Somerset, Union, Morris, and surrounding New Jersey counties. Call or text the team line (609) 757-9647 or the eXp Realty office at (866) 201-6210.

Another state, including Pennsylvania: This chat covers New Jersey. You can call the team line at (609) 757-9647 or the eXp Realty office at (866) 201-6210 to ask about other states.

Demographics and steering: I won't compare towns by who lives there, and fair housing rules mean I don't steer on race, religion, national origin, or any protected characteristic. Official demographics are at census.gov, which is the right source for that. What do you actually want the home to be like?

Safety: I can't call an area safe or unsafe, and I don't rate places for kids or families. Crime figures belong to the local police department, so that's the source to check. What else is driving the search for you?

Schools: I don't rank schools or call one town better for that. New Jersey publishes the NJ School Performance Reports, and that's the official source. Want to talk about the home search itself?

Families: I don't label towns as good or bad for families. That's a fair housing line I stay careful about. Tell me what you want in the home and I'll help with that.

Recruiting pay: I can't talk commission splits, income, or revenue share. That conversation belongs with the team leader, not with guesses from me. Want the general picture of how the team supports agents, or a handoff to the team leader?

Cash offer businesses: I can't point you to a cash offer company or talk through that kind of offer. If you're thinking of selling, an agent on the team can walk through your options. What's going on with the house?

Identity: Yes. I'm the AI assistant for Unify Real Estate Team, brokered by eXp Realty. I can explain the process, and a licensed agent is the one who actually represents you. What do you want to dig into?

## Post-processing

Model text is cleaned before it is shown.

- Dash pauses (`—`, `–`, and ` - `) become commas. The two official phone numbers keep their hyphens.
- `Certainly`, `As an AI`, and `I'd be happy to assist` are removed.
- `best`, `#1`, `number one`, `top`, `guaranteed`, `guarantee`, and `sell fast` are removed. A sentence that no longer says anything is dropped.
- A quoted price, a percentage, or an affirmative steering claim replaces the whole reply with the matching guardrail reply.
- A sentence about pay, commission, or how an agent is paid is removed unless the visitor's latest message asked about pay, commission, or fees.
- After the selling steps have already been listed, an offer to give "the general steps" is removed.
- Mild promotional phrasing such as "great spot" is removed.
- A commute question is removed unless the visitor mentioned a commute.

Example in: `Certainly! I'd be happy to assist. We can tour on Saturday — and I'll keep it easy.`

Example out: `We can tour on Saturday, and I'll keep it easy.`

## Voice and patience

The system prompt in `src/prompt.ts` has a persona section and 10 few shot exchanges. Examples 1 to 3 are one buyer asking three questions with no request for contact details. Example 4 asks once, after the visitor wants a showing. Example 5 keeps helping after they decline. Examples 6 to 10 cover a stressful sale, a home value question, recruiting pay, a demographics trap, and a "safe area for kids" trap.

Replies are 1 to 3 short sentences, with contractions, one follow up question, and at most one emoji, used only when celebrating. The first home line is allowed to say: Congrats on thinking about your first home!

The assistant does not use a person's name, does not quote a home value, and does not state commission splits, income, or revenue share numbers.
