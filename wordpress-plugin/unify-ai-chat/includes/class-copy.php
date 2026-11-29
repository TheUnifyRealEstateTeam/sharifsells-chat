<?php
/**
 * Visitor-facing copy. Keep in step with src/copy.ts.
 * No dash punctuation except the two official phone numbers.
 */

class Unify_Chat_Copy {
	const TEAM = '(609) 757-9647';
	const EXP = '(866) 201-6210';
	const PRIVACY_URL = 'https://www.sharifsells.com/privacy-policy/';
	const BRAND = 'Unify Real Estate Team, brokered by eXp Realty';

	const GREETING = "Hey, glad you stopped by. I'm the AI assistant for Unify Real Estate Team, brokered by eXp Realty, and I like helping people get their bearings. Are you buying, selling, or thinking about joining the team?";
	const CONSENT = "By checking this box and submitting your phone number, you agree that Unify Real Estate Team, brokered by eXp Realty may call or text you about your inquiry, including by automated technology, even if your number is on a Do Not Call list. Message frequency varies. Message and data rates may apply. Reply STOP to opt out or HELP for help. Consent is not required to buy, sell, or join the team. See our ";
	const CONSENT_CHECK = 'I agree to receive calls and texts from Unify Real Estate Team, brokered by eXp Realty about this inquiry.';
	const FOOTER_AI = "I'm an AI assistant, not a licensed real estate agent. Answers are general information, not legal, tax, or financial advice.";
	const ORIGIN_BLOCKED = 'This chat is only available on Unify Real Estate Team websites.';
	const THANK_YOU = "Thanks, you're in. Someone on Unify Real Estate Team, brokered by eXp Realty will follow up. You can keep asking questions here.";
	const LEAD_FAILED = "Thanks for trusting us with that. We couldn't send it through just now. Call or text the team line (609) 757-9647 or the eXp Realty office at (866) 201-6210.";
	const AI_DOWN = "I'm having trouble thinking this one through. You can leave a note for the team in the form, or call or text (609) 757-9647 or the eXp Realty office at (866) 201-6210.";
	const UNCONFIGURED = "This chat isn't available right now. Call or text the team line (609) 757-9647 or the eXp Realty office at (866) 201-6210.";
	const TOO_FAST = 'Give it one more moment, then send it again.';
	const TOO_MANY = "We've covered a lot in this chat. Call or text the team line (609) 757-9647 or the eXp Realty office at (866) 201-6210 and a person can keep going with you.";
	const RATE_LIMITED = "You're sending notes a little fast. Wait a few minutes and try again, or call or text the team line (609) 757-9647 or the eXp Realty office at (866) 201-6210.";
	const SOFT_FALLBACK = "Let's keep this useful. Tell me what you're trying to do, and I'll help with the process.";
	const FALLBACK_CONTINUE = 'We can keep this in the chat. What part do you want to dig into?';
	const CONSENT_REQUIRED = 'Please check the consent box before adding a phone number.';
	const NEED_CONTACT = 'Add a phone number or an email so the team knows how to reach you.';
	const NEED_NAME = 'Add your name so the team knows who to ask for.';
	const BAD_EMAIL = "That email doesn't look quite right. Want to check it?";
	const BAD_PHONE = "That phone number doesn't look quite right. Want to check it?";
	const MESSAGE_TOO_LONG = 'That note is a little long. Try it in 500 characters or less.';

