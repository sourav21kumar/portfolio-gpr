/* Shared theme storage: one saved theme for Developer and Creator Mode. */
export const THEME_STORAGE_KEY = 'portfolio-theme'

export function loadTheme() {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY)
    if (saved === 'light' || saved === 'dark') return saved
  } catch (_) { /* storage blocked */ }
  return 'dark'
}

export function saveTheme(theme) {
  try { window.localStorage.setItem(THEME_STORAGE_KEY, theme) } catch (_) { /* storage blocked */ }
}
