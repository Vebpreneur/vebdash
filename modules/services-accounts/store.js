import { t } from '/i18n.js';
import { esc } from '/utils/html.js';

export const MODULE_ID = 'services-accounts';
export const SCHEMA_VERSION = 1;
export const STORAGE_PREFIX = 'vebdash.ext.services-accounts';
export const STORE_EVENT = 'vebdash:services-accounts:changed';

export const CURRENCIES = ['SEK', 'USD', 'EUR', 'GBP', 'NOK', 'DKK', 'CHF', 'CAD', 'AUD'];

export const BUILT_IN_CATEGORIES = [
  { id: 'ai', key: 'categories.ai', isCustom: false },
  { id: 'cloud', key: 'categories.cloud', isCustom: false },
  { id: 'dev', key: 'categories.dev', isCustom: false },
  { id: 'commerce', key: 'categories.commerce', isCustom: false },
  { id: 'productivity', key: 'categories.productivity', isCustom: false },
  { id: 'data', key: 'categories.data', isCustom: false },
  { id: 'domains', key: 'categories.domains', isCustom: false },
  { id: 'other', key: 'categories.other', isCustom: false },
];

/**
 * Curated directory of well-known service providers.
 * Contains ONLY public provider metadata (name, category, official URLs)
 * to simplify creating records. Never contains account data or pricing.
 */
export const PROVIDER_CATALOG = [
  {
    key: 'github',
    name: 'GitHub',
    categoryId: 'dev',
    monogram: 'GH',
    websiteUrl: 'https://github.com',
    dashboardUrl: 'https://github.com',
    billingUrl: 'https://github.com/settings/billing',
  },
  {
    key: 'vercel',
    name: 'Vercel',
    categoryId: 'cloud',
    monogram: 'VC',
    websiteUrl: 'https://vercel.com',
    dashboardUrl: 'https://vercel.com/dashboard',
    billingUrl: 'https://vercel.com/account/billing',
  },
  {
    key: 'netlify',
    name: 'Netlify',
    categoryId: 'cloud',
    monogram: 'NL',
    websiteUrl: 'https://www.netlify.com',
    dashboardUrl: 'https://app.netlify.com',
    billingUrl: 'https://app.netlify.com',
  },
  {
    key: 'cloudflare',
    name: 'Cloudflare',
    categoryId: 'cloud',
    monogram: 'CF',
    websiteUrl: 'https://www.cloudflare.com',
    dashboardUrl: 'https://dash.cloudflare.com',
    billingUrl: 'https://dash.cloudflare.com',
  },
  {
    key: 'supabase',
    name: 'Supabase',
    categoryId: 'cloud',
    monogram: 'SB',
    websiteUrl: 'https://supabase.com',
    dashboardUrl: 'https://supabase.com/dashboard',
    billingUrl: 'https://supabase.com/dashboard',
  },
  {
    key: 'shopify',
    name: 'Shopify',
    categoryId: 'commerce',
    monogram: 'SH',
    websiteUrl: 'https://www.shopify.com',
    dashboardUrl: 'https://admin.shopify.com',
    billingUrl: 'https://admin.shopify.com/settings/billing',
  },
  {
    key: 'openai',
    name: 'OpenAI',
    categoryId: 'ai',
    monogram: 'OA',
    websiteUrl: 'https://openai.com',
    dashboardUrl: 'https://platform.openai.com',
    billingUrl: 'https://platform.openai.com/settings/organization/billing/overview',
  },
  {
    key: 'google-ai-studio',
    name: 'Google AI Studio',
    categoryId: 'ai',
    monogram: 'GA',
    websiteUrl: 'https://aistudio.google.com',
    dashboardUrl: 'https://aistudio.google.com',
    billingUrl: 'https://console.cloud.google.com/billing',
  },
  {
    key: 'anthropic',
    name: 'Anthropic',
    categoryId: 'ai',
    monogram: 'AN',
    websiteUrl: 'https://www.anthropic.com',
    dashboardUrl: 'https://console.anthropic.com',
    billingUrl: 'https://console.anthropic.com/settings/billing',
  },
  {
    key: 'notion',
    name: 'Notion',
    categoryId: 'productivity',
    monogram: 'NT',
    websiteUrl: 'https://www.notion.so',
    dashboardUrl: 'https://www.notion.so',
    billingUrl: 'https://www.notion.so/my-account',
  },
  {
    key: 'composio',
    name: 'Composio',
    categoryId: 'ai',
    monogram: 'CP',
    websiteUrl: 'https://composio.dev',
    dashboardUrl: 'https://app.composio.dev',
    billingUrl: 'https://app.composio.dev/settings',
  },
  {
    key: 'firecrawl',
    name: 'Firecrawl',
    categoryId: 'data',
    monogram: 'FC',
    websiteUrl: 'https://www.firecrawl.dev',
    dashboardUrl: 'https://www.firecrawl.dev/app',
    billingUrl: 'https://www.firecrawl.dev/app/usage',
  },
  {
    key: 'serpapi',
    name: 'SerpAPI',
    categoryId: 'data',
    monogram: 'SP',
    websiteUrl: 'https://serpapi.com',
    dashboardUrl: 'https://serpapi.com/dashboard',
    billingUrl: 'https://serpapi.com/plan',
  },
];

const FORBIDDEN_KEY_PATTERN =
  /^(password|passwd|pwd|secret|client_?secret|api_?key|access_?token|refresh_?token|auth_?token|bearer|private_?key|credentials?|cookie|session_?token)$/i;

const VALID_BILLING_CYCLES = new Set([
  'free',
  'monthly',
  'quarterly',
  'yearly',
  'one_time',
  'custom',
]);
const VALID_ACCOUNT_STATUS = new Set(['active', 'trial', 'paused', 'canceled']);
const VALID_BENEFIT_TYPES = new Set([
  'student',
  'promo_credit',
  'startup_grant',
  'trial',
  'discount',
]);
const VALID_BENEFIT_STATUS = new Set(['active', 'upcoming', 'used', 'expired']);

/**
 * Translate a key under extensions.services-accounts.* with safe interpolation.
 */
