<?php
/**
 * Lead checks and Follow Up Boss payloads. Mirrors src/lead.ts, src/fub.ts, and src/sites.ts.
 */

class Unify_Chat_Fub {
	const SITES = array(
		'sharifsells.com' => array(
			'source' => 'Sharifsells.com AI Chat',
			'recruiting' => 'Sharifsells.com AI Chat Recruiting',
		),
		'theunifyteam.com' => array(
			'source' => 'TheUnifyTeam.com AI Chat',
			'recruiting' => 'TheUnifyTeam.com AI Chat Recruiting',
		),
		'stunningnjhomes.com' => array(
			'source' => 'StunningNJHomes.com AI Chat',
			'recruiting' => 'StunningNJHomes.com AI Chat Recruiting',
		),
	);

	const ALLOWED_ORIGINS = array(
		'https://sharifsells.com',
		'https://www.sharifsells.com',
		'https://theunifyteam.com',
		'https://www.theunifyteam.com',
		'https://stunningnjhomes.com',
		'https://www.stunningnjhomes.com',
	);

	public static function canonical_host(?string $hostname): ?string {
		if (!$hostname) {
			return null;
		}
		$host = strtolower($hostname);
		if (str_starts_with($host, 'www.')) {
			$host = substr($host, 4);
		}
		return isset(self::SITES[$host]) ? $host : null;
	}

	public static function hostname_from(?string $value): ?string {
		if (!$value) {
			return null;
		}
		$parts = parse_url($value);
		if (!is_array($parts) || empty($parts['host'])) {
			return null;
		}
		return strtolower($parts['host']);
	}

	public static function attribution(?string $origin, ?string $referer, ?string $page_url): array {
		$origin_host = self::hostname_from($origin);
		$origin_site = self::canonical_host($origin_host);
		if ($origin_site) {
			return array('site' => $origin_site, 'host' => $origin_site);
		}
		$referer_host = self::hostname_from($referer);
		$referer_site = self::canonical_host($referer_host);
		if ($referer_site) {
			return array('site' => $referer_site, 'host' => $referer_site);
		}
		$page_host = self::hostname_from($page_url);
		$page_site = self::canonical_host($page_host);
		if ($page_site) {
			return array('site' => $page_site, 'host' => $page_site);
		}
		return array('site' => null, 'host' => $origin_host ?: $referer_host ?: $page_host);
	}

	public static function allowed_page_url(?string $value): ?string {
		if (!$value) {
			return null;
		}
		$parts = parse_url($value);
		if (!is_array($parts) || ($parts['scheme'] ?? '') !== 'https' || empty($parts['host'])) {
			return null;
		}
		if (!self::canonical_host($parts['host'])) {
			return null;
		}
		return $value;
	}

	public static function card_intent(array $user_texts): string {
		$blob = implode(' ', $user_texts);
		if (preg_match('/\b(?:join\w*|recruit\w*|agent|brokerage)\b/i', $blob)) {
			return 'recruit';
		}
		if (preg_match('/\b(?:selling|sold|sell|listing my|list my (?:home|house)|home value|worth)\b/i', $blob)) {
			return 'seller';
		}
		return 'buyer';
	}

	public static function resolve_intent($requested, array $transcript): string {
		$blob = '';
		foreach ($transcript as $message) {
			if (($message['role'] ?? '') === 'user') {
				$blob .= ($blob === '' ? '' : "\n") . $message['content'];
			}
		}
		$recruit = (bool) preg_match("/\b(join(?:ing)?|recruit|i'm an agent|i am an agent)\b/i", $blob);
		$seller = (bool) preg_match('/\b(?:selling|sold|sell|listing my|list my (?:home|house)|home value|worth)\b/i', $blob);
		if ($requested === 'recruit') {
			return 'recruit';
		}
		if ($requested === 'seller') {
			return 'seller';
		}
		if ($requested === 'buyer') {
			if ($recruit && !$seller) {
				return 'recruit';
			}
			if ($seller) {
				return 'seller';
			}
			return 'buyer';
		}
		if ($recruit) {
			return 'recruit';
		}
		if ($seller) {
			return 'seller';
		}
		return 'buyer';
	}

