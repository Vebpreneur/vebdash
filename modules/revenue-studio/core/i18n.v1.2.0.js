/**
 * Revenue Studio — Localization Engine (v1.0.0)
 * Loads bundled locales/sv.json and locales/en.json with safe fallback.
 */

const cache = new Map();
let activeLocale = 'sv';

export async function loadLocale(locale) {
  const norm = String(locale || 'sv').toLowerCase().startsWith('sv') ? 'sv' : 'en';
  if (cache.has(norm)) {
    activeLocale = norm;
    return cache.get(norm);
  }
  try {
    const url = new URL(`../locales/${norm}.json?v=1.2.0`, import.meta.url);
    const res = await fetch(url.href, { cache: 'no-cache' });
    if (res.ok) {
      const data = await res.json();
      cache.set(norm, data);
      activeLocale = norm;
      return data;
    }
  } catch (_) { /* fallback below */ }
  activeLocale = norm;
  return cache.get(norm) || {};
}

export function getLocale() {
  return activeLocale;
}

export function setLocaleSync(locale) {
  activeLocale = String(locale || 'sv').toLowerCase().startsWith('sv') ? 'sv' : 'en';
}

export function t(key, vars = null) {
  const dict = cache.get(activeLocale) || cache.get('en') || cache.get('sv') || {};
  const fallbackDict = cache.get('en') || {};
  let val = resolveKey(dict, key);
  if (val === undefined) val = resolveKey(fallbackDict, key);
  if (val === undefined) return key;
  let str = String(val);
  if (vars && typeof vars === 'object') {
    for (const [k, v] of Object.entries(vars)) {
      str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v ?? ''));
    }
  }
  return str;
}

function resolveKey(obj, path) {
  if (!obj || typeof obj !== 'object') return undefined;
  if (path in obj) return obj[path];
  const parts = String(path).split('.');
  let cur = obj;
  for (const p of parts) {
    if (cur && typeof cur === 'object' && p in cur) {
      cur = cur[p];
    } else {
      return undefined;
    }
  }
  return typeof cur === 'string' ? cur : undefined;
}
