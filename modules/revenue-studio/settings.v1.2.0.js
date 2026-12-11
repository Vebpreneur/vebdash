/**
 * Revenue Studio — Native Vebdash / Yuvomi Settings Sheet Entry Point (v1.2.0)
 * Export signature strictly matches Yuvomi MODULES.md:
 *   export async function render(container, { section, user, query })
 * Automatically ensures the scoped v1.2.0 module stylesheet is loaded even when
 * the Settings sheet is opened directly before visiting the main Revenue Studio page.
 */

import { el } from './core/utils.v1.2.0.js';
import { loadLocale } from './core/i18n.v1.2.0.js';
import { RevenueStudioStore } from './store.v1.2.0.js';
import { renderSettingsView } from './views/archive-settings.v1.2.0.js';

function ensureSettingsStylesheet() {
  if (typeof document === 'undefined' || !document.head) return;
  const href = new URL('./style.v1.2.0.css', import.meta.url).href;
  const alreadyLoaded = Array.from(document.querySelectorAll('link[rel="stylesheet"]')).some((link) => {
    const h = link.getAttribute('href') || '';
    return h.includes('style.v1.2.0.css') || link.href === href;
  });
  if (alreadyLoaded) return;

  const existing = document.getElementById('rs-settings-auto-style-v1-2-0');
  if (existing) return;

  const link = document.createElement('link');
  link.id = 'rs-settings-auto-style-v1-2-0';
  link.rel = 'stylesheet';
  link.href = href;
  document.head.appendChild(link);
}

export async function render(container, { section, user, query, signal, locale } = {}) {
  if (!container) return;
  ensureSettingsStylesheet();

  const userId = user?.id || user?.email || 'local';
  const store = new RevenueStudioStore(userId);
  await store.init();
  if (signal?.aborted) return;

  const settings = await store.getSettings();
  const hostLang = typeof document !== 'undefined' && document.documentElement?.lang
    ? document.documentElement.lang.slice(0, 2).toLowerCase()
    : '';
  const activeLocale = locale || (hostLang === 'sv' || hostLang === 'en' ? hostLang : '') || settings.locale || 'sv';

  await loadLocale('en');
  await loadLocale(activeLocale);
  if (signal?.aborted) return;

  container.innerHTML = '';
  const root = el('div', { className: 'rs-root rs-root-settings' });
  const syncTheme = () => {
    const isDark = document.documentElement.classList.contains('dark')
      || document.documentElement.getAttribute('data-theme') === 'dark'
      || document.body?.classList.contains('dark');
    root.classList.toggle('rs-dark', Boolean(isDark));
  };
  syncTheme();
  const obs = new MutationObserver(syncTheme);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
  if (signal) signal.addEventListener('abort', () => obs.disconnect(), { once: true });

  const inner = el('div', { className: 'rs-settings-sheet-inner' });
  root.appendChild(inner);
  container.appendChild(root);

  const appProxy = {
    store,
    section,
    query,
    rerenderAll: () => renderSettingsView(inner, appProxy, { isNativeSettingsSheet: true }),
  };

  await renderSettingsView(inner, appProxy, { isNativeSettingsSheet: true });
}
