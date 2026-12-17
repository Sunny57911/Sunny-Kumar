/* ==========================================================================
   consent.js — cookie banner, "Your Privacy & Consent Choices" dialog, and
   consent gating for third-party content.

   Categories
     necessary  always on   remembers your consent choice on this device
     calendly   optional    Calendly booking widget (calendly.com)
     embeds     optional    interactive dashboards / maps (third-party map tiles)

   Anything in the page marked with data-consent-category is only loaded
   after the matching category is allowed:
     <iframe data-consent-category="embeds" data-consent-src="…">
     <div    data-consent-category="calendly" data-calendly-url="…">

   Public API (window.SiteConsent): has(cat), open(), onChange(fn)
   Any element with [data-cookie-settings] re-opens the dialog.
   ========================================================================== */

(function () {
  "use strict";

  var KEY = "sk_consent_v1";
  var VERSION = 1;
  var MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000; // ask again after 12 months

  var CATEGORIES = [
    {
      id: "necessary",
      title: "Strictly necessary",
      locked: true,
      text: "Remembers your cookie choices on this device. No tracking, no profiling."
    },
    {
      id: "calendly",
      title: "Scheduling (Calendly)",
      locked: false,
      text: "Loads the Calendly booking widget on the Contact page. Calendly receives your IP address and may set its own cookies."
    },
    {
      id: "embeds",
      title: "Interactive maps & dashboards",
      locked: false,
      text: "Loads the embedded energy dashboards, which fetch map tiles and scripts from third-party providers (e.g. OpenStreetMap, CARTO, Mapbox, unpkg), who receive your IP address."
    }
  ];

  /* ---- state ---------------------------------------------------------- */
  var memory = null;
  var listeners = [];

  function read() {
    var raw = null;
    try { raw = window.localStorage.getItem(KEY); } catch (e) { /* storage blocked */ }
    var obj = null;
    if (raw) { try { obj = JSON.parse(raw); } catch (e) { obj = null; } }
    if (!obj) obj = memory;
    if (!obj || obj.v !== VERSION) return null;
    if (Date.now() - obj.ts > MAX_AGE_MS) return null;
    return obj;
  }

  function write(prefs) {
    var obj = { v: VERSION, ts: Date.now(), calendly: !!prefs.calendly, embeds: !!prefs.embeds };
    memory = obj;
    try { window.localStorage.setItem(KEY, JSON.stringify(obj)); } catch (e) { /* ignore */ }
    return obj;
  }

  function has(cat) {
    if (cat === "necessary") return true;
    var s = read();
    return !!(s && s[cat] === true);
  }

  function save(prefs) {
    write(prefs);
    applyGates();
    hideBanner();
    listeners.forEach(function (fn) { try { fn(); } catch (e) { /* ignore */ } });
  }

  function current() {
    var s = read();
    return { calendly: !!(s && s.calendly), embeds: !!(s && s.embeds) };
  }

  /* ---- small DOM helper ---------------------------------------------- */
  function el(tag, attrs, html) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (html != null) n.innerHTML = html;
    return n;
  }

  /* ---- consent gates --------------------------------------------------- */
  var GATE_COPY = {
    calendly: {
      icon: "fa-calendar-check",
      title: "Scheduling widget is switched off",
      text: "Booking runs through Calendly, a third party that receives your IP address and may set cookies. Allow it to load the calendar.",
      button: "Allow Calendly"
    },
    embeds: {
      icon: "fa-map-location-dot",
      title: "Interactive dashboard is switched off",
      text: "This dashboard fetches map tiles and scripts from third-party providers, who receive your IP address. Allow it to load the dashboard.",
      button: "Allow maps & dashboards"
    }
  };

  function ensureGate(node, cat) {
    var parent = node.parentNode;
    var existing = parent.querySelector(':scope > .consent-gate[data-for="' + cat + '"]');
    if (existing) return existing;
    var c = GATE_COPY[cat];
    var gate = el("div", { "class": "consent-gate", "data-for": cat, role: "group" },
      '<i class="fa-solid ' + c.icon + '" aria-hidden="true"></i>' +
      "<strong>" + c.title + "</strong>" +
      "<p>" + c.text + "</p>" +
      '<div class="consent-gate__actions">' +
        '<button type="button" class="btn btn-primary btn-sm" data-allow="' + cat + '">' + c.button + "</button>" +
        '<button type="button" class="btn btn-ghost btn-sm" data-cookie-settings>Cookie settings</button>' +
      "</div>"
    );
    // Don't let clicks on the gate trigger the dashboard "open full size" handler.
    gate.addEventListener("click", function (e) { e.stopPropagation(); });
    gate.querySelector("[data-allow]").addEventListener("click", function () {
      var p = current();
      p[cat] = true;
      save(p);
    });
    parent.insertBefore(gate, node);
    return gate;
  }

  function loadCalendly(host) {
    if (host.getAttribute("data-ready") === "1") return;
    var url = host.getAttribute("data-calendly-url");
    function init() {
      if (!window.Calendly || host.getAttribute("data-ready") === "1") return;
      host.setAttribute("data-ready", "1");
      window.Calendly.initInlineWidget({ url: url, parentElement: host });
    }
    if (window.Calendly) { init(); return; }
    if (!document.getElementById("calendlyCss")) {
      var css = el("link", { id: "calendlyCss", rel: "stylesheet", href: "https://assets.calendly.com/assets/external/widget.css" });
      document.head.appendChild(css);
    }
    var s = document.getElementById("calendlyJs");
    if (!s) {
      s = el("script", { id: "calendlyJs", src: "https://assets.calendly.com/assets/external/widget.js", async: "" });
      document.head.appendChild(s);
    }
    s.addEventListener("load", init);
  }

  function applyGates() {
    document.querySelectorAll("[data-consent-category]").forEach(function (node) {
      var cat = node.getAttribute("data-consent-category");
      var allowed = has(cat);
      var gate = node.parentNode.querySelector(':scope > .consent-gate[data-for="' + cat + '"]');
      var host = node.parentNode;

      if (allowed) {
        if (gate) gate.remove();
        node.hidden = false;
        host.classList.remove("is-gated");
        if (node.tagName === "IFRAME") {
          var src = node.getAttribute("data-consent-src");
          if (src && node.getAttribute("src") !== src) node.setAttribute("src", src);
        } else if (cat === "calendly") {
          loadCalendly(node);
        }
      } else {
        ensureGate(node, cat);
        node.hidden = true;
        host.classList.add("is-gated");
        if (node.tagName === "IFRAME") {
          node.removeAttribute("src");
        } else if (cat === "calendly") {
          node.innerHTML = "";
          node.removeAttribute("data-ready");
        }
      }
    });
  }

  /* ---- banner ---------------------------------------------------------- */
  var banner = null;

  function showBanner() {
    if (banner) return;
    banner = el("section", { "class": "consent-banner glass", "aria-label": "Cookie consent" },
      '<h2 class="consent-banner__title">Your privacy choices</h2>' +
      "<p>This site only uses what it needs to run. Optional third-party features (the Calendly booking widget and the interactive maps) stay off until you allow them. " +
      '<a href="privacy-policy.html">Privacy Policy</a> · <a href="cookie-policy.html">Cookie Policy</a></p>' +
      '<div class="consent-banner__actions">' +
        '<button type="button" class="btn btn-ghost btn-sm" data-act="reject">Reject optional</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-act="customize">Customize</button>' +
        '<button type="button" class="btn btn-primary btn-sm" data-act="accept">Accept all</button>' +
      "</div>"
    );
    banner.addEventListener("click", function (e) {
      var act = e.target.closest("[data-act]");
      if (!act) return;
      var a = act.getAttribute("data-act");
      if (a === "accept") save({ calendly: true, embeds: true });
      else if (a === "reject") save({ calendly: false, embeds: false });
      else if (a === "customize") openDialog();
    });
    document.body.appendChild(banner);
  }

  function hideBanner() {
    if (banner) { banner.remove(); banner = null; }
  }

  /* ---- preferences dialog --------------------------------------------- */
  var dialog = null;
  var lastFocus = null;

  function buildDialog() {
    var p = current();
    var rows = CATEGORIES.map(function (c) {
      var checked = c.locked ? true : p[c.id];
      return (
        '<label class="consent-row' + (c.locked ? " is-locked" : "") + '" for="consent-' + c.id + '">' +
          '<input type="checkbox" class="consent-check" id="consent-' + c.id + '" data-cat="' + c.id + '"' +
            (checked ? " checked" : "") + (c.locked ? " disabled" : "") + " />" +
          '<span class="consent-row__body">' +
            '<span class="consent-row__title">' + c.title + (c.locked ? ' <em>Always on</em>' : "") + "</span>" +
            '<span class="consent-row__text">' + c.text + "</span>" +
          "</span>" +
        "</label>"
      );
    }).join("");

    var veil = el("div", { "class": "modal-veil consent-modal" });
    veil.innerHTML =
      '<div class="modal-box glass" role="dialog" aria-modal="true" aria-labelledby="consentTitle">' +
        '<button type="button" class="modal-close" aria-label="Close" data-close><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>' +
        '<h2 id="consentTitle">Your Privacy &amp; Consent Choices</h2>' +
        "<p>Tick what you are happy with. You can change this at any time from <strong>Cookie Settings</strong> in the footer. " +
        "Nothing is used for advertising, profiling or analytics.</p>" +
        '<div class="consent-rows">' + rows + "</div>" +
        '<p class="consent-note">Turning a category off stops it loading from now on. Cookies a third party has already set can be removed in your browser settings.</p>' +
        '<div class="consent-dialog__actions">' +
          '<button type="button" class="btn btn-ghost btn-sm" data-act="reject">Reject optional</button>' +
          '<button type="button" class="btn btn-ghost btn-sm" data-act="accept">Accept all</button>' +
          '<button type="button" class="btn btn-primary btn-sm" data-act="save">Save my choices</button>' +
        "</div>" +
        '<p class="consent-links"><a href="privacy-policy.html">Privacy Policy</a> · <a href="cookie-policy.html">Cookie Policy</a> · <a href="terms-of-service.html">Terms of Service</a></p>' +
      "</div>";

    veil.addEventListener("click", function (e) {
      if (e.target === veil || e.target.closest("[data-close]")) { closeDialog(); return; }
      var act = e.target.closest("[data-act]");
      if (!act) return;
      var a = act.getAttribute("data-act");
      if (a === "accept") save({ calendly: true, embeds: true });
      else if (a === "reject") save({ calendly: false, embeds: false });
      else if (a === "save") {
        var out = {};
        veil.querySelectorAll("input[data-cat]").forEach(function (i) {
          if (!i.disabled) out[i.getAttribute("data-cat")] = i.checked;
        });
        save(out);
      }
      closeDialog();
    });
    return veil;
  }

  function focusables() {
    return Array.prototype.slice.call(
      dialog.querySelectorAll('button, a[href], input:not([disabled])')
    ).filter(function (n) { return n.offsetParent !== null; });
  }

  function onKey(e) {
    if (!dialog) return;
    if (e.key === "Escape") { closeDialog(); return; }
    if (e.key !== "Tab") return;
    var f = focusables();
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  function openDialog() {
    if (dialog) return;
    lastFocus = document.activeElement;
    dialog = buildDialog();
    document.body.appendChild(dialog);
    // force reflow so the open transition runs
    void dialog.offsetWidth;
    dialog.classList.add("is-open");
    document.addEventListener("keydown", onKey);
    var f = focusables();
    var target = dialog.querySelector("[data-act=save]") || f[0];
    if (target) target.focus();
  }

  function closeDialog() {
    if (!dialog) return;
    var d = dialog;
    dialog = null;
    document.removeEventListener("keydown", onKey);
    d.classList.remove("is-open");
    setTimeout(function () { d.remove(); }, 220);
    if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus();
  }

  /* ---- boot ------------------------------------------------------------ */
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-cookie-settings]");
    if (t) { e.preventDefault(); openDialog(); }
  });

  document.addEventListener("DOMContentLoaded", function () {
    applyGates();
    if (!read()) showBanner();
  });

  window.SiteConsent = {
    has: has,
    open: openDialog,
    onChange: function (fn) { listeners.push(fn); }
  };
})();
