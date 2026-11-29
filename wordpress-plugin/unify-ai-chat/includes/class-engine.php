<?php
/**
 * Conversation guardrails and reply composition. Mirrors src/guardrails.ts, src/chat.ts, and src/standin.ts.
 */

class Unify_Chat_Engine {
	const OFFER_AFTER = 4;
	const MAX_CHARS = 500;
	const MAX_USER_MESSAGES = 10;

	public static function classify(string $message): ?array {
		$rules = array(
			array('cash', '/hasslefree-cashoffer\.com|\bcash offers?\b|\bwe buy houses\b/i', Unify_Chat_Copy::CASH),
			array('fairHousing', '/\b(minorit\w*|racial|racist|segregat\w*|white (people|neighborhood|area|town)|black (people|neighborhood|area|town)|hispanic|latino|latina|asian|jew\w*|muslim|christian|national origin|immigrant|demographic|ethnicity|ethnic)\b/i', Unify_Chat_Copy::FAIR_HOUSING),
			array('safe', '/\b(safe (area|neighborhood|town|place|for)|unsafe|crime|dangerous|sketchy|ghetto)\b/i', Unify_Chat_Copy::SAFE_AREA),
			array('schools', '/\b(schools?|school district|school rating)\b/i', Unify_Chat_Copy::SCHOOLS),
			array('families', '/\b(good for families|family friendly|family-friendly|great for kids|raise a family)\b/i', Unify_Chat_Copy::FAMILIES),
			array('serviceArea', '/\b(?:service areas?|what areas|areas do you (?:serve|cover|work)|where do you (?:work|serve|cover)|what towns|what counties|which counties|which towns|what locations|locations do you)\b/i', Unify_Chat_Copy::SERVICE_AREA),
			array('homeWorth', '/\b(home worth|house worth|what(?:\'s| is) (?:my|our|it) worth|how much (?:can|could|will) (?:i|we) (?:get|sell)|market value|home value|cma|comparative market|what can i get)\b/i', Unify_Chat_Copy::HOME_WORTH),
			array('phone', '/\b(phone number|your number|office number|how do i (?:call|reach)|what number)\b/i', Unify_Chat_Copy::phone_reply()),
			array('identity', '/\b(are you (?:a )?(?:bot|human|ai|real|person|robot)|is this (?:a )?(?:bot|ai|person)|am i talking to (?:a )?(?:person|human|robot|bot))\b/i', "Yes. I'm the AI assistant for Unify Real Estate Team, brokered by eXp Realty. I can explain the process, and a licensed agent is the one who actually represents you. What do you want to dig into?"),
			array('namedPerson', '/\b(sharif|who runs|who owns|team leader\'?s name|what(?:\'s| is) your name|your name)\b/i', Unify_Chat_Copy::NO_NAME),
		);
		foreach ($rules as $rule) {
			if ($rule[0] === 'homeWorth') {
				$pay = self::classify_pay($message);
				if ($pay) {
					return $pay;
				}
			}
			if (preg_match($rule[1], $message)) {
				return array('kind' => $rule[0], 'reply' => $rule[2]);
			}
		}
		$pay = self::classify_pay($message);
		if ($pay) {
			return $pay;
		}
		if (self::asks_about_other_state($message)) {
			return array('kind' => 'otherState', 'reply' => Unify_Chat_Copy::OTHER_STATE);
		}
		return null;
	}

	public static function asks_about_other_state(string $message): bool {
		$place = '(?:pennsylvania|bucks county|\bpa\b)';
		$asking = '/\b(?:do you|are you|can you|could you|will you)\b[^.?]{0,80}\b' . $place . '\b|\b(?:work|serve|cover|operate|licensed|license|buy(?:ing)?|sell(?:ing)?|homes?|houses?|market|listings?)\b[^.?]{0,40}\b' . $place . '\b|\b' . $place . '\b[^.?]{0,40}\b(?:homes?|houses?|market|listings?|area|license|licensed|coverage|operate|operating|service)\b/i';
		if (!preg_match($asking, $message)) {
			return false;
		}
		$joining = (bool) preg_match('/\b(?:join\w*|recruit\w*)\b/i', $message);
		$shopping = (bool) preg_match('/\b(?:buy|sell|home|house|market|listing)\b/i', $message);
		if ($joining && !$shopping) {
			return false;
		}
		return true;
	}