export function tr(key, fallback = '', params = null) {
  const fullKey = `extensions.${MODULE_ID}.${key}`;
  let resolved;
  try {
    resolved = t(fullKey, params || undefined);
  } catch {
    resolved = null;
  }
  let text =
    typeof resolved === 'string' && resolved !== fullKey && resolved.length > 0
      ? resolved
      : fallback || key;

  if (params && typeof params === 'object') {
    for (const [k, v] of Object.entries(params)) {
      text = text.replaceAll(`{${k}}`, String(v ?? ''));
    }
  }
  return text;
}

export function safeText(value) {
  return typeof value === 'string' ? value : value == null ? '' : String(value);
}

export function escapedPreview(value) {
  return esc(safeText(value));
}

export function generateId(prefix = 'sa') {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

export function sanitizeExternalUrl(raw) {
  const trimmed = safeText(raw).trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
    return '';
  } catch {
    return '';
  }
}

export function isValidOptionalUrl(raw) {
  const trimmed = safeText(raw).trim();
  if (!trimmed) return true;
  return sanitizeExternalUrl(trimmed).length > 0;
}

export function normalizeCurrency(raw, fallback = 'SEK') {
  const cleaned = safeText(raw).trim().toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3);
  return cleaned.length === 3 ? cleaned : fallback;
}

export function normalizeDateString(raw) {
  const trimmed = safeText(raw).trim();
  if (!trimmed) return '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return '';
  const [y, m, d] = trimmed.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) {
    return '';
  }
  return trimmed;
}

export function getUserId(user) {
  const candidate =
    user?.id ?? user?.userId ?? user?.uid ?? user?.username ?? user?.email ?? 'default';
  const normalized = String(candidate)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '_')
    .slice(0, 64);
  return normalized || 'default';
}

export function getStorageKey(user) {
  return `${STORAGE_PREFIX}.v${SCHEMA_VERSION}.user.${getUserId(user)}`;
}

export function createDefaultState() {
  return {
    schemaVersion: SCHEMA_VERSION,
    updatedAt: new Date().toISOString(),
    preferences: {
      defaultCurrency: 'SEK',
      renewalWindowDays: 30,
      defaultView: 'table',
      showArchived: false,
    },
    categories: BUILT_IN_CATEGORIES.map((c) => ({ ...c })),
    services: [],
    accounts: [],
    benefits: [],
  };
}

function stripForbiddenKeys(obj, counter) {
  if (Array.isArray(obj)) {
    return obj.map((item) => stripForbiddenKeys(item, counter));
  }
  if (!obj || typeof obj !== 'object') {
    return obj;
  }
  const clean = {};
  for (const [k, v] of Object.entries(obj)) {
    if (FORBIDDEN_KEY_PATTERN.test(k)) {
      counter.count += 1;
      continue;
    }
    clean[k] = stripForbiddenKeys(v, counter);
  }
  return clean;
}

function normalizeCategories(rawList) {
  const base = BUILT_IN_CATEGORIES.map((c) => ({ ...c }));
  const byId = new Map(base.map((c) => [c.id, c]));
  if (Array.isArray(rawList)) {
    for (const item of rawList) {
      if (!item || typeof item !== 'object') continue;
      const id = safeText(item.id)
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, '')
        .slice(0, 48);
      if (!id || byId.has(id)) continue;
      const label = safeText(item.label).trim().slice(0, 48);
      if (!label) continue;
      byId.set(id, { id, label, isCustom: true });
    }
  }
  return Array.from(byId.values());
}

function normalizeService(raw, validCategories) {
  if (!raw || typeof raw !== 'object') return null;
  const name = safeText(raw.name).trim().slice(0, 120);
  if (!name) return null;
  const categoryId = validCategories.has(raw.categoryId) ? raw.categoryId : 'other';
  const now = new Date().toISOString();
  return {
    id: safeText(raw.id).trim() || generateId('svc'),
    providerKey: safeText(raw.providerKey).trim() || 'custom',
    name,
    categoryId,
    websiteUrl: sanitizeExternalUrl(raw.websiteUrl),
    dashboardUrl: sanitizeExternalUrl(raw.dashboardUrl),
    billingUrl: sanitizeExternalUrl(raw.billingUrl),
    favorite: Boolean(raw.favorite),
    archived: Boolean(raw.archived),
    notes: safeText(raw.notes).trim().slice(0, 2000),
    createdAt: safeText(raw.createdAt) || now,
    updatedAt: safeText(raw.updatedAt) || now,
  };
}

function normalizeAccount(raw, validServiceIds, defaultCurrency) {
  if (!raw || typeof raw !== 'object') return null;
  const serviceId = safeText(raw.serviceId).trim();
  if (!serviceId || !validServiceIds.has(serviceId)) return null;
  const label = safeText(raw.label).trim().slice(0, 120);
  if (!label) return null;
  const billingCycle = VALID_BILLING_CYCLES.has(raw.billingCycle)
    ? raw.billingCycle
    : 'free';
  const parsedCost = Number(raw.costAmount);
  const costAmount =
    billingCycle === 'free' || !Number.isFinite(parsedCost) || parsedCost < 0
      ? 0
      : Math.round(parsedCost * 100) / 100;
  const parsedCustomMonths = Number(raw.customIntervalMonths);
  const customIntervalMonths =
    Number.isFinite(parsedCustomMonths) && parsedCustomMonths >= 1
      ? Math.min(120, Math.round(parsedCustomMonths))
      : 1;
  const status = VALID_ACCOUNT_STATUS.has(raw.status) ? raw.status : 'active';
  const now = new Date().toISOString();

  return {
    id: safeText(raw.id).trim() || generateId('acc'),
    serviceId,
    label,
    identifier: safeText(raw.identifier).trim().slice(0, 160),
    role: safeText(raw.role).trim().slice(0, 80),
    planName: safeText(raw.planName).trim().slice(0, 100),
    billingCycle,
    customIntervalMonths,
    costAmount,
    currency: normalizeCurrency(raw.currency, defaultCurrency),
    renewalDate: normalizeDateString(raw.renewalDate),
    autoRenew: Boolean(raw.autoRenew),
    status,
    dashboardUrl: sanitizeExternalUrl(raw.dashboardUrl),
    favorite: Boolean(raw.favorite),
    archived: Boolean(raw.archived),
    notes: safeText(raw.notes).trim().slice(0, 2000),
    createdAt: safeText(raw.createdAt) || now,
    updatedAt: safeText(raw.updatedAt) || now,
  };
}

