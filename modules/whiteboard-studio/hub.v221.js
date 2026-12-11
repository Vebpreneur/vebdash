/**
 * Whiteboard Studio 2.0 — Full-Page Whiteboard Hub
 * Collapsible internal sidebar visually distinct from Vebdash host navigation.
 * Complete 14-section workspace management platform:
 * Home, All Boards, Recent, Favorites, Workspaces, Projects, Collections,
 * Templates (250 built-in), My Templates, Asset Library, Archive, Trash, Settings, Backup & Export.
 */

import {
  analyzeImportConflicts,
  applyImportPayload,
  deleteAsset,
  deleteBoard,
  deleteCollection,
  deleteCustomAsset,
  deleteCustomLogo,
  deleteCustomWidget,
  deletePersonalTemplate,
  deleteProjectSafe,
  deleteWorkspaceSafe,
  duplicateBoard,
  duplicateWorkspace,
  emptyTrash,
  exportFullLibraryBackup,
  exportWorkspaceBundle,
  generateId,
  getPreferences,
  getStorageStats,
  listAssets,
  listBoards,
  listCollections,
  listCustomAssets,
  listCustomLogos,
  listCustomWidgets,
  listPersonalTemplates,
  listProjects,
  listWorkspaces,
  removeProjectFolderSafe,
  restoreBoardFromTrash,
  saveAsset,
  saveBoard,
  saveCollection,
  saveCustomLogo,
  saveCustomWidget,
  savePersonalTemplate,
  savePreferences,
  saveProject,
  saveWorkspace,
  searchGlobalContent,
  structuredCloneSafe,
  trashBoard,
  validateImportPayload,
} from './store.v221.js';
import {
  TEMPLATE_CATEGORIES,
  getLocalizedCategoryName,
  getLocalizedTemplateDesc,
  getLocalizedTemplateName,
  getTemplateElements,
  instantiateElements,
  instantiateTemplate,
  loadAllBuiltInTemplates,
  loadCategoryTemplates,
} from './templates/index.v221.js';
import { ASSET_CATEGORIES, BUILTIN_ASSETS, instantiateAsset } from './assets/library.v221.js';
import { createLazyThumbnailObserver, renderElementsToCanvas } from './thumbnails.v221.js';
import { renderSettingsPanel } from './settings-panel.v221.js';
import {
  BUSINESS_COMPONENT_CATEGORIES,
  BUSINESS_COMPONENTS,
  getLocalizedComponentDesc,
  getLocalizedComponentName,
  instantiateBusinessComponent,
  searchBusinessComponents,
} from './business-components.v221.js';
import {
  BRAND_ICON_CATEGORIES,
  BRAND_ICONS,
  BRAND_ICON_LICENSE,
  createBrandIconElement,
  searchBrandIcons,
} from './assets/brand-icons.v221.js';
import { previewMergeIntoBoard } from './ai-interchange.v221.js';
import { renderAiInterchangeView } from './v210-modals.v221.js';
import {
  createCustomWidgetInstance,
  renderWidgetBuilderHubView,
  syncLinkedWidgetInstances,
} from './widget-builder.v221.js';

const COLOR_CHOICES = ['#171717', '#2563eb', '#059669', '#7c3aed', '#d97706', '#e11d48', '#0891b2', '#52525b'];

const ICONS = {
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
  sidebar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
  boards: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  starFill: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
  folder: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>',
  collection: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>',
  templates: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>',
  myTemplates: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>',
  assets: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m21 16-4 4-4-4"/><path d="M17 20V4"/><rect x="3" y="4" width="8" height="8" rx="1.5"/><circle cx="7" cy="18" r="3"/></svg>',
  archive: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="5" rx="1"/><path d="M4 9v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9"/><path d="M10 13h4"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
  settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
  backup: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
  edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>',
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
  upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>',
  components: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><path d="M17 13v8M13 17h8"/></svg>',
  brandIcons: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 12h8M12 8v8"/></svg>',
  aiInterchange: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3h5v5"/><path d="M8 21H3v-5"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/></svg>',
  widgets: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/></svg>',
};

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'className') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k === 'html') node.innerHTML = v;
    else if (k === 'dataset') Object.assign(node.dataset, v);
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
    else if (v !== undefined && v !== null && v !== false) node.setAttribute(k, v === true ? '' : String(v));
  }
  for (const child of Array.isArray(children) ? children : [children]) {
    if (child == null || child === false) continue;
    node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
  }
  return node;
}

function downloadJson(obj, filename) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function formatBytes(bytes) {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatRel(ts, t) {
  const diff = Math.max(0, Math.floor((Date.now() - (ts || Date.now())) / 1000));
  if (diff < 60) return t('boards.updatedJustNow');
  const m = Math.floor(diff / 60);
  if (m < 60) return t('boards.updatedMinutesAgo', { n: m });
  const h = Math.floor(m / 60);
  if (h < 24) return t('boards.updatedHoursAgo', { n: h });
  return t('boards.updatedDaysAgo', { n: Math.floor(h / 24) });
}

function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}

function loadImgDims(dataUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth || 320, height: img.naturalHeight || 240 });
    img.onerror = reject;
    img.src = dataUrl;
  });
}