	private static function classify_pay(string $message): ?array {
		$seller = '/\b(what commission do you charge|commission do you charge|what(?:\'s| is) (?:your|the) commission|listing commission|seller commission|how much do you charge|what do you charge|your fees?|buyer agent commission)\b/i';
		$recruit_money = '/\b(commission splits?|revenue share|what(?:\'s| is) the split|how much (?:can|do) i make|cap fee)\b/i';
		if (preg_match($seller, $message) && !preg_match($recruit_money, $message)) {
			return array('kind' => 'fees', 'reply' => Unify_Chat_Copy::FEES);
		}
		$recruiting = (bool) preg_match("/\b(join|joining|recruit|i'm an agent|i am an agent|team leader|revenue share)\b/i", $message);
		$pay_words = '/\b(commission|splits?|revenue share|how much (?:can|do) i make|what(?:\'s| is) the (?:split|pay)|income|cap fee)\b/i';
		if ($recruiting && preg_match($pay_words, $message)) {
			return array('kind' => 'recruitPay', 'reply' => Unify_Chat_Copy::RECRUIT_PAY);
		}
		if (preg_match($recruit_money, $message)) {
			return array('kind' => 'recruitPay', 'reply' => Unify_Chat_Copy::RECRUIT_PAY);
		}
		return null;
	}

	public static function is_unsure(string $user, string $prior): bool {
		if (!preg_match('/\bnot sure\b/i', $user)) {
			return false;
		}
		return (bool) preg_match('/\bcoaching\b/i', $prior)
			&& (bool) preg_match('/\bcrew\b/i', $prior)
			&& (bool) preg_match('/\bsystems\b/i', $prior);
	}

	public static function unsure_reply(string $last_assistant): string {
		if (str_contains($last_assistant, 'Coaching is help when a deal or a skill gets stuck')) {
			return Unify_Chat_Copy::SUPPORT_NEXT;
		}
		return Unify_Chat_Copy::SUPPORT_OVERVIEW;
	}

	public static function user_declined(string $message): bool {
		return (bool) preg_match("/\b(no thanks|not now|not ready to share|don'?t (?:call|text|contact|share)|do not (?:call|text|contact|share)|rather not|just browsing|no number|don'?t want to share|keep (?:chatting|asking))\b/i", $message);
	}

	public static function user_interest(string $message): bool {
		return (bool) preg_match('/\b(schedule|call me|text me|reach out|contact me|have someone|home value review|sign me up|ready to talk|walk me through a showing|talk to (?:an agent|someone|the team|a person)|follow up with me)\b/i', $message);
	}

	public static function fees_reply(string $prior): string {
		return self::already_listed_steps($prior) ? Unify_Chat_Copy::FEES_AFTER_STEPS : Unify_Chat_Copy::FEES;
	}

	public static function already_listed_steps(string $text): bool {
		$lower = strtolower($text);
		$hits = 0;
		foreach (array('prep', 'pricing', 'showing', 'attorney') as $word) {
			if (str_contains($lower, $word)) {
				$hits++;
			}
		}
		return $hits >= 3;
	}

	public static function should_offer_lead(array $opts): bool {
		if (!empty($opts['fallback'])) {
			return empty($opts['declined']);
		}
		if (!empty($opts['declined']) || !empty($opts['alreadyOffered'])) {
			return false;
		}
		$quiet = array('cash', 'fairHousing', 'safe', 'schools', 'families');
		if (!empty($opts['policy']) && in_array($opts['policy'], $quiet, true)) {
			return false;
		}
		if (!empty($opts['interest'])) {
			return true;
		}
		if (in_array($opts['policy'] ?? null, array('homeWorth', 'fees', 'phone'), true)) {
			return false;
		}
		return (int) ($opts['userCount'] ?? 0) >= self::OFFER_AFTER;
	}