function normalizeBenefit(raw, validServiceIds, validAccountIds, defaultCurrency) {
  if (!raw || typeof raw !== 'object') return null;
  const title = safeText(raw.title).trim().slice(0, 140);
  if (!title) return null;
  const serviceId = validServiceIds.has(raw.serviceId) ? raw.serviceId : '';
  const accountId = validAccountIds.has(raw.accountId) ? raw.accountId : '';
  const type = VALID_BENEFIT_TYPES.has(raw.type) ? raw.type : 'promo_credit';
  const status = VALID_BENEFIT_STATUS.has(raw.status) ? raw.status : 'active';
  const hasAmount =
    raw.creditAmount !== null &&
    raw.creditAmount !== undefined &&
    raw.creditAmount !== '';
  const parsedAmount = hasAmount ? Number(raw.creditAmount) : null;
  const creditAmount =
    parsedAmount !== null && Number.isFinite(parsedAmount) && parsedAmount >= 0
      ? Math.round(parsedAmount * 100) / 100
      : null;
  const now = new Date().toISOString();

  return {
    id: safeText(raw.id).trim() || generateId('ben'),
    serviceId,
    accountId,
    providerName: safeText(raw.providerName).trim().slice(0, 100),
    title,
    type,
    creditAmount,
    currency: normalizeCurrency(raw.currency, defaultCurrency),
    expiresAt: normalizeDateString(raw.expiresAt),
    verificationRequired: Boolean(raw.verificationRequired),
    status,
    url: sanitizeExternalUrl(raw.url),
    archived: Boolean(raw.archived),
    notes: safeText(raw.notes).trim().slice(0, 2000),
    createdAt: safeText(raw.createdAt) || now,
    updatedAt: safeText(raw.updatedAt) || now,
  };
}

function normalizeState(raw) {
  const defaults = createDefaultState();
  if (!raw || typeof raw !== 'object') return defaults;

  const rawPrefs = raw.preferences && typeof raw.preferences === 'object' ? raw.preferences : {};
  const defaultCurrency = normalizeCurrency(rawPrefs.defaultCurrency, 'SEK');
  const parsedWindow = Number(rawPrefs.renewalWindowDays);
  const renewalWindowDays =
    Number.isFinite(parsedWindow) && parsedWindow >= 1 && parsedWindow <= 365
      ? Math.round(parsedWindow)
      : 30;
  const defaultView = rawPrefs.defaultView === 'cards' ? 'cards' : 'table';
  const showArchived = Boolean(rawPrefs.showArchived);

  const categories = normalizeCategories(raw.categories);
  const validCategories = new Set(categories.map((c) => c.id));

  const services = [];
  const seenServiceIds = new Set();
  if (Array.isArray(raw.services)) {
    for (const item of raw.services) {
      const normalized = normalizeService(item, validCategories);
      if (normalized && !seenServiceIds.has(normalized.id)) {
        seenServiceIds.add(normalized.id);
        services.push(normalized);
      }
    }
  }

  const accounts = [];
  const seenAccountIds = new Set();
  if (Array.isArray(raw.accounts)) {
    for (const item of raw.accounts) {
      const normalized = normalizeAccount(item, seenServiceIds, defaultCurrency);
      if (normalized && !seenAccountIds.has(normalized.id)) {
        seenAccountIds.add(normalized.id);
        accounts.push(normalized);
      }
    }
  }

  const benefits = [];
  const seenBenefitIds = new Set();
  if (Array.isArray(raw.benefits)) {
    for (const item of raw.benefits) {
      const normalized = normalizeBenefit(
        item,
        seenServiceIds,
        seenAccountIds,
        defaultCurrency
      );
      if (normalized && !seenBenefitIds.has(normalized.id)) {
        seenBenefitIds.add(normalized.id);
        benefits.push(normalized);
      }
    }
  }

  return {
    schemaVersion: SCHEMA_VERSION,
    updatedAt: safeText(raw.updatedAt) || new Date().toISOString(),
    preferences: {
      defaultCurrency,
      renewalWindowDays,
      defaultView,
      showArchived,
    },
    categories,
    services,
    accounts,
    benefits,
  };
}

export function loadState(user) {
  const key = getStorageKey(user);
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    return normalizeState(parsed);
  } catch {
    return createDefaultState();
  }
}

export function saveState(user, state) {
  const key = getStorageKey(user);
  const next = normalizeState({
    ...state,
    schemaVersion: SCHEMA_VERSION,
    updatedAt: new Date().toISOString(),
  });
  const serialized = JSON.stringify(next);
  window.localStorage.setItem(key, serialized);
  window.dispatchEvent(
    new CustomEvent(STORE_EVENT, {
      detail: { storageKey: key, updatedAt: next.updatedAt },
    })
  );
  return next;
}

export function clearState(user) {
  const key = getStorageKey(user);
  window.localStorage.removeItem(key);
  const fresh = createDefaultState();
  window.dispatchEvent(
    new CustomEvent(STORE_EVENT, {
      detail: { storageKey: key, updatedAt: fresh.updatedAt },
    })
  );
  return fresh;
}

export function getStorageDiagnostics(user) {
  const key = getStorageKey(user);
  let bytes = 0;
  try {
    const raw = window.localStorage.getItem(key);
    bytes = raw ? new Blob([raw]).size : 0;
  } catch {
    bytes = 0;
  }
  const state = loadState(user);
  return {
    storageKey: key,
    bytes,
    servicesCount: state.services.length,
    accountsCount: state.accounts.length,
    benefitsCount: state.benefits.length,
    customCategoriesCount: state.categories.filter((c) => c.isCustom).length,
  };
}

