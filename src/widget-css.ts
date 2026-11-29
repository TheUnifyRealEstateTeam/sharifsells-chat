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
  color: #1A1A1D !important;
  line-height: 1.45 !important;
  font-size: 16px !important;
  color-scheme: light;
}
.launcher {
  width: 60px;
  height: 60px;
  border: 2px solid #D5B362;
  border-radius: 999px;
  background: #121215 !important;
  color: #D5B362 !important;
  display: grid;
  place-items: center;
  cursor: pointer;
  box-shadow: 0 10px 28px rgba(11, 11, 13, 0.55);
  flex: none;
}
.launcher:hover {
  background: linear-gradient(135deg, #9C793B 0%, #D5B362 100%) !important;
  color: #121215 !important;
  border-color: #D5B362;
}
.launcher svg, .send svg { width: 26px; height: 26px; display: block; }
.launcher:focus-visible, .close:focus-visible, .send:focus-visible, .chip:focus-visible, .text:focus-visible, .field input:focus-visible, .field select:focus-visible, .check input:focus-visible, .ghost:focus-visible, .submit:focus-visible {
  outline: 3px solid #C8A657 !important;
  outline-offset: 2px;
}
.panel {
  width: min(380px, calc(100vw - 32px));
  height: min(640px, calc(100dvh - 96px));
  max-height: calc(100dvh - 96px);
  margin: 0 0 12px;
  background: #FAF8F4 !important;
  color: #1A1A1D !important;
  border: 1px solid #E8E3D9;
  border-radius: 18px;
  box-shadow: 0 16px 48px rgba(11, 11, 13, 0.28);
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
  background: #121215 !important;
  color: #ffffff !important;
  border-bottom: 1px solid #C8A657;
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
.rule { height: 2px; background: #C8A657; flex: none; }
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
  background: #FAF8F4 !important;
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
  color: #1A1A1D !important;
  border: 1px solid #E8E3D9;
}
.msg.user {
  align-self: flex-end;
  background: #121215 !important;
  color: #ffffff !important;
}
.msg.user p { color: #ffffff !important; }
.notice {
  align-self: stretch;
  background: #FAF8F4 !important;
  color: #1A1A1D !important;
  border: 1px solid #C8A657;
  border-radius: 12px;
  padding: 10px 12px;
  font-size: 14px !important;
}
.chips { display: flex; flex-wrap: wrap; gap: 8px; padding: 0 14px 10px; background: #FAF8F4 !important; }
.chips[hidden], .lead[hidden], .status:empty { display: none !important; }
.chip, .ghost, .submit {
  border-radius: 999px;
  min-height: 40px;
  padding: 8px 12px;
  font-size: 14px !important;
}
.chip {
  border: 1px solid #C8A657;
  background: #ffffff !important;
  color: #121215 !important;
}
.chip:hover {
  border-color: #9C793B;
  background: linear-gradient(135deg, #9C793B 0%, #D5B362 100%) !important;
  color: #121215 !important;
}
.lead {
  flex: 1 1 auto;
  min-height: 0;
  max-height: min(220px, 38dvh);
  margin: 0 14px 10px;
  padding: 12px;
  border: 1px solid #E8E3D9;
  border-radius: 14px;
  background: #ffffff !important;
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  touch-action: pan-y;
}
.lead h3 { margin: 0 0 4px; font-size: 15px !important; font-weight: 700 !important; color: #121215 !important; }
.lead .help { margin: 0 0 10px; font-size: 14px !important; color: #3e4754 !important; }
.field { display: flex; flex-direction: column; gap: 4px; margin: 0 0 8px; }
.field[hidden] { display: none !important; }
.field span, .check span { font-size: 13px !important; font-weight: 650 !important; color: #1A1A1D !important; }
.field input, .field select, .text {
  width: 100%;
  border: 1px solid #C8A657;
  border-radius: 10px;
  background: #ffffff !important;
  color: #1A1A1D !important;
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
  color: #121215 !important;
  font-weight: 650 !important;
  text-decoration: underline !important;
  text-decoration-color: #C8A657;
}
.check { display: flex; gap: 8px; align-items: flex-start; margin: 0 0 8px; }
.check input { width: 20px; height: 20px; margin-top: 2px; flex: none; }
.actions { display: flex; gap: 8px; justify-content: flex-end; }
.ghost { border: 1px solid #C8A657; background: #ffffff !important; color: #121215 !important; }
.ghost:hover { border-color: #9C793B; color: #121215 !important; }
.submit {
  border: 0;
  background: linear-gradient(135deg, #9C793B 0%, #D5B362 100%) !important;
  color: #121215 !important;
}
.submit:hover { background: #B69148 !important; color: #121215 !important; }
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
  border-top: 1px solid #E8E3D9;
  background: #ffffff !important;
  align-items: flex-end;
}
.text { resize: none; min-height: 44px; max-height: 96px; }
.send {
  width: 44px;
  height: 44px;
  border: 0;
  border-radius: 12px;
  background: linear-gradient(135deg, #9C793B 0%, #D5B362 100%) !important;
  color: #121215 !important;
  flex: none;
}
.send:hover { background: #B69148 !important; color: #121215 !important; }
.foot {
  padding: 8px 12px 12px;
  background: #ffffff !important;
  border-top: 1px solid #E8E3D9;
}
.legal, .fine {
  margin: 0;
  font-size: 12px !important;
  line-height: 1.4 !important;
  color: #3e4754 !important;
}
.legal { display: flex; gap: 6px; align-items: flex-start; font-weight: 650 !important; color: #1A1A1D !important; }
.mark { width: 16px; height: 16px; flex: none; margin-top: 1px; }
.status { min-height: 0; padding: 0 14px; background: #FAF8F4 !important; color: #1A1A1D !important; font-size: 13px !important; }
@media (prefers-reduced-motion: reduce) {
  .shell, .shell * { transition: none !important; animation: none !important; }
}
`.trim();
