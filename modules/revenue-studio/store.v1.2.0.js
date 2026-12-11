/**
 * Revenue Studio — IndexedDB Persistent Store (v1.0.0)
 * User-ID namespaced IndexedDB with non-destructive migrations,
 * version history, archive/trash, linked-record propagation, media blobs, and JSON backup/restore.
 */

import { deepClone, uid } from './core/utils.v1.2.0.js';

export const SCHEMA_VERSION = 1;

export const STORES = [
  'components',
  'personalTemplates',
  'partners',
  'products',
  'offers',
  'links',
  'campaigns',
  'websites',
  'placements',
  'collections',
  'brandPresets',
  'media',
  'performance',
  'versions',
  'meta',
];

const DEFAULT_BRAND_PRESETS = [
  {
    id: 'brand_neutral_clean',
    name: 'Neutral Studio Light',
    isStarter: true,
    logoUrl: '',
    colors: {
      background: '#FFFFFF',
      surface: '#F8FAFC',
      text: '#0F172A',
      muted: '#64748B',
      accent: '#0F172A',
      accentText: '#FFFFFF',
      border: '#E2E8F0',
    },
    typography: {
      headingFont: 'Plus Jakarta Sans, system-ui, -apple-system, sans-serif',
      bodyFont: 'DM Sans, system-ui, -apple-system, sans-serif',
      baseSize: 15,
      headingWeight: 700,
    },
    buttonStyle: { radius: 8, variant: 'solid', paddingX: 18, paddingY: 10 },
    borderStyle: { width: 1, radius: 12 },
    spacing: { padding: 24, gap: 16 },
    imagePreferences: { aspectRatio: '16/9', radius: 8, fit: 'cover' },
    ctaPreferences: { defaultLabel: 'Learn more', openNewTab: true, relSponsored: true },
    disclosureText: 'Contains commercial links',
    defaultLanguage: 'en',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'brand_nordic_editorial',
    name: 'Scandinavian Editorial',
    isStarter: true,
    logoUrl: '',
    colors: {
      background: '#FAFAF9',
      surface: '#F5F5F4',
      text: '#1C1917',
      muted: '#57534E',
      accent: '#15803D',
      accentText: '#FFFFFF',
      border: '#E7E5E4',
    },
    typography: {
      headingFont: 'Georgia, Cambria, serif',
      bodyFont: 'DM Sans, system-ui, sans-serif',
      baseSize: 15,
      headingWeight: 700,
    },
    buttonStyle: { radius: 4, variant: 'solid', paddingX: 20, paddingY: 10 },
    borderStyle: { width: 1, radius: 4 },
    spacing: { padding: 28, gap: 18 },
    imagePreferences: { aspectRatio: '4/3', radius: 2, fit: 'cover' },
    ctaPreferences: { defaultLabel: 'Läs mer', openNewTab: true, relSponsored: true },
    disclosureText: 'Annonslänk / Partnerrekommendation',
    defaultLanguage: 'sv',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'brand_modern_dark',
    name: 'Modern Dark Contrast',
    isStarter: true,
    logoUrl: '',
    colors: {
      background: '#09090B',
      surface: '#18181B',
      text: '#FAFAFA',
      muted: '#A1A1AA',
      accent: '#22C55E',
      accentText: '#052E16',
      border: '#27272A',
    },
    typography: {
      headingFont: 'Plus Jakarta Sans, system-ui, sans-serif',
      bodyFont: 'DM Sans, system-ui, sans-serif',
      baseSize: 15,
      headingWeight: 700,
    },
    buttonStyle: { radius: 8, variant: 'solid', paddingX: 20, paddingY: 11 },
    borderStyle: { width: 1, radius: 14 },
    spacing: { padding: 24, gap: 16 },
    imagePreferences: { aspectRatio: '16/9', radius: 10, fit: 'cover' },
    ctaPreferences: { defaultLabel: 'Explore Offer', openNewTab: true, relSponsored: true },
    disclosureText: 'Sponsored placement',
    defaultLanguage: 'en',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
];

export const DEFAULT_SETTINGS = {
  id: 'user_settings',
  locale: 'en',
  defaultCurrency: 'USD',
  defaultDisclosureType: 'affiliate',
  autoSaveDrafts: true,
  sidebarCollapsed: false,
  exportClassPrefix: 'rsx',
};

export class RevenueStudioStore {
  constructor(userId = 'default') {
    this.userId = String(userId || 'default').replace(/[^a-zA-Z0-9_-]/g, '_');
    this.dbName = `vebdash_revenue_studio_${this.userId}`;
    this.db = null;
    this.listeners = new Set();
    this.memoryFallback = null;
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit(storeName, action, record) {
    for (const fn of this.listeners) {
      try { fn({ storeName, action, record }); } catch (_) { /* ignore */ }
    }
  }

  async init() {
    if (this.db || this.memoryFallback) return this;
    if (typeof indexedDB === 'undefined') {
      this._initMemoryFallback();
      return this;
    }
    try {
      this.db = await new Promise((resolve, reject) => {
        const req = indexedDB.open(this.dbName, SCHEMA_VERSION);
        req.onupgradeneeded = (event) => {
          const db = event.target.result;
          for (const name of STORES) {
            if (!db.objectStoreNames.contains(name)) {
              const store = db.createObjectStore(name, { keyPath: 'id' });
              if (name === 'versions') {
                store.createIndex('componentId', 'componentId', { unique: false });
              }
            }
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error || new Error('IndexedDB open failed'));
      });
      await this._seedDefaultsIfEmpty();
    } catch (_) {
      this._initMemoryFallback();
    }
    return this;
  }

  _initMemoryFallback() {
    this.memoryFallback = {};
    for (const s of STORES) this.memoryFallback[s] = new Map();
    for (const b of DEFAULT_BRAND_PRESETS) this.memoryFallback.brandPresets.set(b.id, deepClone(b));
    this.memoryFallback.meta.set(DEFAULT_SETTINGS.id, deepClone(DEFAULT_SETTINGS));
  }

  async _seedDefaultsIfEmpty() {
    const existingBrands = await this.getAll('brandPresets', { includeArchived: true });
    if (existingBrands.length === 0) {
      for (const b of DEFAULT_BRAND_PRESETS) {
        await this.put('brandPresets', deepClone(b), { silent: true });
      }
    }
    const existingSettings = await this.get('meta', DEFAULT_SETTINGS.id);
    if (!existingSettings) {
      await this.put('meta', deepClone(DEFAULT_SETTINGS), { silent: true });
    }
  }

  async getSettings() {
    const s = await this.get('meta', DEFAULT_SETTINGS.id);
    return { ...DEFAULT_SETTINGS, ...(s || {}) };
  }

  async saveSettings(patch) {
    const cur = await this.getSettings();
    const next = { ...cur, ...patch, id: DEFAULT_SETTINGS.id, updatedAt: new Date().toISOString() };
    await this.put('meta', next);
    return next;
  }

  async getAll(storeName, { includeArchived = false } = {}) {
    await this.init();
    let rows;
    if (this.memoryFallback) {
      rows = Array.from(this.memoryFallback[storeName].values()).map(deepClone);
    } else {
      rows = await new Promise((resolve, reject) => {
        const tx = this.db.transaction(storeName, 'readonly');
        const req = tx.objectStore(storeName).getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
      });
    }
    if (!includeArchived) {
      rows = rows.filter((r) => !r.archivedAt);
    }
    rows.sort((a, b) => String(b.updatedAt || b.createdAt || '').localeCompare(String(a.updatedAt || a.createdAt || '')));
    return rows;
  }

  async get(storeName, id) {
    await this.init();
    if (!id) return null;
    if (this.memoryFallback) {
      const val = this.memoryFallback[storeName].get(id);
      return val ? deepClone(val) : null;
    }
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }

  async put(storeName, record, { silent = false } = {}) {
    await this.init();
    const now = new Date().toISOString();
    const item = deepClone(record);
    if (!item.id) item.id = uid(storeName.slice(0, 4));
    if (!item.createdAt) item.createdAt = now;
    item.updatedAt = now;

    if (this.memoryFallback) {
      this.memoryFallback[storeName].set(item.id, item);
    } else {
      await new Promise((resolve, reject) => {
        const tx = this.db.transaction(storeName, 'readwrite');
        const req = tx.objectStore(storeName).put(item);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    }
    if (!silent) this.emit(storeName, 'put', item);
    return item;
  }

  async remove(storeName, id) {
    await this.init();
    if (this.memoryFallback) {
      this.memoryFallback[storeName].delete(id);
    } else {
      await new Promise((resolve, reject) => {
        const tx = this.db.transaction(storeName, 'readwrite');
        const req = tx.objectStore(storeName).delete(id);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    }
    this.emit(storeName, 'delete', { id });
  }

  async archiveRecord(storeName, id) {
    const rec = await this.get(storeName, id);
    if (!rec) return null;
    rec.archivedAt = new Date().toISOString();
    return this.put(storeName, rec);
  }

  async restoreRecord(storeName, id) {
    const rec = await this.get(storeName, id);
    if (!rec) return null;
    delete rec.archivedAt;
    return this.put(storeName, rec);
  }

  /**
   * Save a component and automatically record a version snapshot when requested.
   */
  async saveComponent(component, { createVersion = true, versionNote = '' } = {}) {
    const existing = component.id ? await this.get('components', component.id) : null;
    const nextVersion = existing ? (Number(existing.version) || 1) + (createVersion ? 1 : 0) : 1;
    const item = {
      ...deepClone(component),
      id: component.id || uid('cmp'),
      version: nextVersion,
    };
    const saved = await this.put('components', item);
    if (createVersion) {
      await this.put('versions', {
        id: uid('ver'),
        componentId: saved.id,
        version: saved.version,
        note: versionNote || `Version ${saved.version}`,
        snapshot: deepClone(saved),
      }, { silent: true });
    }
    return saved;
  }

  async getComponentVersions(componentId) {
    const all = await this.getAll('versions', { includeArchived: true });
    return all
      .filter((v) => v.componentId === componentId)
      .sort((a, b) => (b.version || 0) - (a.version || 0));
  }

  /**
   * Propagate link URL updates to all locally stored components that reference linkId
   * in linked mode (never mutates independent copies or previously exported static files).
   */
  async updateLinkAndPropagate(linkRecord) {
    const savedLink = await this.put('links', linkRecord);
    const components = await this.getAll('components', { includeArchived: true });
    let updatedCount = 0;

    for (const cmp of components) {
      let changed = false;
      const walk = (elements) => {
        if (!Array.isArray(elements)) return;
        for (const elem of elements) {
          if (elem.linkBinding && elem.linkBinding.linkId === savedLink.id && elem.linkBinding.mode === 'linked') {
            if (elem.props && elem.props.url !== savedLink.finalUrl) {
              elem.props.url = savedLink.finalUrl;
              changed = true;
            }
          }
          if (Array.isArray(elem.children)) walk(elem.children);
        }
      };
      walk(cmp.elements);
      if (cmp.linkedLinkIds && cmp.linkedLinkIds.includes(savedLink.id)) {
        changed = true;
      }
      if (changed) {
        await this.put('components', cmp, { silent: true });
        updatedCount++;
      }
    }
    return { link: savedLink, updatedComponentCount: updatedCount };
  }

  async findComponentsReferencingLink(linkId) {
    const components = await this.getAll('components', { includeArchived: false });
    return components.filter((cmp) => {
      let found = false;
      const walk = (elements) => {
        if (!Array.isArray(elements)) return;
        for (const elem of elements) {
          if (elem.linkBinding && elem.linkBinding.linkId === linkId) found = true;
          if (Array.isArray(elem.children)) walk(elem.children);
        }
      };
      walk(cmp.elements);
      return found;
    });
  }

  async getArchivedAll() {
    const archived = [];
    const archivable = ['components', 'partners', 'products', 'offers', 'links', 'campaigns', 'websites', 'placements', 'collections', 'brandPresets', 'personalTemplates'];
    for (const storeName of archivable) {
      const rows = await this.getAll(storeName, { includeArchived: true });
      for (const r of rows) {
        if (r.archivedAt) archived.push({ storeName, record: r });
      }
    }
    archived.sort((a, b) => String(b.record.archivedAt).localeCompare(String(a.record.archivedAt)));
    return archived;
  }

  async exportFullBackup() {
    const payload = {
      format: 'revenue-studio-backup',
      schemaVersion: SCHEMA_VERSION,
      moduleVersion: '1.2.0',
      exportedAt: new Date().toISOString(),
      stores: {},
    };
    for (const s of STORES) {
      payload.stores[s] = await this.getAll(s, { includeArchived: true });
    }
    return payload;
  }

  /**
   * Import JSON backup with schema validation, duplicate detection, and explicit conflict strategy:
   * 'skip' | 'copy' | 'overwrite'
   */
  async importFullBackup(payload, conflictStrategy = 'skip') {
    if (!payload || payload.format !== 'revenue-studio-backup' || typeof payload.stores !== 'object') {
      throw new Error('Invalid Revenue Studio backup JSON format.');
    }
    const report = { imported: 0, skipped: 0, copied: 0, overwritten: 0, errors: [] };
    for (const storeName of STORES) {
      const rows = payload.stores[storeName];
      if (!Array.isArray(rows)) continue;
      for (const rawRow of rows) {
        if (!rawRow || typeof rawRow !== 'object' || !rawRow.id) {
          report.errors.push(`Skipped invalid record in ${storeName}`);
          continue;
        }
        const existing = await this.get(storeName, rawRow.id);
        if (!existing) {
          await this.put(storeName, rawRow, { silent: true });
          report.imported++;
        } else if (conflictStrategy === 'skip') {
          report.skipped++;
        } else if (conflictStrategy === 'copy') {
          const copy = deepClone(rawRow);
          copy.id = uid(storeName.slice(0, 4));
          if (copy.name) copy.name = `${copy.name} (Imported)`;
          await this.put(storeName, copy, { silent: true });
          report.copied++;
        } else if (conflictStrategy === 'overwrite') {
          await this.put(storeName, rawRow, { silent: true });
          report.overwritten++;
        }
      }
    }
    this.emit('all', 'import', report);
    return report;
  }

  async getStorageStats() {
    const counts = {};
    let totalBytes = 0;
    for (const s of STORES) {
      const rows = await this.getAll(s, { includeArchived: true });
      counts[s] = rows.length;
      try {
        totalBytes += new Blob([JSON.stringify(rows)]).size;
      } catch (_) { /* ignore */ }
    }
    return { counts, totalBytes, dbName: this.dbName };
  }
}
