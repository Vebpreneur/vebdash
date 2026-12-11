/**
 * Whiteboard Studio 2.0 — Browser-local IndexedDB Persistence, Safe Migration & Localization.
 * Preserves DB name ('whiteboard-studio-db') and all v1 user-namespaced keys cleanly.
 */

const DB_NAME = 'whiteboard-studio-db';
const DB_VERSION = 4;

export const DEFAULT_SHORTCUTS = Object.freeze({
  select: 'v',
  hand: 'h',
  pen: 'p',
  highlighter: 'm',
  eraser: 'e',
  rect: 'r',
  ellipse: 'o',
  diamond: 'd',
  triangle: 'y',
  line: 'l',
  arrow: 'a',
  text: 't',
  sticky: 's',
  frame: 'f',
  image: 'i',
});

export const DEFAULT_TOOLBAR_ORDER = Object.freeze([
  'select',
  'hand',
  'pen',
  'highlighter',
  'eraser',
  'rect',
  'ellipse',
  'diamond',
  'triangle',
  'line',
  'arrow',
  'text',
  'sticky',
  'frame',
  'image',
]);

export const DEFAULT_PREFS = Object.freeze({
  // General
  language: 'auto',
  defaultWorkspaceId: null,
  defaultBoardNaming: 'Untitled Board',
  defaultOpenView: 'editor', // 'editor' | 'hub'
  preferredBoardDisplay: 'grid', // 'grid' | 'list' | 'compact'
  // Appearance
  theme: 'light',
  hubTheme: 'auto', // 'auto' | 'light' | 'dark'
  background: 'dots',
  customBgColor: null,
  gridSize: 24,
  showPropertiesPanel: true,
  showContextualToolbar: true,
  showMinimap: true,
  panelWidth: 272,
  // Drawing
  defaultPenColor: '#171717',
  defaultStrokeWidth: 2,
  defaultFont: 'sans',
  defaultFillColor: '#ffffff',
  defaultCornerRadius: 10,
  snapToGrid: false,
  smartGuides: true,
  // Snapshots & History
  snapshotRetention: 15,
  // Keyboard Shortcuts & Toolbar Customization (v2.2)
  shortcuts: { ...DEFAULT_SHORTCUTS },
  toolbarOrder: [...DEFAULT_TOOLBAR_ORDER],
  favoriteTools: ['select', 'text', 'sticky', 'rect', 'arrow'],
  preferredInteractionMode: 'design', // 'design' | 'interactive'
  workspacePrefs: {},
  // Template & Library Usage
  recentTemplateIds: [],
  favoriteTemplateIds: [],
  favoriteAssetIds: [],
  favoriteComponentIds: [],
  favoriteBrandIconSlugs: [],
  // v2.1 / v2.2 Workspace Modes, Multi-Board Tab Session & Split View
  workspaceMode: 'creative',
  showTabBar: true,
  tabSession: { tabs: [], activeBoardId: null, recentlyClosed: [], splitBoardId: null, splitRatio: 0.5 },
  // State
  lastBoardId: null,
});

const memoryFallback = {
  boards: new Map(),
  assets: new Map(),
  prefs: new Map(),
  workspaces: new Map(),
  projects: new Map(),
  collections: new Map(),
  personalTemplates: new Map(),
  customAssets: new Map(),
  snapshots: new Map(),
  customLogos: new Map(),
  customWidgets: new Map(),
};

let dbPromise = null;
const localeCache = new Map();

export function normalizeUserId(user) {
  if (!user) return 'anonymous';
  if (typeof user === 'string' && user.trim()) return user.trim();
  const candidate = user.id ?? user.userId ?? user.uid ?? user.email ?? user.username;
  return candidate ? String(candidate).trim() : 'anonymous';
}

export function generateId(prefix = 'id') {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function structuredCloneSafe(value) {
  if (typeof structuredClone === 'function') {
    try {
      return structuredClone(value);
    } catch {
      // fallback
    }
  }
  return JSON.parse(JSON.stringify(value));
}

function openDB() {
  if (dbPromise) return dbPromise;
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  dbPromise = new Promise((resolve, reject) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (event) => {
        const db = event.target.result;
        // v1 stores (preserved non-destructively)
        if (!db.objectStoreNames.contains('boards')) {
          const s = db.createObjectStore('boards', { keyPath: 'key' });
          s.createIndex('byUser', 'userId', { unique: false });
        }
        if (!db.objectStoreNames.contains('assets')) {
          const s = db.createObjectStore('assets', { keyPath: 'key' });
          s.createIndex('byUser', 'userId', { unique: false });
        }
        if (!db.objectStoreNames.contains('prefs')) {
          db.createObjectStore('prefs', { keyPath: 'userId' });
        }
        // v2 stores
        const v2Stores = [
          'workspaces',
          'projects',
          'collections',
          'personalTemplates',
          'customAssets',
        ];
        for (const name of v2Stores) {
          if (!db.objectStoreNames.contains(name)) {
            const s = db.createObjectStore(name, { keyPath: 'key' });
            s.createIndex('byUser', 'userId', { unique: false });
          }
        }
        if (!db.objectStoreNames.contains('snapshots')) {
          const s = db.createObjectStore('snapshots', { keyPath: 'key' });
          s.createIndex('byUser', 'userId', { unique: false });
          s.createIndex('byBoard', 'boardKey', { unique: false });
        }
        // v3 non-destructive store for user-uploaded brand logos
        if (!db.objectStoreNames.contains('customLogos')) {
          const s = db.createObjectStore('customLogos', { keyPath: 'key' });
          s.createIndex('byUser', 'userId', { unique: false });
        }
        // v4 non-destructive store for Personal Widget Builder definitions
        if (!db.objectStoreNames.contains('customWidgets')) {
          const s = db.createObjectStore('customWidgets', { keyPath: 'key' });
          s.createIndex('byUser', 'userId', { unique: false });
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        db.onversionchange = () => { db.close(); dbPromise = null; };
        resolve(db);
      };
      req.onblocked = () => reject(new Error('IndexedDB upgrade blocked. Close all other Vebdash tabs and restart the browser, then reload.'));
      req.onerror = () => reject(req.error || new Error('IndexedDB could not be opened'));
    } catch (error) {
      reject(error);
    }
  });
  dbPromise = dbPromise.catch(error => { dbPromise = null; throw error; });
  return dbPromise;
}