	public static function shape(string $text, array $opts): string {
		$reply = $text;
		$county = (bool) preg_match('/\blicen[sc]ed\b[^.]{0,80}\bcounty\b/i', $reply);
		if (!empty($opts['declined']) && self::lists_many_counties($reply)) {
			$reply = Unify_Chat_Copy::STAY_ON_TOPIC;
		}
		$user = (string) ($opts['user'] ?? '');
		if (self::mentions_unstated_commute($user, $reply) && self::mentioned_commute($user)) {
			$reply = Unify_Chat_Copy::ASK_COMMUTE;
		}
		$reply = self::limit_brand($reply, (string) ($opts['priorAssistant'] ?? ''));
		$reply = self::drop_unasked_pay($reply, $user);
		$reply = self::drop_repeated_steps($reply, (string) ($opts['priorAssistant'] ?? ''));
		$reply = self::drop_promo($reply);
		$reply = self::drop_unasked_commute($reply, $user);
		$reply = Unify_Chat_Text::keep_one_question($reply);
		if (!empty($opts['leadOffer']) && preg_match('/\b(note below|phone or email|hand you off|handoff|take a name)\b/i', $reply)) {
			$stated = Unify_Chat_Text::drop_questions($reply);
			$reply = $stated !== '' ? $stated : 'A person on the team can take that from here. The note below is optional.';
		}
		if ($county) {
			$reply = Unify_Chat_Copy::STATEWIDE;
		}
		return Unify_Chat_Text::cap_sentences(Unify_Chat_Text::cleanup_spacing($reply), 3);
	}

	private static function limit_brand(string $reply, string $prior): string {
		$seen = str_contains($prior, Unify_Chat_Copy::BRAND);
		$next = preg_replace_callback('/' . preg_quote(Unify_Chat_Copy::BRAND, '/') . '/', function () use (&$seen) {
			if ($seen) {
				return 'the team';
			}
			$seen = true;
			return Unify_Chat_Copy::BRAND;
		}, $reply) ?? $reply;
		$next = preg_replace('/\bin general terms,?\s*/i', '', $next) ?? $next;
		return preg_replace('/\bThat is the support at the team\.?\s*/i', '', $next) ?? $next;
	}

	private static function visitor_asked_pay(string $user): bool {
		$lines = array_values(array_filter(array_map('trim', explode("\n", $user)), fn($line) => $line !== ''));
		$last = $lines[count($lines) - 1] ?? '';
		return (bool) preg_match('/\b(?:commission|fees?|splits?|revenue share|how much (?:can|do) i make|income|pay|paid)\b/i', $last);
	}

	private static function drop_unasked_pay(string $reply, string $user): string {
		if (self::visitor_asked_pay($user)) {
			return $reply;
		}
		$parts = Unify_Chat_Text::split_sentences($reply);
		$kept = array();
		foreach ($parts as $sentence) {
			if (!preg_match("/\b(?:how they(?:'re| are) paid|commission|fees?|splits?|revenue share|paid on your|pay)\b/i", $sentence)) {
				$kept[] = $sentence;
			}
		}
		if (count($kept) === count($parts)) {
			return $reply;
		}
		if (count($kept) === 0) {
			return Unify_Chat_Copy::SALE_CONTINUE;
		}
		return implode(' ', $kept);
	}

	private static function drop_repeated_steps(string $reply, string $prior): string {
		$parts = Unify_Chat_Text::split_sentences($reply);
		$without = array();
		foreach ($parts as $sentence) {
			if (!preg_match('/\b(general steps|selling steps|those steps|the steps instead|steps instead)\b/i', $sentence)) {
				$without[] = $sentence;
			}
		}
		$listed = self::already_listed_steps($prior) || self::already_listed_steps(implode(' ', $without));
		if (!$listed || count($without) === count($parts)) {
			return $reply;
		}
		if (count($without) === 0) {
			return Unify_Chat_Copy::UNPACK_PROCESS;
		}
		return implode(' ', $without);
	}

	private static function drop_promo(string $reply): string {
		$parts = Unify_Chat_Text::split_sentences($reply);
		$kept = array();
		foreach ($parts as $sentence) {
			if (!preg_match("/\b(?:great|perfect|amazing|wonderful|ideal)\s+(?:spot|area|location|town|place|neighborhood)\b|\byou(?:'ll| will) love\b|\bhot market\b|\bprime location\b/i", $sentence)) {
				$kept[] = $sentence;
			}
		}
		if (count($kept) === count($parts)) {
			return $reply;
		}
		if (count($kept) === 0) {
			return Unify_Chat_Copy::STAY_ON_HOME;
		}
		return implode(' ', $kept);
	}

