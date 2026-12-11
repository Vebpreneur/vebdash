/**
 * Whiteboard Studio 2.2.1 — Native Yuvomi/Vebdash Settings Entrypoint
 * Exports: async function renderInternal(container, { section, user, query })
 */

import {
  getPreferences,
  loadTranslator,
  normalizeUserId,
  resolveLocaleCode,
} from './store.v221.js';
import { renderSettingsPanel } from './settings-panel.v221.js';

const STYLE_VERSION = '2.2.1';

function ensureStylesheetLoaded() {
  if (typeof document === 'undefined') return;
  const selector = `link[data-wbs-style="${STYLE_VERSION}"]`;
  if (document.querySelector(selector)) return;
  document.querySelectorAll('link[data-wbs-style], link#wbs-module-stylesheet').forEach((oldLink) => {
    if (oldLink.getAttribute('data-wbs-style') !== STYLE_VERSION) {
      oldLink.remove();
    }
  });
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = new URL(`./style.v221.css?v=${STYLE_VERSION}`, import.meta.url).href;
  link.dataset.wbsStyle = STYLE_VERSION;
  document.head.appendChild(link);
}

async function renderInternal(container, { section, user, query } = {}) {
  if (!container) return () => {};
  ensureStylesheetLoaded();

  const userId = normalizeUserId(user);
  const prefs = await getPreferences(userId);
  const langCode = resolveLocaleCode(user?.locale || query?.locale, prefs.language);
  const t = await loadTranslator(langCode);

  await renderSettingsPanel(container, {
    userId,
    t,
    embedded: false,
  });

  return () => {
    container.innerHTML = '';
  };
}

export async function render(container, context = {}) {
  try { return await renderInternal(container, context); }
  catch (error) {
    console.error('[Whiteboard Studio] Startup failed:', error);
    if (!container || context.signal?.aborted) return;
    const panel = document.createElement('div');
    panel.style.cssText = 'padding:24px;max-width:760px;margin:24px auto;color:inherit';
    const title = document.createElement('h2'); title.textContent = 'Whiteboard Studio — kunde inte starta / startup failed';
    const detail = document.createElement('p'); detail.textContent = String(error?.message || error);
    const retry = document.createElement('button'); retry.textContent = 'Ladda om / Reload'; retry.addEventListener('click', () => location.reload());
    panel.append(title, detail, retry); container.replaceChildren(panel);
  }
}
