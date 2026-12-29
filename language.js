(function () {
  "use strict";

  var STORAGE_LANG = "arena_lang";
  var STORAGE_CHOSEN = "arena_lang_chosen";

  var LANGS = [
    { code: "pt", label: "PT", name: "Português" },
    { code: "en", label: "EN", name: "English" },
    { code: "es", label: "ES", name: "Español" },
    { code: "fr", label: "FR", name: "Français" },
    { code: "de", label: "DE", name: "Deutsch" },
    { code: "it", label: "IT", name: "Italiano" },
    { code: "ru", label: "RU", name: "Русский" },
    { code: "ar", label: "AR", name: "العربية" },
    { code: "ja", label: "JA", name: "日本語" },
    { code: "ko", label: "KO", name: "한국어" },
    { code: "zh-CN", label: "ZH", name: "中文" }
  ];

  function getSavedLang() {
    try {
      return localStorage.getItem(STORAGE_LANG) || "";
    } catch (e) {
      return "";
    }
  }

  function hasChosenLang() {
    try {
      return localStorage.getItem(STORAGE_CHOSEN) === "1";
    } catch (e) {
      return false;
    }
  }

  function saveLang(code, markChosen) {
    try {
      localStorage.setItem(STORAGE_LANG, code);
      if (markChosen) {
        localStorage.setItem(STORAGE_CHOSEN, "1");
      }
    } catch (e) {}
  }

  function setGoogTransCookie(code) {
    var val = code === "en" ? "/en/en" : "/auto/" + code;
    document.cookie = "googtrans=" + val + ";path=/;max-age=31536000";
    var host = window.location.hostname;
    if (host && host.indexOf(".") !== -1) {
      document.cookie = "googtrans=" + val + ";domain=." + host + ";path=/;max-age=31536000";
    }
  }

  function applyGoogleTranslate(code, shouldReload) {
    setGoogTransCookie(code);
    var select = document.querySelector(".goog-te-combo");
    if (select) {
      select.value = code;
      select.dispatchEvent(new Event("change"));
      return;
    }
    if (shouldReload) {
      window.location.reload();
    }
  }

  function updateHeaderLabel(code) {
    var label = document.getElementById("currentLangLabel");
    if (!label) return;
    var found = LANGS.find(function (item) { return item.code === code; });
    label.textContent = found ? found.label : String(code || "EN").toUpperCase();
  }

  function ensureModal() {
    var existing = document.getElementById("arenaLangModal");
    if (existing) return existing;

    var modal = document.createElement("div");
    modal.id = "arenaLangModal";
    modal.className = "lang-modal-backdrop hidden";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-label", "Choose language");
    modal.style.cssText = [
      "position:fixed",
      "inset:0",
      "z-index:99999",
      "display:none",
      "align-items:center",
      "justify-content:center",
      "padding:16px",
      "background:rgba(0,0,0,0.72)",
      "backdrop-filter:blur(6px)"
    ].join(";");

    var card = document.createElement("div");
    card.style.cssText = [
      "width:100%",
      "max-width:420px",
      "border-radius:18px",
      "padding:20px",
      "background:#1b090d",
      "color:#ffffff",
      "border:1.5px solid rgba(245,220,139,0.45)",
      "box-shadow:0 18px 44px rgba(0,0,0,0.55)"
    ].join(";");

    var title = document.createElement("div");
    title.textContent = "Select Language / Idioma";
    title.style.cssText = "font-size:1.08rem;font-weight:900;margin-bottom:12px;";
    card.appendChild(title);

    var grid = document.createElement("div");
    grid.style.cssText = "display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;";

    var current = getSavedLang() || "pt";
    LANGS.forEach(function (item) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = item.label + " • " + item.name;
      btn.style.cssText = [
        "padding:10px 12px",
        "border-radius:12px",
        "border:1px solid " + (item.code === current ? "#f5dc8b" : "rgba(255,255,255,0.18)"),
        "background:" + (item.code === current ? "rgba(217,38,56,0.32)" : "rgba(255,255,255,0.06)"),
        "color:#ffffff",
        "font-weight:800",
        "font-size:0.86rem",
        "cursor:pointer",
        "text-align:left"
      ].join(";");

      btn.addEventListener("click", function () {
        saveLang(item.code, true);
        updateHeaderLabel(item.code);
        closeModal();
        applyGoogleTranslate(item.code, true);
      });
      grid.appendChild(btn);
    });

    card.appendChild(grid);
    modal.appendChild(card);

    modal.addEventListener("click", function (e) {
      if (e.target === modal) {
        saveLang(getSavedLang() || "pt", true);
        closeModal();
      }
    });

    document.body.appendChild(modal);
    return modal;
  }

  function openModal() {
    var modal = ensureModal();
    modal.classList.remove("hidden");
    modal.style.display = "flex";
  }

  function closeModal() {
    var modal = document.getElementById("arenaLangModal");
    if (!modal) return;
    modal.classList.add("hidden");
    modal.style.display = "none";
  }

  window.googleTranslateElementInit = function () {
    if (!window.google || !window.google.translate) return;
    new window.google.translate.TranslateElement(
      { pageLanguage: "en", autoDisplay: false },
      "google_translate_element"
    );
    var saved = getSavedLang();
    if (saved && hasChosenLang()) {
      setTimeout(function () {
        applyGoogleTranslate(saved, false);
      }, 250);
    }
  };

  function injectTranslateScript() {
    if (document.getElementById("arena-gt-script")) return;
    var s = document.createElement("script");
    s.id = "arena-gt-script";
    s.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
    s.async = true;
    document.head.appendChild(s);
  }

  function init() {
    var saved = getSavedLang();
    if (saved) {
      updateHeaderLabel(saved);
      setGoogTransCookie(saved);
    }

    var openBtn = document.getElementById("openLangModalBtn");
    if (openBtn) {
      openBtn.addEventListener("click", function () {
        openModal();
      });
    }

    injectTranslateScript();

    // Só abre automaticamente na primeira visita (independente de ser index.html, download.html ou verification.html)
    if (!hasChosenLang()) {
      openModal();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