	public static function validate(array $body, int $now): array {
		if (isset($body['company_website']) && is_string($body['company_website']) && trim($body['company_website']) !== '') {
			return array('ok' => false, 'suppressed' => true);
		}
		$started = $body['startedAt'] ?? null;
		if (!is_int($started) && !is_float($started)) {
			return array('ok' => false, 'status' => 400, 'error' => 'timing', 'reply' => Unify_Chat_Copy::TOO_FAST);
		}
		$started = (int) $started;
		$elapsed = $now - $started;
		if ($elapsed < 4000 || $started > $now + 60000 || $elapsed > 86400000) {
			return array('ok' => false, 'status' => 400, 'error' => 'timing', 'reply' => Unify_Chat_Copy::TOO_FAST);
		}
		$name = self::clean($body['name'] ?? '', 80);
		if (!preg_match("/^[\\p{L}][\\p{L}\\s.'-]{1,79}$/u", $name)) {
			return array('ok' => false, 'status' => 400, 'error' => 'name', 'reply' => Unify_Chat_Copy::NEED_NAME);
		}
		$email = self::clean($body['email'] ?? '', 120);
		$phone = self::clean($body['phone'] ?? '', 40);
		if ($email !== '' && !preg_match('/^[^\s@]+@[^\s@]+\.[^\s@]+$/', $email)) {
			return array('ok' => false, 'status' => 400, 'error' => 'email', 'reply' => Unify_Chat_Copy::BAD_EMAIL);
		}
		if ($phone !== '' && strlen(Unify_Chat_Text::digits_only($phone)) !== 10) {
			return array('ok' => false, 'status' => 400, 'error' => 'phone', 'reply' => Unify_Chat_Copy::BAD_PHONE);
		}
		if ($email === '' && $phone === '') {
			return array('ok' => false, 'status' => 400, 'error' => 'contact', 'reply' => Unify_Chat_Copy::NEED_CONTACT);
		}
		if ($phone !== '' && ($body['consent'] ?? null) !== true) {
			return array('ok' => false, 'status' => 400, 'error' => 'consent', 'reply' => Unify_Chat_Copy::CONSENT_REQUIRED);
		}
		$transcript = self::transcript($body['transcript'] ?? array());
		if ($transcript === null) {
			return array('ok' => false, 'status' => 400, 'error' => 'transcript', 'reply' => Unify_Chat_Copy::SOFT_FALLBACK);
		}
		return array(
			'ok' => true,
			'lead' => array(
				'intent' => self::resolve_intent($body['intent'] ?? null, $transcript),
				'name' => $name,
				'email' => $email,
				'phone' => $phone,
				'timeline' => self::clean($body['timeline'] ?? '', 200),
				'towns' => self::clean($body['towns'] ?? '', 200),
				'priceRange' => self::clean($body['priceRange'] ?? '', 200),
				'address' => self::clean($body['address'] ?? '', 200),
				'brokerage' => self::clean($body['brokerage'] ?? '', 120),
				'yearsLicensed' => self::clean($body['yearsLicensed'] ?? '', 40),
				'recruitNote' => self::clean($body['recruitNote'] ?? '', 300),
				'consent' => ($body['consent'] ?? null) === true,
				'transcript' => $transcript,
				'pageUrl' => isset($body['pageUrl']) && is_string($body['pageUrl']) ? substr($body['pageUrl'], 0, 500) : '',
				'siteHost' => '',
			),
		);
	}

