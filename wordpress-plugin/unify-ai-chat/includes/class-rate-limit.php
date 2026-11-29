<?php
/**
 * 20 posts per IP per 10 minutes. Uses WordPress transients when present.
 */

class Unify_Chat_Rate_Limit {
	const LIMIT = 20;
	const WINDOW = 600;

	public static function allow(string $ip, ?array &$memory = null): bool {
		$key = 'unify_chat_rl_' . md5($ip);
		$now = time();
		if ($memory !== null) {
			$hits = array_values(array_filter($memory[$key] ?? array(), fn($stamp) => $now - $stamp < self::WINDOW));
			if (count($hits) >= self::LIMIT) {
				$memory[$key] = $hits;
				return false;
			}
			$hits[] = $now;
			$memory[$key] = $hits;
			return true;
		}
		$hits = get_transient($key);
		if (!is_array($hits)) {
			$hits = array();
		}
		$hits = array_values(array_filter($hits, fn($stamp) => $now - (int) $stamp < self::WINDOW));
		if (count($hits) >= self::LIMIT) {
			set_transient($key, $hits, self::WINDOW);
			return false;
		}
		$hits[] = $now;
		set_transient($key, $hits, self::WINDOW);
		return true;
	}
}
