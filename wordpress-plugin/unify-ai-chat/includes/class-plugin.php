<?php
/**
 * WordPress hooks: REST API, settings, and the widget script.
 */

if (!defined('UNIFY_CHAT_VERSION')) {
	define('UNIFY_CHAT_VERSION', '1.1.0');
}

class Unify_Chat_Plugin {
	const OPTION_ENQUEUE = 'unify_chat_enqueue';

	public static function init(): void {
		add_action('rest_api_init', array(self::class, 'routes'));
		add_action('admin_menu', array(self::class, 'menu'));
		add_action('admin_init', array(self::class, 'register_settings'));
		add_action('wp_enqueue_scripts', array(self::class, 'enqueue'));
		add_filter('script_loader_tag', array(self::class, 'script_tag'), 10, 3);
		add_filter('rest_pre_serve_request', array(self::class, 'cors_headers'), 10, 4);
	}

	public static function routes(): void {
		$open = array('permission_callback' => '__return_true');
		register_rest_route('unify-chat/v1', '/chat', array(
			array_merge($open, array('methods' => array('POST', 'OPTIONS'), 'callback' => array(self::class, 'chat'))),
		));
		register_rest_route('unify-chat/v1', '/lead', array(
			array_merge($open, array('methods' => array('POST', 'OPTIONS'), 'callback' => array(self::class, 'lead'))),
		));
		register_rest_route('unify-chat/v1', '/health', array(
			array_merge($open, array('methods' => array('GET', 'OPTIONS'), 'callback' => array(self::class, 'health'))),
		));
		register_rest_route('unify-chat/v1', '/logo', array(
			array_merge($open, array('methods' => 'GET', 'callback' => array(self::class, 'logo'))),
		));
	}

	public static function cors_headers($served, $result, $request, $server) {
		if (!$request instanceof WP_REST_Request) {
			return $served;
		}
		$route = $request->get_route();
		if (!is_string($route) || !str_starts_with($route, '/unify-chat/v1/')) {
			return $served;
		}
		$origin = $request->get_header('origin');
		foreach (Unify_Chat_Cors::headers($origin) as $name => $value) {
			header($name . ': ' . $value);
		}
		if ($request->get_method() === 'OPTIONS') {
			status_header(204);
			return true;
		}
		return $served;
	}

	public static function health(): WP_REST_Response {
		return new WP_REST_Response(array(
			'ok' => true,
			'configured' => Unify_Chat_Secrets::configured(),
		), 200);
	}

	public static function chat(WP_REST_Request $request) {
		$blocked = self::gate($request);
		if ($blocked) {
			return $blocked;
		}
		$params = $request->get_json_params();
		if (!is_array($params)) {
			$params = array();
		}
		$messages = $params['messages'] ?? null;
		if (!is_array($messages) || count($messages) === 0 || count($messages) > 24) {
			return new WP_REST_Response(array('error' => 'messages', 'reply' => Unify_Chat_Copy::SOFT_FALLBACK), 400);
		}
		$parsed = array();
		$user_count = 0;
		foreach ($messages as $item) {
			if (!is_array($item)) {
				return new WP_REST_Response(array('error' => 'messages', 'reply' => Unify_Chat_Copy::SOFT_FALLBACK), 400);
			}
			$role = $item['role'] ?? '';
			$content = isset($item['content']) && is_string($item['content']) ? trim($item['content']) : '';
			if (($role !== 'user' && $role !== 'assistant') || $content === '') {
				return new WP_REST_Response(array('error' => 'messages', 'reply' => Unify_Chat_Copy::SOFT_FALLBACK), 400);
			}
			$max = $role === 'user' ? Unify_Chat_Engine::MAX_CHARS : 4000;
			if (strlen($content) > $max) {
				$reply = $role === 'user' ? Unify_Chat_Copy::MESSAGE_TOO_LONG : Unify_Chat_Copy::SOFT_FALLBACK;
				return new WP_REST_Response(array('error' => 'length', 'reply' => $reply), 400);
			}
			if ($role === 'user') {
				$user_count++;
			}
			$parsed[] = array('role' => $role, 'content' => $content);
		}
		$now = time();
		$session = Unify_Chat_Session::read(isset($params['session']) && is_string($params['session']) ? $params['session'] : null, Unify_Chat_Secrets::fub_api_key(), $now);
		if ($user_count > Unify_Chat_Engine::MAX_USER_MESSAGES || ($session['n'] ?? 0) >= Unify_Chat_Engine::MAX_USER_MESSAGES) {
			return new WP_REST_Response(array('error' => 'session_limit', 'reply' => Unify_Chat_Copy::TOO_MANY), 429);
		}
		$dismissed = ($params['leadDismissed'] ?? false) === true || !empty($session['declined']);
		$model = self::model();
		$result = Unify_Chat_Engine::compose($parsed, $model, !empty($session['offered']), $dismissed);
		$token = Unify_Chat_Session::sign(array(
			'n' => max($session['n'] ?? 0, $user_count),
			'exp' => $now + 12 * 60 * 60,
			'offered' => !empty($result['leadOffer']) || !empty($session['offered']),
			'declined' => $dismissed,
		), Unify_Chat_Secrets::fub_api_key());
		return new WP_REST_Response(array(
			'reply' => $result['reply'],
			'session' => $token,
			'leadOffer' => $result['leadOffer'],
			'fallback' => $result['fallback'],
			'messagesLeft' => max(0, Unify_Chat_Engine::MAX_USER_MESSAGES - $user_count),
		), 200);
	}