	public static function event(array $lead): array {
		$site = self::canonical_host($lead['siteHost'] ?? '') ?: self::canonical_host(self::hostname_from($lead['pageUrl'] ?? ''));
		$sources = $site ? self::SITES[$site] : self::SITES['sharifsells.com'];
		$intent = $lead['intent'];
		$source = $intent === 'recruit' ? $sources['recruiting'] : $sources['source'];
		$type = 'General Inquiry';
		if ($intent === 'seller') {
			$type = 'Seller Inquiry';
		} elseif ($intent !== 'recruit' && (($lead['towns'] ?? '') !== '' || ($lead['address'] ?? '') !== '' || ($lead['priceRange'] ?? '') !== '')) {
			$type = 'Property Inquiry';
		}
		$page = self::allowed_page_url($lead['pageUrl'] ?? '');
		$site_line = $site ?: (($lead['siteHost'] ?? '') !== '' ? $lead['siteHost'] : 'not given');
		$lines = array('Intent: ' . ($intent === 'recruit' ? 'Agent recruiting' : ($intent === 'seller' ? 'Seller' : 'Buyer')));
		if ($intent === 'recruit') {
			$lines[] = 'Current brokerage: ' . (($lead['brokerage'] ?? '') !== '' ? $lead['brokerage'] : 'not given');
			$lines[] = 'Years licensed: ' . (($lead['yearsLicensed'] ?? '') !== '' ? $lead['yearsLicensed'] : 'not given');
			if (($lead['recruitNote'] ?? '') !== '') {
				$lines[] = 'What they want to know: ' . $lead['recruitNote'];
			}
		} else {
			$lines[] = 'Timeline: ' . (($lead['timeline'] ?? '') !== '' ? $lead['timeline'] : 'not given');
			$lines[] = 'Towns: ' . (($lead['towns'] ?? '') !== '' ? $lead['towns'] : 'not given');
			if (($lead['priceRange'] ?? '') !== '') {
				$lines[] = 'Price range: ' . $lead['priceRange'];
			}
			if (($lead['address'] ?? '') !== '') {
				$lines[] = 'Property address: ' . $lead['address'];
			}
		}
		$lines[] = 'Consent to call or text: ' . (!empty($lead['consent']) ? 'yes' : 'no');
		$lines[] = 'Site: ' . $site_line;
		$lines[] = 'Page: ' . ($page ?: 'not given');
		$lines[] = '';
		$lines[] = 'Transcript:';
		$lines[] = self::format_transcript($lead['transcript'] ?? array());
		$person = array('name' => $lead['name']);
		if (($lead['email'] ?? '') !== '') {
			$person['emails'] = array(array('value' => $lead['email']));
		}
		if (($lead['phone'] ?? '') !== '') {
			$person['phones'] = array(array('value' => $lead['phone']));
		}
		if ($intent === 'recruit') {
			$person['tags'] = array('Recruit');
		}
		$event = array(
			'source' => $source,
			'system' => 'SharifsellsChat',
			'type' => $type,
			'message' => implode("\n", $lines),
			'person' => $person,
		);
		if ($page) {
			$event['sourceUrl'] = $page;
		}
		return $event;
	}

	public static function post_event(array $event, string $api_key): array {
		$body = wp_json_encode($event);
		$response = wp_remote_post('https://api.followupboss.com/v1/events', array(
			'timeout' => 8,
			'headers' => array(
				'Authorization' => 'Basic ' . base64_encode($api_key . ':'),
				'Content-Type' => 'application/json',
				'X-System' => 'SharifsellsChat',
			),
			'body' => $body,
		));
		if (is_wp_error($response)) {
			return array('ok' => false, 'status' => 0, 'detail' => $response->get_error_message());
		}
		$status = (int) wp_remote_retrieve_response_code($response);
		if ($status === 200 || $status === 201) {
			return array('ok' => true, 'status' => $status);
		}
		return array('ok' => false, 'status' => $status, 'detail' => substr((string) wp_remote_retrieve_body($response), 0, 300));
	}

	private static function format_transcript(array $transcript): string {
		if (count($transcript) === 0) {
			return '(no chat, fallback form)';
		}
		$lines = array();
		foreach ($transcript as $message) {
			$speaker = ($message['role'] ?? '') === 'user' ? 'Visitor' : 'Assistant';
			$content = trim(preg_replace('/\s+/', ' ', (string) ($message['content'] ?? '')) ?? '');
			$lines[] = $speaker . ': ' . $content;
		}
		return implode("\n", $lines);
	}

	private static function clean($value, int $max): string {
		if (!is_string($value)) {
			return '';
		}
		$value = str_replace(array('<', '>'), '', $value);
		$value = trim(preg_replace('/\s+/', ' ', $value) ?? '');
		return substr($value, 0, $max);
	}

	private static function transcript($value): ?array {
		if ($value === null) {
			return array();
		}
		if (!is_array($value) || count($value) > 24) {
			return null;
		}
		$messages = array();
		foreach ($value as $item) {
			if (!is_array($item)) {
				return null;
			}
			$role = $item['role'] ?? '';
			$content = isset($item['content']) && is_string($item['content']) ? trim(str_replace(array('<', '>'), '', $item['content'])) : '';
			if (($role !== 'user' && $role !== 'assistant') || $content === '') {
				return null;
			}
			$max = $role === 'user' ? 500 : 4000;
			if (strlen($content) > $max) {
				return null;
			}
			$messages[] = array('role' => $role, 'content' => $content);
		}
		return $messages;
	}
}