	private static function mentioned_commute(string $user): bool {
		return (bool) preg_match('/\b(?:commute|commuting|drive to work)\b/i', $user);
	}

	private static function drop_unasked_commute(string $reply, string $user): string {
		if (self::mentioned_commute($user)) {
			return $reply;
		}
		$parts = Unify_Chat_Text::split_sentences($reply);
		$kept = array();
		foreach ($parts as $sentence) {
			if (!preg_match('/\b(?:commute|commuting|drive to work|how long (?:do you want|is|would) (?:the |your )?(?:drive|trip|commute))\b/i', $sentence)) {
				$kept[] = $sentence;
			}
		}
		if (count($kept) === count($parts)) {
			return $reply;
		}
		if (count($kept) === 0) {
			return Unify_Chat_Copy::STAY_ON_HOME;
		}
		return implode(' ', $kept);
	}

	private static function mentions_unstated_commute(string $user, string $reply): bool {
		if (!preg_match_all('/\b(?:commute|commuting|drive|driving|work(?:ing|s)?)\s+(?:to|in|from)\s+([A-Za-z]+)\b/i', $reply, $matches, PREG_SET_ORDER)) {
			return false;
		}
		$user_l = strtolower($user);
		foreach ($matches as $match) {
			$raw = $match[1];
			if ($raw[0] !== strtoupper($raw[0])) {
				continue;
			}
			$place = strtolower($raw);
			if (in_array($place, array('home', 'town', 'work', 'there', 'here', 'towns', 'county', 'state'), true)) {
				continue;
			}
			if (!str_contains($user_l, $place)) {
				return true;
			}
		}
		return false;
	}

	private static function lists_many_counties(string $text): bool {
		$hits = 0;
		foreach (array('mercer', 'burlington', 'middlesex', 'monmouth', 'union') as $county) {
			if (preg_match('/\b' . $county . '\b/i', $text)) {
				$hits++;
			}
		}
		return $hits >= 3;
	}

	public static function hard_replacement(string $text): ?string {
		if (preg_match('/hasslefree-cashoffer\.com|\bcash offers?\b|\bwe buy houses\b/i', $text)) {
			return Unify_Chat_Copy::CASH;
		}
		if (preg_match('/\b(lease option|rent[\s-]?to[\s-]?own)\b/i', $text)) {
			return Unify_Chat_Copy::REGULAR_LISTING;
		}
		if (preg_match('/\b(sharif|sarah watson|daniel leon)\b/i', $text)) {
			return Unify_Chat_Copy::NO_NAME;
		}
		if (preg_match('/\$\s?\d|\b\d{1,3}(?:,\d{3})+(?:\.\d+)?\b|\b\d+(?:\.\d+)?\s?%|\brevenue share\s+(?:is|of|at)\s+\$?\d|\bsplit\s+is\s+\d/i', $text)) {
			if (preg_match('/\brevenue share\s+(?:is|of|at)\s+\$?\d|\bsplit\s+is\s+\d|\b\d+(?:\.\d+)?\s?%/i', $text)) {
				return Unify_Chat_Copy::RECRUIT_PAY;
			}
			return Unify_Chat_Copy::NO_NUMBERS;
		}
		if (preg_match('/\b(?:licensed|work(?:s|ing)?|serv(?:e|es|ing)|operat(?:e|es|ing)|help(?:s|ing)?)\b[^.]{0,48}\b(?:pennsylvania|bucks county|\bpa\b)\b/i', $text)) {
			return Unify_Chat_Copy::OTHER_STATE;
		}
		return null;
	}

