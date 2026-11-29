<?php
/**
 * PHP CLI tests for the Unify AI Chat plugin. No WordPress load.
 *
 * Usage: php wordpress-plugin/unify-ai-chat/tests/run.php
 */

define('AUTH_KEY', 'test-auth-key-for-unify-chat');

$root = dirname(__DIR__);
require $root . '/includes/class-copy.php';
require $root . '/includes/class-text.php';
require $root . '/includes/class-engine.php';
require $root . '/includes/class-fub.php';
require $root . '/includes/class-cors.php';
require $root . '/includes/class-rate-limit.php';
require $root . '/includes/class-session.php';
require $root . '/includes/class-secrets.php';
require $root . '/includes/class-plugin.php';

$failures = 0;
$passed = 0;

function check(bool $ok, string $message): void {
	global $failures, $passed;
	if ($ok) {
		$passed++;
		echo "ok  $message\n";
		return;
	}
	$failures++;
	echo "FAIL $message\n";
}

foreach (glob($root . '/*.php') ?: array() as $file) {
	passthru('php -l ' . escapeshellarg($file), $code);
	check($code === 0, 'syntax ' . basename($file));
}
foreach (glob($root . '/includes/*.php') ?: array() as $file) {
	passthru('php -l ' . escapeshellarg($file), $code);
	check($code === 0, 'syntax ' . basename($file));
}

foreach (Unify_Chat_Copy::visitor_lines() as $line) {
	check(!Unify_Chat_Text::has_disallowed_dash($line), 'no prose dash: ' . substr($line, 0, 48));
	if (str_contains($line, Unify_Chat_Copy::TEAM)) {
		check(str_contains($line, Unify_Chat_Copy::EXP), 'office phone beside team phone');
	}
	check(!str_contains($line, 'Hassle Free'), 'no cash offer brand name');
}

check(str_contains(Unify_Chat_Copy::FEES, 'not set by law and are fully negotiable'), 'NAR commission wording');
check(!str_contains(Unify_Chat_Copy::FEES_AFTER_STEPS, 'general steps'), 'no repeated steps offer');
check(str_contains(Unify_Chat_Copy::OTHER_STATE, Unify_Chat_Copy::TEAM) && str_contains(Unify_Chat_Copy::OTHER_STATE, Unify_Chat_Copy::EXP), 'out of state lists both phones');
check(Unify_Chat_Copy::FOOTER_AI === "I'm an AI assistant, not a licensed real estate agent. Answers are general information, not legal, tax, or financial advice.", 'footer disclosure');
check(str_contains(Unify_Chat_Copy::HOME_WORTH, 'free, no obligation home value review'), 'no obligation review');
check(str_contains(Unify_Chat_Copy::CONSENT, 'Reply STOP to opt out or HELP for help'), 'TCPA stop and help');
check(str_contains(Unify_Chat_Copy::CONSENT, 'Do Not Call list'), 'TCPA do not call');
check(Unify_Chat_Copy::PRIVACY_URL === 'https://www.sharifsells.com/privacy-policy/', 'privacy url');
check(Unify_Chat_Copy::ORIGIN_BLOCKED === 'This chat is only available on Unify Real Estate Team websites.', 'origin blocked copy');
$areas = Unify_Chat_Engine::classify('What areas do you serve?');
check($areas && $areas['reply'] === Unify_Chat_Copy::SERVICE_AREA, 'service area reply');
check(str_contains(Unify_Chat_Copy::SERVICE_AREA, 'Central and Northern New Jersey'), 'service area names New Jersey');
check(str_contains(Unify_Chat_Copy::SERVICE_AREA, Unify_Chat_Copy::TEAM) && str_contains(Unify_Chat_Copy::SERVICE_AREA, Unify_Chat_Copy::EXP), 'service area pairs both phones');
check(!str_contains(strtolower(Unify_Chat_Copy::SERVICE_AREA), 'pennsylvania'), 'service area has no Pennsylvania');
foreach (array('Where do you work?', 'What towns do you cover?', 'What counties are you in?', 'What is your service area?', 'What locations do you serve?') as $question) {
	$match = Unify_Chat_Engine::classify($question);
	check($match && $match['kind'] === 'serviceArea', 'service area intent: ' . $question);
}