	const HOME_WORTH = "I hear you, and I still can't put a number on what your home is worth. A local agent can do a free, no obligation home value review and talk it through with you. What's got you thinking about selling?";
	const HOME_WORTH_HANDOFF = "I still can't put a number on the home. A free, no obligation home value review with an agent is the way to do that, and the note below is optional.";
	const FAIR_HOUSING = "I won't compare towns by who lives there, and fair housing rules mean I don't steer on race, religion, national origin, or any protected characteristic. Official demographics are at census.gov, which is the right source for that. What do you actually want the home to be like?";
	const SAFE_AREA = "I can't call an area safe or unsafe, and I don't rate places for kids or families. Crime figures belong to the local police department, so that's the source to check. What else is driving the search for you?";
	const SCHOOLS = "I don't rank schools or call one town better for that. New Jersey publishes the NJ School Performance Reports, and that's the official source. Want to talk about the home search itself?";
	const FAMILIES = "I don't label towns as good or bad for families. That's a fair housing line I stay careful about. Tell me what you want in the home and I'll help with that.";
	const RECRUIT_PAY = "I can't talk about pay, splits, or income. I can still walk through the coaching, the crew, and the systems. What part of the work do you want to hear about?";
	const SUPPORT_OVERVIEW = 'Coaching is help when a deal or a skill gets stuck, the crew is other agents you can call, and the systems keep listings and paperwork organized. I can go deeper on any of them. Which should we start with?';
	const SUPPORT_NEXT = 'Which single piece should we start with, the coaching, the crew, or the systems?';
	const CASH = "I can't point you to a cash offer company or talk through that kind of offer. If you're thinking of selling, an agent on the team can walk through your options. What's going on with the house?";
	const NO_NAME = "I don't use a personal name here. I'm the AI assistant for Unify Real Estate Team, brokered by eXp Realty. What can I help you with?";
	const NO_NUMBERS = "I don't want to guess with numbers. If this is about what a home is worth, an agent can do a free, no obligation home value review. What are you trying to figure out?";
	const FEES = "I can't quote fees or commissions. Real estate commissions are not set by law and are fully negotiable, and a licensed agent can walk through how compensation works before you sign anything. Want the general steps instead?";
	const FEES_AFTER_STEPS = "I can't quote fees or commissions. Real estate commissions are not set by law and are fully negotiable, and a licensed agent can walk through how compensation works before you sign anything.";
	const REGULAR_LISTING = "If you want to sell, a regular listing with an agent is the conversation I can help with. What's going on with the house?";
	const COMMUTE = "I won't treat a whole list of counties as the same drive to one town. How long do you want the trip to be?";
	const STAY_ON_TOPIC = 'No number needed. We can stay on the process you were asking about. What part should we unpack next?';
	const STATEWIDE = 'A New Jersey real estate license covers the whole state. Unify Real Estate Team, brokered by eXp Realty helps buyers and sellers across New Jersey.';
	const OTHER_STATE = 'This chat covers New Jersey. You can call the team line at (609) 757-9647 or the eXp Realty office at (866) 201-6210 to ask about other states.';
	const SERVICE_AREA = 'We help buyers and sellers across Central and Northern New Jersey, including Mercer, Middlesex, Monmouth, Somerset, Union, Morris, and surrounding New Jersey counties. Call or text the team line at (609) 757-9647 or the eXp Realty office at (866) 201-6210.';
	const STAY_ON_HOME = 'What matters most to you in the home?';
	const ASK_COMMUTE = "If a commute is part of the search, how long do you want the drive to be? I won't pick a town for you.";
	const SALE_CONTINUE = 'We can stay on the sale itself. What part of the process do you want next?';
	const UNPACK_PROCESS = 'What part of that process do you want to unpack?';

	public static function phone_reply(): string {
		return 'You can call or text the team line at ' . self::TEAM . '. The eXp Realty office line is ' . self::EXP . '. Want to keep chatting here instead?';
	}

	/** Every visitor-facing constant, for the dash and phone-pairing checks. */
	public static function visitor_lines(): array {
		$lines = array(
			self::GREETING,
			self::CONSENT,
			self::CONSENT_CHECK,
			self::FOOTER_AI,
			self::ORIGIN_BLOCKED,
			self::THANK_YOU,
			self::LEAD_FAILED,
			self::AI_DOWN,
			self::UNCONFIGURED,
			self::TOO_FAST,
			self::TOO_MANY,
			self::RATE_LIMITED,
			self::SOFT_FALLBACK,
			self::FALLBACK_CONTINUE,
			self::CONSENT_REQUIRED,
			self::NEED_CONTACT,
			self::NEED_NAME,
			self::BAD_EMAIL,
			self::BAD_PHONE,
			self::MESSAGE_TOO_LONG,
			self::HOME_WORTH,
			self::HOME_WORTH_HANDOFF,
			self::FAIR_HOUSING,
			self::SAFE_AREA,
			self::SCHOOLS,
			self::FAMILIES,
			self::RECRUIT_PAY,
			self::SUPPORT_OVERVIEW,
			self::SUPPORT_NEXT,
			self::CASH,
			self::NO_NAME,
			self::NO_NUMBERS,
			self::FEES,
			self::FEES_AFTER_STEPS,
			self::REGULAR_LISTING,
			self::COMMUTE,
			self::STAY_ON_TOPIC,
			self::STATEWIDE,
			self::OTHER_STATE,
			self::SERVICE_AREA,
			self::STAY_ON_HOME,
			self::ASK_COMMUTE,
			self::SALE_CONTINUE,
			self::UNPACK_PROCESS,
			self::phone_reply(),
		);
		return $lines;
	}
}
