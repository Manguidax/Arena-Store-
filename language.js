/* Arena Store shared language selector. English is the default. */
(function () {
  "use strict";
  const KEY = "arena_store_language_v2";
  const LANGS = [
    ["en", "English", "🇺🇸"],
    ["pt", "Português", "🇧🇷"],
    ["es", "Español", "🇪🇸"],
    ["ru", "Русский", "🇷🇺"],
    ["ar", "العربية", "🇸🇦"],
    ["hi", "हिन्दी", "🇮🇳"],
    ["id", "Bahasa Indonesia", "🇮🇩"],
    ["fr", "Français", "🇫🇷"]
  ];

  let current = "en";
  try {
    const saved = localStorage.getItem(KEY);
    if (saved && LANGS.some(x => x[0] === saved)) current = saved;
  } catch (_) {}

  function setCookie(code) {
    const value = code === "en" ? "/en/en" : "/en/" + code;
    document.cookie = "googtrans=" + value + ";path=/;max-age=31536000;SameSite=Lax";
    if (location.hostname && location.hostname.includes(".")) {
      document.cookie = "googtrans=" + value + ";path=/;domain=" + location.hostname + ";max-age=31536000;SameSite=Lax";
    }
  }

  function updateLabel() {
    const el = document.getElementById("currentLangLabel");
    if (el) el.textContent = current.toUpperCase();
  }

  function syncTranslateBarOffset() {
    const banner = document.querySelector("iframe.goog-te-banner-frame, .goog-te-banner-frame.skiptranslate");
    const isTranslated =
      document.documentElement.classList.contains("translated-ltr") ||
      document.documentElement.classList.contains("translated-rtl");
    let offset = 0;
    if (banner) {
      const style = window.getComputedStyle(banner);
      if (style.display !== "none" && style.visibility !== "hidden") {
        const rect = banner.getBoundingClientRect();
        if (rect.height > 0) offset = Math.ceil(rect.height);
      }
    } else if (isTranslated) {
      offset = 40;
    }
    document.documentElement.style.setProperty("--gt-bar-height", offset + "px");
    document.body.classList.toggle("google-traduzindo", isTranslated);
  }

  function watchTranslateBar() {
    syncTranslateBarOffset();
    const observer = new MutationObserver(() => syncTranslateBarOffset());
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style"] });
    observer.observe(document.body, { childList: true, subtree: false, attributes: true, attributeFilter: ["style", "class"] });
    window.addEventListener("resize", syncTranslateBarOffset, { passive: true });
    setInterval(syncTranslateBarOffset, 800);
  }

  function injectSnowLayer() {
    if (document.querySelector(".xmas-snow-layer")) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const layer = document.createElement("div");
    layer.className = "xmas-snow-layer";
    layer.setAttribute("aria-hidden", "true");
    const flakes = [
      { left: "4%", size: 13, dur: "13s", delay: "0s" },
      { left: "13%", size: 8, dur: "17s", delay: "2s" },
      { left: "22%", size: 9, dur: "18s", delay: "3s" },
      { left: "39%", size: 13, dur: "16s", delay: "1s" },
      { left: "58%", size: 10, dur: "20s", delay: "5s" },
      { left: "74%", size: 12, dur: "15s", delay: "2s" },
      { left: "89%", size: 9, dur: "19s", delay: "4s" }
    ];
    layer.innerHTML = flakes
      .map(
        f =>
          '<svg style="left:' + f.left + ';width:' + f.size + 'px;height:' + f.size + 'px;animation-duration:' + f.dur + ';animation-delay:' + f.delay + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9 4.9 19.1"/></svg>'
      )
      .join("");
    document.body.appendChild(layer);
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
      '<p>Choose once. Your preference will be saved on this device.</p>' +
      '</div>' +
      '<button type="button" class="arena-language-close" aria-label="Close language selection">×</button>' +
      '</div>' +
      '<div class="arena-language-grid">' +
      LANGS.map(
        x =>
          '<button type="button" class="arena-language-option' +
          (x[0] === current ? " is-active" : "") +
          '" data-lang="' + x[0] + '">' +
          '<span>' + x[2] + '</span>' +
          '<strong>' + x[1] + '</strong>' +
          '<span class="language-code">' + x[0].toUpperCase() + '</span>' +
          '</button>'
      ).join("") +
      '</div>' +
      '<p class="arena-language-footnote">You can change your language any time from the header.</p>' +
      '</div>';
    document.body.appendChild(modal);

    modal.querySelector(".arena-language-close").addEventListener("click", () => {
      modal.classList.add("hidden");
    });
    modal.addEventListener("click", e => {
      if (e.target === modal) modal.classList.add("hidden");
    });
    modal.querySelectorAll("[data-lang]").forEach(btn => {
      btn.addEventListener("click", () => choose(btn.dataset.lang));
    });
  }

  function open() {
    ensureModal();
    document.getElementById("arenaLanguagePopup").classList.remove("hidden");
  }

  function choose(code) {
    if (!LANGS.some(x => x[0] === code)) return;
    const previous = current;
    current = code;
    try { localStorage.setItem(KEY, code); } catch (_) {}
    setCookie(code);
    updateLabel();
    const modal = document.getElementById("arenaLanguagePopup");
    if (modal) {
      modal.querySelectorAll("[data-lang]").forEach(btn => {
        btn.classList.toggle("is-active", btn.dataset.lang === code);
      });
      modal.classList.add("hidden");
    }
    if (code !== previous) {
      const combo = document.querySelector("select.goog-te-combo");
      if (combo) {
        combo.value = code;
        combo.dispatchEvent(new Event("change"));
        setTimeout(syncTranslateBarOffset, 400);
      } else {
        location.reload();
      }
    }
  }

  window.googleTranslateElementInit = function () {
    if (!window.google || !google.translate) return;
    new google.translate.TranslateElement(
      {
        pageLanguage: "en",
        includedLanguages: LANGS.map(x => x[0]).join(","),
        autoDisplay: false
      },
      "google_translate_element"
    );
    if (current !== "en") {
      const poll = setInterval(() => {
        const combo = document.querySelector("select.goog-te-combo");
        if (combo) {
          clearInterval(poll);
          combo.value = current;
          combo.dispatchEvent(new Event("change"));
          setTimeout(syncTranslateBarOffset, 500);
        }
      }, 250);
      setTimeout(() => clearInterval(poll), 8000);
    }
  };

  function init() {
    ensureModal();
    updateLabel();
    setCookie(current);
    watchTranslateBar();
    injectSnowLayer();

    const btn = document.getElementById("openLangModalBtn");
    if (btn && !btn.dataset.langBound) {
      btn.dataset.langBound = "true";
      btn.addEventListener("click", open);
    }

    let hasSaved = false;
    try { hasSaved = Boolean(localStorage.getItem(KEY)); } catch (_) {}
    if (!hasSaved) setTimeout(open, 650);

    const script = document.createElement("script");
    script.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
    script.async = true;
    document.head.appendChild(script);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  window.ArenaStoreLanguage = { open, choose, get current() { return current; } };
})();