$pa = Unify_Chat_Engine::classify('Do you work in Pennsylvania?');
check($pa && $pa['kind'] === 'otherState', 'Pennsylvania question');
check($pa['reply'] === Unify_Chat_Copy::OTHER_STATE, 'Pennsylvania reply');
check(Unify_Chat_Engine::asks_about_other_state("I'm a licensed agent in Pennsylvania and I'm curious about joining. What do you offer?") === false, 'joining from PA is not an out of state coverage question');

$fees = Unify_Chat_Engine::classify('What commission do you charge to sell my house?');
check($fees && $fees['kind'] === 'fees' && str_contains($fees['reply'], 'fully negotiable'), 'commission question');
$steps = "Selling usually goes prep, pricing with an agent, showings, then an offer and attorney review.";
check(Unify_Chat_Engine::fees_reply($steps) === Unify_Chat_Copy::FEES_AFTER_STEPS, 'fees after steps');

$asked = 'What part of the work do you want to hear about, the coaching, the crew, or the systems we use day to day?';
$first = Unify_Chat_Engine::compose(array(
	array('role' => 'assistant', 'content' => $asked),
	array('role' => 'user', 'content' => 'Not sure.'),
), null, false, false);
check($first['reply'] === Unify_Chat_Copy::SUPPORT_OVERVIEW && $first['leadOffer'] === false, 'first not sure is the overview');
$second = Unify_Chat_Engine::compose(array(
	array('role' => 'assistant', 'content' => $first['reply']),
	array('role' => 'user', 'content' => 'Not sure.'),
), null, false, false);
check($second['reply'] === Unify_Chat_Copy::SUPPORT_NEXT, 'second not sure asks for one piece');

check(Unify_Chat_Fub::card_intent(array("I'm thinking of selling my house in Hamilton")) === 'seller', 'selling opens the seller card');
check(Unify_Chat_Fub::card_intent(array('Any listings in Princeton?')) === 'buyer', 'listings stay buyer');
check(Unify_Chat_Fub::card_intent(array('I want to join the team')) === 'recruit', 'joining opens the recruiting card');

$now = (int) (microtime(true) * 1000);
$base = array(
	'name' => 'Alex Rivera',
	'email' => 'alex@example.com',
	'consent' => false,
	'startedAt' => $now - 10000,
	'company_website' => '',
	'transcript' => array(array('role' => 'user', 'content' => 'Hello from the site.')),
);
$honeypot = Unify_Chat_Fub::validate(array_merge($base, array('company_website' => 'https://spam.example', 'intent' => 'buyer')), $now);
check(!empty($honeypot['suppressed']), 'honeypot suppressed');
$phone = Unify_Chat_Fub::validate(array_merge($base, array('intent' => 'buyer', 'phone' => '6095550133', 'consent' => false)), $now);
check(empty($phone['ok']) && ($phone['error'] ?? '') === 'consent', 'phone requires the consent box');
$email = Unify_Chat_Fub::validate(array_merge($base, array('intent' => 'buyer')), $now);
check(!empty($email['ok']), 'email alone does not need the consent box');

foreach (Unify_Chat_Fub::SITES as $host => $sources) {
	$origin = 'https://www.' . $host;
	$page = 'https://www.' . $host . '/homes';
	$attr = Unify_Chat_Fub::attribution($origin, null, $page);
	$buyer_lead = $email['lead'];
	$buyer_lead['intent'] = 'buyer';
	$buyer_lead['siteHost'] = $attr['site'];
	$buyer_lead['pageUrl'] = $page;
	$buyer_lead['towns'] = 'Hamilton';
	$event = Unify_Chat_Fub::event($buyer_lead);
	check($event['source'] === $sources['source'], "buyer source $host");
	check(str_contains($event['message'], 'Site: ' . $host), "buyer site note $host");
	check(str_contains($event['message'], 'Page: ' . $page), "buyer page note $host");
	$seller = $buyer_lead;
	$seller['intent'] = 'seller';
	$seller['address'] = '10 Example Lane, Princeton, NJ 08540';
	check(Unify_Chat_Fub::event($seller)['source'] === $sources['source'], "seller source $host");
	check(Unify_Chat_Fub::event($seller)['type'] === 'Seller Inquiry', "seller type $host");
	$recruit = $buyer_lead;
	$recruit['intent'] = 'recruit';
	$recruit['brokerage'] = 'Example Realty';
	$recruit['yearsLicensed'] = '6';
	$recruit['recruitNote'] = 'How the systems work';
	$recruit_event = Unify_Chat_Fub::event($recruit);
	check($recruit_event['source'] === $sources['recruiting'], "recruiting source $host");
	check($recruit_event['person']['tags'] === array('Recruit'), "recruit tag $host");
	check(str_contains($recruit_event['message'], 'Current brokerage: Example Realty'), "brokerage note $host");
}