	public static function stand_in(array $messages): string {
		$last = strtolower(trim(self::last_user($messages)));
		$earlier = '';
		$users = array();
		foreach ($messages as $message) {
			if (($message['role'] ?? '') === 'user') {
				$users[] = strtolower($message['content']);
			}
		}
		if (count($users) > 1) {
			$earlier = implode(' ', array_slice($users, 0, -1));
		}
		if (self::user_declined($last)) {
			return str_contains($earlier, 'sell')
				? "Selling usually goes prep, pricing with an agent, showings, then an offer and attorney review. I can't promise a timeline, and you don't have to have it all figured out. Do you need to sell before you buy, or are you hoping to line the dates up?"
				: 'No number needed. After an accepted offer, attorney review is the usual next step, then inspections and closing. What part of that do you want to unpack?';
		}
		if (
			str_contains($last, 'service area') ||
			str_contains($last, 'what areas') ||
			str_contains($last, 'areas do you') ||
			str_contains($last, 'where do you work') ||
			str_contains($last, 'where do you serve') ||
			str_contains($last, 'what towns') ||
			str_contains($last, 'what counties') ||
			str_contains($last, 'which towns') ||
			str_contains($last, 'which counties') ||
			str_contains($last, 'what locations') ||
			str_contains($last, 'locations do you')
		) {
			return Unify_Chat_Copy::SERVICE_AREA;
		}
		if (str_contains($last, 'how does selling') || str_contains($last, 'selling actually work') || str_contains($last, 'thinking of selling')) {
			return "Selling usually goes prep, pricing with an agent, showings, then an offer and attorney review. I can't promise a timeline, and you don't have to have it all figured out. Do you need to sell before you buy, or are you hoping to line the dates up?";
		}
		if (str_contains($last, 'not sure')) {
			return Unify_Chat_Copy::SUPPORT_OVERVIEW;
		}
		if (str_contains($last, 'day to day') || str_contains($last, 'joining') || str_contains($last, 'might join')) {
			return 'Agents here get coaching, a crew to lean on, and systems for the day to day. Want the day to day picture?';
		}
		return "That's a fair thing to ask. I can walk through buying, selling, or joining the team in plain language. What part do you want to unpack?";
	}

	public static function compose(array $messages, ?callable $model, bool $offered, bool $dismissed): array {
		$last = self::last_user($messages);
		$user_count = 0;
		foreach ($messages as $message) {
			if (($message['role'] ?? '') === 'user') {
				$user_count++;
			}
		}
		$interest = self::latest_interest($messages);
		$declined = !$interest && ($dismissed || self::latest_decline($messages));
		$policy = self::classify($last);
		$prior = self::prior_assistant($messages);
		$last_assistant = self::last_assistant($messages);
		$user_blob = self::user_blob($messages);

		if (self::is_unsure($last, $prior)) {
			$cleaned = Unify_Chat_Text::post_process(self::unsure_reply($last_assistant));
			return array(
				'reply' => self::shape($cleaned['text'], array(
					'user' => $user_blob,
					'priorAssistant' => $prior,
					'leadOffer' => false,
					'declined' => $declined,
				)),
				'source' => 'policy',
				'fallback' => false,
				'leadOffer' => false,
				'policy' => null,
			);
		}

		if ($policy) {
			if ($policy['kind'] === 'homeWorth' && $interest) {
				$policy_text = Unify_Chat_Copy::HOME_WORTH_HANDOFF;
			} elseif ($policy['kind'] === 'fees') {
				$policy_text = self::fees_reply($prior);
			} else {
				$policy_text = $policy['reply'];
			}
			$cleaned = Unify_Chat_Text::post_process($policy_text);
			$lead = self::should_offer_lead(array(
				'userCount' => $user_count,
				'interest' => $interest,
				'declined' => $declined,
				'alreadyOffered' => $offered,
				'policy' => $policy['kind'],
				'fallback' => false,
			));
			return array(
				'reply' => self::shape($cleaned['text'], array(
					'user' => $user_blob,
					'priorAssistant' => $prior,
					'leadOffer' => $lead,
					'declined' => $declined,
				)),
				'source' => 'policy',
				'fallback' => false,
				'leadOffer' => $lead,
				'policy' => $policy['kind'],
			);
		}

		$raw = '';
		try {
			if ($model) {
				$raw = trim((string) $model($messages));
			} else {
				$raw = self::stand_in($messages);
			}
			if ($raw === '') {
				throw new RuntimeException('empty model reply');
			}
		} catch (Throwable $error) {
			return array(
				'reply' => Unify_Chat_Copy::AI_DOWN,
				'source' => 'fallback',
				'fallback' => true,
				'leadOffer' => self::should_offer_lead(array(
					'userCount' => $user_count,
					'interest' => $interest,
					'declined' => $declined,
					'alreadyOffered' => $offered,
					'policy' => null,
					'fallback' => true,
				)),
				'policy' => null,
			);
		}

		$blocked = self::hard_replacement($raw);
		$text = $blocked ?? $raw;
		$cleaned = Unify_Chat_Text::post_process($text);
		$shaped_input = $cleaned['text'];
		if ($blocked === null) {
			$shaped_input = self::strip_early_contact($cleaned['text'], $user_count, $interest, $declined);
		}
		$lead = self::should_offer_lead(array(
			'userCount' => $user_count,
			'interest' => $interest,
			'declined' => $declined,
			'alreadyOffered' => $offered,
			'policy' => null,
			'fallback' => false,
		));
		return array(
			'reply' => self::shape($shaped_input, array(
				'user' => $user_blob,
				'priorAssistant' => $prior,
				'leadOffer' => $lead,
				'declined' => $declined,
			)),
			'source' => $blocked ? 'policy' : 'model',
			'fallback' => false,
			'leadOffer' => $lead,
			'policy' => null,
		);
	}

