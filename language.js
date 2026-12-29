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
        "background:linear-gradient(90deg,#5e0914,#961422);color:#fff8e6;" +
        "border-bottom:2px solid #f5dc8b;display:none;align-items:center;" +
        "justify-content:space-between;padding:0 12px;font-size:12px;font-weight:700;gap:10px;";
      bar.innerHTML =
        '<span style="display:inline-flex;align-items:center;gap:6px;">' + ICON_GLOBE +
        '<span>Google Translate:</span> <strong id="arenaGtLangName">English</strong></span>' +
        '<div style="display:flex;align-items:center;gap:8px;">' +
        '<select id="arenaGtQuickSelect" style="background:#1c0609;color:#fff8e6;border:1px solid #f5dc8b;border-radius:6px;padding:3px 6px;font-size:12px;">' +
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

    let layer = document.querySelector(".arena-celebration-layer");
    if (!layer) {
      layer = document.createElement("div");
      layer.className = "arena-celebration-layer";
      layer.setAttribute("aria-hidden", "true");
      document.body.appendChild(layer);
    }

    // Mensagem central: Feliz Ano Novo 2027
    const oldBurst = layer.querySelector(".arena-greeting-burst");
    if (oldBurst) oldBurst.remove();
    const burst = document.createElement("div");
    burst.className = "arena-greeting-burst";
    burst.innerHTML =
      '<div class="burst-kicker">2027</div>' +
      '<div class="burst-title">Feliz Ano Novo 2027</div>';
    layer.appendChild(burst);
    setTimeout(() => burst.remove(), 5000);

    // Balões coloridos bem visíveis
    const colors = ["#ff3b6b", "#00e5ff", "#ffd166", "#9b5de5", "#00f59b", "#ff7b00"];
    for (let i = 0; i < 16; i++) {
      const b = document.createElement("div");
      b.className = "arena-balloon";
      const color = colors[i % colors.length];
      b.style.left = (Math.random() * 90 + 2).toFixed(1) + "%";
      b.style.background =
        "radial-gradient(circle at 30% 28%, rgba(255,255,255,0.68), " +
        color +
        " 48%, rgba(0,0,0,0.28) 100%)";
      b.style.setProperty("--dur", (5.6 + Math.random() * 3.4).toFixed(2) + "s");
      b.style.setProperty("--delay", (Math.random() * 1.4).toFixed(2) + "s");
      b.style.setProperty("--drift", (Math.random() * 80 - 40).toFixed(1) + "px");
      layer.appendChild(b);
      setTimeout(() => b.remove(), 11000);
    }

    // Fogos de artifício em canvas
    let canvas = layer.querySelector(".arena-fireworks-canvas");
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.className = "arena-fireworks-canvas";
      layer.prepend(canvas);
    }
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = [];
    function createBurst() {
      const x = Math.random() * canvas.width * 0.8 + canvas.width * 0.1;
      const y = Math.random() * canvas.height * 0.45 + canvas.height * 0.08;
      const hue = Math.floor(Math.random() * 360);
      for (let i = 0; i < 40; i++) {
        const angle = (Math.PI * 2 * i) / 40 + Math.random() * 0.12;
        const speed = 1.8 + Math.random() * 4.5;
        particles.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.014 + Math.random() * 0.014,
          color: "hsl(" + hue + ", 100%, 60%)"
        });
      }
    }

    let count = 0;
    createBurst();
    const burstTimer = setInterval(() => {
      createBurst();
      count += 1;
      if (count >= 5) clearInterval(burstTimer);
    }, 850);

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.045;
        p.alpha -= p.decay;
        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (particles.length > 0 || count < 5) {
        requestAnimationFrame(animate);
      }
    }
    animate();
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
      modal.classList.add("hidden");
      celebrateOnceAfterLang();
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

  function injectSnowLayer() {
    if (document.querySelector(".xmas-snow-layer")) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const layer = document.createElement("div");
    layer.className = "xmas-snow-layer";
    layer.setAttribute("aria-hidden", "true");
    layer.innerHTML = Array.from({ length: 10 }, (_, i) => {
      const left = (6 + i * 9) + "%";
      const dur = (12 + (i % 5) * 2) + "s";
      const delay = (i % 4) + "s";
      return '<svg style="left:' + left + ';width:11px;height:11px;animation-duration:' + dur + ';animation-delay:' + delay + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9 4.9 19.1"/></svg>';
    }).join("");
    document.body.appendChild(layer);
  }

  function init() {
    ensureModal();
    updateLabel();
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

    // Always show language selector popup immediately on entering every page
    open();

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
