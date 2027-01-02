/* Arena Store shared language selector + Google Translate bar (All SVG flags & icons). English is the default. */
(function () {
  "use strict";
  const KEY = "arena_store_language_v2";
  const SELECTED_KEY = "arena_store_language_selected_v1";

  const FLAG_SVGS = {
    en: '<svg class="flag-svg" viewBox="0 0 28 20" width="24" height="17" aria-hidden="true"><rect width="28" height="20" rx="2.5" fill="#fff"/><g fill="#b22234"><rect y="0" width="28" height="1.54"/><rect y="3.08" width="28" height="1.54"/><rect y="6.16" width="28" height="1.54"/><rect y="9.24" width="28" height="1.54"/><rect y="12.32" width="28" height="1.54"/><rect y="15.4" width="28" height="1.54"/><rect y="18.46" width="28" height="1.54"/></g><rect width="12" height="10.8" rx="1" fill="#3c3b6e"/><g fill="#fff"><circle cx="2.2" cy="2.2" r=".7"/><circle cx="4.8" cy="2.2" r=".7"/><circle cx="7.4" cy="2.2" r=".7"/><circle cx="10" cy="2.2" r=".7"/><circle cx="3.5" cy="4.3" r=".7"/><circle cx="6.1" cy="4.3" r=".7"/><circle cx="8.7" cy="4.3" r=".7"/><circle cx="2.2" cy="6.4" r=".7"/><circle cx="4.8" cy="6.4" r=".7"/><circle cx="7.4" cy="6.4" r=".7"/><circle cx="10" cy="6.4" r=".7"/><circle cx="3.5" cy="8.5" r=".7"/><circle cx="6.1" cy="8.5" r=".7"/><circle cx="8.7" cy="8.5" r=".7"/></g></svg>',
    pt: '<svg class="flag-svg" viewBox="0 0 28 20" width="24" height="17" aria-hidden="true"><rect width="28" height="20" rx="2.5" fill="#009b3a"/><polygon points="14,2.5 25,10 14,17.5 3,10" fill="#fedf00"/><circle cx="14" cy="10" r="4.3" fill="#002776"/><path d="M9.9 9.1c2.6-.7 5.5-.3 8.1 1.2" fill="none" stroke="#fff" stroke-width="1.1"/></svg>',
    es: '<svg class="flag-svg" viewBox="0 0 28 20" width="24" height="17" aria-hidden="true"><rect width="28" height="20" rx="2.5" fill="#aa151b"/><rect y="5" width="28" height="10" fill="#f1bf00"/><rect x="6" y="7.2" width="3.2" height="5.6" rx=".8" fill="#aa151b"/></svg>',
    ru: '<svg class="flag-svg" viewBox="0 0 28 20" width="24" height="17" aria-hidden="true"><rect width="28" height="20" rx="2.5" fill="#fff"/><rect y="6.66" width="28" height="6.67" fill="#0039a6"/><rect y="13.33" width="28" height="6.67" fill="#d52b1e"/></svg>',
    ar: '<svg class="flag-svg" viewBox="0 0 28 20" width="24" height="17" aria-hidden="true"><rect width="28" height="20" rx="2.5" fill="#006c35"/><path d="M6 8.5h16M8 12.8h12" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/><path d="M18.5 12.8l2-1.2" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/></svg>',
    hi: '<svg class="flag-svg" viewBox="0 0 28 20" width="24" height="17" aria-hidden="true"><rect width="28" height="20" rx="2.5" fill="#fff"/><rect width="28" height="6.66" fill="#ff9933"/><rect y="13.34" width="28" height="6.66" fill="#138808"/><circle cx="14" cy="10" r="2.6" fill="none" stroke="#000080" stroke-width=".9"/><circle cx="14" cy="10" r=".7" fill="#000080"/></svg>',
    id: '<svg class="flag-svg" viewBox="0 0 28 20" width="24" height="17" aria-hidden="true"><rect width="28" height="20" rx="2.5" fill="#fff"/><rect width="28" height="10" fill="#ce1126"/></svg>',
    fr: '<svg class="flag-svg" viewBox="0 0 28 20" width="24" height="17" aria-hidden="true"><rect width="28" height="20" rx="2.5" fill="#fff"/><rect width="9.33" height="20" fill="#002395"/><rect x="18.67" width="9.33" height="20" fill="#ed2939"/></svg>'
  };

  const ICON_GLOBE = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M2.8 12h18.4M12 2.5c2.4 2.6 3.5 5.8 3.5 9.5s-1.1 6.9-3.5 9.5c-2.4-2.6-3.5-5.8-3.5-9.5S9.6 5.1 12 2.5Z"/></svg>';
  const ICON_CLOSE = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';

  const LANGS = [
    ["en", "English"],
    ["pt", "Português"],
    ["es", "Español"],
    ["ru", "Русский"],
    ["ar", "العربية"],
    ["hi", "हिन्दी"],
    ["id", "Bahasa Indonesia"],
    ["fr", "Français"]
  ];

  let current = "en";
  try {
    const saved = localStorage.getItem(KEY);
    if (saved && LANGS.some(x => x[0] === saved)) current = saved;
  } catch (_) {}

  function setCookie(code) {
    const value = code === "en" ? "/en/en" : "/en/" + code;
    document.cookie = "googtrans=" + value + ";path=/;max-age=31536000;SameSite=Lax";
    const host = location.hostname || "";
    if (host && host !== "localhost" && !/^\d+\.\d+\.\d+\.\d+$/.test(host) && host.includes(".")) {
      document.cookie = "googtrans=" + value + ";path=/;domain=" + host + ";max-age=31536000;SameSite=Lax";
    }
  }


  // v11: Normalize CTA labels to "Install" / "Download" and keep neutral wording for YouTube recording

  // v12: Rewrite redirect / forwarding notices into neutral, safe wording

  // v14: Remove verification redirect notice text & keep Play-like Install/Download CTA

  // v15: Remove "Verified Safe • Multi-File Direct Links" and "ARENA STORE • GAME DETAILS"
  function stripArenaDetailsBadges() {
    const patterns = [
      /verified\s*safe\s*[•·\-|]?\s*multi-?file\s*direct\s*links/gi,
      /arena\s*store\s*[•·\-|]?\s*game\s*details/gi
    ];
    const walk = document.createTreeWalker(document.body || document.documentElement, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walk.nextNode())) {
      let val = node.nodeValue || "";
      let changed = false;
      for (const re of patterns) {
        if (re.test(val)) {
          val = val.replace(re, "");
          changed = true;
        }
      }
      if (changed) {
        const trimmed = val.trim();
        node.nodeValue = trimmed;
        const parent = node.parentElement;
        if (parent && !trimmed && (parent.classList.contains("eyebrow") || parent.classList.contains("app-detail-sub"))) {
          parent.classList.add("hidden");
        }
      }
    }
  }

  function stripVerificationNotice() {
    const targetPhrases = [
      /you will be redirected to the verification page before downloading\.?/gi,
      /voc[eê] ser[aá] redirecionado para a p[aá]gina de verifica[cç][aã]o antes de baixar\.?/gi,
      /voc[eê] ser[aá] redirecionado para a p[aá]gina de verifica[cç][aã]o antes do download\.?/gi
    ];
    const walk = document.createTreeWalker(document.body || document.documentElement, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walk.nextNode())) {
      let val = node.nodeValue || "";
      let changed = false;
      for (const re of targetPhrases) {
        if (re.test(val)) {
          val = val.replace(re, "");
          changed = true;
        }
      }
      if (changed) {
        const trimmed = val.trim();
        node.nodeValue = trimmed;
        const parent = node.parentElement;
        if (parent && parent.classList && parent.classList.contains("download-note") && !trimmed) {
          parent.classList.add("hidden");
        }
      }
    }
  }

  function rewriteRedirectMessages() {
    const replacements = [
      [/voc[eê] est[aá] sendo redirecionado[^.]*\.?/gi, "Abrindo a página oficial de download..."],
      [/redirecionando( para)?[^.]*\.?/gi, "Abrindo o arquivo..."],
      [/you are being redirected[^.]*\.?/gi, "Opening the download page..."],
      [/redirecting( to)?[^.]*\.?/gi, "Opening file..."],
      [/continuar para o download/gi, "Download"],
      [/continue to download/gi, "Download"]
    ];

    const walk = document.createTreeWalker(document.body || document.documentElement, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walk.nextNode())) {
      let text = node.nodeValue || "";
      let changed = false;
      for (const [pattern, replacement] of replacements) {
        if (pattern.test(text)) {
          text = text.replace(pattern, replacement);
          changed = true;
        }
      }
      if (changed) node.nodeValue = text;
    }
  }

  function applySafeStoreLabels() {
    const mapExact = {
      "obter": "Install",
      "get": "Install",
      "continue to download": "Download",
      "continuar para download": "Download",
      "baixar": "Download"
    };
    const walk = document.createTreeWalker(document.body || document.documentElement, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walk.nextNode())) {
      const raw = (node.nodeValue || "").trim();
      if (!raw) continue;
      const lower = raw.toLowerCase();
      if (mapExact[lower]) {
        node.nodeValue = node.nodeValue.replace(raw, mapExact[lower]);
      }
    }
    document.querySelectorAll("a, button, span, div").forEach(el => {
      if (el.children.length > 0) return;
      const t = (el.textContent || "").trim().toLowerCase();
      if (t === "obter" || t === "get") el.textContent = "Install";
      if (t === "continue to download" || t === "continuar para download" || t === "baixar") {
        el.textContent = "Download";
      }
    });
  }

  function updateLabel() {
    const el = document.getElementById("currentLangLabel");
    if (el) el.textContent = current.toUpperCase();
  }

  function ensureTranslateBar(code) {
    const engine = document.getElementById("google_translate_element");
    if (!engine) return;
    const active = code && code !== "en";
    document.body.classList.toggle("arena-gt-active", active);
    document.documentElement.style.setProperty("--gt-bar-height", active ? "40px" : "0px");

    let bar = document.getElementById("arenaGoogleTranslateBar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "arenaGoogleTranslateBar";
      bar.style.cssText =
        "position:fixed;top:0;left:0;right:0;height:40px;z-index:100004;" +
        "background:linear-gradient(90deg,#0d1526,#1f3a5f);color:#fff8e6;" +
        "border-bottom:2px solid #f5dc8b;display:none;align-items:center;" +
        "justify-content:space-between;padding:0 12px;font-size:12px;font-weight:700;gap:10px;";
      bar.innerHTML =
        '<span style="display:inline-flex;align-items:center;gap:6px;">' + ICON_GLOBE +
        '<span>Google Translate:</span> <strong id="arenaGtLangName">English</strong></span>' +
        '<div style="display:flex;align-items:center;gap:8px;">' +
        '<select id="arenaGtQuickSelect" style="background:#090d16;color:#fff8e6;border:1px solid #f5dc8b;border-radius:6px;padding:3px 6px;font-size:12px;">' +
        LANGS.map(x => '<option value="' + x[0] + '">' + x[1] + '</option>').join("") +
        '</select>' +
        '<button type="button" id="arenaGtResetBtn" style="background:#f5dc8b;color:#26060a;border:0;border-radius:6px;padding:3px 8px;font-weight:800;cursor:pointer;">EN</button>' +
        '</div>';
      document.body.appendChild(bar);

      const sel = bar.querySelector("#arenaGtQuickSelect");
      if (sel) sel.addEventListener("change", () => choose(sel.value));
      const resetBtn = bar.querySelector("#arenaGtResetBtn");
      if (resetBtn) resetBtn.addEventListener("click", () => choose("en"));
    }

    const langObj = LANGS.find(x => x[0] === code) || LANGS[0];
    const nameEl = bar.querySelector("#arenaGtLangName");
    if (nameEl) nameEl.textContent = langObj[1] + " (" + langObj[0].toUpperCase() + ")";
    const selEl = bar.querySelector("#arenaGtQuickSelect");
    if (selEl) selEl.value = code;
    bar.style.display = active ? "flex" : "none";
  }

  function launchFestive2027Celebration() {
    const banner = document.querySelector(".festive-banner-strip");
    if (banner) {
      banner.classList.remove("is-pulsing");
      void banner.offsetWidth;
      banner.classList.add("is-pulsing");
    }
  }

  function celebrateOnceAfterLang() {
    try {
      if (sessionStorage.getItem("arena_2027_celebrated")) return;
      sessionStorage.setItem("arena_2027_celebrated", "1");
    } catch (_) {}
    setTimeout(launchFestive2027Celebration, 220);
  }

  function ensureModal() {
    if (document.getElementById("arenaLanguagePopup")) return;
    const modal = document.createElement("div");
    modal.id = "arenaLanguagePopup";
    modal.className = "arena-language-overlay hidden";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "arenaLanguageTitle");
    modal.innerHTML =
      '<div class="arena-language-card">' +
      '<div class="arena-language-top">' +
      '<div>' +
      '<span class="eyebrow">ARENA STORE</span>' +
      '<h2 id="arenaLanguageTitle">Choose your language</h2>' +
      '<p>Select a language to translate the page with Google Translate.</p>' +
      '</div>' +
      '<button type="button" class="arena-language-close" aria-label="Close language selection">' + ICON_CLOSE + '</button>' +
      '</div>' +
      '<div class="arena-language-grid">' +
      LANGS.map(
        x =>
          '<button type="button" class="arena-language-option' +
          (x[0] === current ? " is-active" : "") +
          '" data-lang="' + x[0] + '">' +
          '<span class="flag-wrap">' + (FLAG_SVGS[x[0]] || ICON_GLOBE) + '</span>' +
          '<strong>' + x[1] + '</strong>' +
          '<span class="language-code">' + x[0].toUpperCase() + '</span>' +
          '</button>'
      ).join("") +
      '</div>' +
      '<p class="arena-language-footnote">You can change your language any time from the header.</p>' +
      '</div>';
    document.body.appendChild(modal);

    modal.querySelector(".arena-language-close").addEventListener("click", () => {
      try {
        localStorage.setItem(KEY, current);
        localStorage.setItem(SELECTED_KEY, "1");
      } catch (_) {}
      setCookie(current);
      modal.classList.add("hidden");
      celebrateOnceAfterLang();
    });
    modal.addEventListener("click", e => {
      if (e.target === modal) {
        try {
          localStorage.setItem(KEY, current);
          localStorage.setItem(SELECTED_KEY, "1");
        } catch (_) {}
        setCookie(current);
        modal.classList.add("hidden");
      }
    });
    modal.querySelectorAll("[data-lang]").forEach(btn => {
      btn.addEventListener("click", () => choose(btn.dataset.lang));
    });
  }

  function open() {
    ensureModal();
    const modal = document.getElementById("arenaLanguagePopup");
    if (modal) modal.classList.remove("hidden");
  }

  function triggerGoogleTranslateCombo(code) {
    const combo = document.querySelector("select.goog-te-combo");
    if (!combo) return false;
    combo.value = code;
    combo.dispatchEvent(new Event("change"));
    return true;
  }

  function choose(code) {
    if (!LANGS.some(x => x[0] === code)) return;
    current = code;
    try {
      localStorage.setItem(KEY, code);
      localStorage.setItem(SELECTED_KEY, "1");
    } catch (_) {}
    setCookie(code);
    updateLabel();
    applySafeStoreLabels();
    rewriteRedirectMessages();
    stripVerificationNotice();
    stripArenaDetailsBadges();
    setTimeout(applySafeStoreLabels, 400);
    setTimeout(applySafeStoreLabels, 1500);
    ensureTranslateBar(code);

    const modal = document.getElementById("arenaLanguagePopup");
    if (modal) {
      modal.querySelectorAll("[data-lang]").forEach(btn => {
        btn.classList.toggle("is-active", btn.dataset.lang === code);
      });
      modal.classList.add("hidden");
    }
    celebrateOnceAfterLang();

    if (!triggerGoogleTranslateCombo(code)) {
      let attempts = 0;
      const timer = setInterval(() => {
        attempts += 1;
        if (triggerGoogleTranslateCombo(code) || attempts >= 8) {
          clearInterval(timer);
        }
      }, 300);
    }
  }

  window.googleTranslateElementInit = function () {
    if (!window.google || !google.translate) return;
    new google.translate.TranslateElement(
      {
        pageLanguage: "en",
        includedLanguages: LANGS.map(x => x[0]).join(","),
        autoDisplay: true
      },
      "google_translate_element"
    );
    if (current !== "en") {
      setTimeout(() => triggerGoogleTranslateCombo(current), 400);
    }
  };

  function injectSnowLayer() {}

  function init() {
    ensureModal();
    updateLabel();
    applySafeStoreLabels();
    rewriteRedirectMessages();
    stripVerificationNotice();
    stripArenaDetailsBadges();
    setTimeout(applySafeStoreLabels, 400);
    setTimeout(applySafeStoreLabels, 1500);
    setCookie(current);
    ensureTranslateBar(current);
    injectSnowLayer();

    const replayBtn = document.getElementById("replayCelebrateBtn");
    if (replayBtn) replayBtn.addEventListener("click", launchFestive2027Celebration);

    const btn = document.getElementById("openLangModalBtn");
    if (btn && !btn.dataset.langBound) {
      btn.dataset.langBound = "true";
      btn.addEventListener("click", open);
    }


    try {
      const obs = new MutationObserver(() => {
        stripVerificationNotice();
        stripArenaDetailsBadges();
        applySafeStoreLabels();
      });
      obs.observe(document.body || document.documentElement, { childList: true, subtree: true });
    } catch (_) {}

    // v17: Only show language selector popup if user has not selected/saved a language yet
    let alreadySelected = false;
    try {
      alreadySelected = localStorage.getItem(SELECTED_KEY) === "1" || Boolean(localStorage.getItem(KEY));
    } catch (_) {}
    if (!alreadySelected && /(?:^|;\s*)googtrans=/.test(document.cookie || "")) {
      alreadySelected = true;
    }
    if (!alreadySelected) {
      open();
    }

    if (!document.querySelector('script[src*="translate.google.com/translate_a/element.js"]')) {
      const script = document.createElement("script");
      script.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
      script.async = true;
      document.head.appendChild(script);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  window.ArenaStoreLanguage = { open, choose, celebrate: launchFestive2027Celebration, get current() { return current; } };
})();