export function subscribeStore(user, onChange, signal) {
  const key = getStorageKey(user);
  const handleCustom = (ev) => {
    if (!ev?.detail || ev.detail.storageKey === key) {
      onChange(loadState(user));
    }
  };
  const handleStorage = (ev) => {
    if (ev.key === null || ev.key === key) {
      onChange(loadState(user));
    }
  };
  const opts = signal ? { signal } : undefined;
  window.addEventListener(STORE_EVENT, handleCustom, opts);
  window.addEventListener('storage', handleStorage, opts);
  return () => {
    window.removeEventListener(STORE_EVENT, handleCustom);
    window.removeEventListener('storage', handleStorage);
  };
}

/* ---------- CRUD Helpers ---------- */

export function upsertService(user, input) {
  const state = loadState(user);
  const now = new Date().toISOString();
  const validCats = new Set(state.categories.map((c) => c.id));
  const existingIdx = input.id ? state.services.findIndex((s) => s.id === input.id) : -1;

  const record = normalizeService(
    {
      ...(existingIdx >= 0 ? state.services[existingIdx] : {}),
      ...input,
      id: existingIdx >= 0 ? state.services[existingIdx].id : generateId('svc'),
      createdAt: existingIdx >= 0 ? state.services[existingIdx].createdAt : now,
      updatedAt: now,
    },
    validCats
  );
  if (!record) return { state, record: null };

  const services = [...state.services];
  if (existingIdx >= 0) {
    services[existingIdx] = record;
  } else {
    services.unshift(record);
  }
  return { state: saveState(user, { ...state, services }), record };
}

export function setServiceArchived(user, serviceId, archived) {
  const state = loadState(user);
  const now = new Date().toISOString();
  const services = state.services.map((s) =>
    s.id === serviceId ? { ...s, archived: Boolean(archived), updatedAt: now } : s
  );
  return saveState(user, { ...state, services });
}

export function toggleServiceFavorite(user, serviceId) {
  const state = loadState(user);
  const now = new Date().toISOString();
  const services = state.services.map((s) =>
    s.id === serviceId ? { ...s, favorite: !s.favorite, updatedAt: now } : s
  );
  return saveState(user, { ...state, services });
}

export function deleteService(user, serviceId) {
  const state = loadState(user);
  const services = state.services.filter((s) => s.id !== serviceId);
  const removedAccountIds = new Set(
    state.accounts.filter((a) => a.serviceId === serviceId).map((a) => a.id)
  );
  const accounts = state.accounts.filter((a) => a.serviceId !== serviceId);
  const benefits = state.benefits.map((b) =>
    b.serviceId === serviceId || removedAccountIds.has(b.accountId)
      ? { ...b, serviceId: '', accountId: '' }
      : b
  );
  return saveState(user, { ...state, services, accounts, benefits });
}

export function upsertAccount(user, input) {
  const state = loadState(user);
  const now = new Date().toISOString();
  const validServices = new Set(state.services.map((s) => s.id));
  const existingIdx = input.id ? state.accounts.findIndex((a) => a.id === input.id) : -1;

  const record = normalizeAccount(
    {
      ...(existingIdx >= 0 ? state.accounts[existingIdx] : {}),
      ...input,
      id: existingIdx >= 0 ? state.accounts[existingIdx].id : generateId('acc'),
      createdAt: existingIdx >= 0 ? state.accounts[existingIdx].createdAt : now,
      updatedAt: now,
    },
    validServices,
    state.preferences.defaultCurrency
  );
  if (!record) return { state, record: null };

  const accounts = [...state.accounts];
  if (existingIdx >= 0) {
    accounts[existingIdx] = record;
  } else {
    accounts.unshift(record);
  }
  return { state: saveState(user, { ...state, accounts }), record };
}

export function setAccountArchived(user, accountId, archived) {
  const state = loadState(user);
  const now = new Date().toISOString();
  const accounts = state.accounts.map((a) =>
    a.id === accountId ? { ...a, archived: Boolean(archived), updatedAt: now } : a
  );
  return saveState(user, { ...state, accounts });
}

export function toggleAccountFavorite(user, accountId) {
  const state = loadState(user);
  const now = new Date().toISOString();
  const accounts = state.accounts.map((a) =>
    a.id === accountId ? { ...a, favorite: !a.favorite, updatedAt: now } : a
  );
  return saveState(user, { ...state, accounts });
}

export function deleteAccount(user, accountId) {
  const state = loadState(user);
  const accounts = state.accounts.filter((a) => a.id !== accountId);
  const benefits = state.benefits.map((b) =>
    b.accountId === accountId ? { ...b, accountId: '' } : b
  );
  return saveState(user, { ...state, accounts, benefits });
}

export function upsertBenefit(user, input) {
  const state = loadState(user);
  const now = new Date().toISOString();
  const validServices = new Set(state.services.map((s) => s.id));
  const validAccounts = new Set(state.accounts.map((a) => a.id));
  const existingIdx = input.id ? state.benefits.findIndex((b) => b.id === input.id) : -1;

  const record = normalizeBenefit(
    {
      ...(existingIdx >= 0 ? state.benefits[existingIdx] : {}),
      ...input,
      id: existingIdx >= 0 ? state.benefits[existingIdx].id : generateId('ben'),
      createdAt: existingIdx >= 0 ? state.benefits[existingIdx].createdAt : now,
      updatedAt: now,
    },
    validServices,
    validAccounts,
    state.preferences.defaultCurrency
  );
  if (!record) return { state, record: null };

  const benefits = [...state.benefits];
  if (existingIdx >= 0) {
    benefits[existingIdx] = record;
  } else {
    benefits.unshift(record);
  }
  return { state: saveState(user, { ...state, benefits }), record };
}

export function setBenefitArchived(user, benefitId, archived) {
  const state = loadState(user);
  const now = new Date().toISOString();
  const benefits = state.benefits.map((b) =>
    b.id === benefitId ? { ...b, archived: Boolean(archived), updatedAt: now } : b
  );
  return saveState(user, { ...state, benefits });
}

export function deleteBenefit(user, benefitId) {
  const state = loadState(user);
  const benefits = state.benefits.filter((b) => b.id !== benefitId);
  return saveState(user, { ...state, benefits });
}