	public static function lead(WP_REST_Request $request) {
		$blocked = self::gate($request);
		if ($blocked) {
			return $blocked;
		}
		$params = $request->get_json_params();
		if (!is_array($params)) {
			$params = array();
		}
		$decision = Unify_Chat_Fub::validate($params, time() * 1000);
		if (empty($decision['ok'])) {
			if (!empty($decision['suppressed'])) {
				return new WP_REST_Response(array('ok' => true, 'suppressed' => true, 'thankYou' => Unify_Chat_Copy::THANK_YOU), 200);
			}
			return new WP_REST_Response(array('error' => $decision['error'], 'reply' => $decision['reply']), $decision['status']);
		}
		$attr = Unify_Chat_Fub::attribution(
			$request->get_header('origin'),
			$request->get_header('referer'),
			$decision['lead']['pageUrl'] ?? ''
		);
		$decision['lead']['siteHost'] = $attr['site'] ?: ($attr['host'] ?? '');
		$event = Unify_Chat_Fub::event($decision['lead']);
		$result = Unify_Chat_Fub::post_event($event, Unify_Chat_Secrets::fub_api_key());
		if (empty($result['ok'])) {
			return new WP_REST_Response(array(
				'ok' => false,
				'thankYou' => Unify_Chat_Copy::LEAD_FAILED,
				'reply' => Unify_Chat_Copy::LEAD_FAILED,
			), 200);
		}
		return new WP_REST_Response(array(
			'ok' => true,
			'thankYou' => Unify_Chat_Copy::THANK_YOU,
			'lead_type' => $decision['lead']['intent'],
		), 200);
	}

	public static function logo(WP_REST_Request $request) {
		$size = $request->get_param('size') === '2x' ? 'logo-white@2x.png' : 'logo-white.png';
		$path = dirname(__DIR__) . '/assets/' . $size;
		if (!is_readable($path)) {
			return new WP_REST_Response(array('error' => 'missing'), 404);
		}
		header('Content-Type: image/png');
		header('Cache-Control: public, max-age=86400');
		readfile($path);
		exit;
	}

	private static function gate(WP_REST_Request $request) {
		if ($request->get_method() === 'OPTIONS') {
			return new WP_REST_Response(null, 204);
		}
		$origin = $request->get_header('origin');
		if (!Unify_Chat_Cors::is_allowed($origin)) {
			return new WP_REST_Response(array('error' => 'origin', 'reply' => Unify_Chat_Copy::ORIGIN_BLOCKED), 403);
		}
		if (!Unify_Chat_Secrets::configured()) {
			return new WP_REST_Response(array('error' => 'unconfigured', 'reply' => Unify_Chat_Copy::UNCONFIGURED), 503);
		}
		if (!Unify_Chat_Rate_Limit::allow(self::client_ip())) {
			return new WP_REST_Response(array('error' => 'rate_limit', 'reply' => Unify_Chat_Copy::RATE_LIMITED), 429);
		}
		return null;
	}

