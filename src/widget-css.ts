export const widgetCss = `
:host {
  all: initial;
}
.shell, .shell * {
  font-family: system-ui, -apple-system, "Segoe UI", sans-serif !important;
  letter-spacing: normal !important;
  text-transform: none !important;
  font-style: normal !important;
  box-sizing: border-box;
}
.shell {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  height: 100%;
  color: #1e2430 !important;
  line-height: 1.45 !important;
  font-size: 16px !important;
  color-scheme: light;
}
.launcher {
  width: 60px;
  height: 60px;
  border: 0;
  border-radius: 999px;
  background: #10283f !important;
  color: #ffffff !important;
  display: grid;
  place-items: center;
  cursor: pointer;
  box-shadow: 0 10px 28px rgba(16, 40, 63, 0.28);
  flex: none;
}
.launcher svg, .send svg { width: 26px; height: 26px; display: block; }
.launcher:focus-visible, .close:focus-visible, .send:focus-visible, .chip:focus-visible, .text:focus-visible, .field input:focus-visible, .field select:focus-visible, .check input:focus-visible, .ghost:focus-visible, .submit:focus-visible {
  outline: 3px solid #c4a15a !important;
  outline-offset: 2px;
}
.panel {
  width: min(380px, calc(100vw - 32px));
  height: min(640px, calc(100dvh - 96px));
  max-height: calc(100dvh - 96px);
  margin: 0 0 12px;
  background: #ffffff !important;
  color: #1e2430 !important;
  border: 1px solid #e4dccb;
  border-radius: 18px;
  box-shadow: 0 16px 48px rgba(16, 40, 63, 0.2);
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}
.panel[hidden], .launcher[hidden], .chips[hidden], .lead[hidden] { display: none !important; }
.shell.is-wide { width: 100%; height: 100%; align-items: stretch; }
.shell.is-wide .panel {
  width: 100%;
  height: 100%;
  max-height: 100%;
  flex: 1;
  min-height: 0;
  margin: 0;
  border-radius: 0;
  border: 0;
}
.head, .rule, .status, .chips, .composer, .foot { flex: none; }
.head {
  background: #10283f !important;
  color: #ffffff !important;
  padding: 14px 14px 12px;
  display: flex;
  gap: 8px;
  align-items: flex-start;
}
.brand { flex: 1; min-width: 0; }
.logo {
  display: block;
  width: min(300px, 100%);
  height: auto;
  max-width: 100%;
}
.ai {
  margin: 6px 0 0;
  font-size: 12px !important;
  font-weight: 600 !important;
  line-height: 1.3 !important;
  color: #ffffff !important;
}
.rule { height: 3px; background: #c4a15a; flex: none; }
.close, .send, .chip, .ghost, .submit {
  font-weight: 650 !important;
  cursor: pointer;
}
.close {
  width: 40px;
  height: 40px;
  border: 0;
  border-radius: 999px;
  background: transparent !important;
  color: #ffffff !important;
  font-size: 22px !important;
  line-height: 1 !important;
}
.log {
  flex: 1 1 0;
  min-height: min(168px, 34dvh);
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  touch-action: pan-y;
  padding: 14px;
  background: #f7f4ee !important;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.msg {
  max-width: 88%;
  border-radius: 14px;
  padding: 10px 12px;
}
.msg p { margin: 0; font-size: 15px !important; line-height: 1.45 !important; }
.msg.assistant {
  align-self: flex-start;
  background: #ffffff !important;
  color: #1e2430 !important;
  border: 1px solid #eadfcd;
}
.msg.user {
  align-self: flex-end;
  background: #10283f !important;
  color: #ffffff !important;
}
.msg.user p { color: #ffffff !important; }
.notice {
  align-self: stretch;
  background: #fff8ea !important;
  color: #1e2430 !important;
  border: 1px solid #e4d3a8;
  border-radius: 12px;
  padding: 10px 12px;
  font-size: 14px !important;
}
.chips { display: flex; flex-wrap: wrap; gap: 8px; padding: 0 14px 10px; background: #f7f4ee !important; }
.chips[hidden], .lead[hidden], .status:empty { display: none !important; }
.chip, .ghost, .submit {
  border-radius: 999px;
  min-height: 40px;
  padding: 8px 12px;
  font-size: 14px !important;
}
.chip {
  border: 1px solid #d9cbb3;
  background: #ffffff !important;
  color: #10283f !important;
}
.lead {
  flex: 1 1 auto;
  min-height: 0;
  max-height: min(220px, 38dvh);
  margin: 0 14px 10px;
  padding: 12px;
  border: 1px solid #e4dccb;
  border-radius: 14px;
  background: #ffffff !important;
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  touch-action: pan-y;
}
.lead h3 { margin: 0 0 4px; font-size: 15px !important; font-weight: 700 !important; color: #10283f !important; }
.lead .help { margin: 0 0 10px; font-size: 14px !important; color: #3e4754 !important; }
.field { display: flex; flex-direction: column; gap: 4px; margin: 0 0 8px; }
.field[hidden] { display: none !important; }
.field span, .check span { font-size: 13px !important; font-weight: 650 !important; color: #1e2430 !important; }
.field input, .field select, .text {
  width: 100%;
  border: 1px solid #cfc3ae;
  border-radius: 10px;
  background: #ffffff !important;
  color: #1e2430 !important;
  font-size: 16px !important;
  padding: 10px 12px;
  min-height: 44px;
}
.consent {
  margin: 0 0 8px;
  font-size: 13px !important;
  line-height: 1.4 !important;
  color: #3e4754 !important;
}
.consent a {
  color: #10283f !important;
  font-weight: 650 !important;
  text-decoration: underline !important;
}
.check { display: flex; gap: 8px; align-items: flex-start; margin: 0 0 8px; }
.check input { width: 20px; height: 20px; margin-top: 2px; flex: none; }
.actions { display: flex; gap: 8px; justify-content: flex-end; }
.ghost { border: 1px solid #d9cbb3; background: #ffffff !important; color: #10283f !important; }
.submit { border: 0; background: #10283f !important; color: #ffffff !important; }
.submit:disabled, .send:disabled { opacity: 0.55; cursor: default; }
.hp {
  position: absolute !important;
  left: -9999px !important;
  width: 1px;
  height: 1px;
  overflow: hidden;
}
.composer {
  display: flex;
  gap: 8px;
  padding: 10px 12px calc(10px + env(safe-area-inset-bottom));
  border-top: 1px solid #eadfcd;
  background: #ffffff !important;
  align-items: flex-end;
}
.text { resize: none; min-height: 44px; max-height: 96px; }
.send {
  width: 44px;
  height: 44px;
  border: 0;
  border-radius: 12px;
  background: #10283f !important;
  color: #ffffff !important;
  flex: none;
}
.foot {
  padding: 8px 12px 12px;
  background: #ffffff !important;
  border-top: 1px solid #f0e7d8;
}
.legal, .fine {
  margin: 0;
  font-size: 12px !important;
  line-height: 1.4 !important;
  color: #3e4754 !important;
}
.legal { display: flex; gap: 6px; align-items: flex-start; font-weight: 650 !important; color: #1e2430 !important; }
.mark { width: 16px; height: 16px; flex: none; margin-top: 1px; }
.status { min-height: 0; padding: 0 14px; background: #f7f4ee !important; color: #3e4754 !important; font-size: 13px !important; }
@media (prefers-reduced-motion: reduce) {
  .shell, .shell * { transition: none !important; animation: none !important; }
}
`.trim();