export function addCustomCategory(user, label) {
  const state = loadState(user);
  const trimmed = safeText(label).trim().slice(0, 48);
  if (!trimmed) return state;
  const slug = trimmed
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 32);
  let id = `custom_${slug || 'cat'}`;
  const existingIds = new Set(state.categories.map((c) => c.id));
  let suffix = 2;
  while (existingIds.has(id)) {
    id = `custom_${slug || 'cat'}_${suffix}`;
    suffix += 1;
  }
  const categories = [...state.categories, { id, label: trimmed, isCustom: true }];
  return saveState(user, { ...state, categories });
}

export function deleteCustomCategory(user, categoryId) {
  const state = loadState(user);
  const target = state.categories.find((c) => c.id === categoryId);
  if (!target || !target.isCustom) return state;
  const categories = state.categories.filter((c) => c.id !== categoryId);
  const services = state.services.map((s) =>
    s.categoryId === categoryId ? { ...s, categoryId: 'other' } : s
  );
  return saveState(user, { ...state, categories, services });
}

export function updatePreferences(user, patch) {
  const state = loadState(user);
  return saveState(user, {
    ...state,
    preferences: { ...state.preferences, ...patch },
  });
}

/* ---------- JSON Import / Export ---------- */

export function exportStatePayload(user) {
  const state = loadState(user);
  return {
    format: 'vebdash-services-accounts',
    schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    data: {
      preferences: state.preferences,
      categories: state.categories,
      services: state.services,
      accounts: state.accounts,
      benefits: state.benefits,
    },
  };
}

export function importStatePayload(user, rawText, mode = 'merge') {
  let parsed;
  try {
    parsed = typeof rawText === 'string' ? JSON.parse(rawText) : rawText;
  } catch {
    return { ok: false, error: 'Invalid JSON syntax.' };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'JSON root must be an object.' };
  }

  const counter = { count: 0 };
  const cleaned = stripForbiddenKeys(parsed, counter);
  const source = cleaned.data && typeof cleaned.data === 'object' ? cleaned.data : cleaned;

  if (!Array.isArray(source.services) && !Array.isArray(source.accounts) && !Array.isArray(source.benefits)) {
    return { ok: false, error: 'Missing services, accounts, or benefits arrays.' };
  }

  const incoming = normalizeState(source);

  if (mode === 'replace') {
    const saved = saveState(user, incoming);
    return {
      ok: true,
      state: saved,
      summary: {
        services: incoming.services.length,
        accounts: incoming.accounts.length,
        benefits: incoming.benefits.length,
        strippedSecrets: counter.count,
      },
    };
  }

  const current = loadState(user);
  const catMap = new Map(current.categories.map((c) => [c.id, c]));
  for (const c of incoming.categories) {
    if (!catMap.has(c.id)) catMap.set(c.id, c);
  }

  const svcMap = new Map(current.services.map((s) => [s.id, s]));
  for (const s of incoming.services) {
    svcMap.set(s.id, s);
  }

  const accMap = new Map(current.accounts.map((a) => [a.id, a]));
  for (const a of incoming.accounts) {
    if (svcMap.has(a.serviceId)) {
      accMap.set(a.id, a);
    }
  }

  const benMap = new Map(current.benefits.map((b) => [b.id, b]));
  for (const b of incoming.benefits) {
    benMap.set(b.id, b);
  }

  const saved = saveState(user, {
    ...current,
    categories: Array.from(catMap.values()),
    services: Array.from(svcMap.values()),
    accounts: Array.from(accMap.values()),
    benefits: Array.from(benMap.values()),
  });

  return {
    ok: true,
    state: saved,
    summary: {
      services: incoming.services.length,
      accounts: incoming.accounts.length,
      benefits: incoming.benefits.length,
      strippedSecrets: counter.count,
    },
  };
}

/* ---------- Calculations & Aggregations ---------- */

export function getCategoryLabel(category) {
  if (!category) return tr('categories.other', 'Other');
  if (category.isCustom) return category.label || category.id;
  return tr(category.key || `categories.${category.id}`, category.label || category.id);
}

export function getCategoryMap(state) {
  const map = new Map();
  for (const cat of state.categories) {
    map.set(cat.id, getCategoryLabel(cat));
  }
  return map;
}

export function getProviderMonogram(service) {
  const preset = PROVIDER_CATALOG.find((p) => p.key === service?.providerKey);
  if (preset) return preset.monogram;
  const words = safeText(service?.name)
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  return safeText(service?.name).trim().slice(0, 2).toUpperCase() || 'SV';
}

export function computeMonthlyEquivalent(account) {
  if (!account || account.archived || account.status === 'canceled') return 0;
  const amount = Number(account.costAmount) || 0;
  if (amount <= 0) return 0;
  switch (account.billingCycle) {
    case 'monthly':
      return amount;
    case 'quarterly':
      return amount / 3;
    case 'yearly':
      return amount / 12;
    case 'custom':
      return amount / Math.max(1, Number(account.customIntervalMonths) || 1);
    case 'free':
    case 'one_time':
    default:
      return 0;
  }
}

export function computeYearlyEquivalent(account) {
  return computeMonthlyEquivalent(account) * 12;
}

export function daysUntilDate(dateStr) {
  if (!dateStr) return null;
  const normalized = normalizeDateString(dateStr);
  if (!normalized) return null;
  const [y, m, d] = normalized.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffMs = target.getTime() - today.getTime();
  return Math.round(diffMs / 86400000);
}

export function formatCurrencyAmount(amount, currency) {
  const safeCurrency = normalizeCurrency(currency, 'SEK');
  const num = Number(amount) || 0;
  const locale = document.documentElement.lang || 'sv-SE';
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: safeCurrency,
      minimumFractionDigits: Number.isInteger(num) ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(num);
  } catch {
    return `${num.toFixed(2)} ${safeCurrency}`;
  }
}

export function formatShortDate(dateStr) {
  const normalized = normalizeDateString(dateStr);
  if (!normalized) return tr('dates.none', 'No date');
  const [y, m, d] = normalized.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const locale = document.documentElement.lang || 'sv-SE';
  try {
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(dt);
  } catch {
    return normalized;
  }
}

