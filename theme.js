/* Arena Store shared theme controller — dark mode is the default on all pages. */
(function () {
  "use strict";
  const KEY = "arena_theme_v2";

  function applyTheme(theme) {
    const dark = theme !== "light";
    document.body.classList.toggle("dark-theme", dark);
    document.body.classList.toggle("light-theme", !dark);

    const button = document.getElementById("themeToggleBtn");
    if (button) {
      button.setAttribute("aria-pressed", String(dark));
      button.setAttribute("title", dark ? "Switch to light mode" : "Switch to dark mode");
      button.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
      const icon = document.getElementById("themeIcon");
      if (icon) {
        icon.innerHTML = dark
          ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>'
          : '<path d="M20.2 15.4A8.5 8.5 0 0 1 8.6 3.8 8.7 8.7 0 1 0 20.2 15.4Z"/>';
      }
    }

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#140609" : "#740c18");
  }

  function init() {
    let saved = "dark";
    try {
      const stored = localStorage.getItem(KEY);
      if (stored === "light" || stored === "dark") saved = stored;
    } catch (_) {}
    applyTheme(saved);

    const button = document.getElementById("themeToggleBtn");
    if (button && !button.dataset.themeBound) {
      button.dataset.themeBound = "true";
      button.addEventListener("click", function () {
        const next = document.body.classList.contains("dark-theme") ? "light" : "dark";
        try { localStorage.setItem(KEY, next); } catch (_) {}
        applyTheme(next);
      });
    }
    document.documentElement.dataset.arenaThemeReady = "true";
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
