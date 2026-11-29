<?php
/**
 * Follow Up Boss key. Constant, then environment, then an encrypted settings value.
 * The key is never printed.
 */

class Unify_Chat_Secrets {
	public static function fub_api_key(): string {
		if (defined('UNIFY_CHAT_FUB_API_KEY') && is_string(UNIFY_CHAT_FUB_API_KEY) && UNIFY_CHAT_FUB_API_KEY !== '') {
			return UNIFY_CHAT_FUB_API_KEY;
		}
		$env = getenv('FUB_API_KEY');
		if (is_string($env) && $env !== '') {
			return $env;
		}
		if (function_exists('get_option')) {
			$stored = get_option('unify_chat_fub_key', '');
			if (is_string($stored) && $stored !== '') {
				return self::decrypt($stored);
			}
		}
		return '';
	}

	public static function configured(): bool {
		return self::fub_api_key() !== '';
	}

	public static function mask(): string {
		$key = self::fub_api_key();
		if ($key === '') {
			return '';
		}
		$tail = substr($key, -4);
		return 'Configured, ending in ' . $tail;
	}

	public static function encrypt(string $plain): string {
		if ($plain === '') {
			return '';
		}
		$key = self::cipher_key();
		if ($key === '') {
			return '';
		}
		$iv = random_bytes(16);
		$cipher = openssl_encrypt($plain, 'AES-256-CBC', $key, OPENSSL_RAW_DATA, $iv);
		if ($cipher === false) {
			return '';
		}
		return base64_encode($iv . $cipher);
	}

	public static function decrypt(string $stored): string {
		$raw = base64_decode($stored, true);
		if ($raw === false || strlen($raw) < 17) {
			return '';
		}
		$key = self::cipher_key();
		if ($key === '') {
			return '';
		}
		$iv = substr($raw, 0, 16);
		$cipher = substr($raw, 16);
		$plain = openssl_decrypt($cipher, 'AES-256-CBC', $key, OPENSSL_RAW_DATA, $iv);
		return is_string($plain) ? $plain : '';
	}

	private static function cipher_key(): string {
		if (defined('AUTH_KEY') && is_string(AUTH_KEY) && AUTH_KEY !== '') {
			return hash('sha256', AUTH_KEY, true);
		}
		return '';
	}
}