export function formatDaysRemaining(days) {
  if (days === null || days === undefined) return tr('dates.none', 'No date');
  if (days < 0) return tr('dates.overdueDays', `Overdue by ${Math.abs(days)}d`, { days: Math.abs(days) });
  if (days === 0) return tr('dates.today', 'Today');
  if (days === 1) return tr('dates.tomorrow', 'Tomorrow');
  return tr('dates.inDays', `In ${days} days`, { days });
}

export function getCostsByCurrency(state) {
  const serviceMap = new Map(state.services.map((s) => [s.id, s]));
  const groups = new Map();

  for (const account of state.accounts) {
    if (account.archived || account.status === 'canceled') continue;
    const service = serviceMap.get(account.serviceId);
    if (!service || service.archived) continue;
    const monthly = computeMonthlyEquivalent(account);
    if (monthly <= 0) continue;

    const currency = normalizeCurrency(account.currency, state.preferences.defaultCurrency);
    if (!groups.has(currency)) {
      groups.set(currency, {
        currency,
        monthlyTotal: 0,
        yearlyTotal: 0,
        accountCount: 0,
        items: [],
      });
    }
    const group = groups.get(currency);
    const yearly = monthly * 12;
    group.monthlyTotal += monthly;
    group.yearlyTotal += yearly;
    group.accountCount += 1;
    group.items.push({
      account,
      service,
      monthly,
      yearly,
    });
  }

  const defaultCur = state.preferences.defaultCurrency;
  return Array.from(groups.values())
    .map((g) => ({
      ...g,
      items: g.items.sort((a, b) => b.monthly - a.monthly),
    }))
    .sort((a, b) => {
      if (a.currency === defaultCur) return -1;
      if (b.currency === defaultCur) return 1;
      return a.currency.localeCompare(b.currency);
    });
}

export function getServiceCostsByCurrency(state, serviceId) {
  const groups = new Map();
  for (const account of state.accounts) {
    if (account.serviceId !== serviceId || account.archived || account.status === 'canceled') {
      continue;
    }
    const monthly = computeMonthlyEquivalent(account);
    if (monthly <= 0) continue;
    const currency = normalizeCurrency(account.currency, state.preferences.defaultCurrency);
    if (!groups.has(currency)) {
      groups.set(currency, { currency, monthlyTotal: 0, yearlyTotal: 0, accountCount: 0 });
    }
    const g = groups.get(currency);
    g.monthlyTotal += monthly;
    g.yearlyTotal += monthly * 12;
    g.accountCount += 1;
  }
  return Array.from(groups.values()).sort((a, b) => a.currency.localeCompare(b.currency));
}

export function getUpcomingEvents(state) {
  const serviceMap = new Map(state.services.map((s) => [s.id, s]));
  const events = [];

  for (const account of state.accounts) {
    if (account.archived || account.status === 'canceled' || !account.renewalDate) continue;
    const service = serviceMap.get(account.serviceId);
    if (!service || service.archived) continue;
    const days = daysUntilDate(account.renewalDate);
    if (days === null) continue;
    events.push({
      id: `acc_${account.id}`,
      kind: 'renewal',
      date: account.renewalDate,
      days,
      title: service.name,
      subtitle: account.label,
      detail: account.planName || tr(`billingCycle.${account.billingCycle}`, account.billingCycle),
      amount: account.costAmount > 0 ? account.costAmount : null,
      currency: account.currency,
      autoRenew: account.autoRenew,
      serviceId: service.id,
      accountId: account.id,
      url: account.dashboardUrl || service.billingUrl || service.dashboardUrl || service.websiteUrl,
    });
  }

  for (const benefit of state.benefits) {
    if (
      benefit.archived ||
      benefit.status === 'used' ||
      benefit.status === 'expired' ||
      !benefit.expiresAt
    ) {
      continue;
    }
    const service = benefit.serviceId ? serviceMap.get(benefit.serviceId) : null;
    if (service && service.archived) continue;
    const days = daysUntilDate(benefit.expiresAt);
    if (days === null) continue;
    events.push({
      id: `ben_${benefit.id}`,
      kind: 'benefit',
      date: benefit.expiresAt,
      days,
      title: benefit.title,
      subtitle: service ? service.name : benefit.providerName || tr(`benefitType.${benefit.type}`, benefit.type),
      detail: tr(`benefitType.${benefit.type}`, benefit.type),
      amount: benefit.creditAmount,
      currency: benefit.currency,
      autoRenew: false,
      serviceId: service ? service.id : '',
      benefitId: benefit.id,
      url: benefit.url || (service ? service.dashboardUrl || service.websiteUrl : ''),
    });
  }

  events.sort((a, b) => a.days - b.days || a.title.localeCompare(b.title));
  return events;
}

export function getFavorites(state) {
  const catMap = getCategoryMap(state);
  const serviceMap = new Map(state.services.map((s) => [s.id, s]));
  const items = [];

  for (const service of state.services) {
    if (service.archived || !service.favorite) continue;
    const acctCount = state.accounts.filter(
      (a) => a.serviceId === service.id && !a.archived
    ).length;
    items.push({
      kind: 'service',
      id: service.id,
      serviceId: service.id,
      name: service.name,
      monogram: getProviderMonogram(service),
      subtitle: catMap.get(service.categoryId) || tr('categories.other', 'Other'),
      meta:
        acctCount === 1
          ? tr('stats.accountSingular', '1 account')
          : tr('stats.accountsCount', `${acctCount} accounts`, { count: acctCount }),
      url: service.dashboardUrl || service.websiteUrl,
    });
  }

  for (const account of state.accounts) {
    if (account.archived || !account.favorite) continue;
    const service = serviceMap.get(account.serviceId);
    if (!service || service.archived) continue;
    items.push({
      kind: 'account',
      id: account.id,
      serviceId: service.id,
      accountId: account.id,
      name: `${service.name} — ${account.label}`,
      monogram: getProviderMonogram(service),
      subtitle: account.identifier || account.planName || tr(`accountStatus.${account.status}`, account.status),
      meta: account.planName || '',
      url: account.dashboardUrl || service.dashboardUrl || service.websiteUrl,
    });
  }

  return items;
}