	private static function client_ip(): string {
		if (!empty($_SERVER['HTTP_CF_CONNECTING_IP'])) {
			return trim((string) $_SERVER['HTTP_CF_CONNECTING_IP']);
		}
		if (!empty($_SERVER['REMOTE_ADDR'])) {
			return trim((string) $_SERVER['REMOTE_ADDR']);
		}
		return 'unknown';
	}

	private static function model(): ?callable {
		$base = '';
		$key = '';
		if (defined('UNIFY_CHAT_AI_BASE') && is_string(UNIFY_CHAT_AI_BASE)) {
			$base = UNIFY_CHAT_AI_BASE;
		}
		if (defined('UNIFY_CHAT_AI_API_KEY') && is_string(UNIFY_CHAT_AI_API_KEY)) {
			$key = UNIFY_CHAT_AI_API_KEY;
		}
		if ($base === '' || $key === '') {
			return null;
		}
		return function (array $messages) use ($base, $key) {
			$payload = array(
				array('role' => 'system', 'content' => Unify_Chat_Engine::system_prompt()),
			);
			foreach ($messages as $message) {
				$payload[] = array('role' => $message['role'], 'content' => $message['content']);
			}
			$response = wp_remote_post(rtrim($base, '/') . '/chat/completions', array(
				'timeout' => 20,
				'headers' => array(
					'Authorization' => 'Bearer ' . $key,
					'Content-Type' => 'application/json',
				),
				'body' => wp_json_encode(array(
					'model' => defined('UNIFY_CHAT_AI_MODEL') ? UNIFY_CHAT_AI_MODEL : 'gpt-4o-mini',
					'messages' => $payload,
					'max_tokens' => 220,
					'temperature' => 0.6,
				)),
			));
			if (is_wp_error($response)) {
				throw new RuntimeException($response->get_error_message());
			}
			$data = json_decode((string) wp_remote_retrieve_body($response), true);
			$content = $data['choices'][0]['message']['content'] ?? '';
			if (!is_string($content) || trim($content) === '') {
				throw new RuntimeException('empty model reply');
			}
			return $content;
		};
	}

	public static function asset_url(string $file): string {
		return plugins_url('assets/' . $file, dirname(__DIR__) . '/unify-ai-chat.php');
	}

	public static function script_version(): string {
		$path = dirname(__DIR__) . '/assets/widget.js';
		$mtime = @filemtime($path);
		if ($mtime === false) {
			return UNIFY_CHAT_VERSION;
		}
		return UNIFY_CHAT_VERSION . '-' . $mtime;
	}

	public static function embed_snippet(string $src, string $logo, string $logo2x): string {
		$versioned = $src;
		if (!str_contains($src, 'v=')) {
			$versioned .= (str_contains($src, '?') ? '&' : '?') . 'v=' . UNIFY_CHAT_VERSION;
		}
		return '<script src="' . $versioned . '" async data-no-minify="1" data-no-optimize="1" nowprocket data-logo-url="' . $logo . '" data-logo-2x-url="' . $logo2x . '"></script>';
	}

	public static function script_tag(string $tag, string $handle, string $src): string {
		if ($handle !== 'unify-ai-chat') {
			return $tag;
		}
		$logo = esc_url(self::asset_url('logo-white.png'));
		$logo2x = esc_url(self::asset_url('logo-white@2x.png'));
		$attrs = 'data-no-minify="1" data-no-optimize="1" nowprocket data-logo-url="' . $logo . '" data-logo-2x-url="' . $logo2x . '"';
		if (str_contains($tag, 'data-no-minify')) {
			return $tag;
		}
		return preg_replace('/<script\b/', '<script ' . $attrs, $tag, 1) ?? $tag;
	}

