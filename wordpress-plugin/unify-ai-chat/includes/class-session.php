<?php
/**
 * HMAC session token. Same fields as the Worker session.
 */

class Unify_Chat_Session {
	public static function sign(array $state, string $secret): string {
		$body = rtrim(strtr(base64_encode(wp_json_encode_fallback($state)), '+/', '-_'), '=');
		$sig = rtrim(strtr(base64_encode(hash_hmac('sha256', $body, $secret, true)), '+/', '-_'), '=');
		return $body . '.' . $sig;
	}

	public static function read(?string $token, string $secret, int $now): ?array {
		if (!$token || $secret === '' || !str_contains($token, '.')) {
			return null;
		}
		[$body, $sig] = explode('.', $token, 2);
		$expected = rtrim(strtr(base64_encode(hash_hmac('sha256', $body, $secret, true)), '+/', '-_'), '=');
		if (!hash_equals($expected, $sig)) {
			return null;
		}
		$json = base64_decode(strtr($body, '-_', '+/'), true);
		$parsed = json_decode($json === false ? '' : $json, true);
		if (!is_array($parsed) || !isset($parsed['n'], $parsed['exp'])) {
			return null;
		}
		if ((int) $parsed['exp'] < $now) {
			return null;
		}
		return array(
			'n' => (int) $parsed['n'],
			'exp' => (int) $parsed['exp'],
			'offered' => !empty($parsed['offered']),
			'declined' => !empty($parsed['declined']),
		);
	}
}

function wp_json_encode_fallback($value): string {
	if (function_exists('wp_json_encode')) {
		return (string) wp_json_encode($value);
	}
	return (string) json_encode($value);
}