export function getOverviewStats(state) {
  const activeServices = state.services.filter((s) => !s.archived);
  const archivedServices = state.services.filter((s) => s.archived);
  const activeServiceIds = new Set(activeServices.map((s) => s.id));
  const activeAccounts = state.accounts.filter(
    (a) => !a.archived && activeServiceIds.has(a.serviceId)
  );
  const paidAccounts = activeAccounts.filter((a) => computeMonthlyEquivalent(a) > 0);
  const activeBenefits = state.benefits.filter(
    (b) => !b.archived && b.status !== 'used' && b.status !== 'expired'
  );
  const events = getUpcomingEvents(state);
  const windowDays = state.preferences.renewalWindowDays || 30;
  const upcomingWithinWindow = events.filter((e) => e.days >= 0 && e.days <= windowDays);
  const overdue = events.filter((e) => e.days < 0);
  const favorites = getFavorites(state);
  const costsByCurrency = getCostsByCurrency(state);

  return {
    activeServicesCount: activeServices.length,
    archivedServicesCount: archivedServices.length,
    activeAccountsCount: activeAccounts.length,
    paidAccountsCount: paidAccounts.length,
    activeBenefitsCount: activeBenefits.length,
    upcomingCount: upcomingWithinWindow.length,
    overdueCount: overdue.length,
    favoritesCount: favorites.length,
    windowDays,
    costsByCurrency,
    events,
    favorites,
  };
}

/* ---------- Safe DOM & SVG Utilities ---------- */

export function el(tag, attrs = null, ...children) {
  const node = document.createElement(tag);
  if (attrs) {
    for (const [key, val] of Object.entries(attrs)) {
      if (val === null || val === undefined || val === false) continue;
      if (key === 'className') {
        node.className = val;
      } else if (key === 'textContent') {
        node.textContent = String(val);
      } else if (key === 'dataset' && typeof val === 'object') {
        for (const [dk, dv] of Object.entries(val)) {
          if (dv !== undefined && dv !== null) node.dataset[dk] = String(dv);
        }
      } else if (key.startsWith('aria-') || key === 'role' || key === 'title' || key === 'type' || key === 'name' || key === 'value' || key === 'placeholder' || key === 'href' || key === 'target' || key === 'rel' || key === 'for' || key === 'id' || key === 'min' || key === 'max' || key === 'step' || key === 'accept') {
        node.setAttribute(key, String(val));
      } else if (key === 'checked' || key === 'disabled' || key === 'selected' || key === 'required') {
        node[key] = Boolean(val);
      }
    }
  }
  for (const child of children.flat()) {
    if (child === null || child === undefined || child === false) continue;
    if (typeof child === 'string' || typeof child === 'number') {
      node.appendChild(document.createTextNode(String(child)));
    } else if (child instanceof Node) {
      node.appendChild(child);
    }
  }
  return node;
}

const SVG_NS = 'http://www.w3.org/2000/svg';