export async function mountHub(root, options = {}) {
  const {
    userId,
    t,
    prefs: initialPrefs,
    initialSection = 'home',
    lastActiveBoardId = null,
    onOpenBoard = () => {},
    onInsertIntoBoard = () => {},
    onPrefsChanged = () => {},
  } = options;

  let prefs = initialPrefs || (await getPreferences(userId));
  let section = initialSection;
  let sidebarCollapsed = root.clientWidth < 860;
  let activeWorkspaceId = null;
  let activeProjectId = null;
  let activeFolderId = null;
  let activeCollectionId = null;

  // Board listing controls
  let boardSearch = '';
  let boardViewMode = prefs.preferredBoardDisplay || 'grid';
  let boardSort = 'updated';
  let boardFilterWs = 'all';
  let boardFilterProj = 'all';
  let boardFilterTag = '';
  let selectedBoardIds = new Set();

  // Templates controls
  let tplCategory = 'featured'; // 'featured' | 'recent' | 'favorites' | 'all' | categoryId
  let tplSearch = '';
  let tplViewMode = 'grid';
  let tplSearchTimer = null;

  // Assets, Business Components & Brand Icons controls
  let assetTab = 'builtin'; // 'builtin' | 'custom' | 'images'
  let assetCat = 'all';
  let assetSearch = '';
  let bizCat = 'all';
  let bizSearch = '';
  let iconCat = 'all';
  let iconSearch = '';

  // Cached store data
  let boards = [];
  let trashedBoards = [];
  let workspaces = [];
  let projects = [];
  let collections = [];
  let personalTemplates = [];
  let customAssets = [];
  let customLogos = [];
  let customWidgets = [];
  let imageAssets = [];
  let storageStats = null;
  let thumbObserver = null;
  let toastTimer = null;

  const lang = t.lang || 'en';

  function resolveHubTheme() {
    if (prefs.hubTheme === 'dark') return 'dark';
    if (prefs.hubTheme === 'light') return 'light';
    return prefs.theme === 'dark' ? 'dark' : 'light';
  }

  root.innerHTML = '';
  root.className = 'wbs-root wbs-hub-shell';
  root.dataset.theme = resolveHubTheme();

  const sidebar = el('aside', { className: `wbs-hub-sidebar${sidebarCollapsed ? ' is-collapsed' : ''}` });
  const mainArea = el('main', { className: 'wbs-hub-main' });
  const modalBackdrop = el('div', { className: 'wbs-modal-backdrop', hidden: true });
  const toastEl = el('div', { className: 'wbs-toast', role: 'status', 'aria-live': 'polite' });
  const jsonImportInput = el('input', { type: 'file', accept: '.json,application/json', hidden: true });
  const imageUploadInput = el('input', { type: 'file', accept: 'image/*', hidden: true });
  const logoUploadInput = el('input', { type: 'file', accept: 'image/png,image/svg+xml,image/webp,image/jpeg', hidden: true });

  root.append(sidebar, mainArea, modalBackdrop, toastEl, jsonImportInput, imageUploadInput, logoUploadInput);

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2400);
  }

  function closeModal() {
    modalBackdrop.hidden = true;
    modalBackdrop.innerHTML = '';
  }

  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

  async function refreshData() {
    const [allB, ws, proj, cols, ptpls, cassets, clogos, cwidgets, imgs, stats] = await Promise.all([
      listBoards(userId, { includeTrashed: true }),
      listWorkspaces(userId),
      listProjects(userId),
      listCollections(userId),
      listPersonalTemplates(userId),
      listCustomAssets(userId),
      listCustomLogos(userId),
      listCustomWidgets(userId),
      listAssets(userId),
      getStorageStats(userId),
    ]);
    boards = allB.filter((b) => !b.trashedAt);
    trashedBoards = allB.filter((b) => Boolean(b.trashedAt));
    workspaces = ws;
    projects = proj;
    collections = cols;
    personalTemplates = ptpls;
    customAssets = cassets;
    customLogos = clogos;
    customWidgets = cwidgets;
    imageAssets = imgs;
    storageStats = stats;
  }

  function resetThumbObserver() {
    if (thumbObserver) thumbObserver.disconnect();
    thumbObserver = createLazyThumbnailObserver((canvasEl, payload) => {
      renderElementsToCanvas(canvasEl, payload.elements || [], {
        theme: payload.theme || 'light',
        background: payload.background || 'dots',
        padding: payload.padding ?? 20,
      });
    });
  }

  function navigate(nextSection, opts = {}) {
    section = nextSection;
    if (opts.workspaceId !== undefined) activeWorkspaceId = opts.workspaceId;
    if (opts.projectId !== undefined) activeProjectId = opts.projectId;
    if (opts.folderId !== undefined) activeFolderId = opts.folderId;
    if (opts.collectionId !== undefined) activeCollectionId = opts.collectionId;
    if (opts.tplCategory !== undefined) tplCategory = opts.tplCategory;
    selectedBoardIds.clear();
    renderSidebar();
    renderMain();
  }

  // ---------- SIDEBAR ----------
  function renderSidebar() {
    sidebar.innerHTML = '';
    sidebar.classList.toggle('is-collapsed', sidebarCollapsed);

    const activeCount = boards.filter((b) => !b.archived).length;
    const favCount = boards.filter((b) => !b.archived && (b.favorite || b.pinned)).length;
    const archCount = boards.filter((b) => b.archived).length + workspaces.filter((w) => w.archived).length + projects.filter((p) => p.archived).length;

    const topRow = el('div', { className: 'wbs-hub-side-top' }, [
      !sidebarCollapsed
        ? el(
            'button',
            {
              type: 'button',
              className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
              style: 'flex:1;justify-content:flex-start;',
              onClick: () => {
                const targetId = lastActiveBoardId || boards.find((b) => !b.archived)?.id || null;
                onOpenBoard(targetId);
              },
            },
            [el('span', { html: ICONS.back }), el('span', { text: t('hub.backToCanvas') })]
          )
        : null,
      el('button', {
        type: 'button',
        className: 'wbs-btn wbs-btn-icon',
        title: t('hub.toggleSidebar'),
        html: ICONS.sidebar,
        onClick: () => {
          sidebarCollapsed = !sidebarCollapsed;
          renderSidebar();
        },
      }),
    ]);

    const navGroups = [
      {
        label: t('hub.groups.workspace'),
        items: [
          { id: 'home', icon: ICONS.home, label: t('hub.nav.home') },
          { id: 'boards', icon: ICONS.boards, label: t('hub.nav.allBoards'), count: activeCount },
          { id: 'recent', icon: ICONS.clock, label: t('hub.nav.recent') },
          { id: 'favorites', icon: ICONS.star, label: t('hub.nav.favorites'), count: favCount },
        ],
      },
      {
        label: t('hub.groups.organize'),
        items: [
          { id: 'workspaces', icon: ICONS.layers, label: t('hub.nav.workspaces'), count: workspaces.filter((w) => !w.archived).length },
          { id: 'projects', icon: ICONS.folder, label: t('hub.nav.projects'), count: projects.filter((p) => !p.archived).length },
          { id: 'collections', icon: ICONS.collection, label: t('hub.nav.collections'), count: collections.length },
        ],
      },
      {
        label: t('hub.groups.library'),
        items: [
          { id: 'templates', icon: ICONS.templates, label: t('hub.nav.templates'), count: 250 },
          { id: 'myTemplates', icon: ICONS.myTemplates, label: t('hub.nav.myTemplates'), count: personalTemplates.length },
          { id: 'widgetBuilder', icon: ICONS.widgets, label: t('hub.nav.widgetBuilder'), count: customWidgets.length },
          { id: 'businessComponents', icon: ICONS.components, label: t('hub.nav.businessComponents'), count: BUSINESS_COMPONENTS.length },
          { id: 'brandIcons', icon: ICONS.brandIcons, label: t('hub.nav.brandIcons'), count: BRAND_ICONS.length },
          { id: 'assets', icon: ICONS.assets, label: t('hub.nav.assets') },
        ],
      },
      {
        label: t('hub.groups.manage'),
        items: [
          { id: 'aiInterchange', icon: ICONS.aiInterchange, label: t('hub.nav.aiInterchange') },
          { id: 'archive', icon: ICONS.archive, label: t('hub.nav.archive'), count: archCount },
          { id: 'trash', icon: ICONS.trash, label: t('hub.nav.trash'), count: trashedBoards.length },
          { id: 'settings', icon: ICONS.settings, label: t('hub.nav.settings') },
          { id: 'backup', icon: ICONS.backup, label: t('hub.nav.backup') },
        ],
      },
    ];

    const navScroll = el('div', { className: 'wbs-hub-nav-scroll' });
    for (const grp of navGroups) {
      if (!sidebarCollapsed) {
        navScroll.appendChild(el('div', { className: 'wbs-hub-nav-group', text: grp.label }));
      }
      for (const it of grp.items) {
        const btn = el(
          'button',
          {
            type: 'button',
            className: `wbs-hub-nav-item${section === it.id ? ' is-active' : ''}`,
            title: it.label,
            onClick: () => navigate(it.id, { workspaceId: null, projectId: null, folderId: null, collectionId: null }),
          },
          [
            el('span', { className: 'wbs-hub-nav-icon', html: it.icon }),
            !sidebarCollapsed ? el('span', { className: 'wbs-hub-nav-label', text: it.label }) : null,
            !sidebarCollapsed && it.count > 0 ? el('span', { className: 'wbs-hub-nav-count', text: String(it.count) }) : null,
          ]
        );
        navScroll.appendChild(btn);
      }
    }

    // Drag-and-drop drop targets for Workspaces in sidebar (move boards quickly)
    if (!sidebarCollapsed && workspaces.filter((w) => !w.archived).length > 0) {
      navScroll.appendChild(el('div', { className: 'wbs-hub-nav-group', text: t('hub.quickWorkspaces') }));
      for (const ws of workspaces.filter((w) => !w.archived).slice(0, 6)) {
        const wsBtn = el(
          'button',
          {
            type: 'button',
            className: `wbs-hub-nav-item${section === 'workspaces' && activeWorkspaceId === ws.id ? ' is-active' : ''}`,
            onClick: () => navigate('workspaces', { workspaceId: ws.id }),
            onDragover: (e) => {
              if (e.dataTransfer?.types?.includes('application/x-wbs-board')) {
                e.preventDefault();
                wsBtn.classList.add('is-drop-target');
              }
            },
            onDragleave: () => wsBtn.classList.remove('is-drop-target'),
            onDrop: async (e) => {
              e.preventDefault();
              wsBtn.classList.remove('is-drop-target');
              const bId = e.dataTransfer?.getData('application/x-wbs-board');
              if (!bId) return;
              const board = boards.find((b) => b.id === bId);
              if (board) {
                await saveBoard(userId, { ...board, workspaceId: ws.id }, { touchUpdatedAt: false });
                await refreshData();
                showToast(t('toasts.boardMoved', { target: ws.name }));
                renderSidebar();
                renderMain();
              }
            },
          },
          [
            el('span', { className: 'wbs-color-dot', style: `background:${ws.color || '#171717'}` }),
            el('span', { className: 'wbs-hub-nav-label', text: ws.name }),
          ]
        );
        navScroll.appendChild(wsBtn);
      }
    }

    sidebar.append(topRow, navScroll);
  }

  // ---------- BOARD CARD / ROW COMPONENT ----------
  function renderBoardCard(board, { viewMode = 'grid', selectable = false, onChanged = () => {} } = {}) {
    const ws = workspaces.find((w) => w.id === board.workspaceId);
    const proj = projects.find((p) => p.id === board.projectId);
    const isChecked = selectedBoardIds.has(board.id);

    const openAction = () => onOpenBoard(board.id);

    const actionBtns = el('div', { className: 'wbs-card-actions' }, [
      el('button', {
        type: 'button',
        className: 'wbs-btn wbs-btn-sm',
        title: t('hub.favorite'),
        html: board.favorite ? ICONS.starFill : ICONS.star,
        style: board.favorite ? 'color:#d97706;' : '',
        onClick: async (e) => {
          e.stopPropagation();
          await saveBoard(userId, { ...board, favorite: !board.favorite }, { touchUpdatedAt: false });
          await refreshData();
          onChanged();
        },
      }),
      el('button', {
        type: 'button',
        className: 'wbs-btn wbs-btn-sm',
        title: t('hub.editDetails'),
        html: ICONS.edit,
        onClick: (e) => {
          e.stopPropagation();
          openBoardDetailsModal(board, onChanged);
        },
      }),
      el('button', {
        type: 'button',
        className: 'wbs-btn wbs-btn-sm',
        title: t('boards.duplicate'),
        html: ICONS.copy,
        onClick: async (e) => {
          e.stopPropagation();
          await duplicateBoard(userId, board.id, t('boards.copySuffix'));
          await refreshData();
          showToast(t('toasts.boardDuplicated'));
          onChanged();
        },
      }),
      el('button', {
        type: 'button',
        className: 'wbs-btn wbs-btn-sm',
        title: board.archived ? t('boards.unarchive') : t('boards.archive'),
        html: ICONS.archive,
        onClick: async (e) => {
          e.stopPropagation();
          await saveBoard(userId, { ...board, archived: !board.archived }, { touchUpdatedAt: false });
          await refreshData();
          showToast(board.archived ? t('toasts.boardRestored') : t('toasts.boardArchived'));
          onChanged();
        },
      }),
      el('button', {
        type: 'button',
        className: 'wbs-btn wbs-btn-sm wbs-btn-danger',
        title: t('hub.moveToTrash'),
        html: ICONS.trash,
        onClick: async (e) => {
          e.stopPropagation();
          await trashBoard(userId, board.id);
          await refreshData();
          showToast(t('toasts.boardTrashed'));
          onChanged();
        },
      }),
    ]);

    const checkbox = selectable
      ? el('input', {
          type: 'checkbox',
          className: 'wbs-checkbox',
          checked: isChecked,
          onClick: (e) => e.stopPropagation(),
          onChange: (e) => {
            if (e.target.checked) selectedBoardIds.add(board.id);
            else selectedBoardIds.delete(board.id);
            renderMain();
          },
        })
      : null;

    const metaParts = [
      ws ? ws.name : null,
      proj ? proj.name : null,
      t('boards.elementsCount', { count: board.elements?.length || 0 }),
      formatRel(board.updatedAt, t),
    ].filter(Boolean);

    if (viewMode === 'list' || viewMode === 'compact') {
      return el(
        'div',
        {
          className: `wbs-board-row${viewMode === 'compact' ? ' is-compact' : ''}${isChecked ? ' is-selected' : ''}`,
          draggable: 'true',
          onDragstart: (e) => e.dataTransfer?.setData('application/x-wbs-board', board.id),
          onClick: openAction,
        },
        [
          checkbox,
          el('div', { className: 'wbs-board-row-main' }, [
            el('div', { className: 'wbs-board-row-title', text: board.name }),
            el('div', { className: 'wbs-board-row-meta', text: metaParts.join(' · ') }),
          ]),
          actionBtns,
        ]
      );
    }

    const thumbCanvas = el('canvas', { className: 'wbs-card-thumb', width: 380, height: 210 });
    thumbObserver.observe(thumbCanvas, {
      elements: board.elements || [],
      theme: board.settings?.theme || 'light',
      background: board.settings?.background || 'dots',
    });

    return el(
      'article',
      {
        className: `wbs-board-card${isChecked ? ' is-selected' : ''}`,
        draggable: 'true',
        onDragstart: (e) => e.dataTransfer?.setData('application/x-wbs-board', board.id),
        onClick: openAction,
      },
      [
        el('div', { className: 'wbs-card-thumb-wrap' }, [
          thumbCanvas,
          checkbox ? el('div', { className: 'wbs-card-check' }, [checkbox]) : null,
          board.pinned ? el('span', { className: 'wbs-card-pin', html: ICONS.pin }) : null,
        ]),
        el('div', { className: 'wbs-card-body' }, [
          el('div', { className: 'wbs-card-head' }, [
            el('div', { className: 'wbs-card-title', text: board.name, title: board.name }),
            actionBtns,
          ]),
          el('div', { className: 'wbs-card-meta', text: metaParts.join(' · ') }),
          board.tags?.length
            ? el(
                'div',
                { className: 'wbs-card-tags' },
                board.tags.slice(0, 3).map((tg) => el('span', { className: 'wbs-tag-text', text: `#${tg}` }))
              )
            : null,
        ]),
      ]
    );
  }

  // ---------- CREATE BLANK BOARD ----------
  async function createBlankBoard({ workspaceId = null, projectId = null, folderId = null, name = null, elements = [], settings = null } = {}) {
    const fresh = await saveBoard(userId, {
      id: generateId('board'),
      name: name || `${prefs.defaultBoardNaming || t('app.untitledBoard')} ${boards.length + 1}`,
      workspaceId: workspaceId ?? prefs.defaultWorkspaceId ?? null,
      projectId: projectId ?? null,
      folderId: folderId ?? null,
      archived: false,
      camera: { x: 0, y: 0, zoom: 1 },
      settings: settings || {
        theme: prefs.theme || 'light',
        background: prefs.background || 'dots',
        snapToGrid: Boolean(prefs.snapToGrid),
        smartGuides: prefs.smartGuides !== false,
        gridSize: Number(prefs.gridSize) || 24,
      },
      elements,
    });
    showToast(t('toasts.boardCreated'));
    onOpenBoard(fresh.id);
  }

  // ---------- MODALS ----------
  function openBoardDetailsModal(board, onSaved) {
    modalBackdrop.innerHTML = '';
    const nameIn = el('input', { type: 'text', className: 'wbs-input', value: board.name || '' });
    const descIn = el('input', { type: 'text', className: 'wbs-input', value: board.description || '', placeholder: t('hub.description') });
    const tagsIn = el('input', { type: 'text', className: 'wbs-input', value: (board.tags || []).join(', '), placeholder: 'strategy, sprint' });
    const wsSel = el(
      'select',
      { className: 'wbs-select', style: 'width:100%;' },
      [
        el('option', { value: '', text: t('hub.unassigned'), selected: !board.workspaceId }),
        ...workspaces.filter((w) => !w.archived).map((w) => el('option', { value: w.id, text: w.name, selected: board.workspaceId === w.id })),
      ]
    );
    const projSel = el('select', { className: 'wbs-select', style: 'width:100%;' });
    const folderSel = el('select', { className: 'wbs-select', style: 'width:100%;' });

    const populateProjects = (wsId, curProjId) => {
      projSel.innerHTML = '';
      projSel.appendChild(el('option', { value: '', text: t('hub.none'), selected: !curProjId }));
      const matching = projects.filter((p) => !p.archived && (!wsId || !p.workspaceId || p.workspaceId === wsId));
      for (const p of matching) {
        projSel.appendChild(el('option', { value: p.id, text: p.name, selected: curProjId === p.id }));
      }
      populateFolders(projSel.value, board.folderId);
    };

    const populateFolders = (projId, curFolderId) => {
      folderSel.innerHTML = '';
      folderSel.appendChild(el('option', { value: '', text: t('hub.none'), selected: !curFolderId }));
      const p = projects.find((i) => i.id === projId);
      for (const f of p?.folders || []) {
        folderSel.appendChild(el('option', { value: f.id, text: f.name, selected: curFolderId === f.id }));
      }
    };

    wsSel.addEventListener('change', () => populateProjects(wsSel.value, ''));
    projSel.addEventListener('change', () => populateFolders(projSel.value, ''));
    populateProjects(board.workspaceId || '', board.projectId || '');

    const pinChk = el('input', { type: 'checkbox', checked: Boolean(board.pinned) });

    const save = async () => {
      await saveBoard(userId, {
        ...board,
        name: nameIn.value.trim() || t('app.untitledBoard'),
        description: descIn.value.trim(),
        tags: tagsIn.value.split(',').map((s) => s.trim()).filter(Boolean),
        workspaceId: wsSel.value || null,
        projectId: projSel.value || null,
        folderId: folderSel.value || null,
        pinned: pinChk.checked,
      });
      await refreshData();
      closeModal();
      showToast(t('toasts.settingsSaved'));
      onSaved();
    };

    modalBackdrop.appendChild(
      el('div', { className: 'wbs-modal wbs-modal-sm' }, [
        el('div', { className: 'wbs-modal-header' }, [
          el('span', { className: 'wbs-modal-title', text: t('hub.editDetails') }),
          el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm', html: ICONS.close, onClick: closeModal }),
        ]),
        el('div', { className: 'wbs-modal-body wbs-form-stack' }, [
          el('label', { className: 'wbs-field' }, [el('span', { text: t('hub.name') }), nameIn]),
          el('label', { className: 'wbs-field' }, [el('span', { text: t('hub.description') }), descIn]),
          el('label', { className: 'wbs-field' }, [el('span', { text: t('hub.tags') }), tagsIn]),
          el('label', { className: 'wbs-field' }, [el('span', { text: t('hub.nav.workspaces') }), wsSel]),
          el('label', { className: 'wbs-field' }, [el('span', { text: t('hub.nav.projects') }), projSel]),
          el('label', { className: 'wbs-field' }, [el('span', { text: t('hub.folder') }), folderSel]),
          el('label', { className: 'wbs-check-row' }, [pinChk, el('span', { text: t('hub.pinToTop') })]),
        ]),
        el('div', { className: 'wbs-modal-footer' }, [
          el('button', { type: 'button', className: 'wbs-btn wbs-btn-outline', text: t('actions.cancel'), onClick: closeModal }),
          el('button', { type: 'button', className: 'wbs-btn wbs-btn-primary', text: t('actions.save'), onClick: save }),
        ]),
      ])
    );
    modalBackdrop.hidden = false;
    nameIn.focus();
  }

  function openWorkspaceModal(existing = null) {
    modalBackdrop.innerHTML = '';
    const nameIn = el('input', { type: 'text', className: 'wbs-input', value: existing?.name || '', placeholder: t('workspaces.namePlaceholder') });
    const descIn = el('input', { type: 'text', className: 'wbs-input', value: existing?.description || '', placeholder: t('hub.description') });
    let pickedColor = existing?.color || '#2563eb';
    const colorRow = el('div', { className: 'wbs-swatch-row' });
    const renderColors = () => {
      colorRow.innerHTML = '';
      for (const c of COLOR_CHOICES) {
        colorRow.appendChild(
          el('button', {
            type: 'button',
            className: `wbs-swatch${pickedColor === c ? ' is-selected' : ''}`,
            style: `background:${c}`,
            onClick: () => {
              pickedColor = c;
              renderColors();
            },
          })
        );
      }
    };
    renderColors();

    const save = async () => {
      await saveWorkspace(userId, {
        ...(existing || {}),
        name: nameIn.value.trim() || 'Workspace',
        description: descIn.value.trim(),
        color: pickedColor,
      });
      await refreshData();
      closeModal();
      renderSidebar();
      renderMain();
    };

    modalBackdrop.appendChild(
      el('div', { className: 'wbs-modal wbs-modal-sm' }, [
        el('div', { className: 'wbs-modal-header' }, [
          el('span', { className: 'wbs-modal-title', text: existing ? t('workspaces.edit') : t('workspaces.new') }),
          el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm', html: ICONS.close, onClick: closeModal }),
        ]),
        el('div', { className: 'wbs-modal-body wbs-form-stack' }, [
          el('label', { className: 'wbs-field' }, [el('span', { text: t('hub.name') }), nameIn]),
          el('label', { className: 'wbs-field' }, [el('span', { text: t('hub.description') }), descIn]),
          el('div', { className: 'wbs-field' }, [el('span', { text: t('workspaces.accentColor') }), colorRow]),
        ]),
        el('div', { className: 'wbs-modal-footer' }, [
          el('button', { type: 'button', className: 'wbs-btn wbs-btn-outline', text: t('actions.cancel'), onClick: closeModal }),
          el('button', { type: 'button', className: 'wbs-btn wbs-btn-primary', text: t('actions.save'), onClick: save }),
        ]),
      ])
    );
    modalBackdrop.hidden = false;
    nameIn.focus();
  }

  function openSafeDeleteWorkspaceModal(ws) {
    modalBackdrop.innerHTML = '';
    const affectedBoards = boards.filter((b) => b.workspaceId === ws.id).length;
    const otherWs = workspaces.filter((w) => w.id !== ws.id && !w.archived);
    const relocateSel = el(
      'select',
      { className: 'wbs-select', style: 'width:100%;' },
      [
        el('option', { value: '', text: t('workspaces.relocateUnassigned') }),
        ...otherWs.map((w) => el('option', { value: w.id, text: w.name })),
      ]
    );
    let trashToo = false;
    const trashChk = el('input', {
      type: 'checkbox',
      onChange: (e) => {
        trashToo = e.target.checked;
        relocateSel.disabled = trashToo;
      },
    });

    modalBackdrop.appendChild(
      el('div', { className: 'wbs-modal wbs-modal-sm' }, [
        el('div', { className: 'wbs-modal-header' }, [
          el('span', { className: 'wbs-modal-title', text: t('workspaces.deleteTitle') }),
          el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm', html: ICONS.close, onClick: closeModal }),
        ]),
        el('div', { className: 'wbs-modal-body wbs-form-stack' }, [
          el('p', { text: t('workspaces.deleteWarn', { name: ws.name, count: affectedBoards }) }),
          el('label', { className: 'wbs-field' }, [el('span', { text: t('workspaces.relocateTo') }), relocateSel]),
          el('label', { className: 'wbs-check-row' }, [trashChk, el('span', { text: t('workspaces.moveBoardsToTrash') })]),
        ]),
        el('div', { className: 'wbs-modal-footer' }, [
          el('button', { type: 'button', className: 'wbs-btn wbs-btn-outline', text: t('actions.cancel'), onClick: closeModal }),
          el('button', {
            type: 'button',
            className: 'wbs-btn wbs-btn-primary',
            style: 'background:var(--wbs-danger);color:#fff;',
            text: t('actions.confirm'),
            onClick: async () => {
              await deleteWorkspaceSafe(userId, ws.id, {
                relocateToWorkspaceId: relocateSel.value || null,
                deleteBoardsToo: trashToo,
              });
              if (activeWorkspaceId === ws.id) activeWorkspaceId = null;
              await refreshData();
              closeModal();
              renderSidebar();
              renderMain();
            },
          }),
        ]),
      ])
    );
    modalBackdrop.hidden = false;
  }

  function openProjectModal(existing = null, defaultWsId = null) {
    modalBackdrop.innerHTML = '';
    const nameIn = el('input', { type: 'text', className: 'wbs-input', value: existing?.name || '', placeholder: t('projects.namePlaceholder') });
    const descIn = el('input', { type: 'text', className: 'wbs-input', value: existing?.description || '', placeholder: t('hub.description') });
    const tagsIn = el('input', { type: 'text', className: 'wbs-input', value: (existing?.tags || []).join(', '), placeholder: 'q2, launch' });
    const extIn = el('input', { type: 'text', className: 'wbs-input', value: existing?.externalRef || '', placeholder: 'https://...' });
    const wsSel = el(
      'select',
      { className: 'wbs-select', style: 'width:100%;' },
      [
        el('option', { value: '', text: t('hub.unassigned') }),
        ...workspaces.filter((w) => !w.archived).map((w) => el('option', { value: w.id, text: w.name, selected: (existing?.workspaceId ?? defaultWsId) === w.id })),
      ]
    );
    const statusSel = el(
      'select',
      { className: 'wbs-select', style: 'width:100%;' },
      [
        ['active', t('projects.statusActive')],
        ['planning', t('projects.statusPlanning')],
        ['on_hold', t('projects.statusHold')],
        ['completed', t('projects.statusDone')],
      ].map(([v, l]) => el('option', { value: v, text: l, selected: (existing?.status || 'active') === v }))
    );

    const save = async () => {
      await saveProject(userId, {
        ...(existing || {}),
        name: nameIn.value.trim() || 'Project',
        description: descIn.value.trim(),
        workspaceId: wsSel.value || null,
        status: statusSel.value,
        tags: tagsIn.value.split(',').map((s) => s.trim()).filter(Boolean),
        externalRef: extIn.value.trim(),
      });
      await refreshData();
      closeModal();
      renderSidebar();
      renderMain();
    };

    modalBackdrop.appendChild(
      el('div', { className: 'wbs-modal wbs-modal-sm' }, [
        el('div', { className: 'wbs-modal-header' }, [
          el('span', { className: 'wbs-modal-title', text: existing ? t('projects.edit') : t('projects.new') }),
          el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm', html: ICONS.close, onClick: closeModal }),
        ]),
        el('div', { className: 'wbs-modal-body wbs-form-stack' }, [
          el('label', { className: 'wbs-field' }, [el('span', { text: t('hub.name') }), nameIn]),
          el('label', { className: 'wbs-field' }, [el('span', { text: t('hub.description') }), descIn]),
          el('label', { className: 'wbs-field' }, [el('span', { text: t('hub.nav.workspaces') }), wsSel]),
          el('label', { className: 'wbs-field' }, [el('span', { text: t('projects.status') }), statusSel]),
          el('label', { className: 'wbs-field' }, [el('span', { text: t('hub.tags') }), tagsIn]),
          el('label', { className: 'wbs-field' }, [el('span', { text: t('projects.externalRef') }), extIn]),
        ]),
        el('div', { className: 'wbs-modal-footer' }, [
          el('button', { type: 'button', className: 'wbs-btn wbs-btn-outline', text: t('actions.cancel'), onClick: closeModal }),
          el('button', { type: 'button', className: 'wbs-btn wbs-btn-primary', text: t('actions.save'), onClick: save }),
        ]),
      ])
    );
    modalBackdrop.hidden = false;
    nameIn.focus();
  }

  function openCollectionModal(existing = null) {
    modalBackdrop.innerHTML = '';
    const nameIn = el('input', { type: 'text', className: 'wbs-input', value: existing?.name || '', placeholder: t('collections.namePlaceholder') });
    const descIn = el('input', { type: 'text', className: 'wbs-input', value: existing?.description || '', placeholder: t('hub.description') });

    const save = async () => {
      await saveCollection(userId, {
        ...(existing || {}),
        name: nameIn.value.trim() || 'Collection',
        description: descIn.value.trim(),
      });
      await refreshData();
      closeModal();
      renderSidebar();
      renderMain();
    };

    modalBackdrop.appendChild(
      el('div', { className: 'wbs-modal wbs-modal-sm' }, [
        el('div', { className: 'wbs-modal-header' }, [
          el('span', { className: 'wbs-modal-title', text: existing ? t('collections.edit') : t('collections.new') }),
          el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm', html: ICONS.close, onClick: closeModal }),
        ]),
        el('div', { className: 'wbs-modal-body wbs-form-stack' }, [
          el('label', { className: 'wbs-field' }, [el('span', { text: t('hub.name') }), nameIn]),
          el('label', { className: 'wbs-field' }, [el('span', { text: t('hub.description') }), descIn]),
        ]),
        el('div', { className: 'wbs-modal-footer' }, [
          el('button', { type: 'button', className: 'wbs-btn wbs-btn-outline', text: t('actions.cancel'), onClick: closeModal }),
          el('button', { type: 'button', className: 'wbs-btn wbs-btn-primary', text: t('actions.save'), onClick: save }),
        ]),
      ])
    );
    modalBackdrop.hidden = false;
    nameIn.focus();
  }

  function openTemplatePreviewModal(tpl, { isPersonal = false } = {}) {
    modalBackdrop.innerHTML = '';
    const title = isPersonal ? tpl.name : getLocalizedTemplateName(tpl, lang);
    const desc = isPersonal ? tpl.description : getLocalizedTemplateDesc(tpl, lang);
    const elems = isPersonal ? tpl.elements || [] : getTemplateElements(tpl);
    const isFav = isPersonal ? Boolean(tpl.favorite) : (prefs.favoriteTemplateIds || []).includes(tpl.id);

    const previewCanvas = el('canvas', { className: 'wbs-tpl-preview-canvas', width: 720, height: 380 });
    renderElementsToCanvas(previewCanvas, elems, { theme: 'light', padding: 28 });

    const nameIn = el('input', { type: 'text', className: 'wbs-input', value: title });
    const wsSel = el(
      'select',
      { className: 'wbs-select', style: 'width:100%;' },
      [
        el('option', { value: '', text: t('hub.unassigned') }),
        ...workspaces.filter((w) => !w.archived).map((w) => el('option', { value: w.id, text: w.name, selected: prefs.defaultWorkspaceId === w.id })),
      ]
    );
    const projSel = el(
      'select',
      { className: 'wbs-select', style: 'width:100%;' },
      [
        el('option', { value: '', text: t('hub.none') }),
        ...projects.filter((p) => !p.archived).map((p) => el('option', { value: p.id, text: p.name })),
      ]
    );

    const favBtn = el('button', {
      type: 'button',
      className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
      html: isFav ? ICONS.starFill : ICONS.star,
      title: t('hub.favorite'),
      style: isFav ? 'color:#d97706;' : '',
      onClick: async () => {
        if (isPersonal) {
          await savePersonalTemplate(userId, { ...tpl, favorite: !tpl.favorite });
          await refreshData();
          openTemplatePreviewModal({ ...tpl, favorite: !tpl.favorite }, { isPersonal: true });
        } else {
          const cur = new Set(prefs.favoriteTemplateIds || []);
          if (cur.has(tpl.id)) cur.delete(tpl.id);
          else cur.add(tpl.id);
          prefs = await savePreferences(userId, { favoriteTemplateIds: Array.from(cur) });
          onPrefsChanged(prefs);
          openTemplatePreviewModal(tpl, { isPersonal: false });
        }
      },
    });

    const recordRecent = async () => {
      if (isPersonal) return;
      const next = [tpl.id, ...(prefs.recentTemplateIds || []).filter((id) => id !== tpl.id)].slice(0, 12);
      prefs = await savePreferences(userId, { recentTemplateIds: next });
      onPrefsChanged(prefs);
    };

    const modal = el('div', { className: 'wbs-modal wbs-modal-lg' }, [
      el('div', { className: 'wbs-modal-header' }, [
        el('div', {}, [
          el('div', { className: 'wbs-modal-title', text: title }),
          el('div', {
            className: 'wbs-modal-sub',
            text: `${isPersonal ? tpl.category : getLocalizedCategoryName(tpl.category, lang)} · ${t('boards.elementsCount', { count: elems.length })}`,
          }),
        ]),
        el('div', { className: 'wbs-row-gap' }, [
          favBtn,
          el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm', html: ICONS.close, onClick: closeModal }),
        ]),
      ]),
      el('div', { className: 'wbs-modal-body wbs-form-stack' }, [
        el('div', { className: 'wbs-tpl-preview-box' }, [previewCanvas]),
        desc ? el('p', { style: 'margin:0;font-size:13px;', text: desc }) : null,
        el('div', { className: 'wbs-grid-3' }, [
          el('label', { className: 'wbs-field' }, [el('span', { text: t('templates.boardName') }), nameIn]),
          el('label', { className: 'wbs-field' }, [el('span', { text: t('hub.nav.workspaces') }), wsSel]),
          el('label', { className: 'wbs-field' }, [el('span', { text: t('hub.nav.projects') }), projSel]),
        ]),
      ]),
      el('div', { className: 'wbs-modal-footer' }, [
        el('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-outline',
          text: t('templates.insertIntoCurrent'),
          onClick: async () => {
            const inst = isPersonal
              ? instantiateElements(elems, { group: false })
              : instantiateTemplate(tpl, { group: false });
            await recordRecent();
            closeModal();
            onInsertIntoBoard(inst, title);
          },
        }),
        el('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-primary',
          text: t('templates.createBoard'),
          onClick: async () => {
            const inst = isPersonal
              ? instantiateElements(elems, { group: false })
              : instantiateTemplate(tpl, { group: false });
            await recordRecent();
            closeModal();
            await createBlankBoard({
              name: nameIn.value.trim() || title,
              workspaceId: wsSel.value || null,
              projectId: projSel.value || null,
              elements: inst,
            });
          },
        }),
      ]),
    ]);
    modalBackdrop.appendChild(modal);
    modalBackdrop.hidden = false;
  }

  function openConfirmDialog(title, body, onConfirm) {
    modalBackdrop.innerHTML = '';
    modalBackdrop.appendChild(
      el('div', { className: 'wbs-modal wbs-modal-sm' }, [
        el('div', { className: 'wbs-modal-header' }, [
          el('span', { className: 'wbs-modal-title', text: title }),
          el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm', html: ICONS.close, onClick: closeModal }),
        ]),
        el('div', { className: 'wbs-modal-body', text: body }),
        el('div', { className: 'wbs-modal-footer' }, [
          el('button', { type: 'button', className: 'wbs-btn wbs-btn-outline', text: t('actions.cancel'), onClick: closeModal }),
          el('button', {
            type: 'button',
            className: 'wbs-btn wbs-btn-primary',
            style: 'background:var(--wbs-danger);color:#fff;',
            text: t('actions.confirm'),
            onClick: async () => {
              closeModal();
              await onConfirm();
            },
          }),
        ]),
      ])
    );
    modalBackdrop.hidden = false;
  }

  // ---------- IMPORT JSON HANDLER (with Conflict Resolution Modal) ----------
  jsonImportInput.addEventListener('change', async () => {
    const file = jsonImportInput.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const check = validateImportPayload(parsed);
      if (!check.valid) {
        showToast(check.error || t('toasts.importError'));
        return;
      }
      const conflicts = await analyzeImportConflicts(userId, parsed);
      const runImport = async (mode) => {
        const res = await applyImportPayload(userId, parsed, { conflictMode: mode });
        await refreshData();
        closeModal();
        showToast(t('backup.importSummary', { boards: res.boards, templates: res.personalTemplates }));
        renderSidebar();
        renderMain();
      };

      if (conflicts.hasDuplicates) {
        modalBackdrop.innerHTML = '';
        modalBackdrop.appendChild(
          el('div', { className: 'wbs-modal wbs-modal-sm' }, [
            el('div', { className: 'wbs-modal-header' }, [
              el('span', { className: 'wbs-modal-title', text: t('backup.duplicatesFoundTitle') }),
              el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm', html: ICONS.close, onClick: closeModal }),
            ]),
            el('div', { className: 'wbs-modal-body' }, [
              el('p', {
                style: 'margin:0;',
                text: t('backup.duplicatesFoundDesc', {
                  boards: conflicts.duplicateBoards,
                  workspaces: conflicts.duplicateWorkspaces,
                  templates: conflicts.duplicateTemplates,
                }),
              }),
            ]),
            el('div', { className: 'wbs-modal-footer' }, [
              el('button', { type: 'button', className: 'wbs-btn wbs-btn-outline', text: t('backup.modeSkip'), onClick: () => runImport('skip') }),
              el('button', { type: 'button', className: 'wbs-btn wbs-btn-outline wbs-btn-danger', text: t('backup.modeOverwrite'), onClick: () => runImport('overwrite') }),
              el('button', { type: 'button', className: 'wbs-btn wbs-btn-primary', text: t('backup.modeDuplicate'), onClick: () => runImport('duplicate') }),
            ]),
          ])
        );
        modalBackdrop.hidden = false;
      } else {
        await runImport('duplicate');
      }
    } catch {
      showToast(t('toasts.importError'));
    }
  });

  imageUploadInput.addEventListener('change', async () => {
    const file = imageUploadInput.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataURL(file);
      const { width, height } = await loadImgDims(dataUrl);
      await saveAsset(userId, { name: file.name, mimeType: file.type || 'image/png', dataUrl, width, height, size: file.size || dataUrl.length });
      await refreshData();
      showToast(t('toasts.assetSaved'));
      renderMain();
    } catch {
      showToast(t('toasts.imageError'));
    }
  });

  logoUploadInput.addEventListener('change', async () => {
    const file = logoUploadInput.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataURL(file);
      const { width, height } = await loadImgDims(dataUrl);
      await saveCustomLogo(userId, {
        name: file.name.replace(/\.[^.]+$/, '') || 'Custom Logo',
        mimeType: file.type || 'image/png',
        dataUrl,
        width,
        height,
      });
      await refreshData();
      showToast(t('icons.customLogoSaved'));
      if (section === 'brandIcons') renderMain();
    } catch {
      showToast(t('toasts.imageError'));
    }
  });

  // ---------- SECTION RENDERERS ----------
  async function renderMain() {
    resetThumbObserver();
    mainArea.innerHTML = '';

    if (section === 'home') renderHome();
    else if (section === 'boards') renderBoardsSection({ title: t('hub.nav.allBoards'), subset: boards.filter((b) => !b.archived), allowBulk: true });
    else if (section === 'recent') {
      const recent = [...boards.filter((b) => !b.archived)].sort((a, b) => (b.lastOpenedAt || b.updatedAt) - (a.lastOpenedAt || a.updatedAt)).slice(0, 20);
      renderBoardsSection({ title: t('hub.nav.recent'), subset: recent, allowBulk: false });
    } else if (section === 'favorites') {
      const favs = boards.filter((b) => !b.archived && (b.favorite || b.pinned));
      renderBoardsSection({ title: t('hub.nav.favorites'), subset: favs, allowBulk: false });
    } else if (section === 'workspaces') renderWorkspacesSection();
    else if (section === 'projects') renderProjectsSection();
    else if (section === 'collections') renderCollectionsSection();
    else if (section === 'templates') await renderTemplatesSection();
    else if (section === 'myTemplates') renderMyTemplatesSection();
    else if (section === 'widgetBuilder') renderWidgetBuilderSection();
    else if (section === 'businessComponents') renderBusinessComponentsSection();
    else if (section === 'brandIcons') renderBrandIconsSection();
    else if (section === 'assets') renderAssetsSection();
    else if (section === 'aiInterchange') renderHubAiInterchangeSection();
    else if (section === 'archive') renderArchiveSection();
    else if (section === 'trash') renderTrashSection();
    else if (section === 'settings') await renderHubSettingsSection();
    else if (section === 'backup') renderBackupSection();
  }

  // 1. HOME
  function renderHome() {
    const active = boards.filter((b) => !b.archived);
    const sortedRecent = [...active].sort((a, b) => (b.lastOpenedAt || b.updatedAt) - (a.lastOpenedAt || a.updatedAt));
    const continueBoard = sortedRecent[0] || null;
    const favorites = active.filter((b) => b.favorite || b.pinned).slice(0, 4);

    let globalQ = '';
    const searchInput = el('input', {
      type: 'search',
      className: 'wbs-input wbs-hub-search',
      placeholder: t('hub.globalSearchPlaceholder'),
      onInput: (e) => {
        globalQ = e.target.value;
        renderHomeSearchResults();
      },
    });
    const searchResultsWrap = el('div', { className: 'wbs-hub-search-results', hidden: true });

    const renderHomeSearchResults = async () => {
      const q = globalQ.trim().toLowerCase();
      if (!q) {
        searchResultsWrap.hidden = true;
        return;
      }
      searchResultsWrap.hidden = false;
      searchResultsWrap.innerHTML = '';
      const matchedBoards = active.filter((b) => b.name.toLowerCase().includes(q) || (b.tags || []).some((tg) => tg.toLowerCase().includes(q))).slice(0, 6);
      const matchedWs = workspaces.filter((w) => !w.archived && w.name.toLowerCase().includes(q)).slice(0, 4);
      const matchedWidgets = customWidgets.filter((w) => w.name.toLowerCase().includes(q) || (w.category || '').toLowerCase().includes(q)).slice(0, 4);
      const [allTpls, contentHits] = await Promise.all([
        loadAllBuiltInTemplates(),
        q.length >= 2 ? searchGlobalContent(userId, q, { limit: 16 }) : Promise.resolve([]),
      ]);
      const matchedTpls = allTpls.filter((tpl) => getLocalizedTemplateName(tpl, lang).toLowerCase().includes(q)).slice(0, 5);

      if (!matchedBoards.length && !matchedWs.length && !matchedTpls.length && !matchedWidgets.length && !contentHits.length) {
        searchResultsWrap.appendChild(el('div', { className: 'wbs-empty-inline', text: t('hub.noResults') }));
        return;
      }

      for (const b of matchedBoards) {
        searchResultsWrap.appendChild(
          el('button', { type: 'button', className: 'wbs-search-hit', onClick: () => onOpenBoard(b.id) }, [
            el('span', { text: b.name }),
            el('span', { className: 'wbs-search-hit-kind', text: t('boards.title') }),
          ])
        );
      }
      if (contentHits.length) {
        searchResultsWrap.appendChild(
          el('div', { className: 'wbs-search-section-lbl', text: t('search.contentMatches') })
        );
        for (const hit of contentHits) {
          searchResultsWrap.appendChild(
            el(
              'button',
              {
                type: 'button',
                className: 'wbs-search-hit wbs-search-hit-content',
                onClick: () => onOpenBoard(hit.boardId, { focusElementId: hit.elementId }),
              },
              [
                el('span', { className: 'wbs-search-hit-main' }, [
                  el('strong', { text: hit.title || hit.snippet }),
                  hit.snippet && hit.snippet !== hit.title
                    ? el('span', { className: 'wbs-search-hit-snippet', text: hit.snippet })
                    : null,
                ]),
                el('span', {
                  className: 'wbs-search-hit-kind',
                  text: `${hit.boardName} · ${hit.kind}`,
                }),
              ]
            )
          );
        }
      }
      for (const w of matchedWs) {
        searchResultsWrap.appendChild(
          el('button', { type: 'button', className: 'wbs-search-hit', onClick: () => navigate('workspaces', { workspaceId: w.id }) }, [
            el('span', { text: w.name }),
            el('span', { className: 'wbs-search-hit-kind', text: t('hub.nav.workspaces') }),
          ])
        );
      }
      for (const cw of matchedWidgets) {
        searchResultsWrap.appendChild(
          el('button', { type: 'button', className: 'wbs-search-hit', onClick: () => navigate('widgetBuilder') }, [
            el('span', { text: cw.name }),
            el('span', { className: 'wbs-search-hit-kind', text: t('hub.nav.widgetBuilder') }),
          ])
        );
      }
      for (const tpl of matchedTpls) {
        searchResultsWrap.appendChild(
          el('button', { type: 'button', className: 'wbs-search-hit', onClick: () => openTemplatePreviewModal(tpl) }, [
            el('span', { text: getLocalizedTemplateName(tpl, lang) }),
            el('span', { className: 'wbs-search-hit-kind', text: t('hub.nav.templates') }),
          ])
        );
      }
    };

    const page = el('div', { className: 'wbs-hub-page' }, [
      el('header', { className: 'wbs-hub-header' }, [
        el('div', {}, [
          el('h1', { className: 'wbs-hub-title', text: t('hub.title') }),
          el('p', { className: 'wbs-hub-subtitle', text: t('hub.subtitle') }),
        ]),
        el('div', { className: 'wbs-hub-header-actions' }, [
          searchInput,
          el('button', {
            type: 'button',
            className: 'wbs-btn wbs-btn-primary',
            onClick: () => createBlankBoard(),
          }, [el('span', { html: ICONS.plus }), el('span', { text: t('boards.newBoard') })]),
        ]),
      ]),
      searchResultsWrap,

      // Quick actions + Real metrics row
      el('section', { className: 'wbs-hub-quick-row' }, [
        el('button', { type: 'button', className: 'wbs-quick-tile', onClick: () => createBlankBoard() }, [
          el('span', { className: 'wbs-quick-icon', html: ICONS.plus }),
          el('span', { text: t('hub.quickBlankBoard') }),
        ]),
        el('button', { type: 'button', className: 'wbs-quick-tile', onClick: () => navigate('templates') }, [
          el('span', { className: 'wbs-quick-icon', html: ICONS.templates }),
          el('span', { text: t('hub.quickFromTemplate') }),
        ]),
        el('button', { type: 'button', className: 'wbs-quick-tile', onClick: () => openWorkspaceModal() }, [
          el('span', { className: 'wbs-quick-icon', html: ICONS.layers }),
          el('span', { text: t('workspaces.new') }),
        ]),
        el('button', { type: 'button', className: 'wbs-quick-tile', onClick: () => openProjectModal() }, [
          el('span', { className: 'wbs-quick-icon', html: ICONS.folder }),
          el('span', { text: t('projects.new') }),
        ]),
        el('button', {
          type: 'button',
          className: 'wbs-quick-tile',
          onClick: () => {
            jsonImportInput.value = '';
            jsonImportInput.click();
          },
        }, [
          el('span', { className: 'wbs-quick-icon', html: ICONS.upload }),
          el('span', { text: t('actions.importJson') }),
        ]),
      ]),

      // Live local metrics strip
      el('section', { className: 'wbs-hub-metrics' }, [
        el('div', { className: 'wbs-metric-box' }, [
          el('div', { className: 'wbs-metric-val', text: String(active.length) }),
          el('div', { className: 'wbs-metric-lbl', text: t('settings.statsBoards') }),
        ]),
        el('div', { className: 'wbs-metric-box' }, [
          el('div', { className: 'wbs-metric-val', text: String(workspaces.filter((w) => !w.archived).length) }),
          el('div', { className: 'wbs-metric-lbl', text: t('hub.nav.workspaces') }),
        ]),
        el('div', { className: 'wbs-metric-box' }, [
          el('div', { className: 'wbs-metric-val', text: String(projects.filter((p) => !p.archived).length) }),
          el('div', { className: 'wbs-metric-lbl', text: t('hub.nav.projects') }),
        ]),
        el('div', { className: 'wbs-metric-box' }, [
          el('div', { className: 'wbs-metric-val', text: '250' }),
          el('div', { className: 'wbs-metric-lbl', text: t('hub.nav.templates') }),
        ]),
      ]),

      // Continue Working
      continueBoard
        ? el('section', { className: 'wbs-hub-section' }, [
            el('div', { className: 'wbs-hub-section-head' }, [
              el('h2', { text: t('hub.continueWorking') }),
              el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm wbs-btn-outline', text: t('hub.openCanvas'), onClick: () => onOpenBoard(continueBoard.id) }),
            ]),
            el('div', { className: 'wbs-board-grid wbs-grid-featured' }, [
              renderBoardCard(continueBoard, { viewMode: 'grid', onChanged: () => { renderSidebar(); renderMain(); } }),
            ]),
          ])
        : null,

      // Recent Boards
      el('section', { className: 'wbs-hub-section' }, [
        el('div', { className: 'wbs-hub-section-head' }, [
          el('h2', { text: t('hub.nav.recent') }),
          el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm', text: t('hub.viewAll'), onClick: () => navigate('boards') }),
        ]),
        el(
          'div',
          { className: 'wbs-board-grid' },
          sortedRecent.slice(0, 6).map((b) => renderBoardCard(b, { viewMode: 'grid', onChanged: () => { renderSidebar(); renderMain(); } }))
        ),
      ]),

      // Favorites
      favorites.length
        ? el('section', { className: 'wbs-hub-section' }, [
            el('div', { className: 'wbs-hub-section-head' }, [
              el('h2', { text: t('hub.nav.favorites') }),
              el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm', text: t('hub.viewAll'), onClick: () => navigate('favorites') }),
            ]),
            el(
              'div',
              { className: 'wbs-board-grid' },
              favorites.map((b) => renderBoardCard(b, { viewMode: 'grid', onChanged: () => { renderSidebar(); renderMain(); } }))
            ),
          ])
        : null,

      // Popular Template Categories
      el('section', { className: 'wbs-hub-section' }, [
        el('div', { className: 'wbs-hub-section-head' }, [
          el('h2', { text: t('templates.popularCategories') }),
          el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm', text: t('hub.browseAll250'), onClick: () => navigate('templates', { tplCategory: 'all' }) }),
        ]),
        el(
          'div',
          { className: 'wbs-cat-grid' },
          TEMPLATE_CATEGORIES.slice(0, 6).map((cat) =>
            el(
              'button',
              {
                type: 'button',
                className: 'wbs-cat-card',
                onClick: () => navigate('templates', { tplCategory: cat.id }),
              },
              [
                el('div', { className: 'wbs-cat-card-top' }, [
                  el('span', { className: 'wbs-color-dot', style: `background:${cat.color}` }),
                  el('span', { className: 'wbs-cat-count', text: `${cat.count}` }),
                ]),
                el('div', { className: 'wbs-cat-title', text: cat.name[lang] || cat.name.en }),
                el('div', { className: 'wbs-cat-desc', text: cat.description[lang] || cat.description.en }),
              ]
            )
          )
        ),
      ]),
    ]);

    mainArea.appendChild(page);
  }

  // 2, 3, 4. ALL BOARDS / RECENT / FAVORITES
  function renderBoardsSection({ title, subset, allowBulk = false }) {
    const q = boardSearch.trim().toLowerCase();
    let filtered = subset.filter((b) => {
      if (boardFilterWs !== 'all' && (b.workspaceId || '') !== boardFilterWs) return false;
      if (boardFilterProj !== 'all' && (b.projectId || '') !== boardFilterProj) return false;
      if (boardFilterTag && !(b.tags || []).includes(boardFilterTag)) return false;
      if (q && !b.name.toLowerCase().includes(q) && !(b.description || '').toLowerCase().includes(q) && !(b.tags || []).some((tg) => tg.toLowerCase().includes(q))) {
        return false;
      }
      return true;
    });

    filtered = [...filtered].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      if (boardSort === 'name') return a.name.localeCompare(b.name);
      if (boardSort === 'created') return (b.createdAt || 0) - (a.createdAt || 0);
      if (boardSort === 'opened') return (b.lastOpenedAt || 0) - (a.lastOpenedAt || 0);
      if (boardSort === 'objects') return (b.elements?.length || 0) - (a.elements?.length || 0);
      return (b.updatedAt || 0) - (a.updatedAt || 0);
    });

    const allTags = Array.from(new Set(subset.flatMap((b) => b.tags || []))).sort();

    const controlsBar = el('div', { className: 'wbs-hub-controls' }, [
      el('input', {
        type: 'search',
        className: 'wbs-input',
        style: 'max-width:240px;',
        placeholder: t('boards.searchPlaceholder'),
        value: boardSearch,
        onInput: (e) => {
          boardSearch = e.target.value;
          renderMain();
        },
      }),
      el(
        'select',
        {
          className: 'wbs-select',
          onChange: (e) => {
            boardFilterWs = e.target.value;
            renderMain();
          },
        },
        [
          el('option', { value: 'all', text: t('hub.allWorkspaces'), selected: boardFilterWs === 'all' }),
          el('option', { value: '', text: t('hub.unassigned'), selected: boardFilterWs === '' }),
          ...workspaces.filter((w) => !w.archived).map((w) => el('option', { value: w.id, text: w.name, selected: boardFilterWs === w.id })),
        ]
      ),
      allTags.length
        ? el(
            'select',
            {
              className: 'wbs-select',
              onChange: (e) => {
                boardFilterTag = e.target.value;
                renderMain();
              },
            },
            [
              el('option', { value: '', text: t('hub.allTags'), selected: !boardFilterTag }),
              ...allTags.map((tg) => el('option', { value: tg, text: `#${tg}`, selected: boardFilterTag === tg })),
            ]
          )
        : null,
      el(
        'select',
        {
          className: 'wbs-select',
          onChange: (e) => {
            boardSort = e.target.value;
            renderMain();
          },
        },
        [
          ['updated', t('hub.sortUpdated')],
          ['opened', t('hub.sortOpened')],
          ['created', t('hub.sortCreated')],
          ['name', t('hub.sortName')],
          ['objects', t('hub.sortObjects')],
        ].map(([v, l]) => el('option', { value: v, text: l, selected: boardSort === v }))
      ),
      el(
        'div',
        { className: 'wbs-segmented' },
        [
          ['grid', t('hub.viewGrid')],
          ['list', t('hub.viewList')],
          ['compact', t('hub.viewCompact')],
        ].map(([v, l]) =>
          el('button', {
            type: 'button',
            className: `wbs-seg-btn${boardViewMode === v ? ' is-active' : ''}`,
            text: l,
            onClick: () => {
              boardViewMode = v;
              renderMain();
            },
          })
        )
      ),
    ]);

    const bulkBar =
      allowBulk && selectedBoardIds.size > 0
        ? el('div', { className: 'wbs-bulk-bar' }, [
            el('span', { text: t('hub.selectedCount', { count: selectedBoardIds.size }) }),
            el('div', { className: 'wbs-row-gap' }, [
              el('button', {
                type: 'button',
                className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
                text: t('hub.favorite'),
                onClick: async () => {
                  for (const id of selectedBoardIds) {
                    const b = boards.find((x) => x.id === id);
                    if (b) await saveBoard(userId, { ...b, favorite: true }, { touchUpdatedAt: false });
                  }
                  selectedBoardIds.clear();
                  await refreshData();
                  renderSidebar();
                  renderMain();
                },
              }),
              el('button', {
                type: 'button',
                className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
                text: t('boards.archive'),
                onClick: async () => {
                  for (const id of selectedBoardIds) {
                    const b = boards.find((x) => x.id === id);
                    if (b) await saveBoard(userId, { ...b, archived: true }, { touchUpdatedAt: false });
                  }
                  selectedBoardIds.clear();
                  await refreshData();
                  renderSidebar();
                  renderMain();
                },
              }),
              el('button', {
                type: 'button',
                className: 'wbs-btn wbs-btn-sm wbs-btn-outline wbs-btn-danger',
                text: t('hub.moveToTrash'),
                onClick: async () => {
                  for (const id of selectedBoardIds) await trashBoard(userId, id);
                  selectedBoardIds.clear();
                  await refreshData();
                  renderSidebar();
                  renderMain();
                },
              }),
              el('button', {
                type: 'button',
                className: 'wbs-btn wbs-btn-sm',
                text: t('actions.cancel'),
                onClick: () => {
                  selectedBoardIds.clear();
                  renderMain();
                },
              }),
            ]),
          ])
        : null;

    const listEl =
      filtered.length === 0
        ? el('div', { className: 'wbs-empty-state' }, [
            el('p', { text: t('boards.emptyActive') }),
            el('button', { type: 'button', className: 'wbs-btn wbs-btn-primary', text: t('boards.newBoard'), onClick: () => createBlankBoard() }),
          ])
        : el(
            'div',
            { className: boardViewMode === 'grid' ? 'wbs-board-grid' : 'wbs-board-table' },
            filtered.map((b) =>
              renderBoardCard(b, {
                viewMode: boardViewMode,
                selectable: allowBulk,
                onChanged: () => {
                  renderSidebar();
                  renderMain();
                },
              })
            )
          );

    mainArea.appendChild(
      el('div', { className: 'wbs-hub-page' }, [
        el('header', { className: 'wbs-hub-header' }, [
          el('h1', { className: 'wbs-hub-title', text: title }),
          el('button', { type: 'button', className: 'wbs-btn wbs-btn-primary', onClick: () => createBlankBoard() }, [
            el('span', { html: ICONS.plus }),
            el('span', { text: t('boards.newBoard') }),
          ]),
        ]),
        controlsBar,
        bulkBar,
        listEl,
      ])
    );
  }

  // 5. WORKSPACES
  function renderWorkspacesSection() {
    if (activeWorkspaceId) {
      const ws = workspaces.find((w) => w.id === activeWorkspaceId);
      if (!ws) {
        activeWorkspaceId = null;
        return renderWorkspacesSection();
      }
      const wsBoards = boards.filter((b) => !b.archived && b.workspaceId === ws.id);
      const wsProjects = projects.filter((p) => !p.archived && p.workspaceId === ws.id);

      mainArea.appendChild(
        el('div', { className: 'wbs-hub-page' }, [
          el('header', { className: 'wbs-hub-header' }, [
            el('div', {}, [
              el('button', {
                type: 'button',
                className: 'wbs-btn wbs-btn-sm',
                style: 'margin-bottom:4px;',
                text: `← ${t('hub.nav.workspaces')}`,
                onClick: () => navigate('workspaces', { workspaceId: null }),
              }),
              el('h1', { className: 'wbs-hub-title', text: ws.name }),
              ws.description ? el('p', { className: 'wbs-hub-subtitle', text: ws.description }) : null,
            ]),
            el('div', { className: 'wbs-row-gap' }, [
              el('button', { type: 'button', className: 'wbs-btn wbs-btn-outline', text: t('workspaces.exportBundle'), onClick: async () => {
                const bundle = await exportWorkspaceBundle(userId, ws.id);
                if (bundle) {
                  downloadJson(bundle, `workspace-${ws.name.toLowerCase().replace(/\s+/g, '-')}.json`);
                  showToast(t('toasts.exportedJson'));
                }
              }}),
              el('button', { type: 'button', className: 'wbs-btn wbs-btn-outline', text: t('projects.new'), onClick: () => openProjectModal(null, ws.id) }),
              el('button', { type: 'button', className: 'wbs-btn wbs-btn-primary', text: t('boards.newBoard'), onClick: () => createBlankBoard({ workspaceId: ws.id }) }),
            ]),
          ]),
          wsProjects.length
            ? el('section', { className: 'wbs-hub-section' }, [
                el('h2', { text: t('hub.nav.projects') }),
                el(
                  'div',
                  { className: 'wbs-entity-grid' },
                  wsProjects.map((p) =>
                    el('div', { className: 'wbs-entity-card', onClick: () => navigate('projects', { projectId: p.id }) }, [
                      el('div', { className: 'wbs-entity-title', text: p.name }),
                      el('div', { className: 'wbs-entity-meta', text: `${p.status} · ${boards.filter((b) => !b.archived && b.projectId === p.id).length} ${t('hub.boardsUnit')}` }),
                    ])
                  )
                ),
              ])
            : null,
          el('section', { className: 'wbs-hub-section' }, [
            el('h2', { text: `${t('boards.title')} (${wsBoards.length})` }),
            wsBoards.length
              ? el('div', { className: 'wbs-board-grid' }, wsBoards.map((b) => renderBoardCard(b, { onChanged: () => { renderSidebar(); renderMain(); } })))
              : el('div', { className: 'wbs-empty-inline', text: t('boards.emptyActive') }),
          ]),
        ])
      );
      return;
    }

    const activeWs = workspaces.filter((w) => !w.archived);
    mainArea.appendChild(
      el('div', { className: 'wbs-hub-page' }, [
        el('header', { className: 'wbs-hub-header' }, [
          el('div', {}, [
            el('h1', { className: 'wbs-hub-title', text: t('hub.nav.workspaces') }),
            el('p', { className: 'wbs-hub-subtitle', text: t('workspaces.subtitle') }),
          ]),
          el('button', { type: 'button', className: 'wbs-btn wbs-btn-primary', onClick: () => openWorkspaceModal() }, [
            el('span', { html: ICONS.plus }),
            el('span', { text: t('workspaces.new') }),
          ]),
        ]),
        activeWs.length === 0
          ? el('div', { className: 'wbs-empty-state' }, [
              el('p', { text: t('workspaces.empty') }),
              el('button', { type: 'button', className: 'wbs-btn wbs-btn-primary', text: t('workspaces.new'), onClick: () => openWorkspaceModal() }),
            ])
          : el(
              'div',
              { className: 'wbs-entity-grid' },
              activeWs.map((ws) => {
                const countB = boards.filter((b) => !b.archived && b.workspaceId === ws.id).length;
                const countP = projects.filter((p) => !p.archived && p.workspaceId === ws.id).length;
                return el('article', { className: 'wbs-entity-card', onClick: () => navigate('workspaces', { workspaceId: ws.id }) }, [
                  el('div', { className: 'wbs-entity-head' }, [
                    el('div', { className: 'wbs-row-gap' }, [
                      el('span', { className: 'wbs-color-dot-lg', style: `background:${ws.color || '#171717'}` }),
                      el('span', { className: 'wbs-entity-title', text: ws.name }),
                    ]),
                    el('div', { className: 'wbs-card-actions' }, [
                      el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm', html: ICONS.edit, title: t('workspaces.edit'), onClick: (e) => { e.stopPropagation(); openWorkspaceModal(ws); } }),
                      el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm', html: ICONS.copy, title: t('boards.duplicate'), onClick: async (e) => { e.stopPropagation(); await duplicateWorkspace(userId, ws.id, t('boards.copySuffix')); await refreshData(); renderSidebar(); renderMain(); } }),
                      el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm', html: ICONS.archive, title: t('boards.archive'), onClick: async (e) => { e.stopPropagation(); await saveWorkspace(userId, { ...ws, archived: true }); await refreshData(); renderSidebar(); renderMain(); } }),
                      el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm wbs-btn-danger', html: ICONS.trash, title: t('actions.delete'), onClick: (e) => { e.stopPropagation(); openSafeDeleteWorkspaceModal(ws); } }),
                    ]),
                  ]),
                  ws.description ? el('div', { className: 'wbs-entity-desc', text: ws.description }) : null,
                  el('div', { className: 'wbs-entity-meta', text: `${countB} ${t('hub.boardsUnit')} · ${countP} ${t('hub.projectsUnit')}` }),
                ]);
              })
            ),
      ])
    );
  }

  // 6. PROJECTS (with Folders inside Projects)
  function renderProjectsSection() {
    if (activeProjectId) {
      const proj = projects.find((p) => p.id === activeProjectId);
      if (!proj) {
        activeProjectId = null;
        return renderProjectsSection();
      }
      const pBoards = boards.filter((b) => !b.archived && b.projectId === proj.id && (!activeFolderId || b.folderId === activeFolderId));
      const folders = proj.folders || [];

      const addFolderPrompt = () => {
        modalBackdrop.innerHTML = '';
        const fnIn = el('input', { type: 'text', className: 'wbs-input', placeholder: t('projects.folderNamePlaceholder') });
        const submit = async () => {
          const name = fnIn.value.trim();
          if (!name) return;
          const nextFolders = [...folders, { id: generateId('fld'), name }];
          await saveProject(userId, { ...proj, folders: nextFolders });
          await refreshData();
          closeModal();
          renderMain();
        };
        modalBackdrop.appendChild(
          el('div', { className: 'wbs-modal wbs-modal-sm' }, [
            el('div', { className: 'wbs-modal-header' }, [
              el('span', { className: 'wbs-modal-title', text: t('projects.newFolder') }),
              el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm', html: ICONS.close, onClick: closeModal }),
            ]),
            el('div', { className: 'wbs-modal-body' }, [fnIn]),
            el('div', { className: 'wbs-modal-footer' }, [
              el('button', { type: 'button', className: 'wbs-btn wbs-btn-outline', text: t('actions.cancel'), onClick: closeModal }),
              el('button', { type: 'button', className: 'wbs-btn wbs-btn-primary', text: t('actions.save'), onClick: submit }),
            ]),
          ])
        );
        modalBackdrop.hidden = false;
        fnIn.focus();
      };

      mainArea.appendChild(
        el('div', { className: 'wbs-hub-page' }, [
          el('header', { className: 'wbs-hub-header' }, [
            el('div', {}, [
              el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm', text: `← ${t('hub.nav.projects')}`, onClick: () => navigate('projects', { projectId: null, folderId: null }) }),
              el('h1', { className: 'wbs-hub-title', text: proj.name }),
              proj.description ? el('p', { className: 'wbs-hub-subtitle', text: proj.description }) : null,
            ]),
            el('div', { className: 'wbs-row-gap' }, [
              el('button', { type: 'button', className: 'wbs-btn wbs-btn-outline', text: t('projects.newFolder'), onClick: addFolderPrompt }),
              el('button', { type: 'button', className: 'wbs-btn wbs-btn-primary', text: t('boards.newBoard'), onClick: () => createBlankBoard({ workspaceId: proj.workspaceId, projectId: proj.id, folderId: activeFolderId }) }),
            ]),
          ]),
          el('div', { className: 'wbs-folder-bar' }, [
            el('button', { type: 'button', className: `wbs-btn wbs-btn-sm wbs-btn-outline${!activeFolderId ? ' is-active' : ''}`, text: t('hub.allFolders'), onClick: () => { activeFolderId = null; renderMain(); } }),
            ...folders.map((f) =>
              el('div', { className: 'wbs-folder-chip' }, [
                el('button', { type: 'button', className: `wbs-btn wbs-btn-sm wbs-btn-outline${activeFolderId === f.id ? ' is-active' : ''}`, text: f.name, onClick: () => { activeFolderId = f.id; renderMain(); } }),
                el('button', {
                  type: 'button',
                  className: 'wbs-btn wbs-btn-sm wbs-btn-danger',
                  html: ICONS.close,
                  title: t('actions.delete'),
                  onClick: async () => {
                    await removeProjectFolderSafe(userId, proj.id, f.id, { relocateToFolderId: null });
                    if (activeFolderId === f.id) activeFolderId = null;
                    await refreshData();
                    renderMain();
                  },
                }),
              ])
            ),
          ]),
          pBoards.length
            ? el('div', { className: 'wbs-board-grid' }, pBoards.map((b) => renderBoardCard(b, { onChanged: () => { renderSidebar(); renderMain(); } })))
            : el('div', { className: 'wbs-empty-inline', text: t('boards.emptyActive') }),
        ])
      );
      return;
    }

    const activeProj = projects.filter((p) => !p.archived);
    mainArea.appendChild(
      el('div', { className: 'wbs-hub-page' }, [
        el('header', { className: 'wbs-hub-header' }, [
          el('div', {}, [
            el('h1', { className: 'wbs-hub-title', text: t('hub.nav.projects') }),
            el('p', { className: 'wbs-hub-subtitle', text: t('projects.subtitle') }),
          ]),
          el('button', { type: 'button', className: 'wbs-btn wbs-btn-primary', onClick: () => openProjectModal() }, [
            el('span', { html: ICONS.plus }),
            el('span', { text: t('projects.new') }),
          ]),
        ]),
        activeProj.length === 0
          ? el('div', { className: 'wbs-empty-state' }, [
              el('p', { text: t('projects.empty') }),
              el('button', { type: 'button', className: 'wbs-btn wbs-btn-primary', text: t('projects.new'), onClick: () => openProjectModal() }),
            ])
          : el(
              'div',
              { className: 'wbs-entity-grid' },
              activeProj.map((p) => {
                const ws = workspaces.find((w) => w.id === p.workspaceId);
                const countB = boards.filter((b) => !b.archived && b.projectId === p.id).length;
                return el('article', { className: 'wbs-entity-card', onClick: () => navigate('projects', { projectId: p.id, folderId: null }) }, [
                  el('div', { className: 'wbs-entity-head' }, [
                    el('span', { className: 'wbs-entity-title', text: p.name }),
                    el('div', { className: 'wbs-card-actions' }, [
                      el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm', html: ICONS.edit, onClick: (e) => { e.stopPropagation(); openProjectModal(p); } }),
                      el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm', html: ICONS.archive, onClick: async (e) => { e.stopPropagation(); await saveProject(userId, { ...p, archived: true }); await refreshData(); renderSidebar(); renderMain(); } }),
                      el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm wbs-btn-danger', html: ICONS.trash, onClick: (e) => { e.stopPropagation(); openConfirmDialog(t('actions.delete'), t('projects.confirmDelete'), async () => { await deleteProjectSafe(userId, p.id, { relocateToProjectId: null }); await refreshData(); renderSidebar(); renderMain(); }); } }),
                    ]),
                  ]),
                  p.description ? el('div', { className: 'wbs-entity-desc', text: p.description }) : null,
                  el('div', { className: 'wbs-entity-meta', text: [ws?.name, p.status, `${countB} ${t('hub.boardsUnit')}`, `${(p.folders || []).length} ${t('hub.foldersUnit')}`].filter(Boolean).join(' · ') }),
                ]);
              })
            ),
      ])
    );
  }

  // 7. COLLECTIONS (Non-duplicating Board & Template references)
  function renderCollectionsSection() {
    if (activeCollectionId) {
      const col = collections.find((c) => c.id === activeCollectionId);
      if (!col) {
        activeCollectionId = null;
        return renderCollectionsSection();
      }
      const refBoards = boards.filter((b) => !b.archived && (col.boardIds || []).includes(b.id));
      const availableBoards = boards.filter((b) => !b.archived && !(col.boardIds || []).includes(b.id));

      const addBoardSel = el('select', { className: 'wbs-select' }, [
        el('option', { value: '', text: t('collections.addBoardPlaceholder') }),
        ...availableBoards.map((b) => el('option', { value: b.id, text: b.name })),
      ]);
      addBoardSel.addEventListener('change', async () => {
        if (!addBoardSel.value) return;
        await saveCollection(userId, { ...col, boardIds: [...(col.boardIds || []), addBoardSel.value] });
        await refreshData();
        renderMain();
      });

      mainArea.appendChild(
        el('div', { className: 'wbs-hub-page' }, [
          el('header', { className: 'wbs-hub-header' }, [
            el('div', {}, [
              el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm', text: `← ${t('hub.nav.collections')}`, onClick: () => navigate('collections', { collectionId: null }) }),
              el('h1', { className: 'wbs-hub-title', text: col.name }),
              col.description ? el('p', { className: 'wbs-hub-subtitle', text: col.description }) : null,
            ]),
            addBoardSel,
          ]),
          refBoards.length
            ? el(
                'div',
                { className: 'wbs-board-grid' },
                refBoards.map((b) =>
                  el('div', { className: 'wbs-col-board-wrap' }, [
                    renderBoardCard(b, { onChanged: () => renderMain() }),
                    el('button', {
                      type: 'button',
                      className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
                      style: 'margin-top:6px;width:100%;',
                      text: t('collections.removeRef'),
                      onClick: async () => {
                        await saveCollection(userId, { ...col, boardIds: (col.boardIds || []).filter((id) => id !== b.id) });
                        await refreshData();
                        renderMain();
                      },
                    }),
                  ])
                )
              )
            : el('div', { className: 'wbs-empty-inline', text: t('collections.emptyItems') }),
        ])
      );
      return;
    }

    mainArea.appendChild(
      el('div', { className: 'wbs-hub-page' }, [
        el('header', { className: 'wbs-hub-header' }, [
          el('div', {}, [
            el('h1', { className: 'wbs-hub-title', text: t('hub.nav.collections') }),
            el('p', { className: 'wbs-hub-subtitle', text: t('collections.subtitle') }),
          ]),
          el('button', { type: 'button', className: 'wbs-btn wbs-btn-primary', onClick: () => openCollectionModal() }, [
            el('span', { html: ICONS.plus }),
            el('span', { text: t('collections.new') }),
          ]),
        ]),
        collections.length === 0
          ? el('div', { className: 'wbs-empty-state' }, [
              el('p', { text: t('collections.empty') }),
              el('button', { type: 'button', className: 'wbs-btn wbs-btn-primary', text: t('collections.new'), onClick: () => openCollectionModal() }),
            ])
          : el(
              'div',
              { className: 'wbs-entity-grid' },
              collections.map((c) =>
                el('article', { className: 'wbs-entity-card', onClick: () => navigate('collections', { collectionId: c.id }) }, [
                  el('div', { className: 'wbs-entity-head' }, [
                    el('span', { className: 'wbs-entity-title', text: c.name }),
                    el('div', { className: 'wbs-card-actions' }, [
                      el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm', html: ICONS.edit, onClick: (e) => { e.stopPropagation(); openCollectionModal(c); } }),
                      el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm wbs-btn-danger', html: ICONS.trash, onClick: async (e) => { e.stopPropagation(); await deleteCollection(userId, c.id); await refreshData(); renderSidebar(); renderMain(); } }),
                    ]),
                  ]),
                  c.description ? el('div', { className: 'wbs-entity-desc', text: c.description }) : null,
                  el('div', { className: 'wbs-entity-meta', text: `${(c.boardIds || []).length} ${t('hub.boardsUnit')}` }),
                ])
              )
            ),
      ])
    );
  }

  // 8. TEMPLATES GALLERY (250 Built-In Templates)
  async function renderTemplatesSection() {
    const page = el('div', { className: 'wbs-hub-page' });
    const searchIn = el('input', {
      type: 'search',
      className: 'wbs-input',
      style: 'max-width:300px;',
      placeholder: t('templates.searchPlaceholder'),
      value: tplSearch,
      onInput: (e) => {
        tplSearch = e.target.value;
        clearTimeout(tplSearchTimer);
        tplSearchTimer = setTimeout(() => renderTemplatesGrid(), 140);
      },
    });

    const catRow = el('div', { className: 'wbs-tpl-cat-row' });
    const specialCats = [
      ['featured', t('templates.featured')],
      ['all', `${t('templates.allCategories')} (250)`],
      ['recent', t('templates.recentlyUsed')],
      ['favorites', t('hub.nav.favorites')],
    ];

    const renderCatRow = () => {
      catRow.innerHTML = '';
      for (const [id, lbl] of specialCats) {
        catRow.appendChild(
          el('button', {
            type: 'button',
            className: `wbs-btn wbs-btn-sm wbs-btn-outline${tplCategory === id ? ' is-active' : ''}`,
            text: lbl,
            onClick: () => {
              tplCategory = id;
              renderCatRow();
              renderTemplatesGrid();
            },
          })
        );
      }
      for (const c of TEMPLATE_CATEGORIES) {
        catRow.appendChild(
          el('button', {
            type: 'button',
            className: `wbs-btn wbs-btn-sm wbs-btn-outline${tplCategory === c.id ? ' is-active' : ''}`,
            text: `${c.name[lang] || c.name.en} (${c.count})`,
            onClick: () => {
              tplCategory = c.id;
              renderCatRow();
              renderTemplatesGrid();
            },
          })
        );
      }
    };

    const gridWrap = el('div', { className: 'wbs-tpl-grid-wrap' });

    const renderTemplatesGrid = async () => {
      resetThumbObserver();
      gridWrap.innerHTML = '';
      const q = tplSearch.trim().toLowerCase();

      let list = [];
      if (q || tplCategory === 'all' || tplCategory === 'featured' || tplCategory === 'recent' || tplCategory === 'favorites') {
        list = await loadAllBuiltInTemplates();
      } else {
        list = await loadCategoryTemplates(tplCategory);
      }

      if (q) {
        list = list.filter((tpl) => {
          const n = getLocalizedTemplateName(tpl, lang).toLowerCase();
          const d = getLocalizedTemplateDesc(tpl, lang).toLowerCase();
          return n.includes(q) || d.includes(q) || (tpl.tags || []).some((tg) => tg.toLowerCase().includes(q));
        });
      } else if (tplCategory === 'featured') {
        list = list.filter((tpl) => tpl.featured);
      } else if (tplCategory === 'recent') {
        const map = new Map(list.map((tpl) => [tpl.id, tpl]));
        list = (prefs.recentTemplateIds || []).map((id) => map.get(id)).filter(Boolean);
      } else if (tplCategory === 'favorites') {
        const favSet = new Set(prefs.favoriteTemplateIds || []);
        list = list.filter((tpl) => favSet.has(tpl.id));
      }

      if (!list.length) {
        gridWrap.appendChild(el('div', { className: 'wbs-empty-inline', text: t('hub.noResults') }));
        return;
      }

      const containerEl = el('div', { className: tplViewMode === 'grid' ? 'wbs-board-grid' : 'wbs-board-table' });
      const favSet = new Set(prefs.favoriteTemplateIds || []);

      for (const tpl of list) {
        const title = getLocalizedTemplateName(tpl, lang);
        const desc = getLocalizedTemplateDesc(tpl, lang);
        const catLbl = getLocalizedCategoryName(tpl.category, lang);
        const isFav = favSet.has(tpl.id);

        if (tplViewMode === 'list') {
          containerEl.appendChild(
            el('div', { className: 'wbs-board-row', onClick: () => openTemplatePreviewModal(tpl) }, [
              el('div', { className: 'wbs-board-row-main' }, [
                el('div', { className: 'wbs-board-row-title', text: title }),
                el('div', { className: 'wbs-board-row-meta', text: `${catLbl} · ${desc}` }),
              ]),
              el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm wbs-btn-primary', text: t('templates.use'), onClick: (e) => { e.stopPropagation(); openTemplatePreviewModal(tpl); } }),
            ])
          );
          continue;
        }

        const thumbCanvas = el('canvas', { className: 'wbs-card-thumb', width: 380, height: 210 });
        thumbObserver.observe(thumbCanvas, { elements: getTemplateElements(tpl), theme: 'light', background: 'dots', padding: 20 });

        containerEl.appendChild(
          el('article', { className: 'wbs-board-card', onClick: () => openTemplatePreviewModal(tpl) }, [
            el('div', { className: 'wbs-card-thumb-wrap' }, [thumbCanvas]),
            el('div', { className: 'wbs-card-body' }, [
              el('div', { className: 'wbs-card-head' }, [
                el('div', { className: 'wbs-card-title', text: title, title }),
                el('button', {
                  type: 'button',
                  className: 'wbs-btn wbs-btn-sm',
                  html: isFav ? ICONS.starFill : ICONS.star,
                  style: isFav ? 'color:#d97706;' : '',
                  onClick: async (e) => {
                    e.stopPropagation();
                    const next = new Set(prefs.favoriteTemplateIds || []);
                    if (next.has(tpl.id)) next.delete(tpl.id);
                    else next.add(tpl.id);
                    prefs = await savePreferences(userId, { favoriteTemplateIds: Array.from(next) });
                    onPrefsChanged(prefs);
                    renderTemplatesGrid();
                  },
                }),
              ]),
              el('div', { className: 'wbs-card-meta', text: catLbl }),
              el('div', { className: 'wbs-card-desc', text: desc }),
            ]),
          ])
        );
      }

      gridWrap.appendChild(containerEl);
    };

    page.append(
      el('header', { className: 'wbs-hub-header' }, [
        el('div', {}, [
          el('h1', { className: 'wbs-hub-title', text: t('templates.galleryTitle') }),
          el('p', { className: 'wbs-hub-subtitle', text: t('templates.gallerySubtitle') }),
        ]),
        el('div', { className: 'wbs-row-gap' }, [
          searchIn,
          el('div', { className: 'wbs-segmented' }, [
            el('button', { type: 'button', className: `wbs-seg-btn${tplViewMode === 'grid' ? ' is-active' : ''}`, text: t('hub.viewGrid'), onClick: () => { tplViewMode = 'grid'; renderMain(); } }),
            el('button', { type: 'button', className: `wbs-seg-btn${tplViewMode === 'list' ? ' is-active' : ''}`, text: t('hub.viewList'), onClick: () => { tplViewMode = 'list'; renderMain(); } }),
          ]),
        ]),
      ]),
      catRow,
      gridWrap
    );

    mainArea.appendChild(page);
    renderCatRow();
    await renderTemplatesGrid();
  }

  // 9. MY TEMPLATES (Personal templates isolated from built-ins)
  function renderMyTemplatesSection() {
    mainArea.appendChild(
      el('div', { className: 'wbs-hub-page' }, [
        el('header', { className: 'wbs-hub-header' }, [
          el('div', {}, [
            el('h1', { className: 'wbs-hub-title', text: t('hub.nav.myTemplates') }),
            el('p', { className: 'wbs-hub-subtitle', text: t('templates.personalSubtitle') }),
          ]),
          el('div', { className: 'wbs-row-gap' }, [
            el('button', {
              type: 'button',
              className: 'wbs-btn wbs-btn-outline',
              text: t('templates.importTemplate'),
              onClick: () => {
                jsonImportInput.value = '';
                jsonImportInput.click();
              },
            }),
          ]),
        ]),
        personalTemplates.length === 0
          ? el('div', { className: 'wbs-empty-state' }, [el('p', { text: t('templates.emptyPersonal') })])
          : el(
              'div',
              { className: 'wbs-board-grid' },
              personalTemplates.map((pt) => {
                const thumbCanvas = el('canvas', { className: 'wbs-card-thumb', width: 380, height: 210 });
                thumbObserver.observe(thumbCanvas, { elements: pt.elements || [], theme: pt.settings?.theme || 'light' });
                return el('article', { className: 'wbs-board-card', onClick: () => openTemplatePreviewModal(pt, { isPersonal: true }) }, [
                  el('div', { className: 'wbs-card-thumb-wrap' }, [thumbCanvas]),
                  el('div', { className: 'wbs-card-body' }, [
                    el('div', { className: 'wbs-card-head' }, [
                      el('div', { className: 'wbs-card-title', text: pt.name }),
                      el('div', { className: 'wbs-card-actions' }, [
                        el('button', {
                          type: 'button',
                          className: 'wbs-btn wbs-btn-sm',
                          html: ICONS.backup,
                          title: t('actions.exportJson'),
                          onClick: (e) => {
                            e.stopPropagation();
                            downloadJson({ format: 'whiteboard-studio-template', version: 2, template: pt }, `${pt.name.toLowerCase().replace(/\s+/g, '-')}.template.json`);
                          },
                        }),
                        el('button', {
                          type: 'button',
                          className: 'wbs-btn wbs-btn-sm',
                          html: ICONS.copy,
                          title: t('boards.duplicate'),
                          onClick: async (e) => {
                            e.stopPropagation();
                            await savePersonalTemplate(userId, { ...pt, id: generateId('ptpl'), name: `${pt.name} (${t('boards.copySuffix')})` });
                            await refreshData();
                            renderSidebar();
                            renderMain();
                          },
                        }),
                        el('button', {
                          type: 'button',
                          className: 'wbs-btn wbs-btn-sm wbs-btn-danger',
                          html: ICONS.trash,
                          onClick: async (e) => {
                            e.stopPropagation();
                            await deletePersonalTemplate(userId, pt.id);
                            await refreshData();
                            renderSidebar();
                            renderMain();
                          },
                        }),
                      ]),
                    ]),
                    el('div', { className: 'wbs-card-meta', text: `${pt.category} · ${t('boards.elementsCount', { count: pt.elements?.length || 0 })}` }),
                  ]),
                ]);
              })
            ),
      ])
    );
  }

  // 10. ASSET LIBRARY (Built-in Editable Kits + User Saved Groups + Uploaded Images)
  function renderAssetsSection() {
    const q = assetSearch.trim().toLowerCase();
    const page = el('div', { className: 'wbs-hub-page' }, [
      el('header', { className: 'wbs-hub-header' }, [
        el('div', {}, [
          el('h1', { className: 'wbs-hub-title', text: t('hub.nav.assets') }),
          el('p', { className: 'wbs-hub-subtitle', text: t('assets.subtitle') }),
        ]),
        el('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-primary',
          onClick: () => {
            imageUploadInput.value = '';
            imageUploadInput.click();
          },
        }, [el('span', { html: ICONS.upload }), el('span', { text: t('assets.uploadImage') })]),
      ]),
      el('div', { className: 'wbs-hub-controls' }, [
        el('div', { className: 'wbs-segmented' }, [
          ['builtin', `${t('assets.builtinKits')} (${BUILTIN_ASSETS.length})`],
          ['custom', `${t('assets.savedGroups')} (${customAssets.length})`],
          ['images', `${t('assets.uploadedImages')} (${imageAssets.length})`],
        ].map(([id, lbl]) =>
          el('button', { type: 'button', className: `wbs-seg-btn${assetTab === id ? ' is-active' : ''}`, text: lbl, onClick: () => { assetTab = id; renderMain(); } })
        )),
        el('input', {
          type: 'search',
          className: 'wbs-input',
          style: 'max-width:240px;',
          placeholder: t('assets.searchPlaceholder'),
          value: assetSearch,
          onInput: (e) => {
            assetSearch = e.target.value;
            renderMain();
          },
        }),
        assetTab === 'builtin'
          ? el(
              'select',
              { className: 'wbs-select', onChange: (e) => { assetCat = e.target.value; renderMain(); } },
              ASSET_CATEGORIES.map((c) => el('option', { value: c.id, text: c.name[lang] || c.name.en, selected: assetCat === c.id }))
            )
          : null,
      ]),
    ]);

    if (assetTab === 'builtin') {
      const items = BUILTIN_ASSETS.filter((a) => {
        if (assetCat !== 'all' && a.category !== assetCat) return false;
        if (!q) return true;
        return (a.name[lang] || a.name.en).toLowerCase().includes(q) || (a.tags || []).some((tg) => tg.includes(q));
      });
      page.appendChild(
        el(
          'div',
          { className: 'wbs-board-grid' },
          items.map((a) => {
            const title = a.name[lang] || a.name.en;
            const thumb = el('canvas', { className: 'wbs-card-thumb', width: 360, height: 190 });
            thumbObserver.observe(thumb, { elements: a.elements, theme: 'light', padding: 18 });
            return el('article', { className: 'wbs-board-card' }, [
              el('div', { className: 'wbs-card-thumb-wrap' }, [thumb]),
              el('div', { className: 'wbs-card-body' }, [
                el('div', { className: 'wbs-card-title', text: title }),
                el('div', { className: 'wbs-card-meta', text: (a.tags || []).map((tg) => `#${tg}`).join(' ') }),
                el('button', {
                  type: 'button',
                  className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
                  style: 'margin-top:8px;width:100%;',
                  text: t('templates.insertIntoCurrent'),
                  onClick: () => onInsertIntoBoard(instantiateAsset(a), title),
                }),
              ]),
            ]);
          })
        )
      );
    } else if (assetTab === 'custom') {
      const items = customAssets.filter((c) => !q || c.name.toLowerCase().includes(q));
      page.appendChild(
        items.length === 0
          ? el('div', { className: 'wbs-empty-state' }, [el('p', { text: t('assets.emptyCustom') })])
          : el(
              'div',
              { className: 'wbs-board-grid' },
              items.map((c) => {
                const thumb = el('canvas', { className: 'wbs-card-thumb', width: 360, height: 190 });
                thumbObserver.observe(thumb, { elements: c.elements || [], theme: 'light', padding: 18 });
                return el('article', { className: 'wbs-board-card' }, [
                  el('div', { className: 'wbs-card-thumb-wrap' }, [thumb]),
                  el('div', { className: 'wbs-card-body' }, [
                    el('div', { className: 'wbs-card-head' }, [
                      el('div', { className: 'wbs-card-title', text: c.name }),
                      el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm wbs-btn-danger', html: ICONS.trash, onClick: async () => { await deleteCustomAsset(userId, c.id); await refreshData(); renderMain(); } }),
                    ]),
                    el('div', { className: 'wbs-card-meta', text: c.folder }),
                    el('button', {
                      type: 'button',
                      className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
                      style: 'margin-top:8px;width:100%;',
                      text: t('templates.insertIntoCurrent'),
                      onClick: () => onInsertIntoBoard(instantiateElements(c.elements || [], { group: true }), c.name),
                    }),
                  ]),
                ]);
              })
            )
      );
    } else {
      const items = imageAssets.filter((img) => !q || (img.name || '').toLowerCase().includes(q));
      page.appendChild(
        items.length === 0
          ? el('div', { className: 'wbs-empty-state' }, [el('p', { text: t('assets.emptyImages') })])
          : el(
              'div',
              { className: 'wbs-board-grid' },
              items.map((img) =>
                el('article', { className: 'wbs-board-card' }, [
                  el('div', { className: 'wbs-card-thumb-wrap' }, [
                    el('img', { className: 'wbs-card-thumb-img', src: img.dataUrl, alt: img.name || 'Image' }),
                  ]),
                  el('div', { className: 'wbs-card-body' }, [
                    el('div', { className: 'wbs-card-head' }, [
                      el('div', { className: 'wbs-card-title', text: img.name || 'Image' }),
                      el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm wbs-btn-danger', html: ICONS.trash, onClick: async () => { await deleteAsset(userId, img.id); await refreshData(); renderMain(); } }),
                    ]),
                    el('div', { className: 'wbs-card-meta', text: `${img.width}×${img.height} · ${formatBytes(img.size)}` }),
                    el('button', {
                      type: 'button',
                      className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
                      style: 'margin-top:8px;width:100%;',
                      text: t('templates.insertIntoCurrent'),
                      onClick: () => {
                        const w = Math.min(420, img.width || 320);
                        const h = Math.round(w * ((img.height || 240) / Math.max(1, img.width || 320)));
                        onInsertIntoBoard(
                          [{ id: generateId('el'), type: 'image', x: 0, y: 0, width: w, height: h, rotation: 0, assetId: img.id, opacity: 1, cornerRadius: 8, locked: false, groupId: null }],
                          img.name || 'Image'
                        );
                      },
                    }),
                  ]),
                ])
              )
            )
      );
    }

    mainArea.appendChild(page);
  }

  // 11. ARCHIVE
  function renderArchiveSection() {
    const archBoards = boards.filter((b) => b.archived);
    const archWs = workspaces.filter((w) => w.archived);
    const archProj = projects.filter((p) => p.archived);

    mainArea.appendChild(
      el('div', { className: 'wbs-hub-page' }, [
        el('header', { className: 'wbs-hub-header' }, [el('h1', { className: 'wbs-hub-title', text: t('hub.nav.archive') })]),
        archBoards.length === 0 && archWs.length === 0 && archProj.length === 0
          ? el('div', { className: 'wbs-empty-state' }, [el('p', { text: t('boards.emptyArchived') })])
          : el('div', { className: 'wbs-form-stack' }, [
              archBoards.length
                ? el('section', { className: 'wbs-hub-section' }, [
                    el('h2', { text: t('boards.title') }),
                    el('div', { className: 'wbs-board-grid' }, archBoards.map((b) => renderBoardCard(b, { onChanged: () => { renderSidebar(); renderMain(); } }))),
                  ])
                : null,
              archWs.length
                ? el('section', { className: 'wbs-hub-section' }, [
                    el('h2', { text: t('hub.nav.workspaces') }),
                    el(
                      'div',
                      { className: 'wbs-entity-grid' },
                      archWs.map((w) =>
                        el('div', { className: 'wbs-entity-card wbs-flex-between' }, [
                          el('span', { className: 'wbs-entity-title', text: w.name }),
                          el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm wbs-btn-outline', text: t('boards.unarchive'), onClick: async () => { await saveWorkspace(userId, { ...w, archived: false }); await refreshData(); renderSidebar(); renderMain(); } }),
                        ])
                      )
                    ),
                  ])
                : null,
              archProj.length
                ? el('section', { className: 'wbs-hub-section' }, [
                    el('h2', { text: t('hub.nav.projects') }),
                    el(
                      'div',
                      { className: 'wbs-entity-grid' },
                      archProj.map((p) =>
                        el('div', { className: 'wbs-entity-card wbs-flex-between' }, [
                          el('span', { className: 'wbs-entity-title', text: p.name }),
                          el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm wbs-btn-outline', text: t('boards.unarchive'), onClick: async () => { await saveProject(userId, { ...p, archived: false }); await refreshData(); renderSidebar(); renderMain(); } }),
                        ])
                      )
                    ),
                  ])
                : null,
            ]),
      ])
    );
  }

  // 12. TRASH
  function renderTrashSection() {
    mainArea.appendChild(
      el('div', { className: 'wbs-hub-page' }, [
        el('header', { className: 'wbs-hub-header' }, [
          el('div', {}, [
            el('h1', { className: 'wbs-hub-title', text: t('hub.nav.trash') }),
            el('p', { className: 'wbs-hub-subtitle', text: t('hub.trashSubtitle') }),
          ]),
          trashedBoards.length > 0
            ? el('button', {
                type: 'button',
                className: 'wbs-btn wbs-btn-outline wbs-btn-danger',
                text: t('hub.emptyTrash'),
                onClick: () =>
                  openConfirmDialog(t('hub.emptyTrash'), t('hub.confirmEmptyTrash'), async () => {
                    await emptyTrash(userId);
                    await refreshData();
                    showToast(t('toasts.trashEmptied'));
                    renderSidebar();
                    renderMain();
                  }),
              })
            : null,
        ]),
        trashedBoards.length === 0
          ? el('div', { className: 'wbs-empty-state' }, [el('p', { text: t('hub.trashEmpty') })])
          : el(
              'div',
              { className: 'wbs-board-table' },
              trashedBoards.map((b) =>
                el('div', { className: 'wbs-board-row' }, [
                  el('div', { className: 'wbs-board-row-main' }, [
                    el('div', { className: 'wbs-board-row-title', text: b.name }),
                    el('div', { className: 'wbs-board-row-meta', text: `${t('boards.elementsCount', { count: b.elements?.length || 0 })} · ${formatRel(b.trashedAt, t)}` }),
                  ]),
                  el('div', { className: 'wbs-row-gap' }, [
                    el('button', {
                      type: 'button',
                      className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
                      text: t('boards.unarchive'),
                      onClick: async () => {
                        await restoreBoardFromTrash(userId, b.id);
                        await refreshData();
                        showToast(t('toasts.boardRestored'));
                        renderSidebar();
                        renderMain();
                      },
                    }),
                    el('button', {
                      type: 'button',
                      className: 'wbs-btn wbs-btn-sm wbs-btn-outline wbs-btn-danger',
                      text: t('hub.deleteForever'),
                      onClick: () =>
                        openConfirmDialog(t('boards.delete'), t('boards.confirmDelete'), async () => {
                          await deleteBoard(userId, b.id);
                          await refreshData();
                          showToast(t('toasts.boardDeleted'));
                          renderSidebar();
                          renderMain();
                        }),
                    }),
                  ]),
                ])
              )
            ),
      ])
    );
  }

  // 13. SETTINGS
  async function renderHubSettingsSection() {
    const host = el('div', { className: 'wbs-hub-page' });
    host.appendChild(
      el('header', { className: 'wbs-hub-header' }, [
        el('div', {}, [
          el('h1', { className: 'wbs-hub-title', text: t('settings.title') }),
          el('p', { className: 'wbs-hub-subtitle', text: t('settings.subtitle') }),
        ]),
      ])
    );
    const panelSlot = el('div');
    host.appendChild(panelSlot);
    mainArea.appendChild(host);
    await renderSettingsPanel(panelSlot, {
      userId,
      t,
      embedded: true,
      onPrefsUpdated: (nextPrefs) => {
        prefs = nextPrefs;
        root.dataset.theme = resolveHubTheme();
        onPrefsChanged(nextPrefs);
      },
      onDataChanged: async () => {
        await refreshData();
        renderSidebar();
      },
    });
  }

  // 14. BACKUP & EXPORT
  function renderBackupSection() {
    const s = storageStats || { activeBoards: 0, personalTemplateCount: 0, assetCount: 0, snapshotCount: 0, estimatedBytes: 0 };
    mainArea.appendChild(
      el('div', { className: 'wbs-hub-page' }, [
        el('header', { className: 'wbs-hub-header' }, [
          el('div', {}, [
            el('h1', { className: 'wbs-hub-title', text: t('hub.nav.backup') }),
            el('p', { className: 'wbs-hub-subtitle', text: t('backup.subtitle') }),
          ]),
        ]),
        el('section', { className: 'wbs-settings-card' }, [
          el('div', { className: 'wbs-settings-notice' }, [
            el('strong', { text: t('settings.storageNoticeTitle') }),
            el('span', { text: t('settings.storageNoticeBody', { userId }) }),
          ]),
          el('div', { className: 'wbs-stats-grid' }, [
            el('div', { className: 'wbs-stat-cell' }, [
              el('div', { className: 'wbs-stat-value', text: String(s.activeBoards) }),
              el('div', { className: 'wbs-stat-label', text: t('settings.statsBoards') }),
            ]),
            el('div', { className: 'wbs-stat-cell' }, [
              el('div', { className: 'wbs-stat-value', text: String(s.personalTemplateCount) }),
              el('div', { className: 'wbs-stat-label', text: t('hub.nav.myTemplates') }),
            ]),
            el('div', { className: 'wbs-stat-cell' }, [
              el('div', { className: 'wbs-stat-value', text: String(s.snapshotCount) }),
              el('div', { className: 'wbs-stat-label', text: t('snapshots.title') }),
            ]),
            el('div', { className: 'wbs-stat-cell' }, [
              el('div', { className: 'wbs-stat-value', text: formatBytes(s.estimatedBytes) }),
              el('div', { className: 'wbs-stat-label', text: t('settings.statsSize') }),
            ]),
          ]),
          el('div', { className: 'wbs-settings-actions' }, [
            el('button', {
              type: 'button',
              className: 'wbs-btn wbs-btn-primary',
              text: t('backup.exportFull'),
              onClick: async () => {
                const bundle = await exportFullLibraryBackup(userId);
                downloadJson(bundle, `whiteboard-studio-full-backup-${new Date().toISOString().slice(0, 10)}.json`);
                showToast(t('settings.backupExported'));
              },
            }),
            el('button', {
              type: 'button',
              className: 'wbs-btn wbs-btn-outline',
              text: t('backup.importFull'),
              onClick: () => {
                jsonImportInput.value = '';
                jsonImportInput.click();
              },
            }),
          ]),
        ]),
      ])
    );
  }

  // 15. BUSINESS & RESEARCH COMPONENTS (110 built-in)
  function renderBusinessComponentsSection() {
    const favSet = new Set(prefs.favoriteComponentIds || []);
    let filtered = searchBusinessComponents(bizSearch, bizCat === 'favorites' ? 'all' : bizCat);
    if (bizCat === 'favorites') filtered = filtered.filter((c) => favSet.has(c.id));

    const page = el('div', { className: 'wbs-hub-page' }, [
      el('header', { className: 'wbs-hub-header' }, [
        el('div', {}, [
          el('h1', { className: 'wbs-hub-title', text: t('hub.nav.businessComponents') }),
          el('p', { className: 'wbs-hub-subtitle', text: t('businessComponents.subtitle', { count: BUSINESS_COMPONENTS.length }) }),
        ]),
      ]),
      el('div', { className: 'wbs-hub-filter-bar' }, [
        el('input', {
          type: 'search',
          className: 'wbs-input',
          style: 'max-width:280px;',
          placeholder: t('businessComponents.searchPlaceholder'),
          value: bizSearch,
          onInput: (e) => {
            bizSearch = e.target.value;
            renderMain();
          },
        }),
        el(
          'select',
          {
            className: 'wbs-select',
            onChange: (e) => {
              bizCat = e.target.value;
              renderMain();
            },
          },
          [
            el('option', { value: 'all', text: `${t('templates.allCategories')} (${BUSINESS_COMPONENTS.length})`, selected: bizCat === 'all' }),
            el('option', { value: 'favorites', text: t('hub.nav.favorites'), selected: bizCat === 'favorites' }),
            ...BUSINESS_COMPONENT_CATEGORIES.map((c) =>
              el('option', { value: c.id, text: c.name[lang] || c.name.en, selected: bizCat === c.id })
            ),
          ]
        ),
        el('span', { className: 'wbs-hub-meta-count', text: `${filtered.length} / ${BUSINESS_COMPONENTS.length}` }),
      ]),
    ]);

    if (!filtered.length) {
      page.appendChild(el('div', { className: 'wbs-empty-state' }, [el('p', { text: t('hub.noResults') })]));
    } else {
      const grid = el('div', { className: 'wbs-board-grid' });
      for (const comp of filtered.slice(0, 80)) {
        const title = getLocalizedComponentName(comp, lang);
        const desc = getLocalizedComponentDesc(comp, lang);
        const isFav = favSet.has(comp.id);
        const thumb = el('canvas', { className: 'wbs-card-thumb', width: 320, height: 170 });
        const elems = instantiateBusinessComponent(comp, { group: false });
        grid.appendChild(
          el('article', { className: 'wbs-board-card' }, [
            el('div', { className: 'wbs-card-thumb-wrap' }, [thumb]),
            el('div', { className: 'wbs-card-body' }, [
              el('div', { className: 'wbs-card-head' }, [
                el('div', { className: 'wbs-card-title', text: title }),
                el('button', {
                  type: 'button',
                  className: 'wbs-btn wbs-btn-sm',
                  html: isFav ? ICONS.starFill : ICONS.star,
                  style: isFav ? 'color:#d97706;' : '',
                  title: t('hub.favorite'),
                  onClick: async () => {
                    const nextFavs = isFav
                      ? (prefs.favoriteComponentIds || []).filter((id) => id !== comp.id)
                      : [...(prefs.favoriteComponentIds || []), comp.id];
                    prefs = await savePreferences(userId, { favoriteComponentIds: nextFavs });
                    onPrefsChanged(prefs);
                    renderMain();
                  },
                }),
              ]),
              el('div', { className: 'wbs-card-meta', text: desc }),
              el('div', { className: 'wbs-row-gap', style: 'margin-top:8px;' }, [
                el('button', {
                  type: 'button',
                  className: 'wbs-btn wbs-btn-sm wbs-btn-primary',
                  style: 'flex:1;',
                  text: t('templates.insertIntoCurrent'),
                  onClick: () => onInsertIntoBoard(instantiateBusinessComponent(comp, { group: false }), title),
                }),
              ]),
            ]),
          ])
        );
        thumbObserver.observe(thumb, { elements: elems, theme: resolveHubTheme(), background: 'plain', padding: 16 });
      }
      page.appendChild(grid);
    }

    mainArea.appendChild(page);
  }

  // 16. BRAND ICONS & CUSTOM LOGOS (479 locally bundled CC0 icons + custom upload)
  function renderBrandIconsSection() {
    const favSlugs = new Set(prefs.favoriteBrandIconSlugs || []);
    let filtered = searchBrandIcons(iconSearch, iconCat === 'favorites' || iconCat === 'custom' ? 'all' : iconCat);
    if (iconCat === 'favorites') filtered = filtered.filter((ic) => favSlugs.has(ic.slug));

    const page = el('div', { className: 'wbs-hub-page' }, [
      el('header', { className: 'wbs-hub-header' }, [
        el('div', {}, [
          el('h1', { className: 'wbs-hub-title', text: t('hub.nav.brandIcons') }),
          el('p', { className: 'wbs-hub-subtitle', text: t('icons.hubSubtitle', { count: BRAND_ICONS.length }) }),
        ]),
        el('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-primary',
          onClick: () => {
            logoUploadInput.value = '';
            logoUploadInput.click();
          },
        }, [el('span', { html: ICONS.upload }), el('span', { text: t('icons.uploadCustomLogo') })]),
      ]),
      el('div', { className: 'wbs-settings-notice', style: 'margin-bottom:14px;' }, [
        el('strong', { text: `${BRAND_ICON_LICENSE.source} — ${BRAND_ICON_LICENSE.license}` }),
        el('span', { text: BRAND_ICON_LICENSE.note }),
      ]),
      el('div', { className: 'wbs-hub-filter-bar' }, [
        el('input', {
          type: 'search',
          className: 'wbs-input',
          style: 'max-width:280px;',
          placeholder: t('icons.searchPlaceholder'),
          value: iconSearch,
          onInput: (e) => {
            iconSearch = e.target.value;
            renderMain();
          },
        }),
        el(
          'select',
          {
            className: 'wbs-select',
            onChange: (e) => {
              iconCat = e.target.value;
              renderMain();
            },
          },
          [
            el('option', { value: 'all', text: `${t('templates.allCategories')} (${BRAND_ICONS.length})`, selected: iconCat === 'all' }),
            el('option', { value: 'favorites', text: t('hub.nav.favorites'), selected: iconCat === 'favorites' }),
            el('option', { value: 'custom', text: `${t('icons.customLogos')} (${customLogos.length})`, selected: iconCat === 'custom' }),
            ...BRAND_ICON_CATEGORIES.map((c) =>
              el('option', { value: c.id, text: c.name[lang] || c.name.en, selected: iconCat === c.id })
            ),
          ]
        ),
        el('span', {
          className: 'wbs-hub-meta-count',
          text: iconCat === 'custom' ? `${customLogos.length}` : `${filtered.length} / ${BRAND_ICONS.length}`,
        }),
      ]),
    ]);

    if (iconCat === 'custom') {
      const q = iconSearch.trim().toLowerCase();
      const matched = customLogos.filter((l) => !q || (l.name || '').toLowerCase().includes(q));
      if (!matched.length) {
        page.appendChild(el('div', { className: 'wbs-empty-state' }, [el('p', { text: t('icons.emptyCustomLogos') })]));
      } else {
        const grid = el('div', { className: 'wbs-hub-icon-grid' });
        for (const logo of matched) {
          grid.appendChild(
            el('div', { className: 'wbs-hub-icon-card' }, [
              el('img', { src: logo.dataUrl, alt: logo.name, className: 'wbs-custom-logo-img' }),
              el('div', { className: 'wbs-hub-icon-title', text: logo.name }),
              el('div', { className: 'wbs-row-gap', style: 'margin-top:6px;' }, [
                el('button', {
                  type: 'button',
                  className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
                  text: t('templates.insertIntoCurrent'),
                  onClick: async () => {
                    const savedAsset = await saveAsset(userId, {
                      name: logo.name,
                      mimeType: logo.mimeType || 'image/png',
                      dataUrl: logo.dataUrl,
                      width: logo.width || 120,
                      height: logo.height || 120,
                      size: logo.dataUrl.length,
                    });
                    onInsertIntoBoard(
                      [{ id: generateId('el'), type: 'image', x: 0, y: 0, width: 120, height: 120, rotation: 0, assetId: savedAsset.id, opacity: 1, cornerRadius: 8, locked: false, groupId: null }],
                      logo.name
                    );
                  },
                }),
                el('button', {
                  type: 'button',
                  className: 'wbs-btn wbs-btn-sm wbs-btn-danger',
                  html: ICONS.trash,
                  onClick: async () => {
                    await deleteCustomLogo(userId, logo.id);
                    await refreshData();
                    renderMain();
                  },
                }),
              ]),
            ])
          );
        }
        page.appendChild(grid);
      }
    } else if (!filtered.length) {
      page.appendChild(el('div', { className: 'wbs-empty-state' }, [el('p', { text: t('hub.noResults') })]));
    } else {
      const grid = el('div', { className: 'wbs-hub-icon-grid' });
      for (const ic of filtered.slice(0, 140)) {
        const isFav = favSlugs.has(ic.slug);
        grid.appendChild(
          el(
            'div',
            {
              className: 'wbs-hub-icon-card',
              onClick: () => onInsertIntoBoard([createBrandIconElement(ic, { showLabel: true })], ic.title),
            },
            [
              el('button', {
                type: 'button',
                className: `wbs-icon-fav-btn${isFav ? ' is-fav' : ''}`,
                html: isFav ? ICONS.starFill : ICONS.star,
                onClick: async (e) => {
                  e.stopPropagation();
                  const next = isFav
                    ? (prefs.favoriteBrandIconSlugs || []).filter((s) => s !== ic.slug)
                    : [...(prefs.favoriteBrandIconSlugs || []), ic.slug];
                  prefs = await savePreferences(userId, { favoriteBrandIconSlugs: next });
                  onPrefsChanged(prefs);
                  renderMain();
                },
              }),
              el('span', {
                className: 'wbs-icon-glyph wbs-icon-glyph-lg',
                style: `color:${ic.hex}`,
                html: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${ic.path}"/></svg>`,
              }),
              el('div', { className: 'wbs-hub-icon-title', text: ic.title }),
              el('div', { className: 'wbs-hub-icon-cat', text: ic.category }),
            ]
          )
        );
      }
      page.appendChild(grid);
    }

    mainArea.appendChild(page);
  }

  // 17. AI INTERCHANGE (Dedicated Hub Section)
  function renderHubAiInterchangeSection() {
    const page = el('div', { className: 'wbs-hub-page' }, [
      el('header', { className: 'wbs-hub-header' }, [
        el('div', {}, [
          el('h1', { className: 'wbs-hub-title', text: t('aiInterchange.title') }),
          el('p', { className: 'wbs-hub-subtitle', text: t('aiInterchange.subtitle') }),
        ]),
      ]),
    ]);
    const slot = el('div');
    page.appendChild(slot);
    mainArea.appendChild(page);

    renderAiInterchangeView(slot, {
      boards,
      activeBoard: boards.find((b) => b.id === lastActiveBoardId) || boards[0] || null,
      t,
      theme: resolveHubTheme(),
      onToast: showToast,
      onCreateBoardFromAi: async (boardData) => {
        const created = await saveBoard(userId, {
          ...boardData,
          id: generateId('board'),
        });
        await refreshData();
        showToast(t('toasts.importedJson'));
        onOpenBoard(created.id);
      },
      onMergeIntoBoard: async (targetBoardId, incomingBoard) => {
        const target = boards.find((b) => b.id === targetBoardId);
        if (!target) return;
        const diff = previewMergeIntoBoard(target, incomingBoard);
        await saveBoard(userId, {
          ...target,
          elements: diff.mergedElements,
          connections: diff.mergedConnections || target.connections || [],
        });
        await refreshData();
        showToast(t('aiInterchange.mergedToast', { count: diff.addedCount }));
        onOpenBoard(targetBoardId);
      },
    });
  }

  // 18. PERSONAL WIDGET BUILDER (v2.2)
  function renderWidgetBuilderSection() {
    const page = el('div', { className: 'wbs-hub-page' }, [
      el('header', { className: 'wbs-hub-header' }, [
        el('div', {}, [
          el('h1', { className: 'wbs-hub-title', text: t('widgetBuilder.title') }),
          el('p', { className: 'wbs-hub-subtitle', text: t('widgetBuilder.subtitle') }),
        ]),
      ]),
    ]);
    const slot = el('div');
    page.appendChild(slot);
    mainArea.appendChild(page);

    const mountView = () => {
      renderWidgetBuilderHubView(slot, {
        widgets: customWidgets,
        boards,
        t,
        onToast: showToast,
        onSaveWidget: async (widgetDef) => {
          await saveCustomWidget(userId, widgetDef);
          await refreshData();
          // Sync any linked instances already placed on boards
          for (const b of boards) {
            if (!(b.elements || []).some((e) => e.smartType === 'custom-widget' && e.data?.linked && e.data?.widgetDefId === widgetDef.id)) {
              continue;
            }
            const clonedEls = structuredCloneSafe(b.elements || []);
            if (syncLinkedWidgetInstances(clonedEls, customWidgets)) {
              await saveBoard(userId, { ...b, elements: clonedEls }, { touchUpdatedAt: false });
            }
          }
          await refreshData();
          renderSidebar();
          mountView();
        },
        onDeleteWidget: async (widgetId) => {
          await deleteCustomWidget(userId, widgetId);
          await refreshData();
          renderSidebar();
          mountView();
        },
        onInsertIntoBoard: async (targetBoardId, widgetDef, linked) => {
          const instance = createCustomWidgetInstance(widgetDef, { x: 180, y: 140, linked: Boolean(linked) });
          const target = boards.find((b) => b.id === targetBoardId);
          if (target) {
            await saveBoard(userId, {
              ...target,
              elements: [...(target.elements || []), instance],
            });
            await refreshData();
            showToast(t('widgetBuilder.insertedToast'));
            onOpenBoard(target.id, { focusElementId: instance.id });
          } else {
            onInsertIntoBoard([instance]);
          }
        },
      });
    };
    mountView();
  }

  await refreshData();
  renderSidebar();
  await renderMain();

  return {
    cleanup: () => {
      clearTimeout(toastTimer);
      clearTimeout(tplSearchTimer);
      if (thumbObserver) thumbObserver.disconnect();
    },
  };
}
