export const widgetRuntime = `(function () {
  if (window.__sharifsellsChat) return;
  window.__sharifsellsChat = true;
  var COPY = __COPY_JSON__;
  var CSS = __CSS_JSON__;
  var startedAt = Date.now();
  var scriptEl = widgetScriptEl();
  var scriptSrc = scriptEl && scriptEl.src ? scriptEl.src : location.href;
  var origin = widgetOrigin(scriptSrc);

    function privacyPolicyHref() {
      var host = String(location.hostname || "").toLowerCase().replace(/^www\\./, "");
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
    return String(src).replace(/\\/wp-content\\/cache\\/min\\/\\d+/g, "");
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
    closeBtn.textContent = "\\u00d7";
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
      var value = (text || "").replace(/^\\s+|\\s+$/g, "");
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
      fetch(origin + "/api/chat", {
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
      if (__CARD_RECRUIT__.test(blob)) return "recruit";
      if (__CARD_SELLER__.test(blob)) return "seller";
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
        fetch(origin + "/api/lead", {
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
})();`;