const ICON_PATHS = {
  layers: [
    ['polygon', { points: '12 2 2 7 12 12 22 7 12 2' }],
    ['polyline', { points: '2 17 12 22 22 17' }],
    ['polyline', { points: '2 12 12 17 22 12' }],
  ],
  plus: [
    ['line', { x1: '12', y1: '5', x2: '12', y2: '19' }],
    ['line', { x1: '5', y1: '12', x2: '19', y2: '12' }],
  ],
  search: [
    ['circle', { cx: '11', cy: '11', r: '8' }],
    ['line', { x1: '21', y1: '21', x2: '16.65', y2: '16.65' }],
  ],
  star: [
    [
      'polygon',
      {
        points:
          '12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2',
      },
    ],
  ],
  external: [
    ['path', { d: 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6' }],
    ['polyline', { points: '15 3 21 3 21 9' }],
    ['line', { x1: '10', y1: '14', x2: '21', y2: '3' }],
  ],
  calendar: [
    ['rect', { x: '3', y: '4', width: '18', height: '18', rx: '2', ry: '2' }],
    ['line', { x1: '16', y1: '2', x2: '16', y2: '6' }],
    ['line', { x1: '8', y1: '2', x2: '8', y2: '6' }],
    ['line', { x1: '3', y1: '10', x2: '21', y2: '10' }],
  ],
  wallet: [
    ['path', { d: 'M21 12V7H5a2 2 0 0 1 0-4h14v4' }],
    ['path', { d: 'M3 5v14a2 2 0 0 0 2 2h16v-5' }],
    ['path', { d: 'M18 12a2 2 0 0 0 0 4h4v-4Z' }],
  ],
  gift: [
    ['polyline', { points: '20 12 20 22 4 22 4 12' }],
    ['rect', { x: '2', y: '7', width: '20', height: '5' }],
    ['line', { x1: '12', y1: '22', x2: '12', y2: '7' }],
    ['path', { d: 'M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z' }],
    ['path', { d: 'M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z' }],
  ],
  edit: [
    ['path', { d: 'M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7' }],
    ['path', { d: 'M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z' }],
  ],
  archive: [
    ['polyline', { points: '21 8 21 21 3 21 3 8' }],
    ['rect', { x: '1', y: '3', width: '22', height: '5' }],
    ['line', { x1: '10', y1: '12', x2: '14', y2: '12' }],
  ],
  restore: [
    ['polyline', { points: '1 4 1 10 7 10' }],
    ['path', { d: 'M3.51 15a9 9 0 1 0 2.13-9.36L1 10' }],
  ],
  trash: [
    ['polyline', { points: '3 6 5 6 21 6' }],
    ['path', { d: 'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2' }],
  ],
  table: [
    ['rect', { x: '3', y: '3', width: '18', height: '18', rx: '2' }],
    ['line', { x1: '3', y1: '9', x2: '21', y2: '9' }],
    ['line', { x1: '3', y1: '15', x2: '21', y2: '15' }],
    ['line', { x1: '9', y1: '9', x2: '9', y2: '21' }],
  ],
  grid: [
    ['rect', { x: '3', y: '3', width: '7', height: '7' }],
    ['rect', { x: '14', y: '3', width: '7', height: '7' }],
    ['rect', { x: '14', y: '14', width: '7', height: '7' }],
    ['rect', { x: '3', y: '14', width: '7', height: '7' }],
  ],
  download: [
    ['path', { d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' }],
    ['polyline', { points: '7 10 12 15 17 10' }],
    ['line', { x1: '12', y1: '15', x2: '12', y2: '3' }],
  ],
  upload: [
    ['path', { d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' }],
    ['polyline', { points: '17 8 12 3 7 8' }],
    ['line', { x1: '12', y1: '3', x2: '12', y2: '15' }],
  ],
  tag: [
    ['path', { d: 'M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z' }],
    ['line', { x1: '7', y1: '7', x2: '7.01', y2: '7' }],
  ],
  shield: [
    ['path', { d: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' }],
  ],
  close: [
    ['line', { x1: '18', y1: '6', x2: '6', y2: '18' }],
    ['line', { x1: '6', y1: '6', x2: '18', y2: '18' }],
  ],
  arrowLeft: [
    ['line', { x1: '19', y1: '12', x2: '5', y2: '12' }],
    ['polyline', { points: '12 19 5 12 12 5' }],
  ],
  chevronRight: [['polyline', { points: '9 18 15 12 9 6' }]],
};

export function createIcon(name, size = 16, filled = false) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', filled ? 'currentColor' : 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.75');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.style.flexShrink = '0';

  const specs = ICON_PATHS[name] || ICON_PATHS.layers;
  for (const [shape, attrs] of specs) {
    const child = document.createElementNS(SVG_NS, shape);
    for (const [k, v] of Object.entries(attrs)) {
      child.setAttribute(k, v);
    }
    svg.appendChild(child);
  }
  return svg;
}

/**
 * Injects self-contained scoped styles for widgets or settings when
 * the main module stylesheet is not loaded by the host shell.
 */
export function ensureWidgetStyles() {
  if (document.getElementById('sa-widget-self-styles')) return;
  const style = document.createElement('style');
  style.id = 'sa-widget-self-styles';
  style.textContent = `
.sa-w {
  --sa-bg: var(--color-bg, #000000);
  --sa-surface: var(--color-surface, #0A0A0A);
  --sa-raised: var(--color-surface-raised, #111111);
  --sa-hover: var(--color-surface-hover, rgba(255, 255, 255, 0.06));
  --sa-border: var(--color-border, #333333);
  --sa-border-subtle: var(--color-border-subtle, #222222);
  --sa-text: var(--color-text-primary, #EDEDED);
  --sa-muted: var(--color-text-secondary, #A1A1A1);
  --sa-accent: var(--color-accent, #60A5FA);
  --sa-danger: #EF4444;
  --sa-warn: #F59E0B;
  --sa-ok: #22C55E;
  font-family: inherit;
  color: var(--sa-text);
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
  height: 100%;
  box-sizing: border-box;
}
.sa-w *, .sa-w *::before, .sa-w *::after { box-sizing: border-box; }
.sa-w-list {
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 0;
  list-style: none;
  min-width: 0;
}
.sa-w-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 4px;
  border-bottom: 1px solid var(--sa-border-subtle);
  min-width: 0;
}
.sa-w-row:last-child { border-bottom: none; }
.sa-w-main {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  flex: 1;
}
.sa-w-mono {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  border: 1px solid var(--sa-border);
  background: var(--sa-raised);
  color: var(--sa-text);
  font-size: 11px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  letter-spacing: 0.02em;
}
.sa-w-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  flex: 1;
}
.sa-w-title {
  font-size: 13px;
  font-weight: 500;
  color: var(--sa-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.sa-w-sub {
  font-size: 12px;
  color: var(--sa-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.sa-w-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
  flex-shrink: 0;
  text-align: right;
}
.sa-w-num {
  font-variant-numeric: tabular-nums;
  font-size: 13px;
  font-weight: 600;
  color: var(--sa-text);
  white-space: nowrap;
}
.sa-w-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border-radius: 6px;
  border: 1px solid var(--sa-border);
  background: transparent;
  color: var(--sa-text);
  font-size: 12px;
  font-weight: 500;
  text-decoration: none;
  white-space: nowrap;
  flex-shrink: 0;
  transition: background-color 140ms ease, border-color 140ms ease;
}
.sa-w-link:hover {
  background: var(--sa-hover);
  border-color: var(--sa-accent);
}
.sa-w-link:focus-visible {
  outline: 2px solid var(--sa-accent);
  outline-offset: 2px;
}
.sa-w-status-overdue { color: var(--sa-danger); font-size: 12px; font-weight: 500; font-variant-numeric: tabular-nums; }
.sa-w-status-soon { color: var(--sa-warn); font-size: 12px; font-weight: 500; font-variant-numeric: tabular-nums; }
.sa-w-status-ok { color: var(--sa-muted); font-size: 12px; font-variant-numeric: tabular-nums; }
.sa-w-currency-group {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 8px 10px;
  border: 1px solid var(--sa-border-subtle);
  border-radius: 8px;
  background: var(--sa-raised);
}
.sa-w-currency-top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}
.sa-w-currency-amount {
  font-size: 18px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.01em;
}
.sa-w-currency-code {
  font-size: 12px;
  color: var(--sa-muted);
  font-weight: 500;
}
.sa-w-currency-meta {
  font-size: 12px;
  color: var(--sa-muted);
  font-variant-numeric: tabular-nums;
}
.sa-w-section-label {
  font-size: 12px;
  font-weight: 500;
  color: var(--sa-muted);
  margin-top: 2px;
}
.sa-w-empty {
  font-size: 13px;
  color: var(--sa-muted);
  padding: 16px 8px;
  text-align: center;
  border: 1px dashed var(--sa-border-subtle);
  border-radius: 8px;
}
.sa-w-foot {
  font-size: 12px;
  color: var(--sa-muted);
  padding-top: 2px;
}
`;
  document.head.appendChild(style);
}
