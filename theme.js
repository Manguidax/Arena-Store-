/* Arena Store shared theme controller — 3 modes: dark (default), light, gamer. */
(function () {
  "use strict";
  const KEY = "arena_theme_v3";
  const MODES = ["dark", "light", "gamer"];
  const LABELS = {
    dark: { label: "Dark", title: "Switch to Light mode" },
    light: { label: "Light", title: "Switch to Gamer mode" },
    gamer: { label: "Gamer", title: "Switch to Dark mode" }
  };

  function normalizeTheme(theme) {
    return MODES.includes(theme) ? theme : "dark";
  }

  function applyTheme(theme) {
    const mode = normalizeTheme(theme);
    const isDark = mode === "dark";
    const isLight = mode === "light";
    const isGamer = mode === "gamer";

    const targets = [document.documentElement, document.body].filter(Boolean);
    targets.forEach(el => {
      el.dataset.theme = mode;
      el.classList.toggle("dark-theme", isDark);
      el.classList.toggle("light-theme", isLight);
      el.classList.toggle("gamer-theme", isGamer);
    });

    const button = document.getElementById("themeToggleBtn");
    if (button) {
      const info = LABELS[mode];
      button.dataset.themeMode = mode;
      button.setAttribute("aria-pressed", String(!isLight));
      button.setAttribute("title", info.title);
      button.setAttribute("aria-label", info.title);

      const icon = document.getElementById("themeIcon");
      if (icon) {
        if (isLight) {
          icon.innerHTML = '<path d="M20.2 15.4A8.5 8.5 0 0 1 8.6 3.8 8.7 8.7 0 1 0 20.2 15.4Z"/>';
        } else if (isGamer) {
          icon.innerHTML = '<rect x="3" y="7" width="18" height="10" rx="4"/><path d="M8 12h4m-2-2v4M15.5 11.5h.01M17.5 12.5h.01"/>';
        } else {
          icon.innerHTML = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>';
        }
      }

      let labelEl = button.querySelector(".theme-mode-label");
      if (!labelEl) {
        labelEl = document.createElement("span");
        labelEl.className = "theme-mode-label";
        labelEl.style.cssText = "margin-left:5px;font-size:10.5px;font-weight:700;letter-spacing:0.02em;";
        button.appendChild(labelEl);
        button.style.width = "auto";
        button.style.padding = "0 10px";
        button.style.display = "inline-flex";
        button.style.alignItems = "center";
        button.style.gap = "3px";
      }
      labelEl.textContent = info.label;
    }

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", isLight ? "#ffffff" : (isGamer ? "#080b16" : "#121316"));
    }
  }

  function getSavedTheme() {
    let saved = "dark";
    try {
      const stored = localStorage.getItem(KEY) || localStorage.getItem("arena_theme_v2");
      if (stored) saved = normalizeTheme(stored);
    } catch (_) {}
    return saved;
  }

  function cycleTheme() {
    const current = getSavedTheme();
    const idx = MODES.indexOf(current);
    const next = MODES[(idx + 1) % MODES.length];
    try {
      localStorage.setItem(KEY, next);
      localStorage.setItem("arena_theme_v2", next === "light" ? "light" : "dark");
    } catch (_) {}
    applyTheme(next);
    return next;
  }

  // Apply immediately before paint so dark mode is always the default
  applyTheme(getSavedTheme());

  function init() {
    applyTheme(getSavedTheme());

    const button = document.getElementById("themeToggleBtn");
    if (button && !button.dataset.themeBound) {
      button.dataset.themeBound = "true";
      button.addEventListener("click", function () {
        cycleTheme();
      });
    }
    document.documentElement.dataset.arenaThemeReady = "true";
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  window.ArenaStoreTheme = {
    modes: MODES.slice(),
    get: getSavedTheme,
    set: function (mode) {
      const next = normalizeTheme(mode);
      try {
        localStorage.setItem(KEY, next);
        localStorage.setItem("arena_theme_v2", next === "light" ? "light" : "dark");
      } catch (_) {}
      applyTheme(next);
      return next;
    },
    cycle: cycleTheme
  };
})();
