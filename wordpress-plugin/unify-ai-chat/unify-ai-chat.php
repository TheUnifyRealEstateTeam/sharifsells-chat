<?php
/**
 * Plugin Name: Unify AI Chat
 * Description: AI chat for Unify Real Estate Team. Serves sharifsells.com, theunifyteam.com, and stunningnjhomes.com from this WordPress site.
 * Version: 1.1.0
 * Author: Unify Real Estate Team
 * Requires at least: 6.0
 * Requires PHP: 8.0
 * Text Domain: unify-ai-chat
 *
 * @package Unify_AI_Chat
 */

if (!defined('ABSPATH')) {
	exit;
}

if (!defined('UNIFY_CHAT_VERSION')) {
	define('UNIFY_CHAT_VERSION', '1.1.0');
}

require_once __DIR__ . '/includes/class-copy.php';
require_once __DIR__ . '/includes/class-text.php';
require_once __DIR__ . '/includes/class-engine.php';
require_once __DIR__ . '/includes/class-fub.php';
require_once __DIR__ . '/includes/class-cors.php';
require_once __DIR__ . '/includes/class-rate-limit.php';
require_once __DIR__ . '/includes/class-session.php';
require_once __DIR__ . '/includes/class-secrets.php';
require_once __DIR__ . '/includes/class-plugin.php';

Unify_Chat_Plugin::init();