	public static function enqueue(): void {
		if (get_option(self::OPTION_ENQUEUE, '1') !== '1') {
			return;
		}
		if (!Unify_Chat_Secrets::configured()) {
			return;
		}
		$src = self::asset_url('widget.js');
		wp_enqueue_script('unify-ai-chat', $src, array(), self::script_version(), array('in_footer' => true, 'strategy' => 'async'));
	}

	public static function menu(): void {
		add_options_page('Unify AI Chat', 'Unify AI Chat', 'manage_options', 'unify-ai-chat', array(self::class, 'render_settings'));
	}

	public static function register_settings(): void {
		register_setting('unify_chat', self::OPTION_ENQUEUE, array(
			'type' => 'string',
			'sanitize_callback' => function ($value) {
				return $value === '1' ? '1' : '0';
			},
			'default' => '1',
		));
	}

	public static function render_settings(): void {
		if (!current_user_can('manage_options')) {
			return;
		}
		if (isset($_POST['unify_chat_save']) && check_admin_referer('unify_chat_save')) {
			$enqueue = isset($_POST['unify_chat_enqueue']) ? '1' : '0';
			update_option(self::OPTION_ENQUEUE, $enqueue);
			if (!empty($_POST['unify_chat_clear_key'])) {
				delete_option('unify_chat_fub_key');
			}
			$posted = isset($_POST['unify_chat_fub_key']) ? trim((string) wp_unslash($_POST['unify_chat_fub_key'])) : '';
			if ($posted !== '') {
				$encrypted = Unify_Chat_Secrets::encrypt($posted);
				if ($encrypted === '') {
					echo '<div class="notice notice-error"><p>The key could not be saved. Set UNIFY_CHAT_FUB_API_KEY in wp-config.php instead.</p></div>';
				} else {
					update_option('unify_chat_fub_key', $encrypted, false);
				}
			}
			echo '<div class="notice notice-success"><p>Saved.</p></div>';
		}
		$mask = Unify_Chat_Secrets::mask();
		$from_config = defined('UNIFY_CHAT_FUB_API_KEY') && UNIFY_CHAT_FUB_API_KEY !== '';
		echo '<div class="wrap"><h1>Unify AI Chat</h1>';
		echo '<form method="post">';
		wp_nonce_field('unify_chat_save');
		echo '<table class="form-table"><tr><th scope="row">Show the chat on this site</th><td>';
		echo '<label><input type="checkbox" name="unify_chat_enqueue" value="1" ' . checked(get_option(self::OPTION_ENQUEUE, '1'), '1', false) . '> Enqueue the widget</label>';
		echo '<p class="description">Turn this off on a site that only hosts the API and is embedded elsewhere with a script tag.</p></td></tr>';
		echo '<tr><th scope="row">Follow Up Boss API key</th><td>';
		if ($from_config) {
			echo '<p>Set in wp-config.php. The settings field is ignored while that constant is present.</p>';
		} else {
			echo '<input type="password" class="regular-text" name="unify_chat_fub_key" value="" autocomplete="new-password" placeholder="' . esc_attr($mask !== '' ? 'Leave blank to keep the saved key' : 'Paste the API key') . '">';
			echo '<p class="description">' . ($mask !== '' ? esc_html($mask) : 'Not set. You can also define UNIFY_CHAT_FUB_API_KEY in wp-config.php.') . '</p>';
			echo '<label><input type="checkbox" name="unify_chat_clear_key" value="1"> Remove the saved key</label>';
		}
		echo '</td></tr></table>';
		echo '<p><button class="button button-primary" name="unify_chat_save" value="1">Save</button></p>';
		echo '</form>';
		$src = esc_url(self::asset_url('widget.js'));
		$logo = esc_url(self::asset_url('logo-white.png'));
		$logo2x = esc_url(self::asset_url('logo-white@2x.png'));
		echo '<h2>Embed on the other Unify sites</h2>';
		echo '<p>Paste this one line in the global footer. It loads the chat from this WordPress site. The extra attributes keep WP Rocket from delaying or rewriting the file.</p>';
		echo '<code>' . esc_html(self::embed_snippet($src, $logo, $logo2x)) . '</code>';
		echo '</div>';
	}
}
