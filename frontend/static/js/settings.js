/**
 * Ujuzify — Shared Settings & Accessibility Controller
 * Pure ES6+ Vanilla JavaScript (Zero External Dependencies)
 */

(function () {
  "use strict";

  const PREFS_KEY = "ujuzify_prefs";
  const DEFAULT_PREFS = {
    theme: "light",
    font: "sans",
    size: "standard",
    motion: "on",
    grid: "on",
    contrast: "standard",
  };

  const VALID = {
    theme: ["system", "light", "dark"],
    font: ["sans", "mono", "serif"],
    size: ["compact", "standard", "comfortable"],
    motion: ["on", "reduced"],
    grid: ["on", "off"],
    contrast: ["standard", "high"],
  };

  const mediaQuery = window.matchMedia
    ? window.matchMedia("(prefers-color-scheme: dark)")
    : null;

  function sanitizePrefs(raw) {
    const out = Object.assign({}, DEFAULT_PREFS);
    if (!raw || typeof raw !== "object") return out;
    Object.keys(VALID).forEach(function (key) {
      if (VALID[key].indexOf(raw[key]) !== -1) {
        out[key] = raw[key];
      }
    });
    return out;
  }

  function loadPrefs() {
    try {
      return sanitizePrefs(JSON.parse(localStorage.getItem(PREFS_KEY) || "{}"));
    } catch (_e) {
      return Object.assign({}, DEFAULT_PREFS);
    }
  }

  function savePrefs(prefs) {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch (_e) {}
  }

  function resolveTheme(themePref) {
    if (themePref === "system") {
      return mediaQuery && mediaQuery.matches ? "dark" : "light";
    }
    return themePref === "dark" ? "dark" : "light";
  }

  function applyPrefsToRoot(prefs) {
    const root = document.documentElement;
    root.dataset.themePref = prefs.theme;
    root.dataset.theme = resolveTheme(prefs.theme);
    root.dataset.font = prefs.font;
    root.dataset.size = prefs.size;
    if (prefs.motion === "reduced") {
      root.dataset.motion = "reduced";
    } else {
      delete root.dataset.motion;
    }
    if (prefs.grid === "off") {
      root.dataset.grid = "off";
    } else {
      delete root.dataset.grid;
    }
    if (prefs.contrast === "high") {
      root.dataset.contrast = "high";
    } else {
      delete root.dataset.contrast;
    }
  }

  function isDefault(prefs) {
    return Object.keys(DEFAULT_PREFS).every(function (key) {
      return prefs[key] === DEFAULT_PREFS[key];
    });
  }

  function initSettings() {
    const toggleBtn = document.getElementById("settingsToggleBtn");
    const popover = document.getElementById("appearancePopover");
    const backdrop = document.getElementById("settingsBackdrop");
    const closeBtn = document.getElementById("settingsCloseBtn");
    const resetBtn = document.getElementById("resetPrefsBtn");
    if (!toggleBtn || !popover) return;

    const prefBtns = popover.querySelectorAll(".pref-btn");
    const switchBtns = popover.querySelectorAll("[data-pref-switch]");

    let current = loadPrefs();

    function syncUI(prefs) {
      applyPrefsToRoot(prefs);

      prefBtns.forEach(function (btn) {
        const key = btn.getAttribute("data-pref-key");
        const val = btn.getAttribute("data-pref-value");
        const active = prefs[key] === val;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });

      switchBtns.forEach(function (btn) {
        const key = btn.getAttribute("data-pref-switch");
        const onVal = btn.getAttribute("data-on-value");
        const isOn = prefs[key] === onVal;
        btn.classList.toggle("is-on", isOn);
        btn.setAttribute("aria-checked", String(isOn));
      });

      if (resetBtn) {
        resetBtn.disabled = isDefault(prefs);
      }

      document.dispatchEvent(
        new CustomEvent("ujuzify:prefs-changed", { detail: Object.assign({}, prefs) })
      );
    }

    function openPopover() {
      popover.classList.remove("hidden");
      if (backdrop) {
        backdrop.classList.remove("hidden");
        backdrop.setAttribute("aria-hidden", "false");
      }
      document.body.classList.add("settings-open");
      toggleBtn.setAttribute("aria-expanded", "true");
      if (closeBtn) {
        closeBtn.focus();
      }
    }

    function closePopover(restoreFocus) {
      if (popover.classList.contains("hidden")) return;
      popover.classList.add("hidden");
      if (backdrop) {
        backdrop.classList.add("hidden");
        backdrop.setAttribute("aria-hidden", "true");
      }
      document.body.classList.remove("settings-open");
      toggleBtn.setAttribute("aria-expanded", "false");
      if (restoreFocus) {
        toggleBtn.focus();
      }
    }

    syncUI(current);

    toggleBtn.addEventListener("click", function (event) {
      event.stopPropagation();
      if (popover.classList.contains("hidden")) {
        openPopover();
      } else {
        closePopover(false);
      }
    });

    if (closeBtn) {
      closeBtn.addEventListener("click", function () {
        closePopover(true);
      });
    }

    if (backdrop) {
      backdrop.addEventListener("click", function () {
        closePopover(true);
      });
    }

    prefBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const key = btn.getAttribute("data-pref-key");
        const val = btn.getAttribute("data-pref-value");
        if (!key || !val || current[key] === val) return;
        current[key] = val;
        savePrefs(current);
        syncUI(current);
      });
    });

    switchBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const key = btn.getAttribute("data-pref-switch");
        const onVal = btn.getAttribute("data-on-value");
        const offVal = btn.getAttribute("data-off-value");
        if (!key || !onVal || !offVal) return;
        current[key] = current[key] === onVal ? offVal : onVal;
        savePrefs(current);
        syncUI(current);
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        current = Object.assign({}, DEFAULT_PREFS);
        savePrefs(current);
        syncUI(current);
      });
    }

    document.addEventListener("click", function (event) {
      if (
        !popover.classList.contains("hidden") &&
        !popover.contains(event.target) &&
        !toggleBtn.contains(event.target)
      ) {
        closePopover(false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !popover.classList.contains("hidden")) {
        closePopover(true);
      }
    });

    if (mediaQuery) {
      const onSchemeChange = function () {
        if (current.theme === "system") {
          syncUI(current);
        }
      };
      if (typeof mediaQuery.addEventListener === "function") {
        mediaQuery.addEventListener("change", onSchemeChange);
      } else if (typeof mediaQuery.addListener === "function") {
        mediaQuery.addListener(onSchemeChange);
      }
    }

    window.addEventListener("storage", function (event) {
      if (event.key === PREFS_KEY) {
        current = loadPrefs();
        syncUI(current);
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSettings);
  } else {
    initSettings();
  }
})();
