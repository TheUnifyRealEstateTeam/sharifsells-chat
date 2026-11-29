#!/usr/bin/env bash
# Build dist/unify-ai-chat.zip from the WordPress plugin. dist/ stays gitignored.
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
plugin="$root/wordpress-plugin/unify-ai-chat"
dist="$root/dist"
mkdir -p "$dist"
npx esbuild "$root/scripts/emit-wp-widget.mjs" \
  --bundle \
  --platform=node \
  --format=esm \
  --outfile=/tmp/emit-wp-widget.mjs
node /tmp/emit-wp-widget.mjs "$root"
php -l "$plugin/unify-ai-chat.php" >/dev/null
rm -f "$dist/unify-ai-chat.zip"
(
  cd "$root/wordpress-plugin"
  zip -r "$dist/unify-ai-chat.zip" unify-ai-chat \
    -x "unify-ai-chat/tests/*" \
    -x "*.DS_Store"
)
echo "$dist/unify-ai-chat.zip"
