import { COPY } from "./copy";
import { widgetCss } from "./widget-css";
import { widgetRuntime } from "./widget-runtime.js";

export function buildWidgetScript(enabled: boolean): string {
  if (!enabled) {
    return "/* Sharifsells chat is off until lead delivery is configured. */\n";
  }
  return widgetRuntime
    .replace("__COPY_JSON__", JSON.stringify(COPY))
    .replace("__CSS_JSON__", JSON.stringify(widgetCss));
}

export function widgetStyles(): string {
  return widgetCss;
}
