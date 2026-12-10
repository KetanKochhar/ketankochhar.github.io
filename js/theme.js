// ==========================================================================
// KETAN.DEV — Theme Manager (Dark Terminal Default + Light Mode Toggle)
// ==========================================================================

export function initTheme() {
  const storageKey = 'ketan_portfolio_theme';
  const root = document.documentElement;
  const saved = localStorage.getItem(storageKey);
  const initialTheme = saved === 'light' ? 'light' : 'dark';

  applyTheme(initialTheme);

  const toggleBtns = document.querySelectorAll('[data-theme-toggle]');
  toggleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      localStorage.setItem(storageKey, next);
    });
  });
}

export function applyTheme(theme) {
  const root = document.documentElement;
  if (theme === 'light') {
    root.setAttribute('data-theme', 'light');
  } else {
    root.removeAttribute('data-theme');
  }

  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.textContent = theme === 'light' ? '☀ LIGHT' : '☾ DARK';
    btn.setAttribute('aria-label', `Switch to ${theme === 'light' ? 'dark' : 'light'} theme`);
  });

  window.dispatchEvent(new CustomEvent('ketan:theme-change', { detail: { theme } }));
}
