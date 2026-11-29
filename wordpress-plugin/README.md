# Unify AI Chat for WordPress

This plugin is the SiteGround version of the chat in the Cloudflare Worker. Install it on one WordPress site (`sharifsells.com` or `theunifyteam.com`). That site serves the chat API. The other Unify sites load the same bubble with one script tag. No DNS change is required.

The compliance rules match the Worker: New Jersey only, TCPA consent, negotiable commissions, recruiting fields, paired phone numbers, and the three Follow Up Boss sources.

## Build the zip

From the repo root:

```bash
bash scripts/build-wp-plugin.sh
```

Upload `dist/unify-ai-chat.zip` in WordPress under Plugins, Add New, Upload. `dist/` is gitignored.

## Secret

Prefer `wp-config.php`, above the "That's all" line:

```php
define('UNIFY_CHAT_FUB_API_KEY', 'your Follow Up Boss key');
```

An environment variable named `FUB_API_KEY` is used when that constant is not set. If neither is set, paste the key on Settings, Unify AI Chat. The saved value is encrypted with `AUTH_KEY` and the page only shows that a key is configured, plus the last four characters. The key is never sent to the browser.

Optional live model. Leave these unset to use the built in answers, which follow the same guardrails. To call an OpenAI compatible chat API instead:

```php
define('UNIFY_CHAT_AI_BASE', 'https://api.openai.com/v1');
define('UNIFY_CHAT_AI_API_KEY', 'your model key');
define('UNIFY_CHAT_AI_MODEL', 'gpt-4o-mini');
```

## Embed

On the WordPress site where the plugin is installed, Settings, Unify AI Chat, leave "Enqueue the widget" checked. That site shows the bubble without an extra tag.

On the other sites, put this in the global footer. Change the host if the plugin is installed on `theunifyteam.com` instead of `sharifsells.com`.

```html
<script src="https://www.sharifsells.com/wp-content/plugins/unify-ai-chat/assets/widget.js?v=1.1.0" async data-no-minify="1" data-no-optimize="1" nowprocket data-logo-url="https://www.sharifsells.com/wp-content/plugins/unify-ai-chat/assets/logo-white.png" data-logo-2x-url="https://www.sharifsells.com/wp-content/plugins/unify-ai-chat/assets/logo-white@2x.png"></script>
```

The `nowprocket` attributes keep WP Rocket from delaying the bubble or rewriting the file into a cache path that cannot find the logo. The Settings page prints this line with the correct host.

Use that same line in Sierra Interactive on `stunningnjhomes.com`.

The chat API accepts only these origins, with and without www: `sharifsells.com`, `theunifyteam.com`, and `stunningnjhomes.com`.

## Endpoints

- `POST /wp-json/unify-chat/v1/chat`
- `POST /wp-json/unify-chat/v1/lead`
- `GET /wp-json/unify-chat/v1/health`
- `GET /wp-json/unify-chat/v1/logo` and `?size=2x`

Health returns `{ "ok": true, "configured": true }` and does not include the API key.

## Tests

```bash
php wordpress-plugin/unify-ai-chat/tests/run.php
```

Run `bash scripts/build-wp-plugin.sh` first so the widget file the tests read is current.