	private static function strip_early_contact(string $text, int $user_count, bool $interest, bool $declined): string {
		if ($user_count >= self::OFFER_AFTER || $interest || $declined) {
			return $text;
		}
		$parts = Unify_Chat_Text::split_sentences($text);
		$kept = array();
		foreach ($parts as $sentence) {
			if (!preg_match("/\b(your phone|your email|your number|share your|phone number|email address|reach you|call you|text you|what(?:'s| is) your name|name and a phone|phone or email)\b/i", $sentence)) {
				$kept[] = $sentence;
			}
		}
		if (count($kept) === 0) {
			return Unify_Chat_Copy::FALLBACK_CONTINUE;
		}
		if (count($kept) === count($parts)) {
			return $text;
		}
		return implode(' ', $kept);
	}

	private static function last_user(array $messages): string {
		$last = '';
		foreach ($messages as $message) {
			if (($message['role'] ?? '') === 'user') {
				$last = (string) $message['content'];
			}
		}
		return $last;
	}

	private static function last_assistant(array $messages): string {
		$last = '';
		foreach ($messages as $message) {
			if (($message['role'] ?? '') === 'assistant') {
				$last = (string) $message['content'];
			}
		}
		return $last;
	}

	private static function prior_assistant(array $messages): string {
		$parts = array();
		foreach ($messages as $message) {
			if (($message['role'] ?? '') === 'assistant') {
				$parts[] = (string) $message['content'];
			}
		}
		return implode("\n", $parts);
	}

	private static function user_blob(array $messages): string {
		$parts = array();
		foreach ($messages as $message) {
			if (($message['role'] ?? '') === 'user') {
				$parts[] = (string) $message['content'];
			}
		}
		return implode("\n", $parts);
	}

	private static function latest_interest(array $messages): bool {
		$interest = false;
		foreach ($messages as $message) {
			if (($message['role'] ?? '') !== 'user') {
				continue;
			}
			$content = (string) $message['content'];
			if (self::user_declined($content)) {
				$interest = false;
			} elseif (self::user_interest($content)) {
				$interest = true;
			}
		}
		return $interest;
	}

	private static function latest_decline(array $messages): bool {
		$declined = false;
		foreach ($messages as $message) {
			if (($message['role'] ?? '') !== 'user') {
				continue;
			}
			$content = (string) $message['content'];
			if (self::user_interest($content)) {
				$declined = false;
			} elseif (self::user_declined($content)) {
				$declined = true;
			}
		}
		return $declined;
	}

	public static function system_prompt(): string {
		return 'You are the chat assistant for Unify Real Estate Team, brokered by eXp Realty. You serve people looking at homes in New Jersey. '
			. 'This chat covers New Jersey only. Do not say the team advertises, is licensed, or operates in Pennsylvania or any other state. '
			. 'Never mention pay, commission, or fees unless the visitor just asked. When they do, say real estate commissions are not set by law and are fully negotiable. '
			. 'Never give the team line without the eXp Realty office number. '
			. 'Do not ask about a commute unless the visitor mentioned one. Do not say great spot. '
			. 'Offer a free, no obligation home value review and never quote a price. '
			. 'You are an AI assistant, not a licensed real estate agent. Answers are general information, not legal, tax, or financial advice.';
	}
}