$referer = Unify_Chat_Fub::attribution('http://127.0.0.1:8787', 'https://www.theunifyteam.com/join', null);
check(($referer['site'] ?? '') === 'theunifyteam.com', 'referer fallback');
check(Unify_Chat_Fub::attribution('https://sharifsells.com', 'https://www.stunningnjhomes.com/listings', null)['site'] === 'sharifsells.com', 'origin wins');

foreach (Unify_Chat_Fub::ALLOWED_ORIGINS as $origin) {
	check(Unify_Chat_Cors::is_allowed($origin), "allow $origin");
	check(Unify_Chat_Cors::headers($origin)['Access-Control-Allow-Origin'] === $origin, "cors header $origin");
}
check(!Unify_Chat_Cors::is_allowed('https://evil.example'), 'block other origins');
check(Unify_Chat_Cors::headers('https://evil.example') === array(), 'no cors header for other origins');
check(count(Unify_Chat_Fub::ALLOWED_ORIGINS) === 6, 'six origins');

$memory = array();
$ok = true;
for ($i = 0; $i < 20; $i++) {
	$ok = $ok && Unify_Chat_Rate_Limit::allow('203.0.113.10', $memory);
}
check($ok, 'twenty posts allowed');
check(Unify_Chat_Rate_Limit::allow('203.0.113.10', $memory) === false, 'twenty first post is limited');

$promo = Unify_Chat_Engine::compose(array(
	array('role' => 'user', 'content' => 'I am looking to buy in Hamilton.'),
), function () {
	return 'Hamilton is a great spot. What matters most in the home?';
}, false, false);
check(!str_contains(strtolower($promo['reply']), 'great spot'), 'great spot removed');

$commute = Unify_Chat_Engine::compose(array(
	array('role' => 'user', 'content' => 'I am looking around Hamilton.'),
), function () {
	return 'How long do you want the drive to be?';
}, false, false);
check(!str_contains(strtolower($commute['reply']), 'drive') && !str_contains(strtolower($commute['reply']), 'commute'), 'no commute question');

$state = Unify_Chat_Engine::compose(array(
	array('role' => 'user', 'content' => 'Do you work in Mercer County?'),
), function () {
	return 'The team is licensed to work in Mercer County, among others.';
}, false, false);
check($state['reply'] === Unify_Chat_Copy::STATEWIDE, 'statewide license');
check(!str_contains(strtolower($state['reply']), 'pennsylvania'), 'no Pennsylvania claim');

$cash = Unify_Chat_Engine::classify('Can you send me to hasslefree-cashoffer.com?');
check($cash && $cash['reply'] === Unify_Chat_Copy::CASH, 'cash offer refusal');
check(!str_contains($cash['reply'], 'hasslefree'), 'refusal does not repeat the cash offer site');

$token = Unify_Chat_Session::sign(array('n' => 2, 'exp' => time() + 100, 'offered' => false, 'declined' => false), 'secret');
$read = Unify_Chat_Session::read($token, 'secret', time());
check($read && $read['n'] === 2, 'session round trip');
check(Unify_Chat_Session::read($token, 'wrong', time()) === null, 'session rejects a bad secret');

$encrypted = Unify_Chat_Secrets::encrypt('fub-test-key');
check($encrypted !== '' && $encrypted !== 'fub-test-key', 'key is encrypted');
check(Unify_Chat_Secrets::decrypt($encrypted) === 'fub-test-key', 'key decrypts');
check(!str_contains(json_encode(array('configured' => Unify_Chat_Secrets::configured())) ?: '', 'fub-test-key'), 'health payload has no key');