function txRequest(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function makeKey(userId, id) {
  return `${userId}::${id}`;
}

async function listStoreByUser(storeName, userId) {
  const uid = normalizeUserId(userId);
  const db = await openDB();
  if (!db) {
    return Array.from(memoryFallback[storeName].values()).filter((r) => r.userId === uid);
  }
  try {
    const tx = db.transaction(storeName, 'readonly');
    const idx = tx.objectStore(storeName).index('byUser');
    return (await txRequest(idx.getAll(uid))) || [];
  } catch {
    return [];
  }
}

async function getStoreItem(storeName, userId, id) {
  const uid = normalizeUserId(userId);
  const key = makeKey(uid, id);
  const db = await openDB();
  if (!db) {
    return memoryFallback[storeName].get(key) || null;
  }
  try {
    const tx = db.transaction(storeName, 'readonly');
    return (await txRequest(tx.objectStore(storeName).get(key))) || null;
  } catch {
    return null;
  }
}

async function putStoreItem(storeName, record) {
  const db = await openDB();
  if (!db) {
    memoryFallback[storeName].set(record.key, record);
    return record;
  }
  const tx = db.transaction(storeName, 'readwrite');
  await txRequest(tx.objectStore(storeName).put(record));
  return record;
}

async function deleteStoreItem(storeName, userId, id) {
  const uid = normalizeUserId(userId);
  const key = makeKey(uid, id);
  const db = await openDB();
  if (!db) {
    memoryFallback[storeName].delete(key);
    return;
  }
  const tx = db.transaction(storeName, 'readwrite');
  await txRequest(tx.objectStore(storeName).delete(key));
}

// ============================================================================
// Preferences
// ============================================================================
export async function getPreferences(userId) {
  const uid = normalizeUserId(userId);
  const db = await openDB();
  let saved = null;
  if (!db) {
    saved = memoryFallback.prefs.get(uid) || null;
  } else {
    try {
      const tx = db.transaction('prefs', 'readonly');
      saved = await txRequest(tx.objectStore('prefs').get(uid));
    } catch {
      saved = null;
    }
  }
  return {
    ...DEFAULT_PREFS,
    ...(saved || {}),
    shortcuts: { ...DEFAULT_SHORTCUTS, ...(saved?.shortcuts || {}) },
    recentTemplateIds: Array.isArray(saved?.recentTemplateIds) ? saved.recentTemplateIds : [],
    favoriteTemplateIds: Array.isArray(saved?.favoriteTemplateIds) ? saved.favoriteTemplateIds : [],
    favoriteAssetIds: Array.isArray(saved?.favoriteAssetIds) ? saved.favoriteAssetIds : [],
    favoriteComponentIds: Array.isArray(saved?.favoriteComponentIds) ? saved.favoriteComponentIds : [],
    favoriteBrandIconSlugs: Array.isArray(saved?.favoriteBrandIconSlugs) ? saved.favoriteBrandIconSlugs : [],
    workspaceMode: saved?.workspaceMode || 'creative',
    showTabBar: saved?.showTabBar !== false,
    preferredInteractionMode: saved?.preferredInteractionMode === 'interactive' ? 'interactive' : 'design',
    toolbarOrder: Array.isArray(saved?.toolbarOrder) && saved.toolbarOrder.length ? saved.toolbarOrder : [...DEFAULT_TOOLBAR_ORDER],
    favoriteTools: Array.isArray(saved?.favoriteTools) ? saved.favoriteTools : [...DEFAULT_PREFS.favoriteTools],
    panelWidth: Number(saved?.panelWidth) || 272,
    workspacePrefs: saved?.workspacePrefs && typeof saved.workspacePrefs === 'object' ? saved.workspacePrefs : {},
    tabSession:
      saved?.tabSession && typeof saved.tabSession === 'object'
        ? {
            tabs: Array.isArray(saved.tabSession.tabs) ? saved.tabSession.tabs : [],
            activeBoardId: saved.tabSession.activeBoardId || null,
            recentlyClosed: Array.isArray(saved.tabSession.recentlyClosed) ? saved.tabSession.recentlyClosed : [],
            splitBoardId: saved.tabSession.splitBoardId || null,
            splitRatio: Number(saved.tabSession.splitRatio) || 0.5,
          }
        : { tabs: [], activeBoardId: null, recentlyClosed: [], splitBoardId: null, splitRatio: 0.5 },
    userId: uid,
  };
}

export async function savePreferences(userId, patch) {
  const uid = normalizeUserId(userId);
  const current = await getPreferences(uid);
  const next = {
    ...current,
    ...patch,
    shortcuts: patch.shortcuts ? { ...DEFAULT_SHORTCUTS, ...patch.shortcuts } : current.shortcuts,
    userId: uid,
    updatedAt: Date.now(),
  };
  const db = await openDB();
  if (!db) {
    memoryFallback.prefs.set(uid, next);
    return next;
  }
  const tx = db.transaction('prefs', 'readwrite');
  await txRequest(tx.objectStore('prefs').put(next));
  return next;
}

// ============================================================================
// Safe Migration Helpers for v1 -> v2 Boards
// ============================================================================
export function normalizeBoardRecord(board, userId) {
  const uid = normalizeUserId(userId);
  const now = Date.now();
  const id = board.id || generateId('board');
  return {
    ...board,
    id,
    userId: uid,
    key: makeKey(uid, id),
    name: String(board.name || 'Untitled Board'),
    description: String(board.description || ''),
    workspaceId: board.workspaceId ?? null,
    projectId: board.projectId ?? null,
    folderId: board.folderId ?? null,
    tags: Array.isArray(board.tags) ? board.tags.filter(Boolean).map(String) : [],
    favorite: Boolean(board.favorite),
    pinned: Boolean(board.pinned),
    coverColor: board.coverColor || null,
    archived: Boolean(board.archived),
    trashedAt: board.trashedAt || null,
    createdAt: board.createdAt || now,
    updatedAt: board.updatedAt || now,
    lastOpenedAt: board.lastOpenedAt || board.updatedAt || now,
    camera: board.camera || { x: 0, y: 0, zoom: 1 },
    settings: {
      theme: board.settings?.theme || 'light',
      background: board.settings?.background || 'dots',
      customBgColor: board.settings?.customBgColor || null,
      snapToGrid: Boolean(board.settings?.snapToGrid),
      smartGuides: board.settings?.smartGuides !== false,
      gridSize: Number(board.settings?.gridSize) || 24,
    },
    workspaceMode: board.workspaceMode || 'creative',
    interactionMode: board.interactionMode === 'interactive' ? 'interactive' : 'design',
    elements: Array.isArray(board.elements) ? board.elements : [],
    connections: Array.isArray(board.connections) ? board.connections : [],
    schemaVersion: 4,
  };
}

// ============================================================================
// Boards CRUD
// ============================================================================
export async function listBoards(userId, { includeTrashed = false } = {}) {
  const rows = await listStoreByUser('boards', userId);
  const normalized = rows.map((b) => normalizeBoardRecord(b, userId));
  const filtered = includeTrashed ? normalized : normalized.filter((b) => !b.trashedAt);
  return filtered.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
}

export async function getBoard(userId, boardId) {
  const raw = await getStoreItem('boards', userId, boardId);
  return raw ? normalizeBoardRecord(raw, userId) : null;
}

export async function saveBoard(userId, board, { touchUpdatedAt = true } = {}) {
  const record = normalizeBoardRecord(board, userId);
  if (touchUpdatedAt) record.updatedAt = Date.now();
  return putStoreItem('boards', record);
}

export async function touchBoardOpened(userId, boardId) {
  const existing = await getBoard(userId, boardId);
  if (!existing) return null;
  existing.lastOpenedAt = Date.now();
  return putStoreItem('boards', existing);
}

export async function trashBoard(userId, boardId) {
  const existing = await getBoard(userId, boardId);
  if (!existing) return null;
  existing.trashedAt = Date.now();
  existing.pinned = false;
  return putStoreItem('boards', existing);
}

export async function restoreBoardFromTrash(userId, boardId) {
  const existing = await getBoard(userId, boardId);
  if (!existing) return null;
  existing.trashedAt = null;
  existing.archived = false;
  existing.updatedAt = Date.now();
  return putStoreItem('boards', existing);
}

export async function deleteBoard(userId, boardId) {
  await deleteStoreItem('boards', userId, boardId);
  // Also clean up snapshots for this board
  const snaps = await listBoardSnapshots(userId, boardId);
  for (const s of snaps) {
    await deleteStoreItem('snapshots', userId, s.id);
  }
}

export async function duplicateBoard(userId, boardId, copySuffix = 'Copy') {
  const source = await getBoard(userId, boardId);
  if (!source) return null;
  const clone = structuredCloneSafe(source);
  const now = Date.now();
  clone.id = generateId('board');
  clone.name = `${source.name} (${copySuffix})`;
  clone.archived = false;
  clone.trashedAt = null;
  clone.pinned = false;
  clone.createdAt = now;
  clone.updatedAt = now;
  clone.lastOpenedAt = now;
  return saveBoard(userId, clone);
}

export async function emptyTrash(userId) {
  const all = await listBoards(userId, { includeTrashed: true });
  const trashed = all.filter((b) => Boolean(b.trashedAt));
  for (const b of trashed) {
    await deleteBoard(userId, b.id);
  }
  return trashed.length;
}

// ============================================================================
// Snapshots / Local Board Version History
// ============================================================================
export async function listBoardSnapshots(userId, boardId) {
  const uid = normalizeUserId(userId);
  const boardKey = makeKey(uid, boardId);
  const db = await openDB();
  let rows = [];
  if (!db) {
    rows = Array.from(memoryFallback.snapshots.values()).filter((s) => s.boardKey === boardKey);
  } else {
    try {
      const tx = db.transaction('snapshots', 'readonly');
      const idx = tx.objectStore('snapshots').index('byBoard');
      rows = (await txRequest(idx.getAll(boardKey))) || [];
    } catch {
      rows = [];
    }
  }
  return rows.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

export async function createBoardSnapshot(userId, board, label = '') {
  const uid = normalizeUserId(userId);
  const prefs = await getPreferences(uid);
  const retention = Math.max(3, Math.min(50, Number(prefs.snapshotRetention) || 15));
  const id = generateId('snap');
  const record = {
    id,
    userId: uid,
    key: makeKey(uid, id),
    boardId: board.id,
    boardKey: makeKey(uid, board.id),
    label: label || '',
    createdAt: Date.now(),
    elementCount: Array.isArray(board.elements) ? board.elements.length : 0,
    camera: structuredCloneSafe(board.camera || { x: 0, y: 0, zoom: 1 }),
    settings: structuredCloneSafe(board.settings || {}),
    elements: structuredCloneSafe(board.elements || []),
  };
  await putStoreItem('snapshots', record);

  // Enforce retention policy
  const existing = await listBoardSnapshots(uid, board.id);
  if (existing.length > retention) {
    const excess = existing.slice(retention);
    for (const old of excess) {
      await deleteStoreItem('snapshots', uid, old.id);
    }
  }
  return record;
}

export async function deleteBoardSnapshot(userId, snapshotId) {
  return deleteStoreItem('snapshots', userId, snapshotId);
}

// ============================================================================
// Workspaces CRUD
// ============================================================================
export async function listWorkspaces(userId) {
  const rows = await listStoreByUser('workspaces', userId);
  return rows.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
}

export async function saveWorkspace(userId, ws) {
  const uid = normalizeUserId(userId);
  const now = Date.now();
  const id = ws.id || generateId('ws');
  const record = {
    id,
    userId: uid,
    key: makeKey(uid, id),
    name: String(ws.name || 'Workspace').trim(),
    description: String(ws.description || ''),
    color: ws.color || '#171717',
    icon: ws.icon || 'layers',
    archived: Boolean(ws.archived),
    preferences: ws.preferences || {},
    createdAt: ws.createdAt || now,
    updatedAt: now,
  };
  return putStoreItem('workspaces', record);
}

export async function duplicateWorkspace(userId, workspaceId, copySuffix = 'Copy') {
  const src = await getStoreItem('workspaces', userId, workspaceId);
  if (!src) return null;
  return saveWorkspace(userId, {
    ...src,
    id: generateId('ws'),
    name: `${src.name} (${copySuffix})`,
    archived: false,
    createdAt: Date.now(),
  });
}

export async function deleteWorkspaceSafe(userId, workspaceId, { relocateToWorkspaceId = null, deleteBoardsToo = false } = {}) {
  const boards = await listBoards(userId, { includeTrashed: true });
  const projects = await listProjects(userId);

  for (const p of projects) {
    if (p.workspaceId === workspaceId) {
      if (deleteBoardsToo) {
        await deleteStoreItem('projects', userId, p.id);
      } else {
        await saveProject(userId, { ...p, workspaceId: relocateToWorkspaceId });
      }
    }
  }
  for (const b of boards) {
    if (b.workspaceId === workspaceId) {
      if (deleteBoardsToo) {
        await trashBoard(userId, b.id);
      } else {
        await saveBoard(userId, { ...b, workspaceId: relocateToWorkspaceId }, { touchUpdatedAt: false });
      }
    }
  }
  await deleteStoreItem('workspaces', userId, workspaceId);
}

// ============================================================================
// Projects CRUD (with Folders inside Projects)
// ============================================================================
export async function listProjects(userId) {
  const rows = await listStoreByUser('projects', userId);
  return rows.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
}

export async function saveProject(userId, project) {
  const uid = normalizeUserId(userId);
  const now = Date.now();
  const id = project.id || generateId('proj');
  const record = {
    id,
    userId: uid,
    key: makeKey(uid, id),
    workspaceId: project.workspaceId ?? null,
    name: String(project.name || 'Project').trim(),
    description: String(project.description || ''),
    status: project.status || 'active', // 'active' | 'planning' | 'on_hold' | 'completed'
    color: project.color || '#2563eb',
    tags: Array.isArray(project.tags) ? project.tags.filter(Boolean).map(String) : [],
    favorite: Boolean(project.favorite),
    archived: Boolean(project.archived),
    externalRef: String(project.externalRef || ''),
    folders: Array.isArray(project.folders) ? project.folders : [],
    createdAt: project.createdAt || now,
    updatedAt: now,
  };
  return putStoreItem('projects', record);
}

export async function deleteProjectSafe(userId, projectId, { relocateToProjectId = null, deleteBoardsToo = false } = {}) {
  const boards = await listBoards(userId, { includeTrashed: true });
  for (const b of boards) {
    if (b.projectId === projectId) {
      if (deleteBoardsToo) {
        await trashBoard(userId, b.id);
      } else {
        await saveBoard(
          userId,
          { ...b, projectId: relocateToProjectId, folderId: null },
          { touchUpdatedAt: false }
        );
      }
    }
  }
  await deleteStoreItem('projects', userId, projectId);
}

export async function removeProjectFolderSafe(userId, projectId, folderId, { relocateToFolderId = null } = {}) {
  const project = await getStoreItem('projects', userId, projectId);
  if (!project) return null;
  const boards = await listBoards(userId, { includeTrashed: true });
  for (const b of boards) {
    if (b.projectId === projectId && b.folderId === folderId) {
      await saveBoard(userId, { ...b, folderId: relocateToFolderId }, { touchUpdatedAt: false });
    }
  }
  project.folders = (project.folders || []).filter((f) => f.id !== folderId);
  return saveProject(userId, project);
}

// ============================================================================
// Collections CRUD (Non-duplicating Board & Template references)
// ============================================================================
export async function listCollections(userId) {
  const rows = await listStoreByUser('collections', userId);
  return rows.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
}

export async function saveCollection(userId, col) {
  const uid = normalizeUserId(userId);
  const now = Date.now();
  const id = col.id || generateId('col');
  const record = {
    id,
    userId: uid,
    key: makeKey(uid, id),
    name: String(col.name || 'Collection').trim(),
    description: String(col.description || ''),
    color: col.color || '#52525b',
    boardIds: Array.from(new Set(Array.isArray(col.boardIds) ? col.boardIds : [])),
    templateIds: Array.from(new Set(Array.isArray(col.templateIds) ? col.templateIds : [])),
    createdAt: col.createdAt || now,
    updatedAt: now,
  };
  return putStoreItem('collections', record);
}

export async function deleteCollection(userId, collectionId) {
  return deleteStoreItem('collections', userId, collectionId);
}

// ============================================================================
// Personal Templates CRUD (Isolated from built-in templates)
// ============================================================================
export async function listPersonalTemplates(userId) {
  const rows = await listStoreByUser('personalTemplates', userId);
  return rows.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
}

export async function savePersonalTemplate(userId, tpl) {
  const uid = normalizeUserId(userId);
  const now = Date.now();
  const id = tpl.id || generateId('ptpl');
  const record = {
    id,
    userId: uid,
    key: makeKey(uid, id),
    name: String(tpl.name || 'My Template').trim(),
    description: String(tpl.description || ''),
    category: String(tpl.category || 'Custom').trim(),
    tags: Array.isArray(tpl.tags) ? tpl.tags.filter(Boolean).map(String) : [],
    favorite: Boolean(tpl.favorite),
    elements: structuredCloneSafe(Array.isArray(tpl.elements) ? tpl.elements : []),
    settings: tpl.settings || { theme: 'light', background: 'dots' },
    isPersonal: true,
    createdAt: tpl.createdAt || now,
    updatedAt: now,
  };
  return putStoreItem('personalTemplates', record);
}

export async function deletePersonalTemplate(userId, templateId) {
  return deleteStoreItem('personalTemplates', userId, templateId);
}

// ============================================================================
// Custom Reusable Assets (Saved Object Groups + Metadata for Images)
// ============================================================================
export async function listCustomAssets(userId) {
  const rows = await listStoreByUser('customAssets', userId);
  return rows.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
}

export async function saveCustomAsset(userId, item) {
  const uid = normalizeUserId(userId);
  const now = Date.now();
  const id = item.id || generateId('casset');
  const record = {
    id,
    userId: uid,
    key: makeKey(uid, id),
    name: String(item.name || 'Saved Component').trim(),
    kind: item.kind || 'group', // 'group' | 'image'
    folder: String(item.folder || 'General').trim(),
    tags: Array.isArray(item.tags) ? item.tags.filter(Boolean).map(String) : [],
    favorite: Boolean(item.favorite),
    elements: item.elements ? structuredCloneSafe(item.elements) : [],
    assetId: item.assetId || null,
    width: item.width || 240,
    height: item.height || 160,
    createdAt: item.createdAt || now,
    updatedAt: now,
  };
  return putStoreItem('customAssets', record);
}

export async function deleteCustomAsset(userId, id) {
  return deleteStoreItem('customAssets', userId, id);
}

// ============================================================================
// Binary Image Assets (IndexedDB 'assets' store — v1 compatible)
// ============================================================================
export async function saveAsset(userId, asset) {
  const uid = normalizeUserId(userId);
  const id = asset.id || generateId('asset');
  const record = {
    id,
    userId: uid,
    key: makeKey(uid, id),
    name: asset.name || 'Image',
    mimeType: asset.mimeType || 'image/png',
    dataUrl: asset.dataUrl,
    width: Number(asset.width) || 320,
    height: Number(asset.height) || 240,
    size: asset.size || (asset.dataUrl ? asset.dataUrl.length : 0),
    createdAt: asset.createdAt || Date.now(),
  };
  return putStoreItem('assets', record);
}

export async function getAsset(userId, assetId) {
  return getStoreItem('assets', userId, assetId);
}

export async function listAssets(userId) {
  return listStoreByUser('assets', userId);
}

export async function deleteAsset(userId, assetId) {
  return deleteStoreItem('assets', userId, assetId);
}

// ============================================================================
// Storage Statistics & Full Library Backup / Restore with Conflict Resolution
// ============================================================================
export async function getStorageStats(userId) {
  const [boards, assets, workspaces, projects, collections, personalTemplates, customAssets, snapshots] =
    await Promise.all([
      listBoards(userId, { includeTrashed: true }),
      listAssets(userId),
      listWorkspaces(userId),
      listProjects(userId),
      listCollections(userId),
      listPersonalTemplates(userId),
      listCustomAssets(userId),
      listStoreByUser('snapshots', userId),
    ]);

  let boardBytes = 0;
  for (const b of boards) boardBytes += JSON.stringify(b).length * 2;
  let assetBytes = 0;
  for (const a of assets) assetBytes += a.dataUrl ? a.dataUrl.length : 0;
  let otherBytes = 0;
  for (const list of [workspaces, projects, collections, personalTemplates, customAssets, snapshots]) {
    otherBytes += JSON.stringify(list).length * 2;
  }

  return {
    activeBoards: boards.filter((b) => !b.archived && !b.trashedAt).length,
    archivedBoards: boards.filter((b) => b.archived && !b.trashedAt).length,
    trashedBoards: boards.filter((b) => Boolean(b.trashedAt)).length,
    workspaceCount: workspaces.filter((w) => !w.archived).length,
    projectCount: projects.filter((p) => !p.archived).length,
    collectionCount: collections.length,
    personalTemplateCount: personalTemplates.length,
    customAssetCount: customAssets.length,
    assetCount: assets.length,
    snapshotCount: snapshots.length,
    boardBytes,
    assetBytes,
    estimatedBytes: boardBytes + assetBytes + otherBytes,
  };
}

export async function clearArchivedBoards(userId) {
  const boards = await listBoards(userId, { includeTrashed: false });
  const archived = boards.filter((b) => b.archived);
  for (const b of archived) {
    await deleteBoard(userId, b.id);
  }
  return archived.length;
}

export async function exportFullLibraryBackup(userId) {
  const [boards, assets, workspaces, projects, collections, personalTemplates, customAssets, customLogos, customWidgets, prefs] =
    await Promise.all([
      listBoards(userId, { includeTrashed: true }),
      listAssets(userId),
      listWorkspaces(userId),
      listProjects(userId),
      listCollections(userId),
      listPersonalTemplates(userId),
      listCustomAssets(userId),
      listCustomLogos(userId),
      listCustomWidgets(userId),
      getPreferences(userId),
    ]);

  const stripMeta = (arr) => arr.map(({ key, userId: _u, ...rest }) => rest);

  return {
    format: 'whiteboard-studio-backup',
    version: 3,
    exportedAt: new Date().toISOString(),
    workspaces: stripMeta(workspaces),
    projects: stripMeta(projects),
    collections: stripMeta(collections),
    boards: stripMeta(boards),
    personalTemplates: stripMeta(personalTemplates),
    customAssets: stripMeta(customAssets),
    customLogos: stripMeta(customLogos),
    customWidgets: stripMeta(customWidgets),
    assets: stripMeta(assets),
    preferences: { ...prefs, userId: undefined },
  };
}

export async function exportAllBoardsBundle(userId) {
  return exportFullLibraryBackup(userId);
}

export async function exportWorkspaceBundle(userId, workspaceId) {
  const [workspaces, projects, boards, assets] = await Promise.all([
    listWorkspaces(userId),
    listProjects(userId),
    listBoards(userId, { includeTrashed: false }),
    listAssets(userId),
  ]);
  const ws = workspaces.find((w) => w.id === workspaceId);
  if (!ws) return null;
  const wsProjects = projects.filter((p) => p.workspaceId === workspaceId);
  const wsBoards = boards.filter((b) => b.workspaceId === workspaceId);
  const usedAssetIds = new Set();
  for (const b of wsBoards) {
    for (const el of b.elements || []) {
      if (el.type === 'image' && el.assetId) usedAssetIds.add(el.assetId);
    }
  }
  const wsAssets = assets.filter((a) => usedAssetIds.has(a.id));
  const strip = (arr) => arr.map(({ key, userId: _u, ...rest }) => rest);
  return {
    format: 'whiteboard-studio-workspace',
    version: 2,
    exportedAt: new Date().toISOString(),
    workspaces: strip([ws]),
    projects: strip(wsProjects),
    boards: strip(wsBoards),
    assets: strip(wsAssets),
  };
}

export function validateImportPayload(parsed) {
  if (!parsed || typeof parsed !== 'object') {
    return { valid: false, error: 'Invalid JSON payload' };
  }
  const kind =
    parsed.format === 'whiteboard-studio-backup'
      ? 'backup'
      : parsed.format === 'whiteboard-studio-workspace'
      ? 'workspace'
      : parsed.format === 'whiteboard-studio-template'
      ? 'template'
      : parsed.format === 'whiteboard-studio-asset'
      ? 'asset'
      : parsed.format === 'whiteboard-studio/v1' || parsed.board || Array.isArray(parsed.elements)
      ? 'board'
      : Array.isArray(parsed.boards)
      ? 'backup'
      : null;

  if (!kind) {
    return { valid: false, error: 'Unrecognized Whiteboard Studio file format' };
  }

  const counts = {
    workspaces: Array.isArray(parsed.workspaces) ? parsed.workspaces.length : 0,
    projects: Array.isArray(parsed.projects) ? parsed.projects.length : 0,
    collections: Array.isArray(parsed.collections) ? parsed.collections.length : 0,
    boards:
      kind === 'board'
        ? 1
        : Array.isArray(parsed.boards)
        ? parsed.boards.length
        : 0,
    personalTemplates:
      kind === 'template'
        ? Array.isArray(parsed.templates)
          ? parsed.templates.length
          : 1
        : Array.isArray(parsed.personalTemplates)
        ? parsed.personalTemplates.length
        : 0,
    customAssets:
      kind === 'asset'
        ? Array.isArray(parsed.customAssets)
          ? parsed.customAssets.length
          : 1
        : Array.isArray(parsed.customAssets)
        ? parsed.customAssets.length
        : 0,
    assets: Array.isArray(parsed.assets)
      ? parsed.assets.length
      : parsed.assets && typeof parsed.assets === 'object'
      ? Object.keys(parsed.assets).length
      : 0,
  };

  return { valid: true, kind, counts };
}

export async function analyzeImportConflicts(userId, parsed) {
  const existingBoards = await listBoards(userId, { includeTrashed: true });
  const existingBoardIds = new Set(existingBoards.map((b) => b.id));
  const existingWorkspaces = new Set((await listWorkspaces(userId)).map((w) => w.id));
  const existingTemplates = new Set((await listPersonalTemplates(userId)).map((t) => t.id));

  let duplicateBoards = 0;
  let duplicateWorkspaces = 0;
  let duplicateTemplates = 0;

  if (Array.isArray(parsed.boards)) {
    for (const b of parsed.boards) if (b?.id && existingBoardIds.has(b.id)) duplicateBoards++;
  } else if (parsed.board?.id && existingBoardIds.has(parsed.board.id)) {
    duplicateBoards++;
  }
  if (Array.isArray(parsed.workspaces)) {
    for (const w of parsed.workspaces) if (w?.id && existingWorkspaces.has(w.id)) duplicateWorkspaces++;
  }
  if (Array.isArray(parsed.personalTemplates)) {
    for (const t of parsed.personalTemplates) if (t?.id && existingTemplates.has(t.id)) duplicateTemplates++;
  }
  return {
    hasDuplicates: duplicateBoards + duplicateWorkspaces + duplicateTemplates > 0,
    duplicateBoards,
    duplicateWorkspaces,
    duplicateTemplates,
  };
}

/**
 * Import payload with conflict resolution strategy: 'duplicate' | 'skip' | 'overwrite'
 */
export async function applyImportPayload(userId, parsed, { conflictMode = 'duplicate' } = {}) {
  const summary = {
    boards: 0,
    workspaces: 0,
    projects: 0,
    collections: 0,
    personalTemplates: 0,
    customAssets: 0,
    assets: 0,
    firstBoardId: null,
  };

  // 1. Restore image assets
  const assetList = Array.isArray(parsed.assets)
    ? parsed.assets
    : parsed.assets && typeof parsed.assets === 'object'
    ? Object.values(parsed.assets)
    : [];
  for (const a of assetList) {
    if (a && a.id && a.dataUrl) {
      await saveAsset(userId, a);
      summary.assets++;
    }
  }

  const wsIdMap = new Map();
  const projIdMap = new Map();
  const boardIdMap = new Map();

  // 2. Workspaces
  if (Array.isArray(parsed.workspaces)) {
    const existing = new Set((await listWorkspaces(userId)).map((w) => w.id));
    for (const w of parsed.workspaces) {
      if (!w) continue;
      const dup = w.id && existing.has(w.id);
      if (dup && conflictMode === 'skip') {
        wsIdMap.set(w.id, w.id);
        continue;
      }
      const nextId = dup && conflictMode === 'duplicate' ? generateId('ws') : w.id || generateId('ws');
      wsIdMap.set(w.id, nextId);
      await saveWorkspace(userId, {
        ...w,
        id: nextId,
        name: dup && conflictMode === 'duplicate' ? `${w.name} (Imported)` : w.name,
      });
      summary.workspaces++;
    }
  }

  // 3. Projects
  if (Array.isArray(parsed.projects)) {
    const existing = new Set((await listProjects(userId)).map((p) => p.id));
    for (const p of parsed.projects) {
      if (!p) continue;
      const dup = p.id && existing.has(p.id);
      if (dup && conflictMode === 'skip') {
        projIdMap.set(p.id, p.id);
        continue;
      }
      const nextId = dup && conflictMode === 'duplicate' ? generateId('proj') : p.id || generateId('proj');
      projIdMap.set(p.id, nextId);
      await saveProject(userId, {
        ...p,
        id: nextId,
        workspaceId: p.workspaceId ? wsIdMap.get(p.workspaceId) || p.workspaceId : null,
      });
      summary.projects++;
    }
  }

  // 4. Boards
  const incomingBoards = Array.isArray(parsed.boards)
    ? parsed.boards
    : parsed.board
    ? [parsed.board]
    : Array.isArray(parsed.elements)
    ? [parsed]
    : [];

  if (incomingBoards.length) {
    const existing = new Set((await listBoards(userId, { includeTrashed: true })).map((b) => b.id));
    for (const b of incomingBoards) {
      if (!b) continue;
      const dup = b.id && existing.has(b.id);
      if (dup && conflictMode === 'skip') {
        boardIdMap.set(b.id, b.id);
        continue;
      }
      const nextId = dup && conflictMode === 'duplicate' ? generateId('board') : b.id || generateId('board');
      boardIdMap.set(b.id, nextId);
      const saved = await saveBoard(userId, {
        ...b,
        id: nextId,
        name: dup && conflictMode === 'duplicate' ? `${b.name || 'Imported Board'} (Imported)` : b.name || 'Imported Board',
        workspaceId: b.workspaceId ? wsIdMap.get(b.workspaceId) || b.workspaceId : null,
        projectId: b.projectId ? projIdMap.get(b.projectId) || b.projectId : null,
      });
      if (!summary.firstBoardId) summary.firstBoardId = saved.id;
      summary.boards++;
    }
  }

  // 5. Collections
  if (Array.isArray(parsed.collections)) {
    for (const c of parsed.collections) {
      if (!c) continue;
      await saveCollection(userId, {
        ...c,
        id: conflictMode === 'overwrite' && c.id ? c.id : generateId('col'),
        boardIds: (c.boardIds || []).map((id) => boardIdMap.get(id) || id),
      });
      summary.collections++;
    }
  }

  // 6. Personal Templates
  const incomingTemplates = Array.isArray(parsed.personalTemplates)
    ? parsed.personalTemplates
    : parsed.format === 'whiteboard-studio-template'
    ? Array.isArray(parsed.templates)
      ? parsed.templates
      : [parsed.template || parsed]
    : [];

  if (incomingTemplates.length) {
    const existing = new Set((await listPersonalTemplates(userId)).map((t) => t.id));
    for (const tpl of incomingTemplates) {
      if (!tpl || !Array.isArray(tpl.elements)) continue;
      const dup = tpl.id && existing.has(tpl.id);
      if (dup && conflictMode === 'skip') continue;
      const nextId = dup && conflictMode === 'duplicate' ? generateId('ptpl') : tpl.id || generateId('ptpl');
      await savePersonalTemplate(userId, { ...tpl, id: nextId });
      summary.personalTemplates++;
    }
  }

  // 7. Custom Assets
  const incomingCustomAssets = Array.isArray(parsed.customAssets)
    ? parsed.customAssets
    : parsed.format === 'whiteboard-studio-asset'
    ? [parsed.asset || parsed]
    : [];

  for (const ca of incomingCustomAssets) {
    if (!ca) continue;
    await saveCustomAsset(userId, {
      ...ca,
      id: conflictMode === 'overwrite' && ca.id ? ca.id : generateId('casset'),
    });
    summary.customAssets++;
  }

  // 8. Custom Logos
  if (Array.isArray(parsed.customLogos)) {
    for (const lg of parsed.customLogos) {
      if (!lg || !lg.dataUrl) continue;
      await saveCustomLogo(userId, {
        ...lg,
        id: conflictMode === 'overwrite' && lg.id ? lg.id : generateId('logo'),
      });
    }
  }

  // 9. Custom Widgets (v2.2 Personal Widget Builder)
  const incomingWidgets = Array.isArray(parsed.customWidgets)
    ? parsed.customWidgets
    : parsed.format === 'whiteboard-studio-widget'
    ? [parsed.widget || parsed]
    : [];
  for (const w of incomingWidgets) {
    if (!w) continue;
    await saveCustomWidget(userId, {
      ...w,
      id: conflictMode === 'overwrite' && w.id ? w.id : generateId('wdef'),
    });
  }

  return summary;
}

// ============================================================================
// Starter Board (for brand new users with zero boards)
// ============================================================================
export function createStarterBoard(userId, t, prefs = DEFAULT_PREFS) {
  const isDark = prefs.theme === 'dark';
  const strokePrimary = isDark ? '#f5f5f5' : '#171717';
  const cardFill = isDark ? '#18181b' : '#ffffff';
  const frameFill = isDark ? 'rgba(255,255,255,0.03)' : 'rgba(23,23,23,0.02)';
  const frameStroke = isDark ? '#3f3f46' : '#d4d4d8';

  const frameId = generateId('el');
  const boxAId = generateId('el');
  const boxBId = generateId('el');
  const diamondId = generateId('el');
  const stickyId = generateId('el');

  return normalizeBoardRecord(
    {
      id: generateId('board'),
      name: t('app.starterBoard'),
      description: t('app.starterBoardDesc'),
      workspaceId: prefs.defaultWorkspaceId || null,
      tags: ['starter', 'workflow'],
      camera: { x: -80, y: -60, zoom: 1 },
      settings: {
        theme: prefs.theme || 'light',
        background: prefs.background || 'dots',
        snapToGrid: Boolean(prefs.snapToGrid),
        smartGuides: prefs.smartGuides !== false,
        gridSize: Number(prefs.gridSize) || 24,
      },
      elements: [
        {
          id: frameId,
          type: 'frame',
          x: 60,
          y: 60,
          width: 820,
          height: 460,
          rotation: 0,
          title: t('app.starterBoard'),
          stroke: frameStroke,
          fill: frameFill,
          strokeWidth: 1.5,
          opacity: 1,
          locked: false,
          groupId: null,
        },
        {
          id: boxAId,
          type: 'rect',
          x: 110,
          y: 160,
          width: 190,
          height: 92,
          rotation: 0,
          stroke: strokePrimary,
          fill: cardFill,
          strokeWidth: 2,
          strokeStyle: 'solid',
          opacity: 1,
          cornerRadius: 12,
          text: 'Ideation & Sketch',
          textColor: strokePrimary,
          fontFamily: 'sans',
          fontSize: 16,
          fontWeight: '600',
          fontStyle: 'normal',
          textAlign: 'center',
          locked: false,
          groupId: null,
        },
        {
          id: diamondId,
          type: 'diamond',
          x: 390,
          y: 146,
          width: 150,
          height: 120,
          rotation: 0,
          stroke: '#2563eb',
          fill: isDark ? '#172554' : '#eff6ff',
          strokeWidth: 2,
          strokeStyle: 'solid',
          opacity: 1,
          cornerRadius: 0,
          text: 'Review',
          textColor: isDark ? '#bfdbfe' : '#1d4ed8',
          fontFamily: 'sans',
          fontSize: 15,
          fontWeight: '600',
          fontStyle: 'normal',
          textAlign: 'center',
          locked: false,
          groupId: null,
        },
        {
          id: boxBId,
          type: 'rect',
          x: 626,
          y: 160,
          width: 200,
          height: 92,
          rotation: 0,
          stroke: '#059669',
          fill: isDark ? '#064e3b' : '#ecfdf5',
          strokeWidth: 2,
          strokeStyle: 'solid',
          opacity: 1,
          cornerRadius: 12,
          text: 'Ship Release',
          textColor: isDark ? '#a7f3d0' : '#047857',
          fontFamily: 'sans',
          fontSize: 16,
          fontWeight: '600',
          fontStyle: 'normal',
          textAlign: 'center',
          locked: false,
          groupId: null,
        },
        {
          id: generateId('el'),
          type: 'arrow',
          x: 300,
          y: 206,
          x2: 390,
          y2: 206,
          rotation: 0,
          stroke: strokePrimary,
          strokeWidth: 2,
          strokeStyle: 'solid',
          opacity: 1,
          arrowStart: false,
          arrowEnd: true,
          startBinding: { elementId: boxAId, anchor: 'right' },
          endBinding: { elementId: diamondId, anchor: 'left' },
          locked: false,
          groupId: null,
        },
        {
          id: generateId('el'),
          type: 'arrow',
          x: 540,
          y: 206,
          x2: 626,
          y2: 206,
          rotation: 0,
          stroke: strokePrimary,
          strokeWidth: 2,
          strokeStyle: 'solid',
          opacity: 1,
          arrowStart: false,
          arrowEnd: true,
          startBinding: { elementId: diamondId, anchor: 'right' },
          endBinding: { elementId: boxBId, anchor: 'left' },
          locked: false,
          groupId: null,
        },
        {
          id: stickyId,
          type: 'sticky',
          x: 118,
          y: 318,
          width: 224,
          height: 156,
          rotation: -1.5,
          fill: '#fef08a',
          textColor: '#422006',
          text: 'Press T and click anywhere to write text.\n\nDrag shapes — connected arrows follow.',
          fontFamily: 'sans',
          fontSize: 14,
          fontWeight: '500',
          fontStyle: 'normal',
          textAlign: 'left',
          opacity: 1,
          locked: false,
          groupId: null,
        },
        {
          id: generateId('el'),
          type: 'text',
          x: 416,
          y: 344,
          width: 390,
          height: 90,
          rotation: 0,
          text: 'Whiteboard Studio 2.0\nPress Ctrl+K for Command Search · Open Hub to organize boards & 250 templates',
          textColor: isDark ? '#a1a1aa' : '#52525b',
          fontFamily: 'sans',
          fontSize: 15,
          fontWeight: '500',
          fontStyle: 'normal',
          textAlign: 'left',
          opacity: 1,
          locked: false,
          groupId: null,
        },
      ],
    },
    userId
  );
}

// ============================================================================
// v2.1 Custom Brand Logos & Connected Boards Graph
// ============================================================================
export async function listCustomLogos(userId) {
  const rows = await listStoreByUser('customLogos', userId);
  return rows.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

export async function saveCustomLogo(userId, logo) {
  const uid = normalizeUserId(userId);
  const id = logo.id || generateId('logo');
  const record = {
    id,
    userId: uid,
    key: makeKey(uid, id),
    name: String(logo.name || 'Custom Logo').slice(0, 80),
    category: String(logo.category || 'custom'),
    mimeType: String(logo.mimeType || 'image/png'),
    dataUrl: String(logo.dataUrl || ''),
    width: Number(logo.width) || 128,
    height: Number(logo.height) || 128,
    createdAt: logo.createdAt || Date.now(),
  };
  return putStoreItem('customLogos', record);
}

export async function deleteCustomLogo(userId, logoId) {
  await deleteStoreItem('customLogos', userId, logoId);
}

export async function getBoardConnections(userId, boardId) {
  const all = await listBoards(userId, { includeTrashed: true });
  const byId = new Map(all.map((b) => [b.id, b]));
  const current = byId.get(boardId) || null;
  const outgoing = [];
  const broken = [];
  const backlinks = [];

  if (current) {
    for (const el of current.elements || []) {
      if (el.type === 'board-link' && el.targetBoardId) {
        const target = byId.get(el.targetBoardId) || null;
        if (!target || target.trashedAt) {
          broken.push({
            elementId: el.id,
            targetBoardId: el.targetBoardId,
            targetBoardName: el.targetBoardName || target?.name || 'Missing Board',
            trashed: Boolean(target?.trashedAt),
          });
        } else {
          outgoing.push({
            elementId: el.id,
            board: target,
            note: el.note || '',
          });
        }
      }
    }
  }

  for (const b of all) {
    if (b.id === boardId || b.trashedAt) continue;
    const refs = (b.elements || []).filter((el) => el.type === 'board-link' && el.targetBoardId === boardId);
    if (refs.length) {
      backlinks.push({ board: b, count: refs.length });
    }
  }

  const linkedIds = new Set([
    boardId,
    ...outgoing.map((o) => o.board.id),
    ...backlinks.map((bl) => bl.board.id),
  ]);

  const related = current
    ? all
        .filter((b) => {
          if (b.trashedAt || b.archived || linkedIds.has(b.id)) return false;
          const sameWs = current.workspaceId && b.workspaceId === current.workspaceId;
          const sameProj = current.projectId && b.projectId === current.projectId;
          const sharedTag = (current.tags || []).some((tg) => (b.tags || []).includes(tg));
          return Boolean(sameWs || sameProj || sharedTag);
        })
        .slice(0, 8)
    : [];

  return { outgoing, backlinks, broken, related };
}

// ============================================================================
// v2.2 Personal Widget Library & Global Content Search
// ============================================================================
export async function listCustomWidgets(userId) {
  const rows = await listStoreByUser('customWidgets', userId);
  return rows.sort((a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0));
}

export async function getCustomWidget(userId, widgetId) {
  return getStoreItem('customWidgets', userId, widgetId);
}

export async function saveCustomWidget(userId, widget) {
  const uid = normalizeUserId(userId);
  const id = widget.id || generateId('wdef');
  const now = Date.now();
  const record = {
    ...widget,
    id,
    userId: uid,
    key: makeKey(uid, id),
    name: String(widget.name || 'Custom Widget').slice(0, 100),
    category: String(widget.category || 'Personal'),
    description: String(widget.description || ''),
    layout: widget.layout || { columns: 1, gap: 10, padding: 14, align: 'stretch', bgColor: '#ffffff', borderColor: '#e4e4e7', accentColor: '#2563eb', radius: 12 },
    blocks: Array.isArray(widget.blocks) ? structuredCloneSafe(widget.blocks) : [],
    width: Number(widget.width) || 320,
    height: Number(widget.height) || 240,
    createdAt: widget.createdAt || now,
    updatedAt: now,
  };
  return putStoreItem('customWidgets', record);
}

export async function deleteCustomWidget(userId, widgetId) {
  await deleteStoreItem('customWidgets', userId, widgetId);
}

/**
 * Extracts searchable plain-text snippets from any whiteboard element (including Smart Objects,
 * Live Workspace Components, Documents, Research Cards, Business Objects, Frames, Sticky Notes).
 */
export function extractElementSearchSnippets(el) {
  if (!el || typeof el !== 'object') return [];
  const parts = [];
  if (el.title) parts.push({ field: 'title', text: String(el.title) });
  if (el.name && el.name !== el.title) parts.push({ field: 'name', text: String(el.name) });
  if (el.text) parts.push({ field: 'text', text: String(el.text) });
  if (el.note) parts.push({ field: 'note', text: String(el.note) });
  if (el.targetBoardName) parts.push({ field: 'link', text: String(el.targetBoardName) });
  if (el.type === 'document' && Array.isArray(el.blocks)) {
    for (const blk of el.blocks) {
      if (blk.text) parts.push({ field: 'document', text: String(blk.text) });
      if (blk.title) parts.push({ field: 'document', text: String(blk.title) });
      if (blk.body) parts.push({ field: 'document', text: String(blk.body) });
      if (Array.isArray(blk.items)) {
        for (const it of blk.items) {
          parts.push({ field: 'document', text: typeof it === 'string' ? it : String(it?.text || '') });
        }
      }
    }
  }
  const d = el.data;
  if (d && typeof d === 'object') {
    if (d.url) parts.push({ field: 'url', text: String(d.url) });
    if (d.description) parts.push({ field: 'description', text: String(d.description) });
    if (d.notes) parts.push({ field: 'notes', text: String(d.notes) });
    if (d.content) parts.push({ field: 'markdown', text: String(d.content) });
    if (d.code) parts.push({ field: 'code', text: String(d.code) });
    if (d.expression) parts.push({ field: 'calc', text: String(d.expression) });
    if (d.label) parts.push({ field: 'label', text: String(d.label) });
    if (d.category) parts.push({ field: 'category', text: String(d.category) });
    if (d.summary) parts.push({ field: 'summary', text: String(d.summary) });
    if (d.decision) parts.push({ field: 'decision', text: String(d.decision) });
    if (d.hypothesis) parts.push({ field: 'hypothesis', text: String(d.hypothesis) });
    if (Array.isArray(d.tags)) parts.push({ field: 'tags', text: d.tags.join(' ') });
    if (Array.isArray(d.items)) {
      for (const it of d.items) {
        if (typeof it === 'string') parts.push({ field: 'item', text: it });
        else if (it && typeof it === 'object') {
          const joined = [it.text, it.title, it.label, it.name, it.url, it.note, it.category].filter(Boolean).join(' ');
          if (joined) parts.push({ field: 'item', text: joined });
        }
      }
    }
    if (Array.isArray(d.columns)) {
      for (const col of d.columns) {
        if (col?.title) parts.push({ field: 'kanban', text: String(col.title) });
        for (const card of col?.cards || []) {
          parts.push({ field: 'kanban', text: [card.title, card.note, card.tag].filter(Boolean).join(' ') });
        }
      }
    }
    if (Array.isArray(d.rows)) {
      for (const row of d.rows) {
        if (Array.isArray(row)) parts.push({ field: 'table', text: row.join(' ') });
        else if (row && typeof row === 'object') {
          parts.push({ field: 'row', text: [row.label, row.name, row.title, row.note, row.category].filter(Boolean).join(' ') });
        }
      }
    }
    if (Array.isArray(d.events)) {
      for (const ev of d.events) {
        parts.push({ field: 'calendar', text: [ev.date, ev.title, ev.note].filter(Boolean).join(' ') });
      }
    }
    if (Array.isArray(d.milestones)) {
      for (const ms of d.milestones) {
        parts.push({ field: 'timeline', text: [ms.date, ms.title, ms.note].filter(Boolean).join(' ') });
      }
    }
    if (Array.isArray(d.blocks)) {
      for (const b of d.blocks) {
        parts.push({ field: 'widget', text: [b.title, b.text, b.label, b.url, b.value].filter(Boolean).join(' ') });
      }
    }
    if (Array.isArray(d.entries)) {
      for (const en of d.entries) {
        parts.push({ field: 'entry', text: [en.text, en.title, en.category, en.note].filter(Boolean).join(' ') });
      }
    }
    if (Array.isArray(d.links)) {
      for (const lk of d.links) {
        parts.push({ field: 'link', text: [lk.title, lk.label, lk.url, lk.group].filter(Boolean).join(' ') });
      }
    }
  }
  return parts.filter((p) => p.text && p.text.trim());
}

/**
 * Global full-content search across all active boards, objects, workspaces, and projects.
 */
export async function searchGlobalContent(userId, rawQuery, { limit = 60 } = {}) {
  const q = String(rawQuery || '').trim().toLowerCase();
  if (!q) return [];
  const [boards, workspaces, projects] = await Promise.all([
    listBoards(userId, { includeTrashed: false }),
    listWorkspaces(userId),
    listProjects(userId),
  ]);
  const wsMap = new Map(workspaces.map((w) => [w.id, w]));
  const projMap = new Map(projects.map((p) => [p.id, p]));
  const results = [];

  for (const w of workspaces) {
    if (w.name.toLowerCase().includes(q) || (w.description || '').toLowerCase().includes(q)) {
      results.push({
        kind: 'workspace',
        id: w.id,
        title: w.name,
        snippet: w.description || 'Workspace',
        workspaceId: w.id,
        workspaceName: w.name,
      });
    }
  }

  for (const p of projects) {
    if (p.name.toLowerCase().includes(q) || (p.description || '').toLowerCase().includes(q)) {
      results.push({
        kind: 'project',
        id: p.id,
        title: p.name,
        snippet: p.description || 'Project',
        workspaceId: p.workspaceId,
        workspaceName: wsMap.get(p.workspaceId)?.name || '',
        projectId: p.id,
      });
    }
  }

  for (const b of boards) {
    const wsName = wsMap.get(b.workspaceId)?.name || '';
    const projName = projMap.get(b.projectId)?.name || '';
    const boardHay = `${b.name} ${b.description || ''} ${(b.tags || []).join(' ')}`.toLowerCase();
    if (boardHay.includes(q)) {
      results.push({
        kind: 'board',
        boardId: b.id,
        boardName: b.name,
        workspaceName: wsName,
        projectName: projName,
        title: b.name,
        snippet: b.description || (b.tags?.length ? b.tags.map((x) => `#${x}`).join(' ') : `${b.elements?.length || 0} objects`),
      });
    }
    for (const el of b.elements || []) {
      if (results.length >= limit) break;
      const snippets = extractElementSearchSnippets(el);
      const hit = snippets.find((s) => s.text.toLowerCase().includes(q));
      if (hit) {
        const idx = hit.text.toLowerCase().indexOf(q);
        const start = Math.max(0, idx - 32);
        const excerpt = (start > 0 ? '…' : '') + hit.text.slice(start, start + 110).replace(/\s+/g, ' ');
        results.push({
          kind: 'object',
          boardId: b.id,
          boardName: b.name,
          workspaceName: wsName,
          projectName: projName,
          elementId: el.id,
          elementType: el.smartType || el.type,
          title: el.title || el.name || el.smartType || el.type,
          snippet: excerpt,
        });
      }
    }
    if (results.length >= limit) break;
  }

  return results.slice(0, limit);
}

// ============================================================================
// Localization
// ============================================================================
export function resolveLocaleCode(contextLocale, prefLanguage) {
  const chosen = prefLanguage && prefLanguage !== 'auto' ? prefLanguage : contextLocale;
  const raw = String(chosen || (typeof navigator !== 'undefined' ? navigator.language : 'en')).toLowerCase();
  if (raw.startsWith('sv')) return 'sv';
  return 'en';
}

export async function loadTranslator(langCode) {
  const code = langCode === 'sv' ? 'sv' : 'en';
  let dict = localeCache.get(code);
  if (!dict) {
    try {
      const url = new URL(`./locales/${code}.json?v=2.2.1`, import.meta.url);
      const res = await fetch(url);
      if (!res.ok) throw new Error('Locale fetch failed');
      dict = await res.json();
      localeCache.set(code, dict);
    } catch {
      dict = localeCache.get('en') || {};
    }
  }
  const t = function translate(path, vars = {}) {
    const parts = path.split('.');
    let cur = dict;
    for (const p of parts) {
      if (cur && Object.prototype.hasOwnProperty.call(cur, p)) {
        cur = cur[p];
      } else {
        cur = path;
        break;
      }
    }
    if (typeof cur !== 'string') return path;
    return cur.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : `{${k}}`));
  };
  t.lang = code;
  return t;
}
