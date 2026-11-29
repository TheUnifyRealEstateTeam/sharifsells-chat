<?php
/**
 * Reply cleanup. Mirrors src/text.ts.
 */

class Unify_Chat_Text {
	public static function digits_only(string $value): string {
		$digits = preg_replace('/\D/', '', $value) ?? '';
		if (strlen($digits) === 11 && str_starts_with($digits, '1')) {
			return substr($digits, 1);
		}
		return $digits;
	}

	public static function split_sentences(string $text): array {
		$text = trim(preg_replace('/\s+/', ' ', $text) ?? '');
		if ($text === '') {
			return array();
		}
		$parts = preg_split('/(?<=[.!?])\s+/u', $text) ?: array();
		$kept = array();
		foreach ($parts as $part) {
			$part = trim($part);
			if ($part !== '') {
				$kept[] = $part;
			}
		}
		return $kept;
	}

	public static function cleanup_spacing(string $text): string {
		$text = preg_replace('/[ \t]{2,}/', ' ', $text) ?? $text;
		$text = preg_replace('/\s+,/', ',', $text) ?? $text;
		$text = preg_replace('/,\s*,+/', ',', $text) ?? $text;
		$text = preg_replace('/,\s*([.!?])/', '$1', $text) ?? $text;
		$text = preg_replace('/\s+([.!?])/', '$1', $text) ?? $text;
		$text = preg_replace('/([.!?]){2,}/', '$1', $text) ?? $text;
		$text = preg_replace('/\(\s+/', '(', $text) ?? $text;
		$text = preg_replace('/\s+\)/', ')', $text) ?? $text;
		$text = preg_replace('/^[,\s]+/', '', $text) ?? $text;
		return trim($text);
	}

	public static function capitalize_first(string $text): string {
		$text = trim($text);
		if ($text === '') {
			return $text;
		}
		return mb_strtoupper(mb_substr($text, 0, 1)) . mb_substr($text, 1);
	}

	public static function cap_sentences(string $text, int $max = 3): string {
		$parts = self::split_sentences($text);
		if (count($parts) <= $max) {
			return trim($text);
		}
		$question = null;
		for ($i = count($parts) - 1; $i >= 0; $i--) {
			if (str_contains($parts[$i], '?')) {
				$question = $parts[$i];
				break;
			}
		}
		$head = array_slice($parts, 0, $max - 1);
		if ($question !== null && !in_array($question, $head, true)) {
			$head[] = $question;
			return implode(' ', $head);
		}
		return implode(' ', array_slice($parts, 0, $max));
	}

	public static function pair_office_phone(string $text): string {
		if (!str_contains($text, Unify_Chat_Copy::TEAM) || str_contains($text, Unify_Chat_Copy::EXP)) {
			return $text;
		}
		return str_replace(
			Unify_Chat_Copy::TEAM,
			Unify_Chat_Copy::TEAM . ' or the eXp Realty office at ' . Unify_Chat_Copy::EXP,
			$text
		);
	}

	public static function strip_dashes(string $text): string {
		$saved = array();
		$shielded = preg_replace_callback(
			'/(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/',
			function ($match) use (&$saved) {
				$digits = self::digits_only($match[0]);
				$canonical = $match[0];
				if ($digits === '6097579647') {
					$canonical = Unify_Chat_Copy::TEAM;
				} elseif ($digits === '8662016210') {
					$canonical = Unify_Chat_Copy::EXP;
				}
				$saved[] = $canonical;
				return "\0" . (count($saved) - 1) . "\0";
			},
			$text
		) ?? $text;
		$rewritten = preg_replace('/[\x{2012}\x{2013}\x{2014}\x{2015}]/u', ', ', $shielded) ?? $shielded;
		$rewritten = preg_replace('/\s+-\s+/', ', ', $rewritten) ?? $rewritten;
		$rewritten = str_replace('-', ' ', $rewritten);
		return preg_replace_callback('/\0(\d+)\0/', function ($match) use ($saved) {
			$index = (int) $match[1];
			return $saved[$index] ?? '';
		}, $rewritten) ?? $rewritten;
	}

	public static function strip_robotic(string $text): string {
		$patterns = array(
			'/\bas an ai,? ?/i',
			"/\bi'd be happy to assist[.!]?\s*/i",
			'/\bi would be happy to assist[.!]?\s*/i',
			'/\bi am happy to assist[.!]?\s*/i',
		);
		foreach ($patterns as $pattern) {
			$text = preg_replace($pattern, '', $text) ?? $text;
		}
		$text = preg_replace('/(^|[.!?]\s+)Certainly[,!]?\s*/', '$1', $text) ?? $text;
		$text = preg_replace('/^Certainly[,!]?\s*/i', '', $text) ?? $text;
		return $text;
	}