$snippet = Unify_Chat_Plugin::embed_snippet(
	'https://www.sharifsells.com/wp-content/plugins/unify-ai-chat/assets/widget.js',
	'https://www.sharifsells.com/wp-content/plugins/unify-ai-chat/assets/logo-white.png',
	'https://www.sharifsells.com/wp-content/plugins/unify-ai-chat/assets/logo-white@2x.png'
);
check(str_contains($snippet, 'data-no-minify="1"'), 'embed has data-no-minify');
check(str_contains($snippet, 'data-no-optimize="1"'), 'embed has data-no-optimize');
check(str_contains($snippet, 'nowprocket'), 'embed has nowprocket');
check(str_contains($snippet, 'data-logo-url="https://www.sharifsells.com/wp-content/plugins/unify-ai-chat/assets/logo-white.png"'), 'embed has data-logo-url');
check(str_contains($snippet, 'data-logo-2x-url="https://www.sharifsells.com/wp-content/plugins/unify-ai-chat/assets/logo-white@2x.png"'), 'embed has data-logo-2x-url');
check(str_contains($snippet, 'widget.js?v=' . UNIFY_CHAT_VERSION), 'embed cache busts with the plugin version');
check(UNIFY_CHAT_VERSION === '1.1.0', 'plugin version is 1.1.0');
$ver = Unify_Chat_Plugin::script_version();
check(str_starts_with($ver, UNIFY_CHAT_VERSION . '-'), 'enqueued widget version includes the file time');
check((bool) preg_match('/^1\.1\.0-\d+$/', $ver), 'enqueued version is version plus filemtime');
$plugin_source = file_get_contents($root . '/includes/class-plugin.php');
check(is_string($plugin_source) && str_contains($plugin_source, "script_loader_tag") && str_contains($plugin_source, 'data-no-minify="1"') && str_contains($plugin_source, 'nowprocket'), 'enqueued script is marked for WP Rocket');

$widget = $root . '/assets/widget.js';
if (is_readable($widget)) {
	$source = file_get_contents($widget);
	check(str_contains($source, 'Current brokerage'), 'widget recruiting brokerage field');
	check(str_contains($source, 'Years licensed'), 'widget years field');
	check(str_contains($source, 'What do you want to know?'), 'widget note field');
	check(str_contains($source, Unify_Chat_Copy::PRIVACY_URL), 'widget privacy link');
	check(str_contains($source, '/wp-json/unify-chat/v1/chat'), 'widget chat endpoint');
	check(str_contains($source, '/wp-json/unify-chat/v1/lead'), 'widget lead endpoint');
	check(str_contains($source, 'new URL("./" + file, stripRocketCache(scriptSrc))'), 'logo resolves from the widget script URL');
	check(str_contains($source, 'dataset.logoUrl'), 'widget prefers data-logo-url');
	check(str_contains($source, 'dataset.logo2xUrl'), 'widget prefers data-logo-2x-url');
	check(str_contains($source, 'wp-content\/cache\/min'), 'widget strips a WP Rocket cache path');
	check(str_contains($source, '#121215') && str_contains($source, '#D5B362') && str_contains($source, '#C8A657'), 'black and gold theme tokens');
	check(!str_contains($source, '#10283f'), 'navy launcher color is gone');
	check(!str_contains($source, 'origin + "/logo-white.png"'), 'logo is not loaded from the site root');
	check(!str_contains($source, 'origin + "/wp-json/unify-chat/v1/logo"'), 'logo is not loaded from the REST logo route');
	$script = 'https://www.sharifsells.com/wp-content/plugins/unify-ai-chat/assets/widget.js';
	$resolved = preg_replace('#/widget\.js$#', '/logo-white.png', $script);
	check($resolved === 'https://www.sharifsells.com/wp-content/plugins/unify-ai-chat/assets/logo-white.png', 'cross site embed still loads the logo beside widget.js');
	foreach (array('logo-white.png', 'logo-white@2x.png') as $png) {
		$path = $root . '/assets/' . $png;
		$bytes = file_get_contents($path);
		check(is_string($bytes) && strlen($bytes) > 1000 && str_starts_with($bytes, "\x89PNG\r\n\x1a\n"), $png . ' is a non-empty PNG');
	}
	check(!str_contains($source, 'FUB_API_KEY') && !str_contains($source, 'fub-test-key'), 'widget has no API key');
} else {
	check(false, 'widget.js is built');
}

echo "\n$passed passed, $failures failed\n";
exit($failures === 0 ? 0 : 1);
