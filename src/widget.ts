import { COPY } from "./copy";
import { CARD_RECRUIT, CARD_SELLER } from "./intent";
import { widgetCss } from "./widget-css";
import { widgetRuntime } from "./widget-runtime.js";

export function buildWidgetScript(enabled: boolean): string {
  if (!enabled) {
    return "/* Sharifsells chat is off until lead delivery is configured. */\n";
  }
  return widgetRuntime
    .replace("__COPY_JSON__", JSON.stringify(COPY))
    .replace("__CSS_JSON__", JSON.stringify(widgetCss))
    .replace("__CARD_RECRUIT__", CARD_RECRUIT.toString())
    .replace("__CARD_SELLER__", CARD_SELLER.toString());
}

export function widgetStyles(): string {
  return widgetCss;
}