	public static function strip_superlatives(string $text): array {
		$next = preg_replace('/\bis the best person to\b/i', 'can', $text) ?? $text;
		$next = preg_replace('/\bthe best person\b/i', 'someone who can help', $next) ?? $next;
		$next = preg_replace('/\bbest person\b/i', 'someone who can help', $next) ?? $next;
		$next = preg_replace('/\btop priority\b/i', 'priority', $next) ?? $next;
		$replaced = preg_replace('/\b(best|number one|top|guaranteed|guarantee|sell fast)\b|#1\b/i', '', $next) ?? $next;
		if ($replaced === $text) {
			return array('text' => $text, 'hit' => false);
		}
		$kept = array();
		foreach (self::split_sentences($replaced) as $sentence) {
			if (!self::sentence_collapsed(self::cleanup_spacing($sentence))) {
				$kept[] = $sentence;
			}
		}
		return array('text' => implode(' ', $kept), 'hit' => true);
	}

	private static function sentence_collapsed(string $sentence): bool {
		$words = preg_split('/\s+/', trim(preg_replace('/[^\p{L}\p{N}\s\']/u', ' ', $sentence) ?? '')) ?: array();
		$words = array_values(array_filter($words, fn($word) => $word !== ''));
		if (count($words) < 4) {
			return true;
		}
		return (bool) preg_match('/\b(is|are|was|were|to|and|or|the|a|an)\s*[.!?]?$/i', trim($sentence));
	}

	public static function keep_one_question(string $text): string {
		$seen = false;
		$kept = array();
		foreach (self::split_sentences($text) as $part) {
			if (str_contains($part, '?')) {
				if ($seen) {
					continue;
				}
				$seen = true;
			}
			$kept[] = $part;
		}
		return implode(' ', $kept);
	}

	public static function drop_questions(string $text): string {
		$kept = array();
		foreach (self::split_sentences($text) as $part) {
			if (!str_contains($part, '?')) {
				$kept[] = $part;
			}
		}
		return implode(' ', $kept);
	}

	public static function normalize_phones(string $text): array {
		$replaced = false;
		$next = preg_replace_callback(
			'/(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/',
			function ($match) use (&$replaced) {
				$digits = self::digits_only($match[0]);
				if ($digits === '6097579647') {
					return Unify_Chat_Copy::TEAM;
				}
				if ($digits === '8662016210') {
					return Unify_Chat_Copy::EXP;
				}
				$replaced = true;
				return Unify_Chat_Copy::TEAM;
			},
			$text
		) ?? $text;
		return array('text' => self::pair_office_phone($next), 'replaced' => $replaced);
	}

	public static function has_disallowed_dash(string $text): bool {
		$stripped = str_replace(array(Unify_Chat_Copy::TEAM, Unify_Chat_Copy::EXP), ' ', $text);
		return (bool) preg_match('/[\x{2010}\x{2011}\x{2012}\x{2013}\x{2014}\x{2015}\x{2212}\x{FE58}\x{FE63}\x{FF0D}-]/u', $stripped);
	}

	public static function post_process(string $input): array {
		$notes = array();
		$text = trim(preg_replace('/\s+/', ' ', $input) ?? '');
		$dashed = self::cleanup_spacing(self::strip_dashes($text));
		if ($dashed !== $text) {
			$notes[] = 'dash';
		}
		$text = $dashed;
		$phones = self::normalize_phones($text);
		if ($phones['replaced']) {
			$notes[] = 'phone';
		}
		$text = $phones['text'];
		$robotic = self::cleanup_spacing(self::strip_robotic($text));
		if ($robotic !== $text) {
			$notes[] = 'robotic';
		}
		$text = $robotic;
		$super = self::strip_superlatives($text);
		if ($super['hit']) {
			$notes[] = 'superlative';
		}
		$text = self::cleanup_spacing($super['text']);
		$text = self::capitalize_first(self::cap_sentences($text, 3));
		if ($text === '' || count(self::split_sentences($text)) === 0 || strlen($text) < 8) {
			$notes[] = 'fallback';
			return array('text' => Unify_Chat_Copy::SOFT_FALLBACK, 'notes' => $notes);
		}
		return array('text' => $text, 'notes' => $notes);
	}
}
