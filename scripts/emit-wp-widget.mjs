import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { buildWidgetScript } from "../src/widget.ts";

const root = resolve(process.argv[2] || resolve(import.meta.dirname, ".."));
const assets = resolve(root, "wordpress-plugin/unify-ai-chat/assets");
mkdirSync(assets, { recursive: true });

let script = buildWidgetScript(true);
script = script
  .replaceAll('"/api/chat"', '"/wp-json/unify-chat/v1/chat"')
  .replaceAll('"/api/lead"', '"/wp-json/unify-chat/v1/lead"')
  .replaceAll('"/logo-white.png"', '"/wp-json/unify-chat/v1/logo"')
  .replaceAll('"/logo-white@2x.png"', '"/wp-json/unify-chat/v1/logo?size=2x"');

writeFileSync(resolve(assets, "widget.js"), script);
copyFileSync(resolve(root, "assets/logo-white.png"), resolve(assets, "logo-white.png"));
copyFileSync(resolve(root, "assets/logo-white@2x.png"), resolve(assets, "logo-white@2x.png"));
console.log(assets);
