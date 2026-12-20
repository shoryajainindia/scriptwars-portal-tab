(function (root) {
  'use strict';

  const STORAGE_KEY = 'scriptwars.theme';
  const VALID_THEMES = ['purple', 'burgundy', 'light'];
  const DEFAULT_THEME = 'purple';

  function normalizeTheme(value) {
    return VALID_THEMES.includes(value) ? value : DEFAULT_THEME;
  }

  function readSavedTheme() {
    try {
      return normalizeTheme(root.localStorage.getItem(STORAGE_KEY));
    } catch (_err) {
      return DEFAULT_THEME;
    }
  }

  function persistTheme(theme) {
    try {
      root.localStorage.setItem(STORAGE_KEY, theme);
    } catch (_err) {
      // Ignore storage errors in restricted contexts.
    }
  }

  function syncButtons(theme) {
    const buttons = document.querySelectorAll('[data-theme-option]');
    buttons.forEach((btn) => {
      const isActive = btn.getAttribute('data-theme-option') === theme;
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      btn.classList.toggle('is-active', isActive);
    });
  }

  function applyTheme(theme, options) {
    const next = normalizeTheme(theme);
    document.documentElement.dataset.theme = next;
    syncButtons(next);
    if (!options || options.persist !== false) {
      persistTheme(next);
    }
    return next;
  }

  function bindSwitcher() {
    const buttons = document.querySelectorAll('[data-theme-option]');
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = btn.getAttribute('data-theme-option');
        applyTheme(chosen);
      });
    });

    root.addEventListener('storage', (event) => {
      if (event.key === STORAGE_KEY) {
        applyTheme(event.newValue, { persist: false });
      }
    });
  }

  const initial = readSavedTheme();
  applyTheme(initial, { persist: false });
  bindSwitcher();

  root.PortalTab = root.PortalTab || {};
  root.PortalTab.Theme = {
    get: () => normalizeTheme(document.documentElement.dataset.theme),
    set: (theme) => applyTheme(theme),
    themes: VALID_THEMES.slice(),
  };
})(window);
