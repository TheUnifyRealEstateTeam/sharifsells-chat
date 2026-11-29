<?php
/**
 * CORS allowlist for the three Unify sites.
 */

class Unify_Chat_Cors {
	public static function is_allowed(?string $origin): bool {
		if (!$origin) {
			return false;
		}
		if (in_array($origin, Unify_Chat_Fub::ALLOWED_ORIGINS, true)) {
			return true;
		}
		$parts = parse_url($origin);
		if (!is_array($parts) || ($parts['scheme'] ?? '') !== 'http') {
			return false;
		}
		$host = strtolower($parts['host'] ?? '');
		return $host === 'localhost' || $host === '127.0.0.1';
	}

	public static function headers(?string $origin): array {
		if (!self::is_allowed($origin)) {
			return array();
		}
		return array(
			'Access-Control-Allow-Origin' => $origin,
			'Vary' => 'Origin',
			'Access-Control-Allow-Methods' => 'POST, GET, OPTIONS',
			'Access-Control-Allow-Headers' => 'Content-Type',
			'Access-Control-Max-Age' => '86400',
		);
	}
}
