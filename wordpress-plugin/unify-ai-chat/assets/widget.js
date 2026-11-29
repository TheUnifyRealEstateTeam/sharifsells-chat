(function () {
  if (window.__sharifsellsChat) return;
  window.__sharifsellsChat = true;
  var COPY = {"headerTeam":"Unify Real Estate Team","headerBroker":"eXp Realty","headerAi":"AI assistant","logoAlt":"Unify Real Estate Team, brokered by eXp Realty","greeting":"Hey, glad you stopped by. I'm the AI assistant for Unify Real Estate Team, brokered by eXp Realty, and I like helping people get their bearings. Are you buying, selling, or thinking about joining the team?","consent":"By checking this box and submitting your phone number, you agree that Unify Real Estate Team, brokered by eXp Realty may call or text you about your inquiry, including by automated technology, even if your number is on a Do Not Call list. Message frequency varies. Message and data rates may apply. Reply STOP to opt out or HELP for help. Consent is not required to buy, sell, or join the team. See our ","privacyPolicyUrl":"https://www.sharifsells.com/privacy-policy/","privacyPolicyByHost":{},"consentCheck":"I agree to receive calls and texts from Unify Real Estate Team, brokered by eXp Realty about this inquiry.","footerLegal":"Unify Real Estate Team, brokered by eXp Realty. Equal Housing Opportunity.","footerAi":"I'm an AI assistant, not a licensed real estate agent. Answers are general information, not legal, tax, or financial advice.","launcherLabel":"Open chat with Unify Real Estate Team, brokered by eXp Realty","closeLabel":"Close chat","sendLabel":"Send message","inputLabel":"Your message","inputPlaceholder":"Ask about buying, selling, or joining","leadTitle":"Want a person to pick this up?","leadBody":"Share your name and a phone or email if you'd like the team to follow up. If not, close this and keep asking. I'll still help.","leadDismiss":"Not now","leadSubmit":"Send to the team","thankYou":"Thanks, you're in. Someone on Unify Real Estate Team, brokered by eXp Realty will follow up. You can keep asking questions here.","leadFailed":"Thanks for trusting us with that. We couldn't send it through just now. Call or text the team line (609) 757-9647 or the eXp Realty office at (866) 201-6210.","aiDown":"I'm having trouble thinking this one through. You can leave a note for the team in the form, or call or text (609) 757-9647 or the eXp Realty office at (866) 201-6210.","unconfigured":"This chat isn't available right now. Call or text the team line (609) 757-9647 or the eXp Realty office at (866) 201-6210.","tooFast":"Give it one more moment, then send it again.","tooMany":"We've covered a lot in this chat. Call or text the team line (609) 757-9647 or the eXp Realty office at (866) 201-6210 and a person can keep going with you.","rateLimited":"You're sending notes a little fast. Wait a few minutes and try again, or call or text the team line (609) 757-9647 or the eXp Realty office at (866) 201-6210.","originBlocked":"This chat is only available on Unify Real Estate Team websites.","messageTooLong":"That note is a little long. Try it in 500 characters or less.","fallbackContinue":"We can keep this in the chat. What part do you want to dig into?","softFallback":"Let's keep this useful. Tell me what you're trying to do, and I'll help with the process.","consentRequired":"Please check the consent box before adding a phone number.","needContact":"Add a phone number or an email so the team knows how to reach you.","needName":"Add your name so the team knows who to ask for.","badEmail":"That email doesn't look quite right. Want to check it?","badPhone":"That phone number doesn't look quite right. Want to check it?","honeypotLabel":"Company website","intentLabel":"This is about","nameLabel":"Name","emailLabel":"Email","phoneLabel":"Phone","timelineLabel":"Timeline","townsLabel":"Towns","priceLabel":"Price range","addressLabel":"Property address","brokerageLabel":"Current brokerage","yearsLabel":"Years licensed","recruitNoteLabel":"What do you want to know?","chips":[{"label":"I'm looking to buy","text":"I'm looking to buy a home."},{"label":"I'm thinking of selling","text":"I'm thinking of selling my home."},{"label":"I might join the team","text":"I'm an agent and I might join the team."}]};
  var CSS = ":host {\n  all: initial;\n}\n.shell, .shell * {\n  font-family: system-ui, -apple-system, \"Segoe UI\", sans-serif !important;\n  letter-spacing: normal !important;\n  text-transform: none !important;\n  font-style: normal !important;\n  box-sizing: border-box;\n}\n.shell {\n  display: flex;\n  flex-direction: column;\n  align-items: flex-end;\n  height: 100%;\n  color: #1A1A1D !important;\n  line-height: 1.45 !important;\n  font-size: 16px !important;\n  color-scheme: light;\n}\n.launcher {\n  width: 60px;\n  height: 60px;\n  border: 2px solid #D5B362;\n  border-radius: 999px;\n  background: #121215 !important;\n  color: #D5B362 !important;\n  display: grid;\n  place-items: center;\n  cursor: pointer;\n  box-shadow: 0 10px 28px rgba(11, 11, 13, 0.55);\n  flex: none;\n}\n.launcher:hover {\n  background: linear-gradient(135deg, #9C793B 0%, #D5B362 100%) !important;\n  color: #121215 !important;\n  border-color: #D5B362;\n}\n.launcher svg, .send svg { width: 26px; height: 26px; display: block; }\n.launcher:focus-visible, .close:focus-visible, .send:focus-visible, .chip:focus-visible, .text:focus-visible, .field input:focus-visible, .field select:focus-visible, .check input:focus-visible, .ghost:focus-visible, .submit:focus-visible {\n  outline: 3px solid #C8A657 !important;\n  outline-offset: 2px;\n}\n.panel {\n  width: min(380px, calc(100vw - 32px));\n  height: min(640px, calc(100dvh - 96px));\n  max-height: calc(100dvh - 96px);\n  margin: 0 0 12px;\n  background: #FAF8F4 !important;\n  color: #1A1A1D !important;\n  border: 1px solid #E8E3D9;\n  border-radius: 18px;\n  box-shadow: 0 16px 48px rgba(11, 11, 13, 0.28);\n  display: flex;\n  flex-direction: column;\n  min-height: 0;\n  overflow: hidden;\n}\n.panel[hidden], .launcher[hidden], .chips[hidden], .lead[hidden] { display: none !important; }\n.shell.is-wide { width: 100%; height: 100%; align-items: stretch; }\n.shell.is-wide .panel {\n  width: 100%;\n  height: 100%;\n  max-height: 100%;\n  flex: 1;\n  min-height: 0;\n  margin: 0;\n  border-radius: 0;\n  border: 0;\n}\n.head, .rule, .status, .chips, .composer, .foot { flex: none; }\n.head {\n  background: #121215 !important;\n  color: #ffffff !important;\n  border-bottom: 1px solid #C8A657;\n  padding: 14px 14px 12px;\n  display: flex;\n  gap: 8px;\n  align-items: flex-start;\n}\n.brand { flex: 1; min-width: 0; }\n.logo {\n  display: block;\n  width: min(300px, 100%);\n  height: auto;\n  max-width: 100%;\n}\n.ai {\n  margin: 6px 0 0;\n  font-size: 12px !important;\n  font-weight: 600 !important;\n  line-height: 1.3 !important;\n  color: #ffffff !important;\n}\n.rule { height: 2px; background: #C8A657; flex: none; }\n.close, .send, .chip, .ghost, .submit {\n  font-weight: 650 !important;\n  cursor: pointer;\n}\n.close {\n  width: 40px;\n  height: 40px;\n  border: 0;\n  border-radius: 999px;\n  background: transparent !important;\n  color: #ffffff !important;\n  font-size: 22px !important;\n  line-height: 1 !important;\n}\n.log {\n  flex: 1 1 0;\n  min-height: min(168px, 34dvh);\n  overflow-x: hidden;\n  overflow-y: auto;\n  overscroll-behavior: contain;\n  -webkit-overflow-scrolling: touch;\n  touch-action: pan-y;\n  padding: 14px;\n  background: #FAF8F4 !important;\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n}\n.msg {\n  max-width: 88%;\n  border-radius: 14px;\n  padding: 10px 12px;\n}\n.msg p { margin: 0; font-size: 15px !important; line-height: 1.45 !important; }\n.msg.assistant {\n  align-self: flex-start;\n  background: #ffffff !important;\n  color: #1A1A1D !important;\n  border: 1px solid #E8E3D9;\n}\n.msg.user {\n  align-self: flex-end;\n  background: #121215 !important;\n  color: #ffffff !important;\n}\n.msg.user p { color: #ffffff !important; }\n.notice {\n  align-self: stretch;\n  background: #FAF8F4 !important;\n  color: #1A1A1D !important;\n  border: 1px solid #C8A657;\n  border-radius: 12px;\n  padding: 10px 12px;\n  font-size: 14px !important;\n}\n.chips { display: flex; flex-wrap: wrap; gap: 8px; padding: 0 14px 10px; background: #FAF8F4 !important; }\n.chips[hidden], .lead[hidden], .status:empty { display: none !important; }\n.chip, .ghost, .submit {\n  border-radius: 999px;\n  min-height: 40px;\n  padding: 8px 12px;\n  font-size: 14px !important;\n}\n.chip {\n  border: 1px solid #C8A657;\n  background: #ffffff !important;\n  color: #121215 !important;\n}\n.chip:hover {\n  border-color: #9C793B;\n  background: linear-gradient(135deg, #9C793B 0%, #D5B362 100%) !important;\n  color: #121215 !important;\n}\n.lead {\n  flex: 1 1 auto;\n  min-height: 0;\n  max-height: min(220px, 38dvh);\n  margin: 0 14px 10px;\n  padding: 12px;\n  border: 1px solid #E8E3D9;\n  border-radius: 14px;\n  background: #ffffff !important;\n  overflow-x: hidden;\n  overflow-y: auto;\n  overscroll-behavior: contain;\n  -webkit-overflow-scrolling: touch;\n  touch-action: pan-y;\n}\n.lead h3 { margin: 0 0 4px; font-size: 15px !important; font-weight: 700 !important; color: #121215 !important; }\n.lead .help { margin: 0 0 10px; font-size: 14px !important; color: #3e4754 !important; }\n.field { display: flex; flex-direction: column; gap: 4px; margin: 0 0 8px; }\n.field[hidden] { display: none !important; }\n.field span, .check span { font-size: 13px !important; font-weight: 650 !important; color: #1A1A1D !important; }\n.field input, .field select, .text {\n  width: 100%;\n  border: 1px solid #C8A657;\n  border-radius: 10px;\n  background: #ffffff !important;\n  color: #1A1A1D !important;\n  font-size: 16px !important;\n  padding: 10px 12px;\n  min-height: 44px;\n}\n.consent {\n  margin: 0 0 8px;\n  font-size: 13px !important;\n  line-height: 1.4 !important;\n  color: #3e4754 !important;\n}\n.consent a {\n  color: #121215 !important;\n  font-weight: 650 !important;\n  text-decoration: underline !important;\n  text-decoration-color: #C8A657;\n}\n.check { display: flex; gap: 8px; align-items: flex-start; margin: 0 0 8px; }\n.check input { width: 20px; height: 20px; margin-top: 2px; flex: none; }\n.actions { display: flex; gap: 8px; justify-content: flex-end; }\n.ghost { border: 1px solid #C8A657; background: #ffffff !important; color: #121215 !important; }\n.ghost:hover { border-color: #9C793B; color: #121215 !important; }\n.submit {\n  border: 0;\n  background: linear-gradient(135deg, #9C793B 0%, #D5B362 100%) !important;\n  color: #121215 !important;\n}\n.submit:hover { background: #B69148 !important; color: #121215 !important; }\n.submit:disabled, .send:disabled { opacity: 0.55; cursor: default; }\n.hp {\n  position: absolute !important;\n  left: -9999px !important;\n  width: 1px;\n  height: 1px;\n  overflow: hidden;\n}\n.composer {\n  display: flex;\n  gap: 8px;\n  padding: 10px 12px calc(10px + env(safe-area-inset-bottom));\n  border-top: 1px solid #E8E3D9;\n  background: #ffffff !important;\n  align-items: flex-end;\n}\n.text { resize: none; min-height: 44px; max-height: 96px; }\n.send {\n  width: 44px;\n  height: 44px;\n  border: 0;\n  border-radius: 12px;\n  background: linear-gradient(135deg, #9C793B 0%, #D5B362 100%) !important;\n  color: #121215 !important;\n  flex: none;\n}\n.send:hover { background: #B69148 !important; color: #121215 !important; }\n.foot {\n  padding: 8px 12px 12px;\n  background: #ffffff !important;\n  border-top: 1px solid #E8E3D9;\n}\n.legal, .fine {\n  margin: 0;\n  font-size: 12px !important;\n  line-height: 1.4 !important;\n  color: #3e4754 !important;\n}\n.legal { display: flex; gap: 6px; align-items: flex-start; font-weight: 650 !important; color: #1A1A1D !important; }\n.mark { width: 16px; height: 16px; flex: none; margin-top: 1px; }\n.status { min-height: 0; padding: 0 14px; background: #FAF8F4 !important; color: #1A1A1D !important; font-size: 13px !important; }\n@media (prefers-reduced-motion: reduce) {\n  .shell, .shell * { transition: none !important; animation: none !important; }\n}";
  var startedAt = Date.now();
  var scriptEl = widgetScriptEl();
  var scriptSrc = scriptEl && scriptEl.src ? scriptEl.src : location.href;
  var origin = widgetOrigin(scriptSrc);

    function privacyPolicyHref() {
      var host = String(location.hostname || "").toLowerCase().replace(/^www\./, "");
      var map = COPY.privacyPolicyByHost || {};
      var custom = map[host];
      if (typeof custom === "string" && custom.indexOf("https://") === 0) return custom;
      return COPY.privacyPolicyUrl;
    }

    function widgetScriptEl() {
    var current = document.currentScript;
    if (current && (current.src || (current.dataset && current.dataset.logoUrl))) return current;
    var nodes = document.getElementsByTagName("script");
    for (var i = nodes.length - 1; i >= 0; i--) {
      if (nodes[i].src && nodes[i].src.indexOf("widget.js") !== -1) return nodes[i];
    }
    return current || null;
  }

    function stripRocketCache(src) {
    return String(src).replace(/\/wp-content\/cache\/min\/\d+/g, "");
  }

    function widgetOrigin(src) {
    try { return new URL(src).origin; } catch (error) { return location.origin; }
  }

    function logoUrl(file, explicit) {
    if (explicit) return explicit;
    try { return new URL("./" + file, stripRocketCache(scriptSrc)).toString(); } catch (error) { return file; }
  }

  function start() {
    if (!document.body) {
      document.addEventListener("DOMContentLoaded", start, { once: true });
      return;
    }
    mount();
  }

  if ("requestIdleCallback" in window) requestIdleCallback(start, { timeout: 1200 });
  else setTimeout(start, 200);

  function mount() {
    var state = { open: false, busy: false, messages: [], session: null, dismissed: false, card: false };
    var host = document.createElement("div");
    host.id = "sharifsells-chat";
    host.style.cssText = "all:initial;position:fixed;z-index:2147483646;right:16px;bottom:16px;width:auto;height:auto;margin:0;padding:0;border:0;background:transparent;display:block;";
    var root = host.attachShadow({ mode: "open" });
    var style = document.createElement("style");
    style.textContent = CSS;
    var shell = el("div", "shell");
    var panel = el("section", "panel");
    panel.hidden = true;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    panel.setAttribute("aria-label", COPY.logoAlt);
    var head = el("div", "head");
    var brand = el("div", "brand");
    var logo = document.createElement("img");
    logo.className = "logo";
    logo.alt = COPY.logoAlt;
    logo.width = 300;
    logo.height = 127;
    logo.decoding = "async";
    var dataLogo = scriptEl && scriptEl.dataset ? scriptEl.dataset.logoUrl : "";
    var dataLogo2 = scriptEl && scriptEl.dataset ? scriptEl.dataset.logo2xUrl : "";
    logo.src = logoUrl("logo-white.png", dataLogo);
    logo.srcset = logoUrl("logo-white.png", dataLogo) + " 1x, " + logoUrl("logo-white@2x.png", dataLogo2) + " 2x";
    var ai = el("p", "ai");
    ai.textContent = COPY.headerAi;
    brand.append(logo, ai);
    var closeBtn = button(COPY.closeLabel, "close");
    closeBtn.textContent = "\u00d7";
    closeBtn.setAttribute("aria-label", COPY.closeLabel);
    head.append(brand, closeBtn);
    var rule = el("div", "rule");
    var log = el("div", "log");
    log.setAttribute("aria-live", "polite");
    var status = el("div", "status");
    status.setAttribute("role", "status");
    var chips = el("div", "chips");
    COPY.chips.forEach(function (chip) {
      var node = button(chip.label, "chip");
      node.type = "button";
      node.textContent = chip.label;
      node.addEventListener("click", function () { send(chip.text); });
      chips.append(node);
    });
    var lead = buildLead();
    var composer = el("form", "composer");
    var input = document.createElement("textarea");
    input.className = "text";
    input.maxLength = 500;
    input.rows = 1;
    input.setAttribute("aria-label", COPY.inputLabel);
    input.placeholder = COPY.inputPlaceholder;
    var sendBtn = button(COPY.sendLabel, "send");
    sendBtn.type = "submit";
    sendBtn.setAttribute("aria-label", COPY.sendLabel);
    sendBtn.innerHTML = "<svg viewBox='0 0 24 24' aria-hidden='true'><path fill='currentColor' d='M3 11.5 21 3l-7.2 18-2.3-7.2L3 11.5z'/></svg>";
    composer.append(input, sendBtn);
    var foot = el("footer", "foot");
    var legal = el("p", "legal");
    legal.append(houseMark(), textNode(COPY.footerLegal));
    var fine = el("p", "fine");
    fine.textContent = COPY.footerAi;
    foot.append(legal, fine);
    panel.append(head, rule, log, status, chips, lead.card, composer, foot);
    var launcher = button(COPY.launcherLabel, "launcher");
    launcher.setAttribute("aria-expanded", "false");
    launcher.setAttribute("aria-controls", "ss-panel");
    panel.id = "ss-panel";
    launcher.innerHTML = "<svg viewBox='0 0 24 24' aria-hidden='true'><path fill='currentColor' d='M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9l-4 3v-3H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z'/></svg>";
    shell.append(panel, launcher);
    root.append(style, shell);
    document.body.append(host);
    add("assistant", COPY.greeting);

    launcher.addEventListener("click", function () { setOpen(!state.open); });
    closeBtn.addEventListener("click", function () { setOpen(false); });
    composer.addEventListener("submit", function (event) {
      event.preventDefault();
      send(input.value);
    });
    input.addEventListener("keydown", function (event) {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        send(input.value);
      }
    });
    document.addEventListener("keydown", onKey);
    if (window.visualViewport) window.visualViewport.addEventListener("resize", layout);
    window.addEventListener("resize", layout);

    function setOpen(open) {
      state.open = open;
      panel.hidden = !open;
      launcher.setAttribute("aria-expanded", open ? "true" : "false");
      layout();
      if (open) closeBtn.focus();
      else launcher.focus();
    }

    function layout() {
      var narrow = window.matchMedia("(max-width: 640px)").matches;
      var wide = state.open && narrow;
      shell.classList.toggle("is-wide", wide);
      launcher.hidden = wide;
      if (wide) {
        var viewport = window.visualViewport;
        var keyboard = viewport && viewport.height < window.innerHeight - 80;
        host.style.left = "0";
        host.style.right = "0";
        host.style.width = "100%";
        if (keyboard) {
          host.style.top = viewport.offsetTop + "px";
          host.style.bottom = "auto";
          host.style.height = viewport.height + "px";
        } else {
          host.style.top = "0";
          host.style.bottom = "0";
          host.style.height = "100%";
        }
        document.documentElement.style.overflow = "hidden";
      } else {
        host.style.top = "auto";
        host.style.left = "auto";
        host.style.right = "16px";
        host.style.bottom = "16px";
        host.style.width = "auto";
        host.style.height = "auto";
        document.documentElement.style.overflow = "";
      }
    }

    function onKey(event) {
      if (!state.open) return;
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      var nodes = panel.querySelectorAll("button, input, textarea, select");
      var list = [];
      for (var i = 0; i < nodes.length; i++) {
        if (nodes[i].disabled || nodes[i].closest("[hidden]")) continue;
        list.push(nodes[i]);
      }
      if (!list.length) return;
      var active = root.activeElement;
      if (event.shiftKey && active === list[0]) {
        event.preventDefault();
        list[list.length - 1].focus();
      } else if (!event.shiftKey && active === list[list.length - 1]) {
        event.preventDefault();
        list[0].focus();
      }
    }

    function send(text) {
      var value = (text || "").replace(/^\s+|\s+$/g, "");
      if (!value || state.busy) return;
      if (value.length > 500) {
        status.textContent = COPY.messageTooLong;
        return;
      }
      chips.hidden = true;
      add("user", value);
      input.value = "";
      state.busy = true;
      sendBtn.disabled = true;
      status.textContent = "One sec...";
      fetch(origin + "/wp-json/unify-chat/v1/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: state.messages, session: state.session, leadDismissed: state.dismissed })
      }).then(function (response) {
        return response.json().then(function (data) { return { response: response, data: data || {} }; });
      }).then(function (result) {
        var data = result.data;
        if (data.session) state.session = data.session;
        if (data.reply) add("assistant", data.reply);
        else if (!result.response.ok) add("assistant", COPY.aiDown);
        if (data.leadOffer || data.fallback) showLead();
        if (data.fallback) showLead();
      }).catch(function () {
        add("assistant", COPY.aiDown);
        showLead();
      }).then(function () {
        state.busy = false;
        sendBtn.disabled = false;
        status.textContent = "";
        if (state.open && lead.card.hidden) input.focus();
      });
    }

    function add(role, text) {
      var item = el("div", "msg " + role);
      var p = el("p", "");
      p.textContent = text;
      item.append(p);
      log.append(item);
      log.scrollTop = log.scrollHeight;
      state.messages.push({ role: role, content: text });
    }

    function showLead() {
      if (state.dismissed || state.card) return;
      state.card = true;
      lead.card.hidden = false;
      lead.intent.value = inferIntent(state.messages);
      lead.sync();
    }

    function inferIntent(messages) {
      var blob = messages.filter(function (m) { return m.role === "user"; }).map(function (m) { return m.content; }).join(" ");
      if (/\b(?:join\w*|recruit\w*|agent|brokerage)\b/i.test(blob)) return "recruit";
      if (/\b(?:selling|sold|sell|listing my|list my (?:home|house)|home value|worth)\b/i.test(blob)) return "seller";
      return "buyer";
    }

    function buildLead() {
      var card = el("form", "lead");
      card.hidden = true;
      var title = el("h3", "");
      title.textContent = COPY.leadTitle;
      var help = el("p", "help");
      help.textContent = COPY.leadBody;
      var intent = field("select", COPY.intentLabel);
      [["buyer", "Buying"], ["seller", "Selling"], ["recruit", "Joining the team"]].forEach(function (option) {
        var node = document.createElement("option");
        node.value = option[0];
        node.textContent = option[1];
        intent.input.append(node);
      });
      var name = field("input", COPY.nameLabel);
      name.input.autocomplete = "name";
      name.input.required = true;
      var email = field("input", COPY.emailLabel);
      email.input.type = "email";
      email.input.autocomplete = "email";
      var timeline = field("input", COPY.timelineLabel);
      var towns = field("input", COPY.townsLabel);
      var price = field("input", COPY.priceLabel);
      var address = field("input", COPY.addressLabel);
      var brokerage = field("input", COPY.brokerageLabel);
      brokerage.input.placeholder = "Optional";
      var years = field("input", COPY.yearsLabel);
      years.input.placeholder = "Optional";
      years.input.inputMode = "numeric";
      var recruitNote = field("input", COPY.recruitNoteLabel);
      recruitNote.input.placeholder = "Optional";
      var consentText = el("p", "consent");
      consentText.id = "ss-consent";
      consentText.append(document.createTextNode(COPY.consent));
      var privacy = document.createElement("a");
      privacy.href = privacyPolicyHref();
      privacy.target = "_blank";
      privacy.rel = "noopener noreferrer";
      privacy.textContent = "Privacy Policy";
      consentText.append(privacy, document.createTextNode("."));
      var check = el("label", "check");
      var box = document.createElement("input");
      box.type = "checkbox";
      box.checked = false;
      var checkText = el("span", "");
      checkText.textContent = COPY.consentCheck;
      check.append(box, checkText);
      var phone = field("input", COPY.phoneLabel);
      phone.input.type = "tel";
      phone.input.autocomplete = "tel";
      phone.input.disabled = true;
      phone.input.setAttribute("aria-describedby", "ss-consent");
      var hpWrap = el("label", "hp");
      hpWrap.setAttribute("aria-hidden", "true");
      var hp = document.createElement("input");
      hp.tabIndex = -1;
      hp.autocomplete = "off";
      hp.name = "company_website";
      var hpText = document.createElement("span");
      hpText.textContent = COPY.honeypotLabel;
      hpWrap.append(hpText, hp);
      var actions = el("div", "actions");
      var dismiss = button(COPY.leadDismiss, "ghost");
      dismiss.type = "button";
      dismiss.textContent = COPY.leadDismiss;
      var submit = button(COPY.leadSubmit, "submit");
      submit.type = "submit";
      submit.textContent = COPY.leadSubmit;
      actions.append(dismiss, submit);
      card.append(title, help, intent.wrap, name.wrap, email.wrap, timeline.wrap, towns.wrap, price.wrap, address.wrap, brokerage.wrap, years.wrap, recruitNote.wrap, consentText, check, phone.wrap, hpWrap, actions);
      box.addEventListener("change", function () { phone.input.disabled = !box.checked; if (!box.checked) phone.input.value = ""; });
      intent.input.addEventListener("change", sync);
      dismiss.addEventListener("click", function () {
        state.dismissed = true;
        state.card = false;
        card.hidden = true;
        input.focus();
      });
      card.addEventListener("focusin", function (event) {
        var target = event.target;
        if (target && target.scrollIntoView) target.scrollIntoView({ block: "nearest", inline: "nearest" });
      });
      card.addEventListener("submit", function (event) {
        event.preventDefault();
        status.textContent = "";
        if (phone.input.value && !box.checked) {
          status.textContent = COPY.consentRequired;
          return;
        }
        submit.disabled = true;
        fetch(origin + "/wp-json/unify-chat/v1/lead", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            intent: intent.input.value,
            name: name.input.value,
            email: email.input.value,
            phone: phone.input.value,
            timeline: timeline.input.value,
            towns: towns.input.value,
            priceRange: price.input.value,
            address: address.input.value,
            brokerage: brokerage.input.value,
            yearsLicensed: years.input.value,
            recruitNote: recruitNote.input.value,
            consent: box.checked,
            transcript: state.messages,
            pageUrl: location.href,
            company_website: hp.value,
            startedAt: startedAt
          })
        }).then(function (response) { return response.json(); }).then(function (data) {
          if (data && data.ok) {
            notice(data.thankYou || COPY.thankYou);
            card.hidden = true;
            state.card = false;
            if (!data.suppressed && window.dataLayer && typeof window.dataLayer.push === "function") {
              window.dataLayer.push({ event: "generate_lead", lead_type: intent.input.value });
            }
          } else {
            notice((data && data.thankYou) || (data && data.reply) || COPY.leadFailed);
          }
        }).catch(function () {
          notice(COPY.leadFailed);
        }).then(function () { submit.disabled = false; });
      });
      function sync() {
        var value = intent.input.value;
        var recruit = value === "recruit";
        timeline.wrap.hidden = recruit;
        towns.wrap.hidden = value !== "buyer";
        price.wrap.hidden = value !== "buyer";
        address.wrap.hidden = value !== "seller";
        brokerage.wrap.hidden = !recruit;
        years.wrap.hidden = !recruit;
        recruitNote.wrap.hidden = !recruit;
      }
      sync();
      return { card: card, intent: intent.input, sync: sync };
    }

    function notice(text) {
      var item = el("div", "notice");
      item.textContent = text;
      log.append(item);
      log.scrollTop = log.scrollHeight;
    }
  }

  function el(tag, className) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    return node;
  }

  function button(label, className) {
    var node = document.createElement("button");
    node.className = className;
    node.type = "button";
    node.setAttribute("aria-label", label);
    return node;
  }

  function field(tag, label) {
    var wrap = el("label", "field");
    var span = el("span", "");
    span.textContent = label;
    var input = document.createElement(tag);
    wrap.append(span, input);
    return { wrap: wrap, input: input };
  }

  function textNode(value) {
    return document.createTextNode(value);
  }

  function houseMark() {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("class", "mark");
    svg.setAttribute("aria-hidden", "true");
    var house = document.createElementNS("http://www.w3.org/2000/svg", "path");
    house.setAttribute("d", "M12 3 3 11h3v10h12V11h3L12 3z");
    house.setAttribute("fill", "currentColor");
    var eq = document.createElementNS("http://www.w3.org/2000/svg", "path");
    eq.setAttribute("d", "M8 14.2h8v1.5H8zm0 3h8v1.5H8z");
    eq.setAttribute("fill", "#ffffff");
    svg.append(house, eq);
    return svg;
  }
})();