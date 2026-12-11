/**
 * Whiteboard Studio 2.0 — Upgraded Infinite-Canvas Editor Workspace
 * Includes:
 * - Bulletproof standalone direct Text tool (T) with focus-guard, multiline auto-sizing,
 *   Escape cancel, Ctrl+Enter confirm, and complete event isolation from host shortcuts.
 * - Right-click context menu, Command Search (Ctrl+K), Upgraded Layers (search/hide/rename/lock),
 *   Snapshots / Version History drawer, In-Editor Template & Asset Insert drawer,
 *   Save Board/Selection as Personal Template or Reusable Asset,
 *   Presentation Mode (frame stepping), Focus Mode, and Configurable Shortcuts.
 */

import { FONT_STACKS, WhiteboardEngine, getElementBounds, getSelectionBounds } from './engine.v221.js';
import {
  DEFAULT_SHORTCUTS,
  createBoardSnapshot,
  createStarterBoard,
  deleteBoardSnapshot,
  deleteCustomLogo,
  duplicateBoard,
  generateId,
  getAsset,
  getBoard,
  getPreferences,
  listBoardSnapshots,
  listBoards,
  listCustomAssets,
  listCustomLogos,
  listCustomWidgets,
  listPersonalTemplates,
  saveAsset,
  saveBoard,
  saveCustomAsset,
  saveCustomLogo,
  saveCustomWidget,
  savePersonalTemplate,
  savePreferences,
  searchGlobalContent,
  structuredCloneSafe,
  touchBoardOpened,
  trashBoard,
} from './store.v221.js';
import {
  TEMPLATE_CATEGORIES,
  getLocalizedCategoryName,
  getLocalizedTemplateName,
  getTemplateElements,
  instantiateElements,
  instantiateTemplate,
  loadAllBuiltInTemplates,
  loadCategoryTemplates,
} from './templates/index.v221.js';
import { ASSET_CATEGORIES, BUILTIN_ASSETS, instantiateAsset } from './assets/library.v221.js';
import { createLazyThumbnailObserver, renderElementsToCanvas } from './thumbnails.v221.js';
import { WORKSPACE_MODES, getWorkspaceMode } from './workspace-modes.v221.js';
import { SMART_OBJECT_TYPES, createBoardLinkElement, createSmartObjectElement } from './smart-objects.v221.js';
import { createDocumentElement } from './documents.v221.js';
import {
  BUSINESS_COMPONENT_CATEGORIES,
  BUSINESS_COMPONENTS,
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
import { exportBoardToAiInterchange, previewMergeIntoBoard } from './ai-interchange.v221.js';
import {
  openDocumentModal,
  openMermaidImportModal,
  openSmartObjectModal,
  renderAiInterchangeView,
  renderConnectedBoardsDrawer,
} from './v210-modals.v221.js';
import {
  LIVE_WIDGET_CATEGORIES,
  LIVE_WIDGET_TYPES,
  createLiveWidgetElement,
  isLiveOrStudioSmartType,
  renderLiveWidgetConfigEditor,
} from './live-widgets.v221.js';
import { openConnectionsModal, propagateBoardConnections } from './connections.v221.js';
import {
  createCustomWidgetInstance,
  createWidgetDefFromSelection,
  syncLinkedWidgetInstances,
} from './widget-builder.v221.js';
import {
  collectBranchDescendantIds,
  createMindmapNodePair,
  createMindmapSiblingPair,
  layoutMindmap,
  mindmapToDocumentOutline,
  navigateMindmapByKey,
  renderBusinessStudioPanel,
  renderMindmapStudioPanel,
  renderResearchStudioPanel,
  toggleMindmapBranchCollapse,
} from './studios.v221.js';
import { InteractiveWidgetLayer } from './interactive-layer.v221.js';

// Cross-board shared clipboard (persists across board/tab switches in the same browser session)
const SHARED_CLIPBOARD_KEY = 'wbs_shared_clipboard_v210';
let memorySharedClipboard = [];

function writeSharedClipboard(items) {
  memorySharedClipboard = Array.isArray(items) ? structuredCloneSafe(items) : [];
  try {
    sessionStorage.setItem(SHARED_CLIPBOARD_KEY, JSON.stringify(memorySharedClipboard));
  } catch {
    // ignore storage quota errors
  }
}

function readSharedClipboard() {
  if (memorySharedClipboard.length) return structuredCloneSafe(memorySharedClipboard);
  try {
    const raw = sessionStorage.getItem(SHARED_CLIPBOARD_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        memorySharedClipboard = parsed;
        return structuredCloneSafe(parsed);
      }
    }
  } catch {
    // ignore parse errors
  }
  return [];
}

const STROKE_SWATCHES = ['#171717', '#52525b', '#dc2626', '#ea580c', '#d97706', '#059669', '#2563eb', '#7c3aed', '#ffffff'];
const FILL_SWATCHES = ['transparent', '#ffffff', '#f4f4f5', '#fef2f2', '#fff7ed', '#fef9c3', '#ecfdf5', '#eff6ff', '#f5f3ff', '#18181b'];
const STICKY_SWATCHES = ['#fef08a', '#fed7aa', '#fbcfe8', '#bbf7d0', '#bfdbfe', '#ddd6fe', '#e4e4e7'];
const HIGHLIGHTER_SWATCHES = ['#fde047', '#86efac', '#93c5fd', '#f9a8d4', '#fdba74'];

const ICONS = {
  hub: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
  chevronDown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  select: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m4 4 7.07 17 2.51-7.39L21 11.07z"/></svg>',
  hand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 11V6a2 2 0 0 0-4 0v4"/><path d="M14 10V4a2 2 0 0 0-4 0v6"/><path d="M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/></svg>',
  pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19 19 12 22 15 15 22z"/><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="m2 2 7.586 7.586"/></svg>',
  highlighter: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m9 11-6 6v3h9l3-3"/><path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/></svg>',
  eraser: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/></svg>',
  rect: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="5" width="16" height="14" rx="2.5"/></svg>',
  ellipse: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8"/></svg>',
  diamond: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3 21 12 12 21 3 12z"/></svg>',
  triangle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 4 21 20H3z"/></svg>',
  line: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M5 19 19 5"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19 19 5"/><path d="M10 5h9v9"/></svg>',
  text: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7V4h16v3"/><path d="M9 20h6"/><path d="M12 4v16"/></svg>',
  sticky: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15.5 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3Z"/><path d="M15 3v6h6"/></svg>',
  frame: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M22 6H2"/><path d="M22 18H2"/><path d="M6 2v20"/><path d="M18 2v20"/></svg>',
  image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>',
  undo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/></svg>',
  redo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 7v6h-6"/><path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3L21 13"/></svg>',
  sliders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="2" y1="14" x2="6" y2="14"/><line x1="10" y1="8" x2="14" y2="8"/><line x1="18" y1="16" x2="22" y2="16"/></svg>',
  download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
  maximize: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>',
  keyboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M8 13h.01M12 13h.01M16 13h.01M7 16h10"/></svg>',
  zoomIn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3M11 8v6M8 11h6"/></svg>',
  zoomOut: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3M8 11h6"/></svg>',
  fit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>',
  map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
  unlock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></svg>',
  eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
  eyeOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/></svg>',
  group: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><path d="M14 5h4a2 2 0 0 1 2 2v3M10 19H6a2 2 0 0 1-2-2v-3"/></svg>',
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
  archive: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="5" rx="1"/><path d="M4 9v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9"/><path d="M10 13h4"/></svg>',
  edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>',
  history: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 3 20 12 6 21 6 3"/></svg>',
  focus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/></svg>',
  library: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/><path d="M8 7h6"/><path d="M8 11h8"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  starFill: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  bookmark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>',
  chevronLeft: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
  chevronRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',
  link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
  mermaid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="5" rx="1"/><rect x="14" y="16" width="7" height="5" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><path d="M6.5 8v4a2 2 0 0 0 2 2h9v2"/><path d="M17.5 8v6"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>',
  reopen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/></svg>',
  connections: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="M9 6h4a3 3 0 0 1 3 3v6"/><path d="m14 13 2 2 2-2"/></svg>',
  split: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="12" y1="4" x2="12" y2="20"/></svg>',
  studio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2 2 7l10 5 10-5-10-5Z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/></svg>',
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

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function sanitizeFilename(name) {
  return String(name || 'whiteboard')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'whiteboard';
}

function formatRelativeTime(timestamp, t) {
  const diffSec = Math.max(0, Math.floor((Date.now() - (timestamp || Date.now())) / 1000));
  if (diffSec < 60) return t('boards.updatedJustNow');
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return t('boards.updatedMinutesAgo', { n: mins });
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return t('boards.updatedHoursAgo', { n: hrs });
  return t('boards.updatedDaysAgo', { n: Math.floor(hrs / 24) });
}

function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function loadImageDimensions(dataUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ img, width: img.naturalWidth || 320, height: img.naturalHeight || 240 });
    img.onerror = (err) => reject(err);
    img.src = dataUrl;
  });
}

function isTypingTarget(target) {
  if (!target) return false;
  if (target.dataset?.wbsTextEditor === 'true') return true;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || Boolean(target.isContentEditable);
}

export async function mountEditor(root, options = {}) {
  const {
    userId,
    initialBoardId = null,
    initialFocusElementId = null,
    t,
    prefs: initialPrefs,
    onOpenHub = () => {},
    onPrefsChanged = () => {},
  } = options;

  let prefs = initialPrefs || (await getPreferences(userId));
  let allBoards = await listBoards(userId);
  let activeBoard = null;

  if (initialBoardId) {
    activeBoard = allBoards.find((b) => b.id === initialBoardId) || (await getBoard(userId, initialBoardId));
  }
  if (!activeBoard && prefs.lastBoardId) {
    activeBoard = allBoards.find((b) => b.id === prefs.lastBoardId && !b.archived) || null;
  }
  if (!activeBoard) {
    activeBoard = allBoards.find((b) => !b.archived) || null;
  }
  if (!activeBoard) {
    activeBoard = await saveBoard(userId, createStarterBoard(userId, t, prefs));
    allBoards = await listBoards(userId);
  }
  await touchBoardOpened(userId, activeBoard.id);

  let boardTab = 'active';
  let boardSearch = '';
  let layerSearch = '';
  let panelOpen = prefs.showPropertiesPanel !== false && root.clientWidth >= 1024;
  let showMinimap = prefs.showMinimap !== false;
  let focusMode = false;
  let presentationActive = false;
  let presentationFrames = [];
  let presentationIdx = 0;
  let leftDrawerMode = null; // null | 'insert' | 'snapshots' | 'links' | 'studio'
  let insertTab = 'live'; // 'live' | 'smart' | 'mywidgets' | 'business' | 'icons' | 'templates' | 'assets'
  let insertLiveCat = 'all';
  let insertCategory = 'business-development';
  let insertBusinessCat = 'all';
  let insertIconCat = 'all';
  let insertAssetCat = 'all';
  let insertSearch = '';

  // v2.2 Design vs Interactive mode + Connected Smart Objects + Split View + Resizable Panel
  let interactionMode = activeBoard.interactionMode || prefs.preferredInteractionMode || 'design';
  let boardConnections = structuredCloneSafe(activeBoard.connections || []);
  let panelWidth = Math.max(240, Math.min(460, Number(prefs.panelWidth) || 280));
  let splitOpen = false;
  let splitBoardId = prefs.tabSession?.splitBoardId || null;
  let splitRatio = Math.max(0.25, Math.min(0.75, Number(prefs.tabSession?.splitRatio) || 0.5));
  let splitPaneState = null;

  // Multi-board browser-style tabs & navigation history
  let showTabBar = prefs.showTabBar !== false;
  const savedTabSession = prefs.tabSession || {};
  let openTabs = Array.isArray(savedTabSession.openTabs)
    ? savedTabSession.openTabs.filter((tab) => tab && allBoards.some((b) => b.id === tab.boardId && !b.trashedAt))
    : [];
  let closedTabs = Array.isArray(savedTabSession.closedTabs)
    ? savedTabSession.closedTabs.filter((id) => allBoards.some((b) => b.id === id && !b.trashedAt))
    : [];
  if (!openTabs.some((tItem) => tItem.boardId === activeBoard.id)) {
    openTabs.push({ boardId: activeBoard.id, pinned: false });
  }
  const tabCameraCache = new Map();
  let draggedTabId = null;
  const boardNavHistory = [activeBoard.id];
  let boardNavIdx = 0;

  let saveTimer = null;
  let toastTimer = null;
  let dirtySave = false;
  let activeInlineEditor = null;
  let drawerThumbObserver = null;
  let draggedInsertItem = null;

  root.innerHTML = '';
  root.className = `wbs-root${panelOpen ? ' has-panel-open' : ''}${showTabBar ? ' has-tabbar' : ''}`;
  root.dataset.theme = activeBoard.settings?.theme || prefs.theme || 'light';
  root.dataset.interactionMode = interactionMode;
  root.style.setProperty('--wbs-panel-w', `${panelWidth}px`);

  const tabBarEl = el('div', { className: 'wbs-tabbar', hidden: !showTabBar, role: 'tablist' });
  const stage = el('div', { className: 'wbs-stage' });
  const canvas = el('canvas', { className: 'wbs-canvas' });
  stage.appendChild(canvas);

  const primaryPane = el('div', { className: 'wbs-primary-pane' }, [stage]);
  const splitDivider = el('div', { className: 'wbs-split-divider', hidden: true, title: t('split.resize') });
  const splitPaneHost = el('div', { className: 'wbs-split-pane', hidden: true });

  const overlay = el('div', { className: 'wbs-overlay' });
  primaryPane.appendChild(overlay);
  const editorBody = el('div', { className: 'wbs-editor-body' }, [primaryPane, splitDivider, splitPaneHost]);
  const imageInput = el('input', { type: 'file', accept: 'image/*', hidden: true });
  const jsonInput = el('input', { type: 'file', accept: '.json,application/json', hidden: true });
  const logoInput = el('input', { type: 'file', accept: 'image/png,image/svg+xml,image/webp,image/jpeg', hidden: true });

  // ---------- TOP-LEFT: Hub Navigation, Board Switcher, Workspace Mode, Insert Library, Mermaid, Export ----------
  const hubBtn = el(
    'button',
    {
      type: 'button',
      className: 'wbs-btn wbs-hub-btn',
      title: t('hub.openHub'),
      onClick: async () => {
        await persistCurrentBoard(true);
        onOpenHub('home', activeBoard?.id);
      },
    },
    [el('span', { html: ICONS.hub }), el('span', { className: 'wbs-hub-btn-label', text: t('hub.shortTitle') })]
  );

  const boardNameSpan = el('span', { className: 'wbs-board-name', text: activeBoard.name });
  const boardTriggerBtn = el(
    'button',
    {
      type: 'button',
      className: 'wbs-btn wbs-board-trigger',
      title: t('boards.title'),
      'aria-haspopup': 'true',
    },
    [boardNameSpan, el('span', { html: ICONS.chevronDown })]
  );

  const modeSelect = el(
    'select',
    {
      className: 'wbs-mode-select',
      title: t('modes.title'),
      'aria-label': t('modes.title'),
      onChange: async (e) => {
        const nextMode = e.target.value;
        activeBoard.workspaceMode = nextMode;
        applyWorkspaceModeHints(nextMode);
        persistCurrentBoard(false);
        prefs = await savePreferences(userId, { workspaceMode: nextMode });
        onPrefsChanged(prefs);
        const modeDef = getWorkspaceMode(nextMode);
        showToast(t('modes.switched', { mode: modeDef.name[t.lang] || modeDef.name.en }));
        if (leftDrawerMode === 'insert') renderInsertDrawer();
      },
    },
    WORKSPACE_MODES.map((m) =>
      el('option', {
        value: m.id,
        text: m.name[t.lang] || m.name.en,
        selected: (activeBoard.workspaceMode || prefs.workspaceMode || 'creative') === m.id,
      })
    )
  );

  const saveLabel = el('span', { className: 'wbs-save-label', text: t('app.saved') });

  // v2.2 Design / Interactive Mode Segmented Toggle
  const designModeBtn = el('button', {
    type: 'button',
    className: `wbs-mode-pill-btn${interactionMode === 'design' ? ' is-active' : ''}`,
    text: t('interaction.design'),
    title: `${t('interaction.designDesc')} (Alt+I)`,
    onClick: () => setInteractionMode('design'),
  });
  const interactiveModeBtn = el('button', {
    type: 'button',
    className: `wbs-mode-pill-btn${interactionMode === 'interactive' ? ' is-active' : ''}`,
    text: t('interaction.interactive'),
    title: `${t('interaction.interactiveDesc')} (Alt+I)`,
    onClick: () => setInteractionMode('interactive'),
  });
  const interactionSwitch = el('div', { className: 'wbs-interaction-switch', role: 'group', 'aria-label': t('interaction.modeLabel') }, [
    designModeBtn,
    interactiveModeBtn,
  ]);

  const insertBtn = el('button', {
    type: 'button',
    className: 'wbs-btn wbs-btn-icon',
    title: t('editor.insertLibrary'),
    html: ICONS.library,
    onClick: () => toggleLeftDrawer('insert'),
  });

  const studioBtn = el('button', {
    type: 'button',
    className: 'wbs-btn wbs-btn-icon',
    title: t('studios.openStudio'),
    html: ICONS.studio,
    onClick: () => toggleLeftDrawer('studio'),
  });

  const mermaidBtn = el('button', {
    type: 'button',
    className: 'wbs-btn wbs-btn-icon',
    title: t('mermaid.title'),
    html: ICONS.mermaid,
    onClick: () => openMermaidFlow(),
  });

  const exportTriggerBtn = el('button', {
    type: 'button',
    className: 'wbs-btn wbs-btn-icon',
    title: t('actions.exportMenu'),
    html: ICONS.download,
  });

  const boardsPopover = el('div', { className: 'wbs-popover wbs-popover-boards', hidden: true });
  const exportPopover = el('div', { className: 'wbs-popover', hidden: true });

  const topLeftBar = el('div', { className: 'wbs-bar' }, [
    hubBtn,
    el('div', { className: 'wbs-divider' }),
    boardTriggerBtn,
    modeSelect,
    interactionSwitch,
    saveLabel,
    el('div', { className: 'wbs-divider' }),
    insertBtn,
    studioBtn,
    mermaidBtn,
    exportTriggerBtn,
  ]);
  const topLeftWrap = el('div', { className: 'wbs-topbar-left' }, [topLeftBar, boardsPopover, exportPopover]);

  // ---------- TOP-CENTER: Main floating toolbar & contextual quick bar ----------
  const toolButtons = new Map();
  const toolGroups = [
    [
      { id: 'select', icon: ICONS.select, key: 'select' },
      { id: 'hand', icon: ICONS.hand, key: 'hand' },
    ],
    [
      { id: 'pen', icon: ICONS.pen, key: 'pen' },
      { id: 'highlighter', icon: ICONS.highlighter, key: 'highlighter' },
      { id: 'eraser', icon: ICONS.eraser, key: 'eraser' },
    ],
    [
      { id: 'rect', icon: ICONS.rect, key: 'rect' },
      { id: 'ellipse', icon: ICONS.ellipse, key: 'ellipse' },
      { id: 'diamond', icon: ICONS.diamond, key: 'diamond' },
      { id: 'triangle', icon: ICONS.triangle, key: 'triangle' },
      { id: 'line', icon: ICONS.line, key: 'line' },
      { id: 'arrow', icon: ICONS.arrow, key: 'arrow' },
    ],
    [
      { id: 'text', icon: ICONS.text, key: 'text' },
      { id: 'sticky', icon: ICONS.sticky, key: 'sticky' },
      { id: 'frame', icon: ICONS.frame, key: 'frame' },
      { id: 'image', icon: ICONS.image, key: 'image' },
    ],
  ];

  function getToolLabel(id) {
    const base = t(`tools.${id}`).replace(/\s*\([^)]+\)\s*$/, '');
    const sc = (prefs.shortcuts?.[id] || DEFAULT_SHORTCUTS[id] || '').toUpperCase();
    return sc ? `${base} (${sc})` : base;
  }

  const mainToolbar = el('div', { className: 'wbs-bar wbs-toolbar', role: 'toolbar', 'aria-label': t('app.name') });
  toolGroups.forEach((group, gIdx) => {
    if (gIdx > 0) mainToolbar.appendChild(el('div', { className: 'wbs-divider' }));
    for (const item of group) {
      const lbl = getToolLabel(item.id);
      const btn = el('button', {
        type: 'button',
        className: `wbs-btn wbs-btn-icon${item.id === 'select' ? ' is-active' : ''}`,
        title: lbl,
        'aria-label': lbl,
        dataset: { tool: item.id },
        html: item.icon,
        onClick: () => {
          if (activeInlineEditor) commitInlineEditor();
          if (item.id === 'image') {
            imageInput.value = '';
            imageInput.click();
          } else {
            engine.setTool(item.id);
          }
        },
      });
      toolButtons.set(item.id, btn);
      mainToolbar.appendChild(btn);
    }
  });

  const contextBar = el('div', { className: 'wbs-context-bar', hidden: true });
  const toolbarWrap = el('div', { className: 'wbs-toolbar-wrap' }, [mainToolbar, contextBar]);

  // ---------- TOP-RIGHT: Undo, Redo, Command Search, Snapshots, Present, Focus, Fullscreen, Panel ----------
  const undoBtn = el('button', {
    type: 'button',
    className: 'wbs-btn wbs-btn-icon',
    title: t('actions.undo'),
    html: ICONS.undo,
    disabled: true,
    onClick: () => engine.undo(),
  });
  const redoBtn = el('button', {
    type: 'button',
    className: 'wbs-btn wbs-btn-icon',
    title: t('actions.redo'),
    html: ICONS.redo,
    disabled: true,
    onClick: () => engine.redo(),
  });
  const cmdSearchBtn = el('button', {
    type: 'button',
    className: 'wbs-btn wbs-btn-icon',
    title: `${t('editor.commandSearch')} (Ctrl+K)`,
    html: ICONS.search,
    onClick: () => openCommandPalette(),
  });
  const linksBtn = el('button', {
    type: 'button',
    className: 'wbs-btn wbs-btn-icon',
    title: t('links.title'),
    html: ICONS.link,
    onClick: () => toggleLeftDrawer('links'),
  });
  const snapshotsBtn = el('button', {
    type: 'button',
    className: 'wbs-btn wbs-btn-icon',
    title: t('snapshots.title'),
    html: ICONS.history,
    onClick: () => toggleLeftDrawer('snapshots'),
  });
  const presentBtn = el('button', {
    type: 'button',
    className: 'wbs-btn wbs-btn-icon',
    title: t('editor.presentMode'),
    html: ICONS.play,
    onClick: () => startPresentationMode(),
  });
  const focusBtn = el('button', {
    type: 'button',
    className: 'wbs-btn wbs-btn-icon',
    title: t('editor.focusMode'),
    html: ICONS.focus,
    onClick: () => setFocusMode(!focusMode),
  });
  const fullscreenBtn = el('button', {
    type: 'button',
    className: 'wbs-btn wbs-btn-icon',
    title: t('actions.fullscreen'),
    html: ICONS.maximize,
  });
  const shortcutsBtn = el('button', {
    type: 'button',
    className: 'wbs-btn wbs-btn-icon',
    title: t('actions.shortcuts'),
    html: ICONS.keyboard,
    onClick: () => openShortcutsModal(),
  });
  const panelToggleBtn = el('button', {
    type: 'button',
    className: `wbs-btn wbs-btn-icon${panelOpen ? ' is-active' : ''}`,
    title: t('actions.toggleProperties'),
    html: ICONS.sliders,
    onClick: () => {
      panelOpen = !panelOpen;
      panel.classList.toggle('is-collapsed', !panelOpen);
      root.classList.toggle('has-panel-open', panelOpen);
      panelToggleBtn.classList.toggle('is-active', panelOpen);
    },
  });

  const connectionsBtn = el('button', {
    type: 'button',
    className: 'wbs-btn wbs-btn-icon',
    title: t('connections.title'),
    html: ICONS.connections,
    onClick: () => openConnectionsManager(),
  });

  const topRightWrap = el('div', { className: 'wbs-topbar-right' }, [
    el('div', { className: 'wbs-bar' }, [
      undoBtn,
      redoBtn,
      el('div', { className: 'wbs-divider' }),
      cmdSearchBtn,
      connectionsBtn,
      linksBtn,
      snapshotsBtn,
      presentBtn,
      focusBtn,
      fullscreenBtn,
      shortcutsBtn,
      panelToggleBtn,
    ]),
  ]);

  // ---------- LEFT SLIDE-OVER DRAWER (Insert Library / Snapshots / Links / Studio) ----------
  const leftDrawer = el('aside', { className: 'wbs-left-drawer is-collapsed' });

  // ---------- RIGHT COLLAPSIBLE & RESIZABLE PROPERTIES & LAYERS PANEL ----------
  const panelResizeHandle = el('div', { className: 'wbs-panel-resize-handle', title: t('properties.resizePanel') });
  let panelResizing = false;
  panelResizeHandle.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    panelResizing = true;
    panelResizeHandle.setPointerCapture?.(e.pointerId);
  });
  panelResizeHandle.addEventListener('pointermove', (e) => {
    if (!panelResizing) return;
    const rect = primaryPane.getBoundingClientRect();
    const nextW = Math.max(240, Math.min(460, Math.round(rect.right - e.clientX - 12)));
    panelWidth = nextW;
    root.style.setProperty('--wbs-panel-w', `${panelWidth}px`);
  });
  panelResizeHandle.addEventListener('pointerup', async () => {
    if (!panelResizing) return;
    panelResizing = false;
    prefs = await savePreferences(userId, { panelWidth });
    onPrefsChanged(prefs);
  });

  const panelTitle = el('span', { className: 'wbs-panel-title', text: t('properties.canvas') });
  const panelSub = el('span', { className: 'wbs-panel-sub', text: '' });
  const panelBody = el('div', { className: 'wbs-panel-body' });
  const panel = el(
    'aside',
    { className: `wbs-panel${panelOpen ? '' : ' is-collapsed'}`, 'aria-label': t('properties.title') },
    [panelResizeHandle, el('div', { className: 'wbs-panel-header' }, [panelTitle, panelSub]), panelBody]
  );

  // ---------- BOTTOM-LEFT: Zoom Controls ----------
  const zoomReadoutBtn = el('button', {
    type: 'button',
    className: 'wbs-btn wbs-zoom-readout',
    title: t('actions.zoomReset'),
    text: '100%',
    onClick: () => engine.resetZoom(),
  });
  const minimapToggleBtn = el('button', {
    type: 'button',
    className: `wbs-btn wbs-btn-icon${showMinimap ? ' is-active' : ''}`,
    title: t('actions.toggleMinimap'),
    html: ICONS.map,
    onClick: () => {
      showMinimap = !showMinimap;
      minimapWrap.hidden = !showMinimap;
      minimapToggleBtn.classList.toggle('is-active', showMinimap);
      if (showMinimap) engine.scheduleRender();
    },
  });

  const bottomLeftWrap = el('div', { className: 'wbs-bottom-left' }, [
    el('div', { className: 'wbs-bar' }, [
      el('button', {
        type: 'button',
        className: 'wbs-btn wbs-btn-icon',
        title: t('actions.zoomOut'),
        html: ICONS.zoomOut,
        onClick: () => engine.zoomAt(1 / 1.25),
      }),
      zoomReadoutBtn,
      el('button', {
        type: 'button',
        className: 'wbs-btn wbs-btn-icon',
        title: t('actions.zoomIn'),
        html: ICONS.zoomIn,
        onClick: () => engine.zoomAt(1.25),
      }),
      el('div', { className: 'wbs-divider' }),
      el('button', {
        type: 'button',
        className: 'wbs-btn wbs-btn-icon',
        title: t('actions.fitToScreen'),
        html: ICONS.fit,
        onClick: () => engine.fitToContent(),
      }),
      minimapToggleBtn,
    ]),
  ]);

  // ---------- BOTTOM-RIGHT: Minimap ----------
  const minimapCanvas = el('canvas', { className: 'wbs-minimap-canvas', width: 352, height: 224 });
  const minimapWrap = el('div', { className: 'wbs-minimap-wrap', hidden: !showMinimap }, [minimapCanvas]);

  // ---------- FOCUS MODE EXIT BUTTON & PRESENTATION CONTROLS ----------
  const exitFocusBtn = el('button', {
    type: 'button',
    className: 'wbs-btn wbs-btn-outline wbs-focus-exit',
    hidden: true,
    text: t('editor.exitFocus'),
    onClick: () => setFocusMode(false),
  });

  const presentationBar = el('div', { className: 'wbs-bar wbs-present-bar', hidden: true });

  // ---------- CONTEXT MENU, MODALS, DROP HINT, TOAST ----------
  const contextMenu = el('div', { className: 'wbs-ctx-menu', hidden: true });
  const modalBackdrop = el('div', { className: 'wbs-modal-backdrop', hidden: true });
  const dropHint = el('div', { className: 'wbs-drop-hint', hidden: true, text: t('tools.image') });
  const toastEl = el('div', { className: 'wbs-toast', role: 'status', 'aria-live': 'polite' });

  overlay.append(
    topLeftWrap,
    toolbarWrap,
    topRightWrap,
    leftDrawer,
    panel,
    bottomLeftWrap,
    minimapWrap,
    exitFocusBtn,
    presentationBar,
    contextMenu,
    modalBackdrop,
    dropHint,
    toastEl
  );
  root.append(tabBarEl, editorBody, imageInput, jsonInput, logoInput);

  function applyWorkspaceModeHints(modeId) {
    const modeDef = getWorkspaceMode(modeId);
    const preferred = new Set(modeDef.preferredTools || []);
    for (const [id, btn] of toolButtons.entries()) {
      btn.classList.toggle('is-mode-hint', preferred.has(id));
    }
    root.dataset.workspaceMode = modeDef.id;
  }

  async function saveTabSession() {
    prefs = await savePreferences(userId, {
      tabSession: {
        openTabs: openTabs.slice(0, 16),
        closedTabs: closedTabs.slice(-10),
        activeTabId: activeBoard?.id || null,
        splitBoardId: splitOpen ? splitBoardId : null,
        splitRatio,
      },
    });
    onPrefsChanged(prefs);
  }

  function renderTabBar() {
    tabBarEl.hidden = !showTabBar || focusMode || presentationActive;
    root.classList.toggle('has-tabbar', !tabBarEl.hidden);
    if (tabBarEl.hidden) return;
    tabBarEl.innerHTML = '';

    // Sort pinned tabs first while preserving manual order inside pinned/unpinned groups
    const ordered = [
      ...openTabs.filter((x) => x.pinned),
      ...openTabs.filter((x) => !x.pinned),
    ];
    openTabs = ordered;

    const tabsStrip = el('div', { className: 'wbs-tabs-strip' });
    for (const tab of openTabs) {
      const boardObj = allBoards.find((b) => b.id === tab.boardId) || (tab.boardId === activeBoard?.id ? activeBoard : null);
      if (!boardObj) continue;
      const isActive = boardObj.id === activeBoard?.id;
      const tabEl = el(
        'div',
        {
          className: `wbs-tab${isActive ? ' is-active' : ''}${tab.pinned ? ' is-pinned' : ''}`,
          role: 'tab',
          'aria-selected': String(isActive),
          draggable: 'true',
          title: boardObj.name,
          onClick: () => {
            if (!isActive) switchToBoard(boardObj.id);
          },
          onDragstart: (e) => {
            draggedTabId = tab.boardId;
            e.dataTransfer?.setData('text/plain', tab.boardId);
          },
          onDragover: (e) => {
            if (draggedTabId && draggedTabId !== tab.boardId) {
              e.preventDefault();
              tabEl.classList.add('is-drag-over');
            }
          },
          onDragleave: () => tabEl.classList.remove('is-drag-over'),
          onDrop: (e) => {
            e.preventDefault();
            tabEl.classList.remove('is-drag-over');
            if (!draggedTabId || draggedTabId === tab.boardId) return;
            const fromIdx = openTabs.findIndex((x) => x.boardId === draggedTabId);
            const toIdx = openTabs.findIndex((x) => x.boardId === tab.boardId);
            if (fromIdx >= 0 && toIdx >= 0) {
              const [moved] = openTabs.splice(fromIdx, 1);
              openTabs.splice(toIdx, 0, moved);
              draggedTabId = null;
              renderTabBar();
              saveTabSession();
            }
          },
        },
        [
          el('button', {
            type: 'button',
            className: `wbs-tab-pin${tab.pinned ? ' is-pinned' : ''}`,
            title: tab.pinned ? t('tabs.unpin') : t('tabs.pin'),
            html: ICONS.pin,
            onClick: (e) => {
              e.stopPropagation();
              tab.pinned = !tab.pinned;
              renderTabBar();
              saveTabSession();
            },
          }),
          el('span', { className: 'wbs-tab-label', text: boardObj.name }),
          openTabs.length > 1 && !tab.pinned
            ? el('button', {
                type: 'button',
                className: 'wbs-tab-close',
                title: t('tabs.closeTab'),
                html: ICONS.close,
                onClick: (e) => {
                  e.stopPropagation();
                  closeBoardTab(tab.boardId);
                },
              })
            : null,
        ]
      );
      tabsStrip.appendChild(tabEl);
    }

    const actionsWrap = el('div', { className: 'wbs-tabbar-actions' }, [
      el('button', {
        type: 'button',
        className: 'wbs-btn wbs-btn-sm',
        title: t('tabs.newTab'),
        html: ICONS.plus,
        onClick: () => createNewBoard(),
      }),
      closedTabs.length > 0
        ? el('button', {
            type: 'button',
            className: 'wbs-btn wbs-btn-sm',
            title: `${t('tabs.reopenClosed')} (Ctrl+Shift+T)`,
            html: ICONS.reopen,
            onClick: () => reopenLastClosedTab(),
          })
        : null,
      el('button', {
        type: 'button',
        className: `wbs-btn wbs-btn-sm${splitOpen ? ' is-active' : ''}`,
        title: t('split.toggle'),
        html: ICONS.split,
        onClick: () => toggleSplitView(),
      }),
    ]);

    tabBarEl.append(tabsStrip, actionsWrap);
  }

  async function closeBoardTab(boardId) {
    if (openTabs.length <= 1) return;
    const idx = openTabs.findIndex((x) => x.boardId === boardId);
    if (idx < 0) return;
    openTabs.splice(idx, 1);
    closedTabs = [...closedTabs.filter((id) => id !== boardId), boardId].slice(-10);
    if (activeBoard?.id === boardId) {
      const next = openTabs[Math.min(idx, openTabs.length - 1)] || openTabs[0];
      if (next) await switchToBoard(next.boardId);
    } else {
      renderTabBar();
      saveTabSession();
    }
  }

  async function reopenLastClosedTab() {
    while (closedTabs.length > 0) {
      const id = closedTabs.pop();
      const exists = allBoards.find((b) => b.id === id && !b.trashedAt);
      if (exists) {
        await switchToBoard(id);
        showToast(t('tabs.reopened', { name: exists.name }));
        return;
      }
    }
    renderTabBar();
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2300);
  }

  function setFocusMode(enabled) {
    focusMode = enabled;
    root.classList.toggle('is-focus-mode', focusMode);
    focusBtn.classList.toggle('is-active', focusMode);
    exitFocusBtn.hidden = !focusMode;
    renderTabBar();
    if (focusMode) closeLeftDrawer();
  }

  // ---------- Autosave logic (v2.2: explicit persistence & error reporting) ----------
  async function persistCurrentBoard(immediate = false) {
    if (!activeBoard) return;
    activeBoard.elements = structuredCloneSafe(engine.elements);
    activeBoard.camera = { ...engine.camera };
    activeBoard.settings = { ...engine.settings };
    activeBoard.connections = structuredCloneSafe(boardConnections);
    activeBoard.interactionMode = interactionMode;
    dirtySave = true;

    const doSave = async () => {
      if (!dirtySave) return;
      dirtySave = false;
      saveLabel.classList.remove('is-error');
      saveLabel.textContent = t('app.saving');
      try {
        activeBoard = await saveBoard(userId, activeBoard);
        await savePreferences(userId, { lastBoardId: activeBoard.id });
        allBoards = await listBoards(userId);
        saveLabel.textContent = t('app.saved');
      } catch (err) {
        dirtySave = true;
        saveLabel.classList.add('is-error');
        saveLabel.textContent = t('app.saveError');
        showToast(t('app.saveErrorDetail'));
        if (immediate) throw err;
      }
    };

    clearTimeout(saveTimer);
    if (immediate) {
      await doSave();
    } else {
      saveLabel.textContent = t('app.saving');
      saveTimer = setTimeout(() => {
        doSave().catch(() => {});
      }, 360);
    }
  }

  function runConnectionsPropagation({ rerender = true } = {}) {
    const res = propagateBoardConnections(engine.elements, boardConnections);
    engine.setBoardConnections(boardConnections);
    if (rerender) {
      engine.scheduleRender();
      syncInteractiveLayer();
    }
    return res;
  }

  function syncInteractiveLayer() {
    if (!interactiveLayer) return;
    interactiveLayer.sync({
      active: interactionMode === 'interactive',
      elements: engine.elements,
      camera: engine.camera,
      theme: engine.settings.theme,
      boards: allBoards,
      boardLookup: (id) => allBoards.find((b) => b.id === id) || null,
    });
  }

  function setInteractionMode(mode, { persist = true } = {}) {
    interactionMode = mode === 'interactive' ? 'interactive' : 'design';
    if (activeInlineEditor) commitInlineEditor();
    root.dataset.interaction = interactionMode;
    root.dataset.interactionMode = interactionMode;
    designModeBtn.classList.toggle('is-active', interactionMode === 'design');
    interactiveModeBtn.classList.toggle('is-active', interactionMode === 'interactive');
    toolbarWrap.hidden = interactionMode === 'interactive';
    engine.setInteractionMode(interactionMode);
    syncInteractiveLayer();
    if (persist) {
      persistCurrentBoard(false);
      showToast(interactionMode === 'interactive' ? t('interaction.switchedInteractive') : t('interaction.switchedDesign'));
    }
  }

  function openConnectionsManager() {
    openConnectionsModal(modalBackdrop, {
      elements: engine.elements,
      connections: boardConnections,
      t,
      onSave: async (nextConns) => {
        boardConnections = structuredCloneSafe(nextConns);
        runConnectionsPropagation();
        engine.pushHistory();
        await persistCurrentBoard(true);
        showToast(t('connections.saved'));
      },
      onClose: closeModal,
    });
  }

  // ---------- Initialize Canvas Engine & Interactive Widget Layer ----------
  const engine = new WhiteboardEngine(canvas, {
    minimapCanvas,
    loadAsset: (assetId) => getAsset(userId, assetId),
    boardLookup: (boardId) => allBoards.find((b) => b.id === boardId) || null,
    onChange: () => {
      runConnectionsPropagation({ rerender: false });
      updateHistoryButtons();
      persistCurrentBoard(false);
      renderPropertiesPanel();
      syncInteractiveLayer();
    },
    onSelectionChange: () => {
      renderContextBar();
      renderPropertiesPanel();
      if (leftDrawerMode === 'studio') renderStudioDrawer();
    },
    onToolChange: (tool) => {
      for (const [id, btn] of toolButtons.entries()) {
        btn.classList.toggle('is-active', id === tool);
      }
      renderContextBar();
    },
    onCameraChange: (cam) => {
      zoomReadoutBtn.textContent = `${Math.round(cam.zoom * 100)}%`;
      if (activeBoard?.id) {
        tabCameraCache.set(activeBoard.id, { ...cam });
      }
      if (activeInlineEditor && activeInlineEditor.readyForBlur) {
        commitInlineEditor();
      }
      syncInteractiveLayer();
    },
    onEditText: (targetEl, meta = {}) => openInlineEditor(targetEl, meta),
    onOpenRichElement: (targetEl) => openRichElementEditor(targetEl),
    onContextMenu: (info) => openCanvasContextMenu(info),
    onNotice: (code) => {
      if (code === 'locked') showToast(t('toasts.lockedNotice'));
    },
  });

  const interactiveLayer = new InteractiveWidgetLayer(stage, {
    t,
    onMutateElement: (elId, patch, { commitHistory = true, pushHistory = true, immediateSave = true } = {}) => {
      engine.updateElementById(elId, patch, commitHistory && pushHistory);
      runConnectionsPropagation();
      if (immediateSave) {
        persistCurrentBoard(true).catch(() => {});
      }
    },
    onOpenBoard: (targetId) => switchToBoard(targetId),
    onOpenModalEditor: (targetEl) => openRichElementEditor(targetEl),
    onPromoteCaptureToSticky: (sourceEl, text) => {
      const sticky = {
        id: generateId('stk'),
        type: 'sticky',
        x: Math.round((sourceEl?.x || 120) + (sourceEl?.width || 300) + 32),
        y: Math.round(sourceEl?.y || 120),
        width: 210,
        height: 150,
        rotation: 0,
        stroke: '#d97706',
        fill: '#fef08a',
        strokeWidth: 1,
        strokeStyle: 'solid',
        opacity: 1,
        text: String(text || '').trim() || 'Captured note',
        textColor: '#171717',
        fontFamily: 'sans',
        fontSize: 13.5,
        fontWeight: '400',
        fontStyle: 'normal',
        textAlign: 'left',
        locked: false,
        groupId: null,
      };
      engine.insertElements([sticky], { atCenter: false });
      showToast(t('toasts.assetInserted'));
    },
    onOpenHub: (sec) => {
      persistCurrentBoard(true).finally(() => onOpenHub(sec || 'home', activeBoard?.id));
    },
    onToast: (msg) => showToast(msg),
  });

  function openRichElementEditor(targetEl) {
    if (!targetEl) return;
    if (targetEl.type === 'smart') {
      const useLiveRenderer = isLiveOrStudioSmartType(targetEl.smartType);
      openSmartObjectModal(modalBackdrop, targetEl, {
        allElements: engine.elements,
        t,
        customRenderer: useLiveRenderer ? renderLiveWidgetConfigEditor : null,
        onCommit: async (patch, pushHist = true) => {
          engine.updateElementById(targetEl.id, patch, pushHist);
          runConnectionsPropagation();
          renderPropertiesPanel();
          await persistCurrentBoard(true);
        },
        onClose: closeModal,
      });
      return;
    }
    if (targetEl.type === 'document') {
      openDocumentModal(modalBackdrop, targetEl, {
        t,
        onCommit: async (patch, pushHist = true) => {
          engine.updateElementById(targetEl.id, patch, pushHist);
          renderPropertiesPanel();
          await persistCurrentBoard(true);
        },
        onClose: closeModal,
      });
      return;
    }
    if (targetEl.type === 'board-link') {
      const linked = allBoards.find((b) => b.id === targetEl.targetBoardId && !b.trashedAt);
      if (linked) {
        switchToBoard(linked.id);
      } else {
        showToast(t('links.brokenNotice'));
        toggleLeftDrawer('links');
      }
    }
  }

  function openMermaidFlow() {
    openMermaidImportModal(modalBackdrop, {
      t,
      theme: engine.settings.theme,
      onInsertIntoCurrent: (elems, diagramType) => {
        engine.insertElements(elems, { atCenter: true });
        showToast(t('mermaid.insertedToast', { type: diagramType, count: elems.length }));
      },
      onCreateBoard: async (elems, title) => {
        await persistCurrentBoard(true);
        const created = await saveBoard(userId, {
          id: generateId('board'),
          name: title || 'Mermaid Diagram',
          workspaceId: activeBoard.workspaceId || null,
          workspaceMode: activeBoard.workspaceMode || 'mindmap',
          camera: { x: 0, y: 0, zoom: 1 },
          settings: { ...engine.settings },
          elements: elems,
        });
        showToast(t('toasts.boardCreated'));
        await switchToBoard(created.id);
      },
      onClose: closeModal,
    });
  }

  function openAiInterchangeModal() {
    modalBackdrop.innerHTML = '';
    const host = el('div', { className: 'wbs-modal-body wbs-rich-modal-body' });
    renderAiInterchangeView(host, {
      boards: allBoards,
      activeBoard,
      t,
      theme: engine.settings.theme,
      onToast: showToast,
      onCreateBoardFromAi: async (boardData) => {
        await persistCurrentBoard(true);
        const created = await saveBoard(userId, {
          ...boardData,
          id: generateId('board'),
          workspaceId: activeBoard.workspaceId || null,
        });
        closeModal();
        showToast(t('toasts.importedJson'));
        await switchToBoard(created.id);
      },
      onMergeIntoBoard: async (targetBoardId, incomingBoard) => {
        await persistCurrentBoard(true);
        const target = allBoards.find((b) => b.id === targetBoardId) || (await getBoard(userId, targetBoardId));
        if (!target) return;
        const diff = previewMergeIntoBoard(target, incomingBoard);
        if (targetBoardId === activeBoard.id) {
          engine.insertElements(diff.shiftedElements, { atCenter: false });
          if (diff.remappedDataConnections?.length) {
            boardConnections = [...boardConnections, ...diff.remappedDataConnections];
            runConnectionsPropagation();
          }
          await persistCurrentBoard(true);
        } else {
          await saveBoard(userId, {
            ...target,
            elements: diff.mergedElements,
            connections: diff.mergedConnections || target.connections || [],
          });
          allBoards = await listBoards(userId);
        }
        closeModal();
        showToast(t('aiInterchange.mergedToast', { count: diff.addedCount }));
      },
    });

    const modal = el('div', { className: 'wbs-modal wbs-modal-xl' }, [
      el('div', { className: 'wbs-modal-header' }, [
        el('div', { className: 'wbs-modal-title-group' }, [
          el('span', { className: 'wbs-modal-title', text: t('aiInterchange.title') }),
          el('span', { className: 'wbs-modal-subtitle', text: t('aiInterchange.subtitle') }),
        ]),
        el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm', html: ICONS.close, onClick: closeModal }),
      ]),
      host,
    ]);
    modal.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Escape') closeModal();
    });
    modalBackdrop.appendChild(modal);
    modalBackdrop.hidden = false;
  }

  engine.setStyleDefaults({
    stroke: prefs.defaultPenColor || '#171717',
    fill: prefs.defaultFillColor || '#ffffff',
    strokeWidth: prefs.defaultStrokeWidth || 2,
    fontFamily: prefs.defaultFont || 'sans',
    cornerRadius: prefs.defaultCornerRadius ?? 10,
  });

  function updateHistoryButtons() {
    undoBtn.disabled = !engine.canUndo();
    redoBtn.disabled = !engine.canRedo();
  }

  // ResizeObserver adapting strictly to stage container dimensions
  const resizeObserver = new ResizeObserver((entries) => {
    for (const entry of entries) {
      const { width, height } = entry.contentRect;
      if (width > 0 && height > 0) {
        engine.resize(width, height);
      }
    }
  });
  resizeObserver.observe(stage);
  const initRect = stage.getBoundingClientRect();
  engine.resize(initRect.width || 800, initRect.height || 600);
  engine.loadBoard(activeBoard);
  listCustomWidgets(userId)
    .then((defs) => {
      if (defs.length && syncLinkedWidgetInstances(engine.elements, defs) > 0) {
        engine.scheduleRender();
        syncInteractiveLayer();
      }
    })
    .catch(() => {});
  runConnectionsPropagation({ rerender: false });
  root.dataset.theme = engine.settings.theme;
  applyWorkspaceModeHints(activeBoard.workspaceMode || prefs.workspaceMode || 'creative');
  setInteractionMode(interactionMode, { persist: false });
  if (initialFocusElementId) {
    requestAnimationFrame(() => engine.focusElement(initialFocusElementId));
  }
  renderTabBar();
  updateHistoryButtons();

  // ---------- Minimap pointer navigation ----------
  let minimapDragging = false;
  const panFromMinimap = (e) => {
    const rect = minimapCanvas.getBoundingClientRect();
    const scaleX = minimapCanvas.width / Math.max(1, rect.width);
    const scaleY = minimapCanvas.height / Math.max(1, rect.height);
    const mx = (e.clientX - rect.left) * scaleX;
    const my = (e.clientY - rect.top) * scaleY;
    const world = engine.minimapClientToWorld(mx, my);
    engine.panToWorldCenter(world.x, world.y);
  };
  minimapCanvas.addEventListener('pointerdown', (e) => {
    minimapDragging = true;
    minimapCanvas.setPointerCapture?.(e.pointerId);
    panFromMinimap(e);
  });
  minimapCanvas.addEventListener('pointermove', (e) => {
    if (minimapDragging) panFromMinimap(e);
  });
  minimapCanvas.addEventListener('pointerup', () => {
    minimapDragging = false;
  });

  // ============================================================================
  // CRITICAL BUG #1 FIX — Bulletproof Standalone & In-Shape Inline Text Editor
  // ============================================================================
  function cancelInlineEditor() {
    if (!activeInlineEditor) return;
    const { textarea, elementId, isFrame, isNew, originalText, blurGuardTimer } = activeInlineEditor;
    clearTimeout(blurGuardTimer);
    activeInlineEditor = null;
    textarea.remove();
    engine.editingElementId = null;

    const target = engine.elements.find((e) => e.id === elementId);
    if (target) {
      if (isNew && target.type === 'text') {
        // Remove newly created uncommitted standalone text cleanly
        engine.elements = engine.elements.filter((e) => e.id !== elementId);
        engine.selectedIds.delete(elementId);
        engine.onSelectionChange(engine.getSelectedElements());
      } else if (!isNew) {
        if (isFrame) target.title = originalText;
        else target.text = originalText;
      }
    }
    engine.scheduleRender();
  }

  function commitInlineEditor() {
    if (!activeInlineEditor) return;
    const { textarea, elementId, isFrame, isNew, originalText, blurGuardTimer } = activeInlineEditor;
    clearTimeout(blurGuardTimer);
    const val = textarea.value;
    activeInlineEditor = null;
    textarea.remove();
    engine.editingElementId = null;

    const target = engine.elements.find((e) => e.id === elementId);
    if (target) {
      if (isFrame) {
        const nextTitle = val.trim() || t('placeholders.frame');
        if (nextTitle !== originalText) {
          engine.updateElementById(elementId, { title: nextTitle }, true);
        }
      } else if (target.type === 'text') {
        if (!val.trim()) {
          engine.elements = engine.elements.filter((e) => e.id !== elementId);
          engine.selectedIds.delete(elementId);
          if (!isNew) engine.pushHistory();
          engine.onSelectionChange(engine.getSelectedElements());
          engine.scheduleRender();
          return;
        }
        const measured = engine.measureTextBox(val, target);
        const nextW = Math.max(target.width, measured.width);
        const nextH = Math.max(measured.height, Math.ceil((target.fontSize || 18) * 1.6));
        if (isNew || val !== originalText || nextW !== target.width || nextH !== target.height) {
          engine.updateElementById(elementId, { text: val, width: nextW, height: nextH }, true);
        }
      } else {
        // Sticky note or geometric shape text
        if (val !== originalText) {
          engine.updateElementById(elementId, { text: val }, true);
        }
      }
    }
    engine.scheduleRender();
  }

  function openInlineEditor(target, { isNew = false } = {}) {
    if (!target) return;
    if (activeInlineEditor) commitInlineEditor();

    const b = getElementBounds(target);
    const isFrame = target.type === 'frame';
    const isStandaloneText = target.type === 'text';
    const originalText = isFrame ? target.title || '' : target.text || '';

    const topLeft = isFrame
      ? engine.worldToScreen(b.x, b.y - 30 / engine.camera.zoom)
      : engine.worldToScreen(b.x, b.y);
    const w = Math.max(140, b.width * engine.camera.zoom);
    const h = isFrame ? 30 : Math.max(38, b.height * engine.camera.zoom);

    const textarea = document.createElement('textarea');
    textarea.className = 'wbs-inline-editor';
    textarea.dataset.wbsTextEditor = 'true';
    textarea.setAttribute('aria-label', isFrame ? t('placeholders.frame') : t('placeholders.text'));
    textarea.setAttribute('spellcheck', 'true');
    textarea.setAttribute('autocomplete', 'off');
    textarea.value = originalText;
    textarea.placeholder = isFrame
      ? t('placeholders.frame')
      : target.type === 'sticky'
      ? t('placeholders.sticky')
      : t('placeholders.text');

    const pad = target.type === 'sticky' ? 16 : isStandaloneText ? 4 : 10;
    const scaledFont = Math.max(12, (isFrame ? 13 : target.fontSize || 18) * engine.camera.zoom);
    const stack = FONT_STACKS[target.fontFamily] || FONT_STACKS.sans;
    const isDark = engine.settings.theme === 'dark';

    Object.assign(textarea.style, {
      left: `${Math.max(4, topLeft.x)}px`,
      top: `${Math.max(4, topLeft.y)}px`,
      width: `${isFrame ? Math.min(w, 260) : w}px`,
      height: `${h}px`,
      padding: isFrame ? '3px 7px' : `${pad * engine.camera.zoom}px`,
      fontFamily: stack,
      fontSize: `${scaledFont}px`,
      fontWeight: isFrame ? '600' : target.fontWeight || '500',
      fontStyle: target.fontStyle || 'normal',
      textAlign: isFrame ? 'left' : target.textAlign || (target.type === 'sticky' || isStandaloneText ? 'left' : 'center'),
      color: isFrame
        ? isDark
          ? '#ededed'
          : '#171717'
        : target.textColor || target.stroke || (isDark ? '#f5f5f5' : '#171717'),
      backgroundColor: isFrame
        ? isDark
          ? '#18181b'
          : '#ffffff'
        : isStandaloneText
        ? isDark
          ? 'rgba(17,17,17,0.82)'
          : 'rgba(255,255,255,0.86)'
        : 'transparent',
      userSelect: 'text',
      pointerEvents: 'auto',
      touchAction: 'auto',
    });

    const autoSizeText = () => {
      if (!isStandaloneText) return;
      const measured = engine.measureTextBox(textarea.value, target);
      const nextWorldW = Math.max(160, measured.width);
      const nextWorldH = Math.max(38, measured.height);
      target.width = nextWorldW;
      target.height = nextWorldH;
      textarea.style.width = `${Math.min(root.clientWidth - 24, nextWorldW * engine.camera.zoom)}px`;
      textarea.style.height = `${Math.max(38, nextWorldH * engine.camera.zoom)}px`;
    };

    // Completely isolate keyboard & pointer events from canvas and host application shortcuts
    const stopEvent = (e) => {
      e.stopPropagation();
    };
    for (const evtName of ['pointerdown', 'mousedown', 'mouseup', 'click', 'dblclick', 'keypress', 'keyup', 'copy', 'cut', 'paste']) {
      textarea.addEventListener(evtName, stopEvent);
    }

    textarea.addEventListener('input', (e) => {
      e.stopPropagation();
      autoSizeText();
    });

    textarea.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Escape') {
        e.preventDefault();
        cancelInlineEditor();
        return;
      }
      if ((isFrame && e.key === 'Enter' && !e.shiftKey) || ((e.metaKey || e.ctrlKey) && e.key === 'Enter')) {
        e.preventDefault();
        commitInlineEditor();
      }
    });

    const state = {
      textarea,
      elementId: target.id,
      isFrame,
      isNew,
      originalText,
      openedAt: performance.now(),
      readyForBlur: false,
      blurGuardTimer: null,
    };

    textarea.addEventListener('blur', () => {
      if (!activeInlineEditor || activeInlineEditor !== state) return;
      // Guard against browser / host focus bounce immediately after click placement
      if (!state.readyForBlur) {
        requestAnimationFrame(() => {
          if (activeInlineEditor === state && document.activeElement !== textarea) {
            textarea.focus({ preventScroll: true });
          }
        });
        return;
      }
      commitInlineEditor();
    });

    overlay.appendChild(textarea);
    activeInlineEditor = state;

    const focusNow = () => {
      if (activeInlineEditor !== state) return;
      textarea.focus({ preventScroll: true });
      if (!isNew && originalText) {
        textarea.setSelectionRange(originalText.length, originalText.length);
      }
    };
    focusNow();
    requestAnimationFrame(focusNow);

    // Enable blur-commit only after focus settles (protects against host app focus steal during click)
    state.blurGuardTimer = setTimeout(() => {
      if (activeInlineEditor === state) {
        state.readyForBlur = true;
        if (document.activeElement !== textarea) {
          textarea.focus({ preventScroll: true });
        }
      }
    }, 140);
  }

  // ---------- Contextual Quick Formatting Bar ----------
  function renderContextBar() {
    contextBar.innerHTML = '';
    if (prefs.showContextualToolbar === false) {
      contextBar.hidden = true;
      return;
    }
    const selected = engine.getSelectedElements();
    const isDrawingTool = engine.tool === 'pen' || engine.tool === 'highlighter';

    if (!selected.length && !isDrawingTool) {
      contextBar.hidden = true;
      return;
    }

    contextBar.hidden = false;

    if (isDrawingTool && !selected.length) {
      const isHi = engine.tool === 'highlighter';
      const swatches = isHi ? HIGHLIGHTER_SWATCHES : STROKE_SWATCHES;
      const currentColor = isHi ? engine.styleDefaults.highlighterColor : engine.styleDefaults.stroke;

      const swRow = el('div', { className: 'wbs-swatch-row' });
      for (const col of swatches) {
        swRow.appendChild(
          el('button', {
            type: 'button',
            className: `wbs-swatch${currentColor === col ? ' is-selected' : ''}`,
            style: `background:${col}`,
            title: col,
            onClick: () => {
              engine.setStyleDefaults(isHi ? { highlighterColor: col } : { stroke: col });
              renderContextBar();
            },
          })
        );
      }
      const picker = el('input', {
        type: 'color',
        className: 'wbs-color-picker',
        value: currentColor.startsWith('#') ? currentColor : '#171717',
        title: t('properties.customColor'),
        onInput: (e) => {
          engine.setStyleDefaults(isHi ? { highlighterColor: e.target.value } : { stroke: e.target.value });
        },
      });
      const widthInput = el('input', {
        type: 'range',
        className: 'wbs-range',
        style: 'width: 72px',
        min: 1,
        max: 16,
        value: engine.styleDefaults.strokeWidth,
        title: t('properties.strokeWidth'),
        onInput: (e) => engine.setStyleDefaults({ strokeWidth: Number(e.target.value) }),
      });

      contextBar.append(swRow, picker, el('div', { className: 'wbs-divider' }), widthInput);
      return;
    }

    const first = selected[0];
    const isSticky = selected.every((e) => e.type === 'sticky');
    const isTextOnly = selected.every((e) => e.type === 'text');
    const colorKey = isSticky ? 'fill' : isTextOnly ? 'textColor' : 'stroke';
    const palette = isSticky ? STICKY_SWATCHES : STROKE_SWATCHES.slice(0, 7);
    const activeColor = first[colorKey] || '#171717';

    if (selected.length === 1 && (first.type === 'smart' || first.type === 'document' || first.type === 'board-link')) {
      const actionLabel =
        first.type === 'smart'
          ? t('smart.editObject')
          : first.type === 'document'
          ? t('documents.editDocument')
          : t('links.openLinkedBoard');
      contextBar.append(
        el('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-sm wbs-btn-primary',
          text: actionLabel,
          onClick: () => openRichElementEditor(first),
        }),
        el('div', { className: 'wbs-divider' })
      );
    }

    if (first.type !== 'image' && first.type !== 'smart' && first.type !== 'document' && first.type !== 'board-link') {
      const swRow = el('div', { className: 'wbs-swatch-row' });
      for (const col of palette) {
        swRow.appendChild(
          el('button', {
            type: 'button',
            className: `wbs-swatch${activeColor === col ? ' is-selected' : ''}`,
            style: `background:${col}`,
            title: col,
            onClick: () => engine.updateSelected({ [colorKey]: col }),
          })
        );
      }
      const customPicker = el('input', {
        type: 'color',
        className: 'wbs-color-picker',
        value: activeColor.startsWith('#') ? activeColor : '#171717',
        title: t('properties.customColor'),
        onInput: (e) => engine.updateSelected({ [colorKey]: e.target.value }, false),
        onChange: (e) => engine.updateSelected({ [colorKey]: e.target.value }, true),
      });
      contextBar.append(swRow, customPicker, el('div', { className: 'wbs-divider' }));
    }

    const allLocked = selected.every((e) => e.locked);
    const hasGrouped = selected.some((e) => e.groupId);

    if (selected.length >= 2 || hasGrouped) {
      contextBar.appendChild(
        el('button', {
          type: 'button',
          className: `wbs-btn wbs-btn-sm${hasGrouped ? ' is-active' : ''}`,
          title: hasGrouped ? t('actions.ungroup') : t('actions.group'),
          html: ICONS.group,
          onClick: () => (hasGrouped ? engine.ungroupSelected() : engine.groupSelected()),
        })
      );
    }

    contextBar.append(
      el('button', {
        type: 'button',
        className: `wbs-btn wbs-btn-sm${allLocked ? ' is-active' : ''}`,
        title: allLocked ? t('actions.unlock') : t('actions.lock'),
        html: allLocked ? ICONS.lock : ICONS.unlock,
        onClick: () => engine.toggleLockSelected(),
      }),
      el('button', {
        type: 'button',
        className: 'wbs-btn wbs-btn-sm',
        title: t('actions.duplicate'),
        html: ICONS.copy,
        onClick: () => engine.duplicateSelected(),
      }),
      el('button', {
        type: 'button',
        className: 'wbs-btn wbs-btn-sm',
        title: t('editor.saveSelectionAsAsset'),
        html: ICONS.bookmark,
        onClick: () => openSaveAsAssetModal(selected),
      }),
      el('button', {
        type: 'button',
        className: 'wbs-btn wbs-btn-sm wbs-btn-danger',
        title: t('actions.delete'),
        html: ICONS.trash,
        onClick: () => engine.deleteSelected(),
      })
    );
  }

  // ---------- Right Collapsible Properties & Upgraded Layers Panel ----------
  function renderPropertiesPanel() {
    panelBody.innerHTML = '';
    const selected = engine.getSelectedElements();

    if (!selected.length) {
      panelTitle.textContent = t('properties.canvas');
      panelSub.textContent = t('boards.elementsCount', { count: engine.elements.length });

      const themeSec = el('div', { className: 'wbs-prop-section' }, [
        el('div', { className: 'wbs-prop-label', text: t('properties.theme') }),
        el('div', { className: 'wbs-segmented' }, [
          el('button', {
            type: 'button',
            className: `wbs-seg-btn${engine.settings.theme === 'light' ? ' is-active' : ''}`,
            text: t('properties.light'),
            onClick: () => {
              engine.setSettings({ theme: 'light' });
              root.dataset.theme = 'light';
            },
          }),
          el('button', {
            type: 'button',
            className: `wbs-seg-btn${engine.settings.theme === 'dark' ? ' is-active' : ''}`,
            text: t('properties.dark'),
            onClick: () => {
              engine.setSettings({ theme: 'dark' });
              root.dataset.theme = 'dark';
            },
          }),
        ]),
      ]);

      const bgSec = el('div', { className: 'wbs-prop-section' }, [
        el('div', { className: 'wbs-prop-label', text: t('properties.background') }),
        el(
          'div',
          { className: 'wbs-segmented' },
          [
            ['dots', 'properties.patternDots'],
            ['grid', 'properties.patternGrid'],
            ['plain', 'properties.patternPlain'],
          ].map(([val, key]) =>
            el('button', {
              type: 'button',
              className: `wbs-seg-btn${engine.settings.background === val ? ' is-active' : ''}`,
              text: t(key),
              onClick: () => engine.setSettings({ background: val }),
            })
          )
        ),
      ]);

      const snapSec = el('div', { className: 'wbs-prop-section' }, [
        el('div', { className: 'wbs-toggle-row' }, [
          el('span', { text: t('properties.snapToGrid') }),
          el('button', {
            type: 'button',
            className: `wbs-switch${engine.settings.snapToGrid ? ' is-on' : ''}`,
            'aria-pressed': String(engine.settings.snapToGrid),
            onClick: () => engine.setSettings({ snapToGrid: !engine.settings.snapToGrid }),
          }),
        ]),
        el('div', { className: 'wbs-toggle-row' }, [
          el('span', { text: t('properties.smartGuides') }),
          el('button', {
            type: 'button',
            className: `wbs-switch${engine.settings.smartGuides ? ' is-on' : ''}`,
            'aria-pressed': String(engine.settings.smartGuides),
            onClick: () => engine.setSettings({ smartGuides: !engine.settings.smartGuides }),
          }),
        ]),
        el('div', { className: 'wbs-toggle-row' }, [
          el('span', { text: t('properties.gridSize') }),
          el(
            'select',
            {
              className: 'wbs-select',
              onChange: (e) => engine.setSettings({ gridSize: Number(e.target.value) }),
            },
            [16, 20, 24, 32, 48].map((sz) =>
              el('option', { value: sz, text: `${sz}px`, selected: engine.settings.gridSize === sz })
            )
          ),
        ]),
      ]);

      // Upgraded Layers section: search + hide/show + rename + lock + zoom
      const layersSearchInput = el('input', {
        type: 'search',
        className: 'wbs-input',
        placeholder: t('editor.searchLayers'),
        value: layerSearch,
        onInput: (e) => {
          layerSearch = e.target.value;
          renderLayersRows();
        },
      });
      const layersList = el('div', { className: 'wbs-layers-list' });

      const renderLayersRows = () => {
        layersList.innerHTML = '';
        const q = layerSearch.trim().toLowerCase();
        const items = [];
        for (let i = engine.elements.length - 1; i >= 0; i--) {
          const item = engine.elements[i];
          const label =
            item.name ||
            (item.type === 'frame'
              ? item.title || 'Frame'
              : item.text
              ? item.text.replace(/\s+/g, ' ').slice(0, 28)
              : item.type.charAt(0).toUpperCase() + item.type.slice(1));
          if (q && !label.toLowerCase().includes(q) && !item.type.toLowerCase().includes(q)) continue;
          items.push({ item, label });
        }

        if (!items.length) {
          layersList.appendChild(
            el('div', {
              style: 'font-size:12px;color:var(--wbs-text-subtle);padding:6px 0;',
              text: t('properties.noLayers'),
            })
          );
          return;
        }

        for (const { item, label } of items) {
          const row = el(
            'div',
            {
              className: `wbs-layer-row${engine.selectedIds.has(item.id) ? ' is-selected' : ''}${item.hidden ? ' is-hidden-layer' : ''}`,
              onClick: (e) => {
                if (!item.hidden) engine.selectById(item.id, e.shiftKey);
              },
              onDblclick: () => {
                if (!item.hidden) engine.zoomToElement(item);
              },
            },
            [
              el('span', { className: 'wbs-layer-name', text: label, title: label }),
              el('div', { className: 'wbs-layer-actions' }, [
                el('button', {
                  type: 'button',
                  className: 'wbs-btn wbs-btn-sm',
                  title: t('boards.rename'),
                  html: ICONS.edit,
                  onClick: (e) => {
                    e.stopPropagation();
                    openRenameLayerModal(item, label);
                  },
                }),
                el('button', {
                  type: 'button',
                  className: 'wbs-btn wbs-btn-sm',
                  title: item.hidden ? t('editor.showLayer') : t('editor.hideLayer'),
                  html: item.hidden ? ICONS.eyeOff : ICONS.eye,
                  style: item.hidden ? 'opacity:1' : 'opacity:0.48',
                  onClick: (e) => {
                    e.stopPropagation();
                    engine.updateElementById(item.id, { hidden: !item.hidden }, true);
                  },
                }),
                el('button', {
                  type: 'button',
                  className: 'wbs-btn wbs-btn-sm',
                  title: item.locked ? t('actions.unlock') : t('actions.lock'),
                  html: item.locked ? ICONS.lock : ICONS.unlock,
                  style: item.locked ? 'opacity:1' : 'opacity:0.48',
                  onClick: (e) => {
                    e.stopPropagation();
                    engine.updateElementById(item.id, { locked: !item.locked }, true);
                  },
                }),
              ]),
            ]
          );
          layersList.appendChild(row);
        }
      };

      renderLayersRows();

      const layersSec = el('div', { className: 'wbs-prop-section' }, [
        el('div', { className: 'wbs-prop-label' }, [
          el('span', { text: t('properties.layers') }),
          el('span', { className: 'wbs-prop-value', text: String(engine.elements.length) }),
        ]),
        layersSearchInput,
        layersList,
      ]);

      const customBgRow = el('div', { className: 'wbs-prop-section' }, [
        el('div', { className: 'wbs-prop-label' }, [
          el('span', { text: t('properties.customCanvasBg') }),
          engine.settings.customBgColor
            ? el('button', {
                type: 'button',
                className: 'wbs-btn wbs-btn-sm',
                text: t('actions.reset'),
                onClick: () => {
                  engine.setSettings({ customBgColor: '' });
                  renderPropertiesPanel();
                },
              })
            : null,
        ]),
        el('div', { className: 'wbs-color-custom-row' }, [
          el('input', {
            type: 'color',
            className: 'wbs-color-native',
            value: engine.settings.customBgColor || (engine.settings.theme === 'dark' ? '#0a0a0a' : '#fafafa'),
            onInput: (e) => engine.setSettings({ customBgColor: e.target.value }),
          }),
          el('span', {
            className: 'wbs-prop-value',
            text: engine.settings.customBgColor || t('properties.defaultBg'),
          }),
        ]),
      ]);

      panelBody.append(themeSec, bgSec, customBgRow, snapSec, layersSec);
      return;
    }

    // ---------- Element Inspector ----------
    const first = selected[0];
    panelTitle.textContent = t('properties.title');
    panelSub.textContent = t('properties.selection', { count: selected.length });

    if (selected.length === 1 && first.type === 'frame') {
      panelBody.appendChild(
        el('div', { className: 'wbs-prop-section' }, [
          el('div', { className: 'wbs-prop-label', text: t('properties.frameTitle') }),
          el('input', {
            type: 'text',
            className: 'wbs-input',
            value: first.title || '',
            onChange: (e) => engine.updateElementById(first.id, { title: e.target.value }, true),
          }),
        ])
      );
    }

    const hasStroke = selected.some((e) => !['text', 'sticky', 'image'].includes(e.type));
    const hasFill = selected.some((e) => ['rect', 'ellipse', 'diamond', 'triangle', 'frame', 'sticky'].includes(e.type));
    const hasText = selected.some((e) => ['text', 'sticky', 'rect', 'ellipse', 'diamond', 'triangle'].includes(e.type));

    if (hasStroke) {
      panelBody.appendChild(
        buildColorSection(t('properties.strokeColor'), STROKE_SWATCHES, first.stroke || '#171717', (col, commit) => {
          engine.updateSelected({ stroke: col }, commit);
          engine.setStyleDefaults({ stroke: col });
        })
      );
    }

    if (hasFill) {
      const isStickySel = selected.every((e) => e.type === 'sticky');
      panelBody.appendChild(
        buildColorSection(
          isStickySel ? t('properties.stickyColor') : t('properties.fillColor'),
          isStickySel ? STICKY_SWATCHES : FILL_SWATCHES,
          first.fill || 'transparent',
          (col, commit) => {
            engine.updateSelected({ fill: col }, commit);
            engine.setStyleDefaults(isStickySel ? { stickyColor: col } : { fill: col });
          }
        )
      );
    }

    if (hasStroke) {
      const swVal = el('span', { className: 'wbs-prop-value', text: `${first.strokeWidth ?? 2}px` });
      const strokeSec = el('div', { className: 'wbs-prop-section' }, [
        el('div', { className: 'wbs-prop-label' }, [el('span', { text: t('properties.strokeWidth') }), swVal]),
        el('input', {
          type: 'range',
          className: 'wbs-range',
          min: 0,
          max: 24,
          step: 1,
          value: first.strokeWidth ?? 2,
          onInput: (e) => {
            const v = Number(e.target.value);
            swVal.textContent = `${v}px`;
            engine.updateSelected({ strokeWidth: v }, false);
          },
          onChange: (e) => engine.updateSelected({ strokeWidth: Number(e.target.value) }, true),
        }),
      ]);

      if (selected.some((e) => ['rect', 'ellipse', 'diamond', 'triangle', 'line', 'arrow'].includes(e.type))) {
        strokeSec.append(
          el('div', { className: 'wbs-prop-label', text: t('properties.strokeStyle') }),
          el(
            'div',
            { className: 'wbs-segmented' },
            [
              ['solid', 'properties.solid'],
              ['dashed', 'properties.dashed'],
              ['dotted', 'properties.dotted'],
            ].map(([val, key]) =>
              el('button', {
                type: 'button',
                className: `wbs-seg-btn${(first.strokeStyle || 'solid') === val ? ' is-active' : ''}`,
                text: t(key),
                onClick: () => engine.updateSelected({ strokeStyle: val }, true),
              })
            )
          )
        );
      }

      if (selected.some((e) => e.type === 'rect' || e.type === 'image')) {
        const crVal = el('span', { className: 'wbs-prop-value', text: `${first.cornerRadius ?? 0}px` });
        strokeSec.append(
          el('div', { className: 'wbs-prop-label' }, [el('span', { text: t('properties.cornerRadius') }), crVal]),
          el('input', {
            type: 'range',
            className: 'wbs-range',
            min: 0,
            max: 48,
            step: 2,
            value: first.cornerRadius ?? 0,
            onInput: (e) => {
              const v = Number(e.target.value);
              crVal.textContent = `${v}px`;
              engine.updateSelected({ cornerRadius: v }, false);
            },
            onChange: (e) => engine.updateSelected({ cornerRadius: Number(e.target.value) }, true),
          })
        );
      }
      panelBody.appendChild(strokeSec);
    }

    if (selected.some((e) => e.type === 'line' || e.type === 'arrow')) {
      panelBody.appendChild(
        el('div', { className: 'wbs-prop-section' }, [
          el('div', { className: 'wbs-prop-label', text: t('properties.arrowheads') }),
          el('div', { className: 'wbs-grid-2' }, [
            el('button', {
              type: 'button',
              className: `wbs-btn wbs-btn-sm wbs-btn-outline${first.arrowStart ? ' is-active' : ''}`,
              text: t('properties.arrowStart'),
              onClick: () => engine.updateSelected({ arrowStart: !first.arrowStart }, true),
            }),
            el('button', {
              type: 'button',
              className: `wbs-btn wbs-btn-sm wbs-btn-outline${first.arrowEnd ? ' is-active' : ''}`,
              text: t('properties.arrowEnd'),
              onClick: () => engine.updateSelected({ arrowEnd: !first.arrowEnd }, true),
            }),
          ]),
        ])
      );
    }

    if (hasText) {
      const fontSec = el('div', { className: 'wbs-prop-section' }, [
        el('div', { className: 'wbs-prop-label', text: t('properties.typography') }),
        el('div', { className: 'wbs-grid-2' }, [
          el(
            'select',
            {
              className: 'wbs-select',
              onChange: (e) => {
                engine.updateSelected({ fontFamily: e.target.value }, true);
                engine.setStyleDefaults({ fontFamily: e.target.value });
              },
            },
            [
              ['sans', 'Sans'],
              ['serif', 'Serif'],
              ['mono', 'Mono'],
              ['hand', 'Hand'],
            ].map(([val, label]) =>
              el('option', { value: val, text: label, selected: (first.fontFamily || 'sans') === val })
            )
          ),
          el(
            'select',
            {
              className: 'wbs-select',
              onChange: (e) => {
                engine.updateSelected({ fontSize: Number(e.target.value) }, true);
                engine.setStyleDefaults({ fontSize: Number(e.target.value) });
              },
            },
            [12, 14, 16, 18, 22, 28, 36, 48].map((sz) =>
              el('option', { value: sz, text: `${sz}px`, selected: (first.fontSize || 16) === sz })
            )
          ),
        ]),
        el('div', { className: 'wbs-grid-2' }, [
          el('button', {
            type: 'button',
            className: `wbs-btn wbs-btn-sm wbs-btn-outline${first.fontWeight === '700' ? ' is-active' : ''}`,
            text: t('properties.bold'),
            onClick: () => engine.updateSelected({ fontWeight: first.fontWeight === '700' ? '400' : '700' }, true),
          }),
          el('button', {
            type: 'button',
            className: `wbs-btn wbs-btn-sm wbs-btn-outline${first.fontStyle === 'italic' ? ' is-active' : ''}`,
            text: t('properties.italic'),
            onClick: () => engine.updateSelected({ fontStyle: first.fontStyle === 'italic' ? 'normal' : 'italic' }, true),
          }),
        ]),
        el(
          'div',
          { className: 'wbs-segmented' },
          ['left', 'center', 'right'].map((al) =>
            el('button', {
              type: 'button',
              className: `wbs-seg-btn${(first.textAlign || 'left') === al ? ' is-active' : ''}`,
              text: al.charAt(0).toUpperCase() + al.slice(1),
              onClick: () => engine.updateSelected({ textAlign: al }, true),
            })
          )
        ),
      ]);
      panelBody.appendChild(fontSec);
      panelBody.appendChild(
        buildColorSection(t('properties.textColor'), STROKE_SWATCHES, first.textColor || '#171717', (col, commit) => {
          engine.updateSelected({ textColor: col }, commit);
          engine.setStyleDefaults({ textColor: col });
        })
      );
    }

    const opVal = el('span', { className: 'wbs-prop-value', text: `${Math.round((first.opacity ?? 1) * 100)}%` });
    panelBody.appendChild(
      el('div', { className: 'wbs-prop-section' }, [
        el('div', { className: 'wbs-prop-label' }, [el('span', { text: t('properties.opacity') }), opVal]),
        el('input', {
          type: 'range',
          className: 'wbs-range',
          min: 10,
          max: 100,
          step: 5,
          value: Math.round((first.opacity ?? 1) * 100),
          onInput: (e) => {
            const v = Number(e.target.value);
            opVal.textContent = `${v}%`;
            engine.updateSelected({ opacity: v / 100 }, false);
          },
          onChange: (e) => engine.updateSelected({ opacity: Number(e.target.value) / 100 }, true),
        }),
      ])
    );

    if (selected.length === 1 && first.type !== 'line' && first.type !== 'arrow') {
      const b = getElementBounds(first);
      panelBody.appendChild(
        el('div', { className: 'wbs-prop-section' }, [
          el('div', { className: 'wbs-prop-label', text: t('properties.transform') }),
          el('div', { className: 'wbs-grid-3' }, [
            el('label', { className: 'wbs-num-field' }, [
              el('span', { text: t('properties.width') }),
              el('input', {
                type: 'number',
                min: 12,
                value: Math.round(b.width),
                onChange: (e) => engine.updateElementById(first.id, { width: Math.max(12, Number(e.target.value)) }, true),
              }),
            ]),
            el('label', { className: 'wbs-num-field' }, [
              el('span', { text: t('properties.height') }),
              el('input', {
                type: 'number',
                min: 12,
                value: Math.round(b.height),
                onChange: (e) => engine.updateElementById(first.id, { height: Math.max(12, Number(e.target.value)) }, true),
              }),
            ]),
            el('label', { className: 'wbs-num-field' }, [
              el('span', { text: '°' }),
              el('input', {
                type: 'number',
                value: Math.round(first.rotation || 0),
                onChange: (e) => engine.updateElementById(first.id, { rotation: Number(e.target.value) || 0 }, true),
              }),
            ]),
          ]),
        ])
      );
    }

    if (selected.length >= 2) {
      panelBody.appendChild(
        el('div', { className: 'wbs-prop-section' }, [
          el('div', { className: 'wbs-prop-label', text: t('properties.alignObjects') }),
          el(
            'div',
            { className: 'wbs-grid-3' },
            [
              ['left', 'L', 'actions.alignLeft'],
              ['centerH', 'C', 'actions.alignCenterH'],
              ['right', 'R', 'actions.alignRight'],
              ['top', 'T', 'actions.alignTop'],
              ['centerV', 'M', 'actions.alignCenterV'],
              ['bottom', 'B', 'actions.alignBottom'],
            ].map(([mode, lbl, titleKey]) =>
              el('button', {
                type: 'button',
                className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
                title: t(titleKey),
                text: lbl,
                onClick: () => engine.alignSelected(mode),
              })
            )
          ),
          selected.length >= 3 &&
            el('div', { className: 'wbs-grid-2' }, [
              el('button', {
                type: 'button',
                className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
                text: 'Dist H',
                title: t('actions.distributeH'),
                onClick: () => engine.alignSelected('distributeH'),
              }),
              el('button', {
                type: 'button',
                className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
                text: 'Dist V',
                title: t('actions.distributeV'),
                onClick: () => engine.alignSelected('distributeV'),
              }),
            ]),
        ])
      );
    }

    panelBody.appendChild(
      el('div', { className: 'wbs-prop-section' }, [
        el('div', { className: 'wbs-prop-label', text: t('properties.arrange') }),
        el(
          'div',
          { className: 'wbs-grid-4' },
          [
            ['back', 'Back', 'actions.sendBack'],
            ['backward', '-1', 'actions.sendBackward'],
            ['forward', '+1', 'actions.bringForward'],
            ['front', 'Front', 'actions.bringFront'],
          ].map(([dir, lbl, titleKey]) =>
            el('button', {
              type: 'button',
              className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
              title: t(titleKey),
              text: lbl,
              onClick: () => engine.reorderSelected(dir),
            })
          )
        ),
        el('div', { className: 'wbs-grid-2', style: 'margin-top:6px;' }, [
          el('button', {
            type: 'button',
            className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
            text: t('editor.saveAsTemplateShort'),
            onClick: () => openSaveAsTemplateModal(selected),
          }),
          el('button', {
            type: 'button',
            className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
            text: t('editor.saveAsAssetShort'),
            onClick: () => openSaveAsAssetModal(selected),
          }),
        ]),
      ])
    );
  }

  function buildColorSection(labelText, swatches, current, onPick) {
    const swRow = el('div', { className: 'wbs-swatch-row' });
    for (const col of swatches) {
      swRow.appendChild(
        el('button', {
          type: 'button',
          className: `wbs-swatch${col === 'transparent' ? ' wbs-swatch-transparent' : ''}${current === col ? ' is-selected' : ''}`,
          style: col === 'transparent' ? '' : `background:${col}`,
          title: col === 'transparent' ? t('properties.noFill') : col,
          onClick: () => onPick(col, true),
        })
      );
    }
    swRow.appendChild(
      el('input', {
        type: 'color',
        className: 'wbs-color-picker',
        value: current && current.startsWith('#') ? current : '#171717',
        title: t('properties.customColor'),
        onInput: (e) => onPick(e.target.value, false),
        onChange: (e) => onPick(e.target.value, true),
      })
    );
    return el('div', { className: 'wbs-prop-section' }, [
      el('div', { className: 'wbs-prop-label', text: labelText }),
      swRow,
    ]);
  }

  // ---------- RIGHT-CLICK CONTEXT MENU ----------
  function closeContextMenu() {
    contextMenu.hidden = true;
    contextMenu.innerHTML = '';
  }

  function openCanvasContextMenu({ sx, sy, world, hit }) {
    closeContextMenu();
    const selected = engine.getSelectedElements();

    const addItem = (label, onClick, { danger = false, shortcut = '' } = {}) => {
      contextMenu.appendChild(
        el(
          'button',
          {
            type: 'button',
            className: `wbs-menu-item${danger ? ' is-danger' : ''}`,
            onClick: () => {
              closeContextMenu();
              onClick();
            },
          },
          [el('span', { text: label }), shortcut ? el('span', { className: 'wbs-menu-kbd', text: shortcut }) : null]
        )
      );
    };
    const addSep = () => contextMenu.appendChild(el('div', { className: 'wbs-menu-sep' }));

    if (selected.length > 0) {
      const first = selected[0];
      if (selected.length === 1 && (first.type === 'smart' || first.type === 'document' || first.type === 'board-link')) {
        const lbl =
          first.type === 'smart'
            ? t('smart.editObject')
            : first.type === 'document'
            ? t('documents.editDocument')
            : t('links.openLinkedBoard');
        addItem(lbl, () => openRichElementEditor(first));
        addSep();
      } else if (
        selected.length === 1 &&
        !first.locked &&
        ['text', 'sticky', 'rect', 'ellipse', 'diamond', 'triangle', 'frame'].includes(first.type)
      ) {
        addItem(t('editor.editText'), () => {
          engine.editingElementId = first.id;
          openInlineEditor(first, { isNew: false });
        });
        addSep();
      }
      addItem(t('actions.copy'), () => {
        if (engine.copySelected()) {
          writeSharedClipboard(engine.clipboard);
          showToast(t('toasts.copied'));
        }
      }, { shortcut: 'Ctrl+C' });
      const sharedClip = readSharedClipboard();
      if (engine.clipboard.length > 0 || sharedClip.length > 0) {
        addItem(t('actions.paste'), () => {
          if (!engine.clipboard.length && sharedClip.length) engine.clipboard = sharedClip;
          if (engine.pasteClipboard(24)) showToast(t('toasts.pasted'));
        }, { shortcut: 'Ctrl+V' });
      }
      addItem(t('actions.duplicate'), () => engine.duplicateSelected(), { shortcut: 'Ctrl+D' });
      addSep();
      const hasGrouped = selected.some((e) => e.groupId);
      if (selected.length >= 2) {
        addItem(t('actions.group'), () => engine.groupSelected(), { shortcut: 'Ctrl+G' });
      }
      if (hasGrouped) {
        addItem(t('actions.ungroup'), () => engine.ungroupSelected(), { shortcut: 'Ctrl+Shift+G' });
      }
      const allLocked = selected.every((e) => e.locked);
      addItem(allLocked ? t('actions.unlock') : t('actions.lock'), () => engine.toggleLockSelected(), { shortcut: 'Ctrl+L' });
      addItem(t('actions.bringFront'), () => engine.reorderSelected('front'));
      addItem(t('actions.sendBack'), () => engine.reorderSelected('back'));
      addItem(t('editor.zoomToSelection'), () => engine.zoomToSelection());
      addSep();
      addItem(t('editor.saveSelectionAsTemplate'), () => openSaveAsTemplateModal(selected));
      addItem(t('editor.saveSelectionAsAsset'), () => openSaveAsAssetModal(selected));
      addItem(t('widgetBuilder.saveSelectionAsWidget'), () => openSaveSelectionAsWidgetModal(selected));
      addItem(t('aiInterchange.exportSelected'), () => {
        const aiPayload = exportBoardToAiInterchange(
          { ...activeBoard, elements: engine.elements, connections: boardConnections },
          { selectedIds: selected.map((s) => s.id) }
        );
        downloadBlob(
          new Blob([JSON.stringify(aiPayload, null, 2)], { type: 'application/json' }),
          `${sanitizeFilename(activeBoard.name)}-selection.ai-whiteboard.json`
        );
        showToast(t('toasts.exportedJson'));
      });
      if (selected.some((s) => s.type === 'smart')) {
        addItem(t('connections.title'), () => openConnectionsManager());
      }
      addSep();
      addItem(t('actions.delete'), () => engine.deleteSelected(), { danger: true, shortcut: 'Del' });
    } else {
      if (engine.clipboard.length > 0) {
        addItem(t('actions.paste'), () => engine.pasteClipboard(24), { shortcut: 'Ctrl+V' });
        addSep();
      }
      addItem(t('editor.addTextHere'), () => {
        const elTxt = {
          id: generateId('el'),
          type: 'text',
          x: world.x,
          y: world.y - 12,
          width: 220,
          height: 38,
          rotation: 0,
          text: '',
          textColor: engine.settings.theme === 'dark' ? '#f5f5f5' : '#171717',
          fontFamily: engine.styleDefaults.fontFamily,
          fontSize: engine.styleDefaults.fontSize || 18,
          fontWeight: '500',
          fontStyle: 'normal',
          textAlign: 'left',
          opacity: 1,
          locked: false,
          groupId: null,
        };
        engine.elements.push(elTxt);
        engine.selectedIds = new Set([elTxt.id]);
        engine.editingElementId = elTxt.id;
        engine.scheduleRender();
        requestAnimationFrame(() => openInlineEditor(elTxt, { isNew: true }));
      });
      addItem(t('editor.addStickyHere'), () => {
        const elSt = {
          id: generateId('el'),
          type: 'sticky',
          x: world.x - 105,
          y: world.y - 95,
          width: 210,
          height: 190,
          rotation: 0,
          fill: engine.styleDefaults.stickyColor || '#fef08a',
          textColor: '#27272a',
          text: '',
          fontFamily: engine.styleDefaults.fontFamily,
          fontSize: 15,
          fontWeight: '500',
          fontStyle: 'normal',
          textAlign: 'left',
          opacity: 1,
          locked: false,
          groupId: null,
        };
        engine.elements.push(elSt);
        engine.selectedIds = new Set([elSt.id]);
        engine.pushHistory();
        engine.editingElementId = elSt.id;
        engine.scheduleRender();
        requestAnimationFrame(() => openInlineEditor(elSt, { isNew: true }));
      });
      addItem(t('editor.insertLibrary'), () => toggleLeftDrawer('insert'));
      addItem(t('documents.addDocument'), () => {
        const docEl = createDocumentElement(world.x - 180, world.y - 120);
        engine.insertElements([docEl], { atCenter: false, worldPos: { x: world.x, y: world.y } });
        openRichElementEditor(engine.elements.find((x) => x.id === docEl.id) || docEl);
      });
      addItem(t('mermaid.title'), () => openMermaidFlow());
      addSep();
      addItem(t('actions.fitToScreen'), () => engine.fitToContent(), { shortcut: 'Ctrl+1' });
      addItem(t('actions.zoomReset'), () => engine.resetZoom(), { shortcut: 'Ctrl+0' });
    }

    contextMenu.hidden = false;
    const menuW = 228;
    const menuH = Math.min(380, contextMenu.scrollHeight || 240);
    const left = Math.max(8, Math.min(root.clientWidth - menuW - 8, sx));
    const top = Math.max(8, Math.min(root.clientHeight - menuH - 8, sy));
    contextMenu.style.left = `${left}px`;
    contextMenu.style.top = `${top}px`;
  }

  // ---------- PRESENTATION MODE ----------
  function startPresentationMode() {
    const frames = engine.getFrames();
    if (!frames.length) {
      showToast(t('editor.noFramesToPresent'));
      return;
    }
    presentationFrames = frames;
    presentationIdx = 0;
    presentationActive = true;
    root.classList.add('is-presenting');
    renderTabBar();
    closeLeftDrawer();
    renderPresentationBar();
    engine.zoomToElement(presentationFrames[0], 64);
  }

  function stopPresentationMode() {
    presentationActive = false;
    root.classList.remove('is-presenting');
    presentationBar.hidden = true;
    presentationBar.innerHTML = '';
    renderTabBar();
  }

  function stepPresentation(delta) {
    if (!presentationActive || !presentationFrames.length) return;
    presentationIdx = (presentationIdx + delta + presentationFrames.length) % presentationFrames.length;
    renderPresentationBar();
    engine.zoomToElement(presentationFrames[presentationIdx], 64);
  }

  function renderPresentationBar() {
    presentationBar.innerHTML = '';
    presentationBar.hidden = false;
    const current = presentationFrames[presentationIdx];
    presentationBar.append(
      el('button', {
        type: 'button',
        className: 'wbs-btn wbs-btn-icon',
        html: ICONS.chevronLeft,
        title: t('editor.prevFrame'),
        onClick: () => stepPresentation(-1),
      }),
      el('span', {
        className: 'wbs-present-label',
        text: `${presentationIdx + 1} / ${presentationFrames.length} · ${current?.title || 'Frame'}`,
      }),
      el('button', {
        type: 'button',
        className: 'wbs-btn wbs-btn-icon',
        html: ICONS.chevronRight,
        title: t('editor.nextFrame'),
        onClick: () => stepPresentation(1),
      }),
      el('div', { className: 'wbs-divider' }),
      el('button', {
        type: 'button',
        className: 'wbs-btn wbs-btn-sm',
        text: t('actions.close'),
        onClick: () => stopPresentationMode(),
      })
    );
  }

  // ---------- LEFT DRAWER: INSERT LIBRARY / SNAPSHOTS / CONNECTED BOARDS / STUDIOS ----------
  function closeLeftDrawer() {
    leftDrawerMode = null;
    leftDrawer.classList.add('is-collapsed');
    insertBtn.classList.remove('is-active');
    studioBtn.classList.remove('is-active');
    snapshotsBtn.classList.remove('is-active');
    linksBtn.classList.remove('is-active');
    if (drawerThumbObserver) {
      drawerThumbObserver.disconnect();
      drawerThumbObserver = null;
    }
  }

  function toggleLeftDrawer(mode) {
    if (leftDrawerMode === mode) {
      closeLeftDrawer();
      return;
    }
    leftDrawerMode = mode;
    leftDrawer.classList.remove('is-collapsed');
    insertBtn.classList.toggle('is-active', mode === 'insert');
    studioBtn.classList.toggle('is-active', mode === 'studio');
    snapshotsBtn.classList.toggle('is-active', mode === 'snapshots');
    linksBtn.classList.toggle('is-active', mode === 'links');
    if (mode === 'insert') renderInsertDrawer();
    else if (mode === 'studio') renderStudioDrawer();
    else if (mode === 'snapshots') renderSnapshotsDrawer();
    else if (mode === 'links') renderLinksDrawer();
  }

  let activeStudioTab = 'auto'; // 'auto' | 'research' | 'business' | 'mindmap'
  function renderStudioDrawer() {
    leftDrawer.innerHTML = '';
    const mode = activeBoard?.workspaceMode || 'creative';
    const resolved =
      activeStudioTab !== 'auto'
        ? activeStudioTab
        : mode === 'research' || mode === 'business' || mode === 'mindmap'
        ? mode
        : 'research';

    const studioTabs = el('div', { className: 'wbs-drawer-tabs' }, [
      ['research', t('studios.researchTab')],
      ['business', t('studios.businessTab')],
      ['mindmap', t('studios.mindmapTab')],
    ].map(([id, lbl]) =>
      el('button', {
        type: 'button',
        className: `wbs-drawer-tab${resolved === id ? ' is-active' : ''}`,
        text: lbl,
        onClick: () => {
          activeStudioTab = id;
          renderStudioDrawer();
        },
      })
    ));

    const host = el('div', { className: 'wbs-studio-host' });
    leftDrawer.append(
      el('div', { className: 'wbs-panel-header' }, [
        el('span', { className: 'wbs-panel-title', text: t('studios.title') }),
        el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm', html: ICONS.close, onClick: closeLeftDrawer }),
      ]),
      studioTabs,
      host
    );

    const focusElById = (id) => engine.focusElement(id);
    const insertSmartCard = (card) => {
      if (!card) return;
      engine.insertElements([card], { atCenter: true });
      renderStudioDrawer();
    };

    if (resolved === 'research') {
      renderResearchStudioPanel(host, {
        elements: engine.elements,
        t,
        onInsertSmart: insertSmartCard,
        onFocusElement: focusElById,
        onLinkElements: (fromId, toId) => {
          const fromEl = engine.elements.find((x) => x.id === fromId);
          const toEl = engine.elements.find((x) => x.id === toId);
          if (!fromEl || !toEl) return;
          const arrow = {
            id: generateId('arr'),
            type: 'arrow',
            x: Math.round(fromEl.x + (fromEl.width || 240)),
            y: Math.round(fromEl.y + (fromEl.height || 140) / 2),
            x2: Math.round(toEl.x),
            y2: Math.round(toEl.y + (toEl.height || 140) / 2),
            rotation: 0,
            stroke: '#2563eb',
            fill: 'transparent',
            strokeWidth: 2,
            strokeStyle: 'solid',
            opacity: 1,
            locked: false,
            groupId: null,
            startBinding: { elementId: fromEl.id, anchor: 'right' },
            endBinding: { elementId: toEl.id, anchor: 'left' },
          };
          engine.elements.push(arrow);
          engine.pushHistory();
          engine.scheduleRender();
          showToast(t('connections.saved'));
        },
      });
    } else if (resolved === 'business') {
      renderBusinessStudioPanel(host, {
        elements: engine.elements,
        t,
        onInsertSmart: insertSmartCard,
        onOpenBusinessComponents: () => {
          insertDrawerTab = 'business';
          openLeftDrawer('insert');
        },
        onFocusElement: focusElById,
      });
    } else {
      const sel = engine.getSelectedElements();
      const selectedEl = sel.length === 1 ? sel[0] : null;
      renderMindmapStudioPanel(host, {
        selectedEl,
        t,
        onAddChild: () => {
          if (!selectedEl) return;
          const { child, arrow } = createMindmapNodePair(engine.elements, selectedEl, { text: t('studios.newTopic') });
          engine.elements.push(child, arrow);
          engine.selectedIds = new Set([child.id]);
          engine.pushHistory();
          engine.scheduleRender();
          renderStudioDrawer();
        },
        onAddSibling: () => {
          if (!selectedEl) return;
          const { child, arrow } = createMindmapSiblingPair(engine.elements, selectedEl, { text: t('studios.newTopic') });
          engine.elements.push(child, arrow);
          engine.selectedIds = new Set([child.id]);
          engine.pushHistory();
          engine.scheduleRender();
          renderStudioDrawer();
        },
        onToggleCollapse: () => {
          if (!selectedEl) return;
          toggleMindmapBranchCollapse(engine.elements, selectedEl);
          engine.pushHistory();
          engine.scheduleRender();
          renderStudioDrawer();
        },
        onLayout: (layoutMode) => {
          if (!selectedEl) return;
          layoutMindmap(engine.elements, selectedEl, layoutMode);
          engine.updateBoundConnectors();
          engine.pushHistory();
          engine.scheduleRender();
          renderStudioDrawer();
        },
        onFitBranch: () => {
          if (!selectedEl) return;
          engine.focusElement(selectedEl.id);
        },
        onConvertOutline: () => {
          if (!selectedEl) return;
          const docEl = mindmapToDocumentOutline(engine.elements, selectedEl);
          if (docEl) {
            engine.insertElements([docEl], { atCenter: false });
            showToast(t('documents.created'));
            renderStudioDrawer();
          }
        },
        onBranchColor: (hex) => {
          if (!selectedEl) return;
          const descIds = new Set([selectedEl.id, ...collectBranchDescendantIds(engine.elements, selectedEl.id)]);
          for (const item of engine.elements) {
            if (descIds.has(item.id)) {
              item.stroke = hex;
              item.branchColor = hex;
            } else if ((item.type === 'arrow' || item.type === 'line') && descIds.has(item.endBinding?.elementId)) {
              item.stroke = hex;
            }
          }
          engine.pushHistory();
          engine.scheduleRender();
        },
      });
    }
  }

  async function renderLinksDrawer() {
    await persistCurrentBoard(true);
    allBoards = await listBoards(userId);
    await renderConnectedBoardsDrawer(leftDrawer, {
      userId,
      activeBoard,
      allBoards,
      navHistory: {
        canBack: boardNavIdx > 0,
        canForward: boardNavIdx < boardNavHistory.length - 1,
      },
      onBack: async () => {
        if (boardNavIdx > 0) {
          boardNavIdx--;
          await switchToBoard(boardNavHistory[boardNavIdx], { recordHistory: false });
        }
      },
      onForward: async () => {
        if (boardNavIdx < boardNavHistory.length - 1) {
          boardNavIdx++;
          await switchToBoard(boardNavHistory[boardNavIdx], { recordHistory: false });
        }
      },
      onNavigateBoard: (targetId) => switchToBoard(targetId),
      onInsertBoardLink: (targetBoard) => {
        const card = createBoardLinkElement(targetBoard);
        engine.insertElements([card], { atCenter: true });
        showToast(t('links.cardInserted', { name: targetBoard.name }));
        setTimeout(() => {
          if (leftDrawerMode === 'links') renderLinksDrawer();
        }, 480);
      },
      onRepairBrokenLink: (elementId, targetBoard) => {
        engine.updateElementById(
          elementId,
          {
            targetBoardId: targetBoard.id,
            title: targetBoard.name,
            summary: targetBoard.description || '',
          },
          true
        );
        showToast(t('links.relinked', { name: targetBoard.name }));
        setTimeout(() => {
          if (leftDrawerMode === 'links') renderLinksDrawer();
        }, 480);
      },
      onRemoveBrokenLink: (elementId) => {
        engine.elements = engine.elements.filter((x) => x.id !== elementId);
        engine.selectedIds.delete(elementId);
        engine.pushHistory();
        engine.scheduleRender();
        setTimeout(() => {
          if (leftDrawerMode === 'links') renderLinksDrawer();
        }, 480);
      },
      onClose: closeLeftDrawer,
      t,
    });
  }

  async function renderInsertDrawer() {
    if (drawerThumbObserver) {
      drawerThumbObserver.disconnect();
      drawerThumbObserver = null;
    }
    leftDrawer.innerHTML = '';
    const lang = t.lang || 'en';
    const currentMode = getWorkspaceMode(activeBoard?.workspaceMode || prefs.workspaceMode || 'creative');

    const header = el('div', { className: 'wbs-panel-header' }, [
      el('span', { className: 'wbs-panel-title', text: t('editor.insertLibrary') }),
      el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm', html: ICONS.close, onClick: closeLeftDrawer }),
    ]);

    const tabs = el(
      'div',
      { className: 'wbs-drawer-tabs' },
      [
        ['live', t('insertTabs.live')],
        ['smart', t('insertTabs.smart')],
        ['mywidgets', t('insertTabs.myWidgets')],
        ['business', t('insertTabs.business')],
        ['icons', t('insertTabs.icons')],
        ['templates', t('insertTabs.templates')],
        ['assets', t('insertTabs.assets')],
      ].map(([id, lbl]) =>
        el('button', {
          type: 'button',
          className: `wbs-drawer-tab${insertTab === id ? ' is-active' : ''}`,
          text: lbl,
          onClick: () => {
            insertTab = id;
            renderInsertDrawer();
          },
        })
      )
    );

    const searchInput = el('input', {
      type: 'search',
      className: 'wbs-input',
      placeholder: t('editor.searchInsert'),
      value: insertSearch,
      onInput: (e) => {
        insertSearch = e.target.value;
        populateList();
      },
    });

    const controls = el('div', { className: 'wbs-drawer-controls' }, [searchInput]);

    if (insertTab === 'live') {
      controls.appendChild(
        el(
          'select',
          {
            className: 'wbs-select',
            style: 'width:100%;',
            onChange: (e) => {
              insertLiveCat = e.target.value;
              populateList();
            },
          },
          [
            el('option', { value: 'all', text: `${t('templates.allCategories')} (${LIVE_WIDGET_TYPES.length})`, selected: insertLiveCat === 'all' }),
            ...LIVE_WIDGET_CATEGORIES.map((c) =>
              el('option', { value: c.id, text: c.name[lang] || c.name.en, selected: insertLiveCat === c.id })
            ),
          ]
        )
      );
    } else if (insertTab === 'mywidgets') {
      controls.appendChild(
        el('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-sm wbs-btn-primary',
          style: 'width:100%;',
          text: t('widgetBuilder.openInHub'),
          onClick: async () => {
            await persistCurrentBoard(true);
            onOpenHub('widgetBuilder', activeBoard?.id);
          },
        })
      );
    } else if (insertTab === 'business') {
      controls.appendChild(
        el(
          'select',
          {
            className: 'wbs-select',
            style: 'width:100%;',
            onChange: (e) => {
              insertBusinessCat = e.target.value;
              populateList();
            },
          },
          [
            el('option', { value: 'all', text: `${t('templates.allCategories')} (${BUSINESS_COMPONENTS.length})`, selected: insertBusinessCat === 'all' }),
            el('option', { value: 'favorites', text: t('hub.nav.favorites'), selected: insertBusinessCat === 'favorites' }),
            ...BUSINESS_COMPONENT_CATEGORIES.map((c) =>
              el('option', {
                value: c.id,
                text: c.name[lang] || c.name.en,
                selected: insertBusinessCat === c.id,
              })
            ),
          ]
        )
      );
    } else if (insertTab === 'icons') {
      controls.appendChild(
        el(
          'select',
          {
            className: 'wbs-select',
            style: 'width:100%;',
            onChange: (e) => {
              insertIconCat = e.target.value;
              populateList();
            },
          },
          [
            el('option', { value: 'all', text: `${t('templates.allCategories')} (${BRAND_ICONS.length})`, selected: insertIconCat === 'all' }),
            el('option', { value: 'favorites', text: t('hub.nav.favorites'), selected: insertIconCat === 'favorites' }),
            el('option', { value: 'custom', text: t('icons.customLogos'), selected: insertIconCat === 'custom' }),
            ...BRAND_ICON_CATEGORIES.map((c) =>
              el('option', {
                value: c.id,
                text: c.name[lang] || c.name.en,
                selected: insertIconCat === c.id,
              })
            ),
          ]
        )
      );
      controls.appendChild(
        el('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
          style: 'width:100%;',
          text: t('icons.uploadCustomLogo'),
          onClick: () => {
            logoInput.value = '';
            logoInput.click();
          },
        })
      );
    } else if (insertTab === 'templates') {
      controls.appendChild(
        el(
          'select',
          {
            className: 'wbs-select',
            style: 'width:100%;',
            onChange: (e) => {
              insertCategory = e.target.value;
              populateList();
            },
          },
          [
            el('option', { value: 'all', text: t('templates.allCategories'), selected: insertCategory === 'all' }),
            el('option', { value: 'personal', text: t('hub.nav.myTemplates'), selected: insertCategory === 'personal' }),
            ...TEMPLATE_CATEGORIES.map((c) =>
              el('option', {
                value: c.id,
                text: `${c.name[lang] || c.name.en} (${c.count})`,
                selected: insertCategory === c.id,
              })
            ),
          ]
        )
      );
    } else if (insertTab === 'assets') {
      controls.appendChild(
        el(
          'select',
          {
            className: 'wbs-select',
            style: 'width:100%;',
            onChange: (e) => {
              insertAssetCat = e.target.value;
              populateList();
            },
          },
          ASSET_CATEGORIES.map((c) =>
            el('option', { value: c.id, text: c.name[lang] || c.name.en, selected: insertAssetCat === c.id })
          )
        )
      );
    }

    const listWrap = el('div', { className: 'wbs-drawer-list' });
    leftDrawer.append(header, tabs, controls, listWrap);

    const populateList = async () => {
      if (drawerThumbObserver) drawerThumbObserver.disconnect();
      drawerThumbObserver = createLazyThumbnailObserver((canvasEl, elems) => {
        renderElementsToCanvas(canvasEl, elems, { theme: engine.settings.theme, padding: 14 });
      });

      listWrap.innerHTML = '';
      const q = insertSearch.trim().toLowerCase();

      if (insertTab === 'live') {
        const items = LIVE_WIDGET_TYPES.filter((w) => {
          if (insertLiveCat !== 'all' && w.category !== insertLiveCat) return false;
          if (!q) return true;
          const n = (w.name[lang] || w.name.en).toLowerCase();
          const d = (w.desc[lang] || w.desc.en).toLowerCase();
          return n.includes(q) || d.includes(q) || w.id.includes(q);
        });
        if (!items.length) {
          listWrap.appendChild(el('div', { className: 'wbs-empty-inline', text: t('hub.noResults') }));
          return;
        }
        for (const w of items) {
          const title = w.name[lang] || w.name.en;
          listWrap.appendChild(
            el(
              'div',
              {
                className: 'wbs-drawer-card wbs-smart-pick-card',
                draggable: 'true',
                onDragstart: () => {
                  draggedInsertItem = { kind: 'liveWidget', smartType: w.id, name: title };
                },
                onClick: () => {
                  const widgetEl = createLiveWidgetElement(w.id);
                  engine.insertElements([widgetEl], { atCenter: true });
                  showToast(t('smart.inserted', { name: title }));
                },
              },
              [
                el('div', { className: 'wbs-drawer-card-title', text: title }),
                el('div', { className: 'wbs-drawer-card-sub', text: w.desc[lang] || w.desc.en }),
              ]
            )
          );
        }
      } else if (insertTab === 'mywidgets') {
        const defs = await listCustomWidgets(userId);
        const filtered = defs.filter(
          (d) => !q || (d.name || '').toLowerCase().includes(q) || (d.description || '').toLowerCase().includes(q)
        );
        if (!filtered.length) {
          listWrap.appendChild(el('div', { className: 'wbs-empty-inline', text: t('widgetBuilder.emptyDrawer') }));
          return;
        }
        for (const def of filtered) {
          listWrap.appendChild(
            el(
              'div',
              {
                className: 'wbs-drawer-card wbs-smart-pick-card',
                draggable: 'true',
                onDragstart: () => {
                  draggedInsertItem = { kind: 'customWidget', def, name: def.name };
                },
              },
              [
                el('div', { className: 'wbs-drawer-card-title', text: def.name }),
                el('div', { className: 'wbs-drawer-card-sub', text: `${def.blocks?.length || 0} ${t('widgetBuilder.blocksCount')}` }),
                el('div', { className: 'wbs-btn-row', style: 'margin-top:6px;' }, [
                  el('button', {
                    type: 'button',
                    className: 'wbs-btn wbs-btn-sm wbs-btn-primary',
                    text: t('widgetBuilder.insertIndependent'),
                    onClick: () => {
                      const inst = createCustomWidgetInstance(def, { linked: false });
                      engine.insertElements([inst], { atCenter: true });
                      showToast(t('smart.inserted', { name: def.name }));
                    },
                  }),
                  el('button', {
                    type: 'button',
                    className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
                    text: t('widgetBuilder.insertLinked'),
                    onClick: () => {
                      const inst = createCustomWidgetInstance(def, { linked: true });
                      engine.insertElements([inst], { atCenter: true });
                      showToast(t('smart.inserted', { name: def.name }));
                    },
                  }),
                ]),
              ]
            )
          );
        }
      } else if (insertTab === 'smart') {
        // Rich Document & Board Link cards first, then all 12 Smart Objects (mode-recommended highlighted)
        const recSet = new Set(currentMode.suggestedSmartTypes || []);
        const specialCards = [
          {
            kind: 'document',
            id: 'document',
            title: t('documents.title'),
            sub: t('documents.shortDesc'),
            recommended: currentMode.id === 'research' || currentMode.id === 'business',
            run: () => {
              const docEl = createDocumentElement();
              engine.insertElements([docEl], { atCenter: true });
              showToast(t('documents.inserted'));
            },
          },
          {
            kind: 'board-link',
            id: 'board-link',
            title: t('links.boardCardTitle'),
            sub: t('links.boardCardDesc'),
            recommended: currentMode.id === 'mindmap' || currentMode.id === 'research',
            run: () => toggleLeftDrawer('links'),
          },
          {
            kind: 'mermaid',
            id: 'mermaid',
            title: t('mermaid.title'),
            sub: t('mermaid.shortDesc'),
            recommended: currentMode.id === 'mindmap' || currentMode.id === 'planning',
            run: () => openMermaidFlow(),
          },
        ];

        const smartItems = [
          ...SMART_OBJECT_TYPES.map((st) => ({
            kind: 'smart',
            id: st.id,
            title: st.name[lang] || st.name.en,
            sub: st.desc[lang] || st.desc.en,
            recommended: recSet.has(st.id),
            run: () => {
              const smartEl = createSmartObjectElement(st.id);
              engine.insertElements([smartEl], { atCenter: true });
              showToast(t('smart.inserted', { name: st.name[lang] || st.name.en }));
            },
          })),
          ...specialCards,
        ]
          .filter((item) => !q || item.title.toLowerCase().includes(q) || item.sub.toLowerCase().includes(q) || item.id.includes(q))
          .sort((a, b) => Number(b.recommended) - Number(a.recommended));

        for (const item of smartItems) {
          const card = el(
            'div',
            {
              className: `wbs-drawer-card wbs-smart-pick-card${item.recommended ? ' is-recommended' : ''}`,
              draggable: item.kind === 'smart' || item.kind === 'document' ? 'true' : 'false',
              onDragstart: () => {
                if (item.kind === 'smart') draggedInsertItem = { kind: 'smart', smartType: item.id, name: item.title };
                else if (item.kind === 'document') draggedInsertItem = { kind: 'document', name: item.title };
              },
              onClick: item.run,
            },
            [
              el('div', { className: 'wbs-flex-between' }, [
                el('div', { className: 'wbs-drawer-card-title', text: item.title }),
                item.recommended ? el('span', { className: 'wbs-mode-hint-dot', title: currentMode.name[lang] || currentMode.name.en }) : null,
              ]),
              el('div', { className: 'wbs-drawer-card-sub', text: item.sub }),
            ]
          );
          listWrap.appendChild(card);
        }
      } else if (insertTab === 'business') {
        const favSet = new Set(prefs.favoriteComponentIds || []);
        const recCats = new Set(currentMode.suggestedComponentCategories || []);
        let matches = searchBusinessComponents(q, insertBusinessCat === 'favorites' ? 'all' : insertBusinessCat);
        if (insertBusinessCat === 'favorites') {
          matches = matches.filter((c) => favSet.has(c.id));
        } else if (!q && insertBusinessCat === 'all') {
          matches = [...matches].sort((a, b) => Number(recCats.has(b.category)) - Number(recCats.has(a.category)));
        }

        const shown = matches.slice(0, 60);
        if (!shown.length) {
          listWrap.appendChild(el('div', { className: 'wbs-empty-inline', text: t('hub.noResults') }));
          return;
        }
        for (const comp of shown) {
          const title = getLocalizedComponentName(comp, lang);
          const isFav = favSet.has(comp.id);
          const thumb = el('canvas', { className: 'wbs-drawer-thumb', width: 220, height: 112 });
          const card = el(
            'div',
            {
              className: 'wbs-drawer-card',
              draggable: 'true',
              onDragstart: () => {
                draggedInsertItem = { kind: 'businessComponent', item: comp, name: title };
              },
              onClick: () => {
                const elems = instantiateBusinessComponent(comp, { group: false });
                engine.insertElements(elems, { atCenter: true });
                showToast(t('toasts.assetInserted', { name: title }));
              },
            },
            [
              thumb,
              el('div', { className: 'wbs-flex-between' }, [
                el('div', { className: 'wbs-drawer-card-title', text: title }),
                el('button', {
                  type: 'button',
                  className: 'wbs-btn wbs-btn-sm',
                  html: isFav ? ICONS.starFill : ICONS.star,
                  style: isFav ? 'color:#d97706;' : '',
                  title: t('hub.favorite'),
                  onClick: async (e) => {
                    e.stopPropagation();
                    const nextFavs = isFav
                      ? (prefs.favoriteComponentIds || []).filter((id) => id !== comp.id)
                      : [...(prefs.favoriteComponentIds || []), comp.id];
                    prefs = await savePreferences(userId, { favoriteComponentIds: nextFavs });
                    onPrefsChanged(prefs);
                    populateList();
                  },
                }),
              ]),
              el('div', {
                className: 'wbs-drawer-card-sub',
                text: BUSINESS_COMPONENT_CATEGORIES.find((c) => c.id === comp.category)?.name?.[lang] || comp.category,
              }),
            ]
          );
          listWrap.appendChild(card);
          drawerThumbObserver.observe(thumb, instantiateBusinessComponent(comp, { group: false }));
        }
      } else if (insertTab === 'icons') {
        const favSlugs = new Set(prefs.favoriteBrandIconSlugs || []);
        if (insertIconCat === 'custom') {
          const customLogos = await listCustomLogos(userId);
          const filtered = customLogos.filter((l) => !q || (l.name || '').toLowerCase().includes(q));
          if (!filtered.length) {
            listWrap.appendChild(el('div', { className: 'wbs-empty-inline', text: t('icons.emptyCustomLogos') }));
            return;
          }
          const grid = el('div', { className: 'wbs-icon-grid' });
          for (const logo of filtered) {
            grid.appendChild(
              el(
                'button',
                {
                  type: 'button',
                  className: 'wbs-icon-tile',
                  title: logo.name,
                  onClick: async () => {
                    const savedAsset = await saveAsset(userId, {
                      name: logo.name,
                      mimeType: logo.mimeType || 'image/png',
                      dataUrl: logo.dataUrl,
                      width: logo.width || 120,
                      height: logo.height || 120,
                      size: logo.dataUrl.length,
                    });
                    const { img, width, height } = await loadImageDimensions(logo.dataUrl);
                    engine.registerImageAsset(savedAsset.id, savedAsset.dataUrl, img);
                    engine.addImageElement(savedAsset.id, Math.min(180, width), Math.min(180, height));
                    showToast(t('toasts.assetInserted', { name: logo.name }));
                  },
                },
                [
                  el('img', { src: logo.dataUrl, alt: logo.name, className: 'wbs-custom-logo-img' }),
                  el('span', { className: 'wbs-icon-tile-name', text: logo.name }),
                ]
              )
            );
          }
          listWrap.appendChild(grid);
          return;
        }

        let icons = searchBrandIcons(q, insertIconCat === 'favorites' ? 'all' : insertIconCat);
        if (insertIconCat === 'favorites') {
          icons = icons.filter((ic) => favSlugs.has(ic.slug));
        }
        const shown = icons.slice(0, 96);
        if (!shown.length) {
          listWrap.appendChild(el('div', { className: 'wbs-empty-inline', text: t('hub.noResults') }));
          return;
        }
        const grid = el('div', { className: 'wbs-icon-grid' });
        for (const ic of shown) {
          const isFav = favSlugs.has(ic.slug);
          const tile = el(
            'div',
            {
              className: 'wbs-icon-tile',
              draggable: 'true',
              title: `${ic.title} (${ic.category})`,
              onDragstart: () => {
                draggedInsertItem = { kind: 'brandIcon', item: ic };
              },
              onClick: () => {
                const iconEl = createBrandIconElement(ic, { showLabel: true });
                engine.insertElements([iconEl], { atCenter: true });
                showToast(t('toasts.assetInserted', { name: ic.title }));
              },
            },
            [
              el('button', {
                type: 'button',
                className: `wbs-icon-fav-btn${isFav ? ' is-fav' : ''}`,
                html: isFav ? ICONS.starFill : ICONS.star,
                title: t('hub.favorite'),
                onClick: async (e) => {
                  e.stopPropagation();
                  const next = isFav
                    ? (prefs.favoriteBrandIconSlugs || []).filter((s) => s !== ic.slug)
                    : [...(prefs.favoriteBrandIconSlugs || []), ic.slug];
                  prefs = await savePreferences(userId, { favoriteBrandIconSlugs: next });
                  onPrefsChanged(prefs);
                  populateList();
                },
              }),
              el('span', {
                className: 'wbs-icon-glyph',
                style: `color:${ic.hex}`,
                html: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${ic.path}"/></svg>`,
              }),
              el('span', { className: 'wbs-icon-tile-name', text: ic.title }),
            ]
          );
          grid.appendChild(tile);
        }
        listWrap.appendChild(grid);
        listWrap.appendChild(
          el('div', {
            className: 'wbs-drawer-hint',
            style: 'margin-top:8px;',
            text: `${BRAND_ICONS.length} ${t('icons.bundledNote')} · ${BRAND_ICON_LICENSE.license}`,
          })
        );
      } else if (insertTab === 'templates') {
        if (insertCategory === 'personal') {
          const personal = await listPersonalTemplates(userId);
          const filtered = personal.filter((p) => !q || p.name.toLowerCase().includes(q));
          if (!filtered.length) {
            listWrap.appendChild(el('div', { className: 'wbs-empty-inline', text: t('templates.emptyPersonal') }));
            return;
          }
          for (const pt of filtered) {
            const thumb = el('canvas', { className: 'wbs-drawer-thumb', width: 220, height: 120 });
            const card = el(
              'div',
              {
                className: 'wbs-drawer-card',
                draggable: 'true',
                onDragstart: () => {
                  draggedInsertItem = { kind: 'personalTemplate', item: pt };
                },
                onClick: () => {
                  const elems = instantiateElements(pt.elements || [], { group: false });
                  engine.insertElements(elems, { atCenter: true });
                  showToast(t('toasts.templateInserted', { name: pt.name }));
                },
              },
              [
                thumb,
                el('div', { className: 'wbs-drawer-card-title', text: pt.name }),
                el('div', { className: 'wbs-drawer-card-sub', text: pt.category }),
              ]
            );
            listWrap.appendChild(card);
            drawerThumbObserver.observe(thumb, pt.elements || []);
          }
          return;
        }
        const source =
          q || insertCategory === 'all'
            ? await loadAllBuiltInTemplates()
            : await loadCategoryTemplates(insertCategory);
        const recTplCats = new Set(currentMode.suggestedTemplateCategories || []);
        const filtered = source
          .filter((tpl) => {
            if (insertCategory !== 'all' && !q && tpl.category !== insertCategory) return false;
            if (!q) return true;
            const name = getLocalizedTemplateName(tpl, lang).toLowerCase();
            return name.includes(q) || (tpl.tags || []).some((tg) => tg.toLowerCase().includes(q));
          })
          .sort((a, b) => Number(recTplCats.has(b.category)) - Number(recTplCats.has(a.category)));
        const shown = filtered.slice(0, 60);
        if (!shown.length) {
          listWrap.appendChild(el('div', { className: 'wbs-empty-inline', text: t('hub.noResults') }));
          return;
        }
        for (const tpl of shown) {
          const title = getLocalizedTemplateName(tpl, lang);
          const thumb = el('canvas', { className: 'wbs-drawer-thumb', width: 220, height: 120 });
          const card = el(
            'div',
            {
              className: 'wbs-drawer-card',
              draggable: 'true',
              onDragstart: (e) => {
                draggedInsertItem = { kind: 'template', item: tpl };
                e.dataTransfer?.setData('text/plain', tpl.id);
              },
              onClick: () => {
                const elems = instantiateTemplate(tpl, { group: false });
                engine.insertElements(elems, { atCenter: true });
                recordRecentTemplate(tpl.id);
                showToast(t('toasts.templateInserted', { name: title }));
              },
            },
            [
              thumb,
              el('div', { className: 'wbs-drawer-card-title', text: title }),
              el('div', { className: 'wbs-drawer-card-sub', text: getLocalizedCategoryName(tpl.category, lang) }),
            ]
          );
          listWrap.appendChild(card);
          drawerThumbObserver.observe(thumb, getTemplateElements(tpl));
        }
      } else {
        // Built-in editable component kits + user custom assets
        const custom = await listCustomAssets(userId);
        const items = [
          ...custom.map((c) => ({
            id: c.id,
            name: c.name,
            category: 'custom',
            sub: c.folder || t('assets.custom'),
            elements: c.elements || [],
            isCustom: true,
            raw: c,
          })),
          ...BUILTIN_ASSETS.map((a) => ({
            id: a.id,
            name: a.name[lang] || a.name.en,
            category: a.category,
            sub: ASSET_CATEGORIES.find((c) => c.id === a.category)?.name?.[lang] || a.category,
            elements: a.elements,
            isCustom: false,
            raw: a,
          })),
        ].filter((it) => {
          if (insertAssetCat !== 'all' && !it.isCustom && it.category !== insertAssetCat) return false;
          if (!q) return true;
          return it.name.toLowerCase().includes(q);
        });

        if (!items.length) {
          listWrap.appendChild(el('div', { className: 'wbs-empty-inline', text: t('hub.noResults') }));
          return;
        }

        for (const it of items) {
          const thumb = el('canvas', { className: 'wbs-drawer-thumb', width: 220, height: 110 });
          const card = el(
            'div',
            {
              className: 'wbs-drawer-card',
              draggable: 'true',
              onDragstart: () => {
                draggedInsertItem = { kind: 'asset', item: it };
              },
              onClick: () => {
                const elems = it.isCustom
                  ? instantiateElements(it.elements, { group: true })
                  : instantiateAsset(it.raw);
                engine.insertElements(elems, { atCenter: true });
                showToast(t('toasts.assetInserted', { name: it.name }));
              },
            },
            [
              thumb,
              el('div', { className: 'wbs-drawer-card-title', text: it.name }),
              el('div', { className: 'wbs-drawer-card-sub', text: it.sub }),
            ]
          );
          listWrap.appendChild(card);
          drawerThumbObserver.observe(thumb, it.elements);
        }
      }
    };

    populateList();
  }

  async function recordRecentTemplate(templateId) {
    const nextRecent = [templateId, ...(prefs.recentTemplateIds || []).filter((id) => id !== templateId)].slice(0, 12);
    prefs = await savePreferences(userId, { recentTemplateIds: nextRecent });
    onPrefsChanged(prefs);
  }

  async function renderSnapshotsDrawer() {
    leftDrawer.innerHTML = '';
    const snaps = await listBoardSnapshots(userId, activeBoard.id);

    const header = el('div', { className: 'wbs-panel-header' }, [
      el('span', { className: 'wbs-panel-title', text: t('snapshots.title') }),
      el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm', html: ICONS.close, onClick: closeLeftDrawer }),
    ]);

    const labelInput = el('input', {
      type: 'text',
      className: 'wbs-input',
      placeholder: t('snapshots.labelPlaceholder'),
    });
    const saveSnapBtn = el('button', {
      type: 'button',
      className: 'wbs-btn wbs-btn-primary',
      style: 'width:100%;',
      text: t('snapshots.saveSnapshot'),
      onClick: async () => {
        await persistCurrentBoard(true);
        await createBoardSnapshot(userId, activeBoard, labelInput.value.trim());
        showToast(t('snapshots.saved'));
        renderSnapshotsDrawer();
      },
    });

    const controls = el('div', { className: 'wbs-drawer-controls' }, [
      labelInput,
      saveSnapBtn,
      el('div', { className: 'wbs-drawer-hint', text: t('snapshots.localNote') }),
    ]);

    const listWrap = el('div', { className: 'wbs-drawer-list' });
    if (!snaps.length) {
      listWrap.appendChild(el('div', { className: 'wbs-empty-inline', text: t('snapshots.empty') }));
    } else {
      for (const snap of snaps) {
        const dt = new Date(snap.createdAt).toLocaleString();
        listWrap.appendChild(
          el('div', { className: 'wbs-snapshot-item' }, [
            el('div', { className: 'wbs-snapshot-title', text: snap.label || t('snapshots.unnamed') }),
            el('div', {
              className: 'wbs-snapshot-meta',
              text: `${dt} · ${t('boards.elementsCount', { count: snap.elementCount })}`,
            }),
            el('div', { className: 'wbs-snapshot-actions' }, [
              el('button', {
                type: 'button',
                className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
                text: t('snapshots.restore'),
                onClick: () => {
                  openConfirmModal(t('snapshots.restore'), t('snapshots.confirmRestore'), async () => {
                    engine.elements = structuredCloneSafe(snap.elements || []);
                    engine.selectedIds.clear();
                    engine.preloadAssets();
                    engine.pushHistory();
                    engine.scheduleRender();
                    await persistCurrentBoard(true);
                    showToast(t('snapshots.restored'));
                  });
                },
              }),
              el('button', {
                type: 'button',
                className: 'wbs-btn wbs-btn-sm wbs-btn-danger',
                html: ICONS.trash,
                title: t('actions.delete'),
                onClick: async () => {
                  await deleteBoardSnapshot(userId, snap.id);
                  renderSnapshotsDrawer();
                },
              }),
            ]),
          ])
        );
      }
    }

    leftDrawer.append(header, controls, listWrap);
  }

  // ---------- COMMAND SEARCH PALETTE (Ctrl+K) ----------
  async function openCommandPalette() {
    closeContextMenu();
    modalBackdrop.innerHTML = '';
    const lang = t.lang || 'en';
    const [boards, builtInTemplates, personalTemplates] = await Promise.all([
      listBoards(userId),
      loadAllBuiltInTemplates(),
      listPersonalTemplates(userId),
    ]);

    const actions = [
      { kind: 'action', label: interactionMode === 'design' ? t('interaction.switchToInteractive') : t('interaction.switchToDesign'), sub: 'Alt+I', run: () => setInteractionMode(interactionMode === 'design' ? 'interactive' : 'design') },
      { kind: 'action', label: t('connections.title'), sub: 'Live Data', run: () => openConnectionsManager() },
      { kind: 'action', label: t('split.toggle'), sub: 'View', run: () => toggleSplitView() },
      { kind: 'action', label: t('studios.openStudio'), sub: 'Studio', run: () => toggleLeftDrawer('studio') },
      { kind: 'action', label: t('hub.openHub'), sub: 'Hub', run: async () => { await persistCurrentBoard(true); onOpenHub('home', activeBoard?.id); } },
      { kind: 'action', label: t('widgetBuilder.openInHub'), sub: 'Widgets', run: async () => { await persistCurrentBoard(true); onOpenHub('widgetBuilder', activeBoard?.id); } },
      { kind: 'action', label: t('boards.newBoard'), sub: t('boards.title'), run: () => createNewBoard() },
      { kind: 'action', label: t('mermaid.title'), sub: 'Mermaid', run: () => openMermaidFlow() },
      { kind: 'action', label: t('aiInterchange.title'), sub: 'JSON / AI', run: () => openAiInterchangeModal() },
      { kind: 'action', label: t('links.title'), sub: 'Backlinks', run: () => toggleLeftDrawer('links') },
      { kind: 'action', label: t('documents.addDocument'), sub: t('documents.title'), run: () => { engine.insertElements([createDocumentElement()], { atCenter: true }); } },
      { kind: 'action', label: t('snapshots.saveSnapshot'), sub: t('snapshots.title'), run: async () => { await persistCurrentBoard(true); await createBoardSnapshot(userId, activeBoard, 'Quick Snapshot'); showToast(t('snapshots.saved')); } },
      { kind: 'action', label: t('editor.presentMode'), sub: 'View', run: () => startPresentationMode() },
      { kind: 'action', label: t('editor.focusMode'), sub: 'View', run: () => setFocusMode(!focusMode) },
      { kind: 'action', label: t('editor.saveBoardAsTemplate'), sub: t('hub.nav.myTemplates'), run: () => openSaveAsTemplateModal(engine.elements) },
      { kind: 'action', label: t('actions.fitToScreen'), sub: 'Ctrl+1', run: () => engine.fitToContent() },
      { kind: 'action', label: t('actions.exportPng'), sub: 'PNG', run: async () => { const b = await engine.exportPNG(); if (b) downloadBlob(b, `${sanitizeFilename(activeBoard.name)}.png`); } },
      { kind: 'action', label: t('actions.exportSvg'), sub: 'SVG', run: () => { const s = engine.exportSVG(); downloadBlob(new Blob([s], { type: 'image/svg+xml' }), `${sanitizeFilename(activeBoard.name)}.svg`); } },
    ];

    const liveWidgetEntries = LIVE_WIDGET_TYPES.map((lw) => ({
      kind: 'liveWidget',
      label: `${t('insertTabs.live')}: ${lw.name[lang] || lw.name.en}`,
      sub: t('insertTabs.live'),
      tags: `${lw.id} ${lw.category}`,
      run: () => {
        engine.insertElements([createLiveWidgetElement(lw.id)], { atCenter: true });
        showToast(t('smart.inserted', { name: lw.name[lang] || lw.name.en }));
      },
    }));

    const smartEntries = SMART_OBJECT_TYPES.map((st) => ({
      kind: 'smart',
      label: `${t('smart.title')}: ${st.name[lang] || st.name.en}`,
      sub: t('smart.title'),
      tags: st.id,
      run: () => {
        engine.insertElements([createSmartObjectElement(st.id)], { atCenter: true });
        showToast(t('smart.inserted', { name: st.name[lang] || st.name.en }));
      },
    }));

    const modeEntries = WORKSPACE_MODES.map((m) => ({
      kind: 'mode',
      label: `${t('modes.title')}: ${m.name[lang] || m.name.en}`,
      sub: t('modes.title'),
      run: () => {
        modeSelect.value = m.id;
        modeSelect.dispatchEvent(new Event('change'));
      },
    }));

    const bizEntries = BUSINESS_COMPONENTS.map((comp) => ({
      kind: 'business',
      label: getLocalizedComponentName(comp, lang),
      sub: t('insertTabs.business'),
      tags: (comp.tags || []).join(' '),
      run: () => {
        engine.insertElements(instantiateBusinessComponent(comp, { group: false }), { atCenter: true });
        showToast(t('toasts.assetInserted', { name: getLocalizedComponentName(comp, lang) }));
      },
    }));

    const toolEntries = Object.keys(DEFAULT_SHORTCUTS).map((id) => ({
      kind: 'tool',
      label: getToolLabel(id),
      sub: t('shortcuts.sections.tools'),
      run: () => {
        if (id === 'image') { imageInput.value = ''; imageInput.click(); }
        else engine.setTool(id);
      },
    }));

    const boardEntries = boards.filter((b) => !b.archived).map((b) => ({
      kind: 'board',
      label: b.name,
      sub: `${t('boards.title')} · ${t('boards.elementsCount', { count: b.elements?.length || 0 })}`,
      run: () => switchToBoard(b.id),
    }));

    const templateEntries = [
      ...personalTemplates.map((pt) => ({
        kind: 'template',
        label: pt.name,
        sub: t('hub.nav.myTemplates'),
        run: () => {
          insertPersonalTemplateWithConnections(pt);
          showToast(t('toasts.templateInserted', { name: pt.name }));
        },
      })),
      ...builtInTemplates.map((tpl) => ({
        kind: 'template',
        label: getLocalizedTemplateName(tpl, lang),
        sub: getLocalizedCategoryName(tpl.category, lang),
        tags: (tpl.tags || []).join(' '),
        run: () => {
          engine.insertElements(instantiateTemplate(tpl, { group: false }), { atCenter: true });
          recordRecentTemplate(tpl.id);
          showToast(t('toasts.templateInserted', { name: getLocalizedTemplateName(tpl, lang) }));
        },
      })),
    ];

    const assetEntries = BUILTIN_ASSETS.map((a) => ({
      kind: 'asset',
      label: a.name[lang] || a.name.en,
      sub: t('hub.nav.assets'),
      tags: (a.tags || []).join(' '),
      run: () => {
        engine.insertElements(instantiateAsset(a), { atCenter: true });
        showToast(t('toasts.assetInserted', { name: a.name[lang] || a.name.en }));
      },
    }));

    const allEntries = [...actions, ...liveWidgetEntries, ...smartEntries, ...modeEntries, ...boardEntries, ...toolEntries, ...bizEntries, ...assetEntries, ...templateEntries];

    let activeIdx = 0;
    let currentMatches = [];
    let searchSeq = 0;

    const input = el('input', {
      type: 'search',
      className: 'wbs-cmd-input',
      placeholder: t('editor.commandSearchPlaceholder'),
    });
    const resultsBox = el('div', { className: 'wbs-cmd-list' });

    const renderResults = async () => {
      const seq = ++searchSeq;
      const q = input.value.trim().toLowerCase();
      let contentEntries = [];
      if (q.length >= 2) {
        const hits = await searchGlobalContent(userId, q, { limit: 16 });
        if (seq !== searchSeq) return;
        contentEntries = hits.map((hit) => ({
          kind: 'content',
          label: `${hit.snippet}`,
          sub: `${t('search.inBoard')}: ${hit.boardName}${hit.workspaceName ? ` · ${hit.workspaceName}` : ''}`,
          run: async () => {
            if (hit.boardId === activeBoard.id) {
              engine.focusElement(hit.elementId);
            } else {
              await switchToBoard(hit.boardId, { focusElementId: hit.elementId });
            }
          },
        }));
      }

      currentMatches = q
        ? [
            ...contentEntries,
            ...allEntries.filter(
              (e) =>
                e.label.toLowerCase().includes(q) ||
                e.sub.toLowerCase().includes(q) ||
                (e.tags && e.tags.toLowerCase().includes(q))
            ),
          ].slice(0, 36)
        : [...actions, ...boardEntries.slice(0, 6), ...toolEntries.slice(0, 6)];

      activeIdx = Math.min(activeIdx, Math.max(0, currentMatches.length - 1));
      resultsBox.innerHTML = '';

      if (!currentMatches.length) {
        resultsBox.appendChild(el('div', { className: 'wbs-empty-inline', text: t('hub.noResults') }));
        return;
      }

      currentMatches.forEach((item, idx) => {
        resultsBox.appendChild(
          el(
            'button',
            {
              type: 'button',
              className: `wbs-cmd-item${idx === activeIdx ? ' is-selected' : ''}`,
              onMouseenter: () => {
                activeIdx = idx;
                updateSelectedClass();
              },
              onClick: () => {
                closeModal();
                item.run();
              },
            },
            [
              el('span', { className: 'wbs-cmd-item-label', text: item.label }),
              el('span', { className: 'wbs-cmd-item-sub', text: item.sub }),
            ]
          )
        );
      });
    };

    const updateSelectedClass = () => {
      const rows = resultsBox.querySelectorAll('.wbs-cmd-item');
      rows.forEach((r, i) => r.classList.toggle('is-selected', i === activeIdx));
    };

    input.addEventListener('input', () => {
      activeIdx = 0;
      renderResults();
    });
    input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Escape') {
        e.preventDefault();
        closeModal();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (currentMatches.length) {
          activeIdx = (activeIdx + 1) % currentMatches.length;
          updateSelectedClass();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (currentMatches.length) {
          activeIdx = (activeIdx - 1 + currentMatches.length) % currentMatches.length;
          updateSelectedClass();
        }
      } else if (e.key === 'Enter' && currentMatches[activeIdx]) {
        e.preventDefault();
        const chosen = currentMatches[activeIdx];
        closeModal();
        chosen.run();
      }
    });

    const modal = el('div', { className: 'wbs-modal wbs-cmd-modal' }, [
      el('div', { className: 'wbs-cmd-head' }, [el('span', { html: ICONS.search }), input]),
      resultsBox,
    ]);
    modalBackdrop.appendChild(modal);
    modalBackdrop.hidden = false;
    renderResults();
    input.focus();
  }

  // ---------- Boards Quick Switcher Popover ----------
  async function renderBoardsPopover() {
    allBoards = await listBoards(userId);
    boardsPopover.innerHTML = '';

    const searchInput = el('input', {
      type: 'search',
      className: 'wbs-input',
      placeholder: t('boards.searchPlaceholder'),
      value: boardSearch,
      onInput: (e) => {
        boardSearch = e.target.value;
        renderBoardListItems();
      },
    });

    const tabBar = el('div', { className: 'wbs-segmented', style: 'margin-top:8px;' }, [
      el('button', {
        type: 'button',
        className: `wbs-seg-btn${boardTab === 'active' ? ' is-active' : ''}`,
        text: t('boards.active'),
        onClick: () => {
          boardTab = 'active';
          renderBoardsPopover();
        },
      }),
      el('button', {
        type: 'button',
        className: `wbs-seg-btn${boardTab === 'archived' ? ' is-active' : ''}`,
        text: t('boards.archived'),
        onClick: () => {
          boardTab = 'archived';
          renderBoardsPopover();
        },
      }),
    ]);

    const listEl = el('div', { className: 'wbs-board-list' });

    const renderBoardListItems = () => {
      listEl.innerHTML = '';
      const q = boardSearch.trim().toLowerCase();
      const filtered = allBoards.filter((b) => {
        const matchTab = boardTab === 'archived' ? b.archived : !b.archived;
        const matchQ = !q || String(b.name || '').toLowerCase().includes(q);
        return matchTab && matchQ;
      });

      if (!filtered.length) {
        listEl.appendChild(
          el('div', {
            style: 'padding:16px 8px;text-align:center;font-size:12px;color:var(--wbs-text-subtle);',
            text: boardTab === 'archived' ? t('boards.emptyArchived') : t('boards.emptyActive'),
          })
        );
        return;
      }

      for (const b of filtered) {
        const isCurrent = b.id === activeBoard?.id;
        listEl.appendChild(
          el(
            'div',
            {
              className: `wbs-board-item${isCurrent ? ' is-current' : ''}`,
              onClick: () => switchToBoard(b.id),
            },
            [
              el('div', { className: 'wbs-board-item-info' }, [
                el('div', { className: 'wbs-board-item-name', text: b.name }),
                el('div', {
                  className: 'wbs-board-item-meta',
                  text: `${t('boards.elementsCount', { count: b.elements?.length || 0 })} · ${formatRelativeTime(b.updatedAt, t)}`,
                }),
              ]),
              el('div', { className: 'wbs-board-item-actions' }, [
                el('button', {
                  type: 'button',
                  className: 'wbs-btn wbs-btn-sm',
                  title: t('hub.favorite'),
                  html: b.favorite ? ICONS.starFill : ICONS.star,
                  style: b.favorite ? 'color:#d97706;' : '',
                  onClick: async (e) => {
                    e.stopPropagation();
                    await saveBoard(userId, { ...b, favorite: !b.favorite }, { touchUpdatedAt: false });
                    if (b.id === activeBoard.id) activeBoard.favorite = !b.favorite;
                    renderBoardsPopover();
                  },
                }),
                el('button', {
                  type: 'button',
                  className: 'wbs-btn wbs-btn-sm',
                  title: t('boards.rename'),
                  html: ICONS.edit,
                  onClick: (e) => {
                    e.stopPropagation();
                    openRenameModal(b);
                  },
                }),
                el('button', {
                  type: 'button',
                  className: 'wbs-btn wbs-btn-sm',
                  title: t('boards.duplicate'),
                  html: ICONS.copy,
                  onClick: async (e) => {
                    e.stopPropagation();
                    const dup = await duplicateBoard(userId, b.id, t('boards.copySuffix'));
                    if (dup) {
                      showToast(t('toasts.boardDuplicated'));
                      await switchToBoard(dup.id);
                    }
                  },
                }),
                el('button', {
                  type: 'button',
                  className: 'wbs-btn wbs-btn-sm',
                  title: b.archived ? t('boards.unarchive') : t('boards.archive'),
                  html: ICONS.archive,
                  onClick: async (e) => {
                    e.stopPropagation();
                    await toggleArchiveBoard(b);
                  },
                }),
                el('button', {
                  type: 'button',
                  className: 'wbs-btn wbs-btn-sm wbs-btn-danger',
                  title: t('hub.moveToTrash'),
                  html: ICONS.trash,
                  onClick: (e) => {
                    e.stopPropagation();
                    handleTrashBoard(b);
                  },
                }),
              ]),
            ]
          )
        );
      }
    };

    renderBoardListItems();

    boardsPopover.append(
      el('div', { className: 'wbs-popover-header' }, [
        el('span', { className: 'wbs-popover-title', text: t('boards.title') }),
        el(
          'button',
          {
            type: 'button',
            className: 'wbs-btn wbs-btn-sm wbs-btn-primary',
            onClick: () => createNewBoard(),
          },
          [el('span', { html: ICONS.plus }), el('span', { text: t('boards.newBoard') })]
        ),
      ]),
      searchInput,
      tabBar,
      listEl,
      el('div', { className: 'wbs-popover-footer' }, [
        el('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
          style: 'width:100%;',
          text: t('hub.openHub'),
          onClick: async () => {
            boardsPopover.hidden = true;
            await persistCurrentBoard(true);
            onOpenHub('boards', activeBoard?.id);
          },
        }),
      ])
    );
  }

  async function switchToBoard(boardId, { recordHistory = true, focusElementId = null } = {}) {
    if (activeBoard?.id) {
      tabCameraCache.set(activeBoard.id, { ...engine.camera });
    }
    await persistCurrentBoard(true);
    const loaded = await getBoard(userId, boardId);
    if (!loaded) return;
    activeBoard = loaded;
    await touchBoardOpened(userId, activeBoard.id);
    allBoards = await listBoards(userId);

    // Prevent simultaneous duplicate-board overwrite conflict if split pane shows the same board
    if (splitOpen && splitBoardId === activeBoard.id) {
      const alt = allBoards.find((b) => !b.archived && !b.trashedAt && b.id !== activeBoard.id);
      if (alt) await mountSplitPane(alt.id);
      else closeSplitView();
    }

    // Ensure board is represented in browser-style tabs
    if (!openTabs.some((tItem) => tItem.boardId === activeBoard.id)) {
      openTabs.push({ boardId: activeBoard.id, pinned: false });
    }
    closedTabs = closedTabs.filter((id) => id !== activeBoard.id);

    // Restore exact session camera if cached for this tab
    const cachedCam = tabCameraCache.get(activeBoard.id);
    if (cachedCam) {
      activeBoard.camera = { ...cachedCam };
    }

    if (recordHistory && boardNavHistory[boardNavIdx] !== activeBoard.id) {
      boardNavHistory.splice(boardNavIdx + 1);
      boardNavHistory.push(activeBoard.id);
      boardNavIdx = boardNavHistory.length - 1;
    }

    boardNameSpan.textContent = activeBoard.name;
    const modeId = activeBoard.workspaceMode || prefs.workspaceMode || 'creative';
    modeSelect.value = modeId;
    applyWorkspaceModeHints(modeId);
    boardConnections = structuredCloneSafe(activeBoard.connections || []);
    engine.loadBoard(activeBoard);
    const defs = await listCustomWidgets(userId);
    if (defs.length) syncLinkedWidgetInstances(engine.elements, defs);
    runConnectionsPropagation({ rerender: false });
    root.dataset.theme = engine.settings.theme;
    setInteractionMode(activeBoard.interactionMode || prefs.preferredInteractionMode || 'design', { persist: false });
    if (focusElementId) {
      requestAnimationFrame(() => engine.focusElement(focusElementId));
    }
    updateHistoryButtons();
    renderPropertiesPanel();
    renderContextBar();
    renderTabBar();
    await savePreferences(userId, {
      lastBoardId: activeBoard.id,
      tabSession: {
        openTabs: openTabs.slice(0, 16),
        closedTabs: closedTabs.slice(-10),
        activeTabId: activeBoard.id,
        splitBoardId: splitOpen ? splitBoardId : null,
        splitRatio,
      },
    });
    boardsPopover.hidden = true;
    if (leftDrawerMode === 'snapshots') renderSnapshotsDrawer();
    if (leftDrawerMode === 'links') renderLinksDrawer();
    if (leftDrawerMode === 'studio') renderStudioDrawer();
  }

  // ---------- v2.2 SPLIT VIEW (Two Boards Side-by-Side, Lazy Mounted) ----------
  function applySplitRatio() {
    if (!splitOpen) {
      primaryPane.style.flex = '1 1 auto';
      splitPaneHost.style.flex = '0 0 0';
      return;
    }
    const pctLeft = Math.round(splitRatio * 1000) / 10;
    const pctRight = Math.round((1 - splitRatio) * 1000) / 10;
    primaryPane.style.flex = `0 0 calc(${pctLeft}% - 3px)`;
    splitPaneHost.style.flex = `0 0 calc(${pctRight}% - 3px)`;
  }

  let splitResizing = false;
  splitDivider.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    splitResizing = true;
    splitDivider.setPointerCapture?.(e.pointerId);
  });
  splitDivider.addEventListener('pointermove', (e) => {
    if (!splitResizing) return;
    const rect = editorBody.getBoundingClientRect();
    if (rect.width <= 0) return;
    splitRatio = Math.max(0.28, Math.min(0.72, (e.clientX - rect.left) / rect.width));
    applySplitRatio();
  });
  splitDivider.addEventListener('pointerup', () => {
    if (!splitResizing) return;
    splitResizing = false;
    saveTabSession();
  });

  function closeSplitView() {
    if (splitPaneState) {
      if (splitPaneState.saveTimer) clearTimeout(splitPaneState.saveTimer);
      if (splitPaneState.dirty && splitPaneState.board) {
        saveBoard(userId, splitPaneState.board).catch(() => {});
      }
      splitPaneState.ro?.disconnect();
      splitPaneState.interactiveLayer?.destroy();
      splitPaneState.engine?.destroy();
      splitPaneState = null;
    }
    splitOpen = false;
    splitDivider.hidden = true;
    splitPaneHost.hidden = true;
    splitPaneHost.innerHTML = '';
    editorBody.classList.remove('is-split');
    applySplitRatio();
    renderTabBar();
    saveTabSession();
  }

  async function mountSplitPane(targetBoardId) {
    if (splitPaneState) {
      if (splitPaneState.saveTimer) clearTimeout(splitPaneState.saveTimer);
      if (splitPaneState.dirty && splitPaneState.board) {
        await saveBoard(userId, splitPaneState.board);
      }
      splitPaneState.ro?.disconnect();
      splitPaneState.interactiveLayer?.destroy();
      splitPaneState.engine?.destroy();
      splitPaneState = null;
    }
    allBoards = await listBoards(userId);
    const candidates = allBoards.filter((b) => !b.archived && !b.trashedAt && b.id !== activeBoard.id);
    if (!candidates.length) {
      showToast(t('split.needSecondBoard'));
      closeSplitView();
      return;
    }
    const chosenId = candidates.some((b) => b.id === targetBoardId) ? targetBoardId : candidates[0].id;
    const secondBoard = await getBoard(userId, chosenId);
    if (!secondBoard) {
      closeSplitView();
      return;
    }

    splitOpen = true;
    splitBoardId = secondBoard.id;
    splitDivider.hidden = false;
    splitPaneHost.hidden = false;
    splitPaneHost.innerHTML = '';
    editorBody.classList.add('is-split');
    applySplitRatio();

    let secMode = secondBoard.interactionMode || 'interactive';
    const secSelect = el(
      'select',
      {
        className: 'wbs-select',
        onChange: (e) => mountSplitPane(e.target.value),
      },
      candidates.map((b) => el('option', { value: b.id, text: b.name, selected: b.id === secondBoard.id }))
    );

    const secModeBtn = el('button', {
      type: 'button',
      className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
      text: secMode === 'interactive' ? t('interaction.interactive') : t('interaction.design'),
    });

    const secHeader = el('div', { className: 'wbs-split-header' }, [
      secSelect,
      el('div', { className: 'wbs-btn-row' }, [
        secModeBtn,
        el('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
          text: t('split.pasteHere'),
          onClick: () => {
            const clip = readSharedClipboard();
            if (!clip.length) {
              showToast(t('toasts.nothingToSave'));
              return;
            }
            secEngine.clipboard = clip;
            if (secEngine.pasteClipboard(24)) showToast(t('toasts.pasted'));
          },
        }),
        el('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-sm',
          html: ICONS.close,
          title: t('actions.close'),
          onClick: closeSplitView,
        }),
      ]),
    ]);

    const secStage = el('div', { className: 'wbs-split-stage' });
    const secCanvas = el('canvas', { className: 'wbs-canvas' });
    secStage.appendChild(secCanvas);
    splitPaneHost.append(secHeader, secStage);

    const state = { board: secondBoard, dirty: false, saveTimer: null, engine: null, interactiveLayer: null, ro: null };
    const scheduleSecSave = () => {
      state.dirty = true;
      state.board.elements = structuredCloneSafe(secEngine.elements);
      state.board.camera = { ...secEngine.camera };
      state.board.interactionMode = secMode;
      clearTimeout(state.saveTimer);
      state.saveTimer = setTimeout(async () => {
        if (!state.dirty) return;
        state.dirty = false;
        try {
          state.board = await saveBoard(userId, state.board);
        } catch {
          // ignore
        }
      }, 400);
    };

    const syncSecInteractive = () => {
      secInteractive.sync({
        active: secMode === 'interactive',
        elements: secEngine.elements,
        camera: secEngine.camera,
        theme: secEngine.settings.theme,
        boards: allBoards,
        boardLookup: (id) => allBoards.find((b) => b.id === id) || null,
      });
    };

    const secEngine = new WhiteboardEngine(secCanvas, {
      loadAsset: (assetId) => getAsset(userId, assetId),
      boardLookup: (id) => allBoards.find((b) => b.id === id) || null,
      onChange: () => {
        propagateBoardConnections(secEngine.elements, state.board.connections || []);
        scheduleSecSave();
        syncSecInteractive();
      },
      onCameraChange: () => syncSecInteractive(),
    });

    const secInteractive = new InteractiveWidgetLayer(secStage, {
      t,
      onElementMutate: (elId, patch, { commitHistory = true } = {}) => {
        secEngine.updateElementById(elId, patch, commitHistory);
      },
      onNavigateBoard: (targetId) => {
        if (targetId !== activeBoard.id) mountSplitPane(targetId);
      },
      onNotice: (msg) => showToast(msg),
    });

    secModeBtn.addEventListener('click', () => {
      secMode = secMode === 'interactive' ? 'design' : 'interactive';
      secModeBtn.textContent = secMode === 'interactive' ? t('interaction.interactive') : t('interaction.design');
      secEngine.setInteractionMode(secMode);
      syncSecInteractive();
      scheduleSecSave();
    });

    const secRo = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) secEngine.resize(width, height);
      }
    });
    secRo.observe(secStage);
    const sRect = secStage.getBoundingClientRect();
    secEngine.resize(sRect.width || 400, sRect.height || 500);
    secEngine.loadBoard(secondBoard);
    secEngine.setInteractionMode(secMode);
    syncSecInteractive();

    state.engine = secEngine;
    state.interactiveLayer = secInteractive;
    state.ro = secRo;
    splitPaneState = state;
    renderTabBar();
    saveTabSession();
  }

  function toggleSplitView() {
    if (splitOpen) closeSplitView();
    else mountSplitPane(splitBoardId);
  }

  async function createNewBoard() {
    await persistCurrentBoard(true);
    const currentPrefs = await getPreferences(userId);
    const fresh = await saveBoard(userId, {
      id: generateId('board'),
      name: `${currentPrefs.defaultBoardNaming || t('app.untitledBoard')} ${allBoards.length + 1}`,
      workspaceId: currentPrefs.defaultWorkspaceId || null,
      archived: false,
      camera: { x: 0, y: 0, zoom: 1 },
      settings: {
        theme: currentPrefs.theme || 'light',
        background: currentPrefs.background || 'dots',
        snapToGrid: Boolean(currentPrefs.snapToGrid),
        smartGuides: currentPrefs.smartGuides !== false,
        gridSize: Number(currentPrefs.gridSize) || 24,
      },
      elements: [],
    });
    showToast(t('toasts.boardCreated'));
    await switchToBoard(fresh.id);
  }

  async function toggleArchiveBoard(board) {
    if (board.id === activeBoard.id) await persistCurrentBoard(true);
    board.archived = !board.archived;
    await saveBoard(userId, board);
    showToast(board.archived ? t('toasts.boardArchived') : t('toasts.boardRestored'));
    allBoards = await listBoards(userId);
    if (board.id === activeBoard.id && board.archived) {
      const nextActive = allBoards.find((b) => !b.archived);
      if (nextActive) await switchToBoard(nextActive.id);
      else await createNewBoard();
    } else {
      await renderBoardsPopover();
    }
  }

  async function handleTrashBoard(board) {
    await trashBoard(userId, board.id);
    showToast(t('toasts.boardTrashed'));
    allBoards = await listBoards(userId);
    if (board.id === activeBoard.id) {
      const fallback = allBoards.find((b) => !b.archived) || allBoards[0];
      if (fallback) {
        activeBoard = fallback;
        boardNameSpan.textContent = activeBoard.name;
        engine.loadBoard(activeBoard);
        root.dataset.theme = engine.settings.theme;
      } else {
        activeBoard = await saveBoard(userId, createStarterBoard(userId, t, prefs));
        boardNameSpan.textContent = activeBoard.name;
        engine.loadBoard(activeBoard);
      }
    }
    await renderBoardsPopover();
  }

  // ---------- Export / Actions Popover ----------
  function renderExportPopover() {
    exportPopover.innerHTML = '';
    const mkItem = (label, onClick, isDanger = false) =>
      el('button', {
        type: 'button',
        className: `wbs-menu-item${isDanger ? ' is-danger' : ''}`,
        text: label,
        onClick: () => {
          exportPopover.hidden = true;
          onClick();
        },
      });

    exportPopover.append(
      mkItem(t('actions.exportPng'), async () => {
        const blob = await engine.exportPNG({ scale: 2, includeBackground: true });
        if (blob) {
          downloadBlob(blob, `${sanitizeFilename(activeBoard.name)}.png`);
          showToast(t('toasts.exportedPng'));
        }
      }),
      mkItem(t('actions.exportSvg'), () => {
        const svg = engine.exportSVG({ includeBackground: true });
        downloadBlob(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), `${sanitizeFilename(activeBoard.name)}.svg`);
        showToast(t('toasts.exportedSvg'));
      }),
      mkItem(t('actions.exportJson'), async () => {
        await persistCurrentBoard(true);
        const embeddedAssets = {};
        for (const item of engine.elements) {
          if (item.type === 'image' && item.assetId) {
            const asset = await getAsset(userId, item.assetId);
            if (asset) {
              embeddedAssets[item.assetId] = {
                id: asset.id,
                mimeType: asset.mimeType,
                dataUrl: asset.dataUrl,
                width: asset.width,
                height: asset.height,
              };
            }
          }
        }
        const payload = {
          format: 'whiteboard-studio/v1',
          exportedAt: new Date().toISOString(),
          board: {
            name: activeBoard.name,
            description: activeBoard.description || '',
            tags: activeBoard.tags || [],
            camera: engine.camera,
            settings: engine.settings,
            elements: engine.elements,
          },
          assets: embeddedAssets,
        };
        downloadBlob(
          new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }),
          `${sanitizeFilename(activeBoard.name)}.whiteboard.json`
        );
        showToast(t('toasts.exportedJson'));
      }),
      mkItem(t('aiInterchange.downloadAiJson'), async () => {
        await persistCurrentBoard(true);
        const aiPayload = exportBoardToAiInterchange(activeBoard);
        downloadBlob(
          new Blob([JSON.stringify(aiPayload, null, 2)], { type: 'application/json' }),
          `${sanitizeFilename(activeBoard.name)}.ai-whiteboard.json`
        );
        showToast(t('toasts.exportedJson'));
      }),
      el('div', { className: 'wbs-menu-sep' }),
      mkItem(t('actions.importJson'), () => {
        jsonInput.value = '';
        jsonInput.click();
      }),
      mkItem(t('aiInterchange.openTool'), () => openAiInterchangeModal()),
      mkItem(t('mermaid.title'), () => openMermaidFlow()),
      mkItem(t('editor.saveBoardAsTemplate'), () => openSaveAsTemplateModal(engine.elements)),
      mkItem(t('snapshots.title'), () => toggleLeftDrawer('snapshots')),
      el('div', { className: 'wbs-menu-sep' }),
      mkItem(
        t('actions.clearBoard'),
        () => openConfirmModal(t('actions.clearBoard'), t('actions.confirmClear'), () => engine.clearAll()),
        true
      )
    );
  }

  // ---------- Modals ----------
  function closeModal() {
    modalBackdrop.hidden = true;
    modalBackdrop.innerHTML = '';
  }

  function openRenameModal(board) {
    boardsPopover.hidden = true;
    modalBackdrop.innerHTML = '';
    const input = el('input', { type: 'text', className: 'wbs-input', value: board.name || '' });
    const submit = async () => {
      const nextName = input.value.trim() || t('app.untitledBoard');
      board.name = nextName;
      await saveBoard(userId, board);
      if (board.id === activeBoard.id) {
        activeBoard.name = nextName;
        boardNameSpan.textContent = nextName;
      }
      allBoards = await listBoards(userId);
      renderTabBar();
      closeModal();
    };
    input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') submit();
      if (e.key === 'Escape') closeModal();
    });
    const modal = el('div', { className: 'wbs-modal wbs-modal-sm' }, [
      el('div', { className: 'wbs-modal-header' }, [
        el('span', { className: 'wbs-modal-title', text: t('boards.rename') }),
        el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm', html: ICONS.close, onClick: closeModal }),
      ]),
      el('div', { className: 'wbs-modal-body' }, [input]),
      el('div', { className: 'wbs-modal-footer' }, [
        el('button', { type: 'button', className: 'wbs-btn wbs-btn-outline', text: t('actions.cancel'), onClick: closeModal }),
        el('button', { type: 'button', className: 'wbs-btn wbs-btn-primary', text: t('actions.save'), onClick: submit }),
      ]),
    ]);
    modalBackdrop.appendChild(modal);
    modalBackdrop.hidden = false;
    input.focus();
    input.select();
  }

  function openRenameLayerModal(item, currentLabel) {
    modalBackdrop.innerHTML = '';
    const input = el('input', { type: 'text', className: 'wbs-input', value: item.name || (item.type === 'frame' ? item.title : currentLabel) });
    const submit = () => {
      const val = input.value.trim();
      if (item.type === 'frame') engine.updateElementById(item.id, { title: val || 'Frame', name: val || '' }, true);
      else engine.updateElementById(item.id, { name: val }, true);
      closeModal();
    };
    input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') submit();
      if (e.key === 'Escape') closeModal();
    });
    modalBackdrop.appendChild(
      el('div', { className: 'wbs-modal wbs-modal-sm' }, [
        el('div', { className: 'wbs-modal-header' }, [
          el('span', { className: 'wbs-modal-title', text: t('editor.renameLayer') }),
          el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm', html: ICONS.close, onClick: closeModal }),
        ]),
        el('div', { className: 'wbs-modal-body' }, [input]),
        el('div', { className: 'wbs-modal-footer' }, [
          el('button', { type: 'button', className: 'wbs-btn wbs-btn-outline', text: t('actions.cancel'), onClick: closeModal }),
          el('button', { type: 'button', className: 'wbs-btn wbs-btn-primary', text: t('actions.save'), onClick: submit }),
        ]),
      ])
    );
    modalBackdrop.hidden = false;
    input.focus();
    input.select();
  }

  function insertPersonalTemplateWithConnections(pt) {
    const rawEls = structuredCloneSafe(pt.elements || []);
    const idMap = new Map();
    for (const item of rawEls) {
      const nextId = generateId('el');
      idMap.set(item.id, nextId);
      item.id = nextId;
    }
    for (const item of rawEls) {
      if (item.startBinding?.elementId && idMap.has(item.startBinding.elementId)) {
        item.startBinding = { ...item.startBinding, elementId: idMap.get(item.startBinding.elementId) };
      }
      if (item.endBinding?.elementId && idMap.has(item.endBinding.elementId)) {
        item.endBinding = { ...item.endBinding, elementId: idMap.get(item.endBinding.elementId) };
      }
    }
    engine.insertElements(rawEls, { atCenter: true });
    if (Array.isArray(pt.connections) && pt.connections.length) {
      const remapped = pt.connections
        .filter((c) => idMap.has(c.sourceId) && idMap.has(c.targetId))
        .map((c) => ({
          ...structuredCloneSafe(c),
          id: generateId('dconn'),
          sourceId: idMap.get(c.sourceId),
          targetId: idMap.get(c.targetId),
        }));
      if (remapped.length) {
        boardConnections = [...boardConnections, ...remapped];
        runConnectionsPropagation();
      }
    }
  }

  function openSaveSelectionAsWidgetModal(sourceElements) {
    if (!sourceElements || !sourceElements.length) {
      showToast(t('toasts.nothingToSave'));
      return;
    }
    modalBackdrop.innerHTML = '';
    const nameIn = el('input', { type: 'text', className: 'wbs-input', value: sourceElements[0]?.title || 'My Custom Widget' });
    const submit = async () => {
      const def = createWidgetDefFromSelection(sourceElements, nameIn.value.trim() || 'My Custom Widget');
      await saveCustomWidget(userId, def);
      closeModal();
      showToast(t('widgetBuilder.savedToast'));
      if (leftDrawerMode === 'insert' && insertTab === 'mywidgets') renderInsertDrawer();
    };
    modalBackdrop.appendChild(
      el('div', { className: 'wbs-modal wbs-modal-sm' }, [
        el('div', { className: 'wbs-modal-header' }, [
          el('span', { className: 'wbs-modal-title', text: t('widgetBuilder.saveSelectionAsWidget') }),
          el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm', html: ICONS.close, onClick: closeModal }),
        ]),
        el('div', { className: 'wbs-modal-body wbs-form-stack' }, [
          el('label', { className: 'wbs-field' }, [el('span', { text: t('hub.name') }), nameIn]),
        ]),
        el('div', { className: 'wbs-modal-footer' }, [
          el('button', { type: 'button', className: 'wbs-btn wbs-btn-outline', text: t('actions.cancel'), onClick: closeModal }),
          el('button', { type: 'button', className: 'wbs-btn wbs-btn-primary', text: t('actions.save'), onClick: submit }),
        ]),
      ])
    );
    modalBackdrop.hidden = false;
    nameIn.focus();
  }

  function openSaveAsTemplateModal(sourceElements) {
    if (!sourceElements || !sourceElements.length) {
      showToast(t('toasts.nothingToSave'));
      return;
    }
    modalBackdrop.innerHTML = '';
    const nameIn = el('input', { type: 'text', className: 'wbs-input', value: activeBoard.name, placeholder: t('templates.namePlaceholder') });
    const catIn = el('input', { type: 'text', className: 'wbs-input', value: 'Interactive Workspace', placeholder: t('templates.categoryPlaceholder') });
    const descIn = el('input', { type: 'text', className: 'wbs-input', value: '', placeholder: t('templates.descPlaceholder') });
    const tagsIn = el('input', { type: 'text', className: 'wbs-input', value: '', placeholder: 'workspace, interactive' });

    const submit = async () => {
      const cloned = structuredCloneSafe(sourceElements);
      const idSet = new Set(cloned.map((i) => i.id));
      const b = getSelectionBounds(cloned);
      for (const item of cloned) {
        item.x -= b.x;
        item.y -= b.y;
        if (item.type === 'line' || item.type === 'arrow') {
          item.x2 -= b.x;
          item.y2 -= b.y;
        }
      }
      const includedConns = boardConnections.filter((c) => idSet.has(c.sourceId) && idSet.has(c.targetId));
      await savePersonalTemplate(userId, {
        name: nameIn.value.trim() || 'My Template',
        category: catIn.value.trim() || 'Custom',
        description: descIn.value.trim(),
        tags: tagsIn.value.split(',').map((s) => s.trim()).filter(Boolean),
        elements: cloned,
        connections: structuredCloneSafe(includedConns),
        interactionMode,
        settings: { ...engine.settings },
      });
      closeModal();
      showToast(t('toasts.personalTemplateSaved'));
      if (leftDrawerMode === 'insert' && insertTab === 'templates') renderInsertDrawer();
    };

    modalBackdrop.appendChild(
      el('div', { className: 'wbs-modal wbs-modal-sm' }, [
        el('div', { className: 'wbs-modal-header' }, [
          el('span', { className: 'wbs-modal-title', text: t('editor.saveBoardAsTemplate') }),
          el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm', html: ICONS.close, onClick: closeModal }),
        ]),
        el('div', { className: 'wbs-modal-body wbs-form-stack' }, [
          el('label', { className: 'wbs-field' }, [el('span', { text: t('hub.name') }), nameIn]),
          el('label', { className: 'wbs-field' }, [el('span', { text: t('hub.category') }), catIn]),
          el('label', { className: 'wbs-field' }, [el('span', { text: t('hub.description') }), descIn]),
          el('label', { className: 'wbs-field' }, [el('span', { text: t('hub.tags') }), tagsIn]),
        ]),
        el('div', { className: 'wbs-modal-footer' }, [
          el('button', { type: 'button', className: 'wbs-btn wbs-btn-outline', text: t('actions.cancel'), onClick: closeModal }),
          el('button', { type: 'button', className: 'wbs-btn wbs-btn-primary', text: t('actions.save'), onClick: submit }),
        ]),
      ])
    );
    modalBackdrop.hidden = false;
    nameIn.focus();
  }

  function openSaveAsAssetModal(sourceElements) {
    if (!sourceElements || !sourceElements.length) {
      showToast(t('toasts.nothingToSave'));
      return;
    }
    modalBackdrop.innerHTML = '';
    const nameIn = el('input', { type: 'text', className: 'wbs-input', value: 'Saved Component', placeholder: t('assets.namePlaceholder') });
    const folderIn = el('input', { type: 'text', className: 'wbs-input', value: 'My Components', placeholder: t('assets.folderPlaceholder') });
    const tagsIn = el('input', { type: 'text', className: 'wbs-input', value: '', placeholder: 'ui, diagram' });

    const submit = async () => {
      const cloned = structuredCloneSafe(sourceElements);
      const b = getSelectionBounds(cloned);
      for (const item of cloned) {
        item.x -= b.x;
        item.y -= b.y;
        if (item.type === 'line' || item.type === 'arrow') {
          item.x2 -= b.x;
          item.y2 -= b.y;
        }
      }
      await saveCustomAsset(userId, {
        name: nameIn.value.trim() || 'Saved Component',
        kind: 'group',
        folder: folderIn.value.trim() || 'General',
        tags: tagsIn.value.split(',').map((s) => s.trim()).filter(Boolean),
        elements: cloned,
        width: b.width,
        height: b.height,
      });
      closeModal();
      showToast(t('toasts.assetSaved'));
      if (leftDrawerMode === 'insert' && insertTab === 'assets') renderInsertDrawer();
    };

    modalBackdrop.appendChild(
      el('div', { className: 'wbs-modal wbs-modal-sm' }, [
        el('div', { className: 'wbs-modal-header' }, [
          el('span', { className: 'wbs-modal-title', text: t('editor.saveSelectionAsAsset') }),
          el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm', html: ICONS.close, onClick: closeModal }),
        ]),
        el('div', { className: 'wbs-modal-body wbs-form-stack' }, [
          el('label', { className: 'wbs-field' }, [el('span', { text: t('hub.name') }), nameIn]),
          el('label', { className: 'wbs-field' }, [el('span', { text: t('assets.folder') }), folderIn]),
          el('label', { className: 'wbs-field' }, [el('span', { text: t('hub.tags') }), tagsIn]),
        ]),
        el('div', { className: 'wbs-modal-footer' }, [
          el('button', { type: 'button', className: 'wbs-btn wbs-btn-outline', text: t('actions.cancel'), onClick: closeModal }),
          el('button', { type: 'button', className: 'wbs-btn wbs-btn-primary', text: t('actions.save'), onClick: submit }),
        ]),
      ])
    );
    modalBackdrop.hidden = false;
    nameIn.focus();
  }

  function openConfirmModal(title, message, onConfirm) {
    boardsPopover.hidden = true;
    modalBackdrop.innerHTML = '';
    const modal = el('div', { className: 'wbs-modal wbs-modal-sm' }, [
      el('div', { className: 'wbs-modal-header' }, [
        el('span', { className: 'wbs-modal-title', text: title }),
        el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm', html: ICONS.close, onClick: closeModal }),
      ]),
      el('div', { className: 'wbs-modal-body', text: message }),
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
    ]);
    modalBackdrop.appendChild(modal);
    modalBackdrop.hidden = false;
  }

  function openShortcutsModal() {
    modalBackdrop.innerHTML = '';
    const sc = prefs.shortcuts || DEFAULT_SHORTCUTS;
    const k = (id) => (sc[id] || DEFAULT_SHORTCUTS[id] || '').toUpperCase();
    const groups = [
      {
        title: t('shortcuts.sections.tools'),
        rows: [
          [t('shortcuts.items.select'), k('select')],
          [t('shortcuts.items.hand'), k('hand')],
          [t('shortcuts.items.spacePan'), 'Space'],
          [t('shortcuts.items.pen'), k('pen')],
          [t('shortcuts.items.highlighter'), k('highlighter')],
          [t('shortcuts.items.eraser'), k('eraser')],
          [t('shortcuts.items.rect'), k('rect')],
          [t('shortcuts.items.ellipse'), k('ellipse')],
          [t('shortcuts.items.diamond'), k('diamond')],
          [t('shortcuts.items.triangle'), k('triangle')],
          [t('shortcuts.items.line'), k('line')],
          [t('shortcuts.items.arrow'), k('arrow')],
          [t('shortcuts.items.text'), k('text')],
          [t('shortcuts.items.sticky'), k('sticky')],
          [t('shortcuts.items.frame'), k('frame')],
          [t('shortcuts.items.image'), k('image')],
        ],
      },
      {
        title: t('shortcuts.sections.edit'),
        rows: [
          [t('editor.commandSearch'), 'Ctrl+K'],
          [t('shortcuts.items.undo'), 'Ctrl+Z'],
          [t('shortcuts.items.redo'), 'Ctrl+Shift+Z'],
          [t('shortcuts.items.copy'), 'Ctrl+C'],
          [t('shortcuts.items.paste'), 'Ctrl+V'],
          [t('shortcuts.items.duplicate'), 'Ctrl+D'],
          [t('shortcuts.items.selectAll'), 'Ctrl+A'],
          [t('shortcuts.items.delete'), 'Del / Backspace'],
        ],
      },
      {
        title: t('shortcuts.sections.arrange'),
        rows: [
          [t('shortcuts.items.group'), 'Ctrl+G'],
          [t('shortcuts.items.ungroup'), 'Ctrl+Shift+G'],
          [t('shortcuts.items.lock'), 'Ctrl+L'],
          [t('shortcuts.items.bringForward'), ']'],
          [t('shortcuts.items.sendBackward'), '['],
        ],
      },
      {
        title: t('shortcuts.sections.view'),
        rows: [
          [t('shortcuts.items.zoomIn'), '+'],
          [t('shortcuts.items.zoomOut'), '-'],
          [t('shortcuts.items.zoomReset'), 'Ctrl+0'],
          [t('shortcuts.items.fit'), 'Ctrl+1'],
        ],
      },
    ];

    const grid = el('div', { className: 'wbs-shortcut-grid' });
    for (const g of groups) {
      const box = el('div', {}, [el('div', { className: 'wbs-shortcut-group-title', text: g.title })]);
      for (const [label, key] of g.rows) {
        box.appendChild(
          el('div', { className: 'wbs-shortcut-row' }, [
            el('span', { text: label }),
            el('kbd', { className: 'wbs-kbd', text: key }),
          ])
        );
      }
      grid.appendChild(box);
    }

    modalBackdrop.appendChild(
      el('div', { className: 'wbs-modal' }, [
        el('div', { className: 'wbs-modal-header' }, [
          el('span', { className: 'wbs-modal-title', text: t('shortcuts.title') }),
          el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm', html: ICONS.close, onClick: closeModal }),
        ]),
        el('div', { className: 'wbs-modal-body' }, [grid]),
      ])
    );
    modalBackdrop.hidden = false;
  }

  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

  // ---------- Popover Triggers ----------
  boardTriggerBtn.addEventListener('click', async (e) => {
    e.stopPropagation();
    closeContextMenu();
    exportPopover.hidden = true;
    if (boardsPopover.hidden) {
      await renderBoardsPopover();
      boardsPopover.hidden = false;
    } else {
      boardsPopover.hidden = true;
    }
  });

  exportTriggerBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    closeContextMenu();
    boardsPopover.hidden = true;
    if (exportPopover.hidden) {
      renderExportPopover();
      exportPopover.hidden = false;
    } else {
      exportPopover.hidden = true;
    }
  });

  fullscreenBtn.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement === root) {
        await document.exitFullscreen();
      } else if (root.requestFullscreen) {
        await root.requestFullscreen();
      }
    } catch {
      // Fullscreen may be restricted in nested iframes
    }
  });

  const onOutsidePointerDown = (e) => {
    if (!topLeftWrap.contains(e.target)) {
      boardsPopover.hidden = true;
      exportPopover.hidden = true;
    }
    if (!contextMenu.hidden && !contextMenu.contains(e.target)) {
      closeContextMenu();
    }
  };
  document.addEventListener('pointerdown', onOutsidePointerDown);

  // ---------- Image Upload, Drag-and-Drop (Files + Drawer Templates/Assets) & JSON Import ----------
  async function placeImageFile(file, worldPos = null) {
    try {
      const dataUrl = await readFileAsDataURL(file);
      const { img, width, height } = await loadImageDimensions(dataUrl);
      const saved = await saveAsset(userId, {
        name: file.name || 'Image',
        mimeType: file.type || 'image/png',
        dataUrl,
        width,
        height,
        size: file.size || dataUrl.length,
      });
      engine.registerImageAsset(saved.id, saved.dataUrl, img);
      engine.addImageElement(saved.id, width, height, worldPos);
      showToast(t('toasts.imageAdded'));
    } catch {
      showToast(t('toasts.imageError'));
    }
  }

  imageInput.addEventListener('change', async () => {
    const file = imageInput.files?.[0];
    if (file) await placeImageFile(file);
  });

  jsonInput.addEventListener('change', async () => {
    const file = jsonInput.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const boardData = parsed.board || (Array.isArray(parsed.elements) ? parsed : null);
      if (!boardData) throw new Error('Invalid JSON');
      if (parsed.assets && typeof parsed.assets === 'object') {
        const assetsList = Array.isArray(parsed.assets) ? parsed.assets : Object.values(parsed.assets);
        for (const a of assetsList) {
          if (a && a.id && a.dataUrl) await saveAsset(userId, a);
        }
      }
      const imported = await saveBoard(userId, {
        id: generateId('board'),
        name: boardData.name || file.name.replace(/\.json$/i, ''),
        archived: false,
        camera: boardData.camera || { x: 0, y: 0, zoom: 1 },
        settings: boardData.settings || engine.settings,
        elements: Array.isArray(boardData.elements) ? boardData.elements : [],
      });
      showToast(t('toasts.importedJson'));
      await switchToBoard(imported.id);
    } catch {
      showToast(t('toasts.importError'));
    }
  });

  logoInput.addEventListener('change', async () => {
    const file = logoInput.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataURL(file);
      const { width, height } = await loadImageDimensions(dataUrl);
      const cleanName = file.name.replace(/\.[^.]+$/, '') || 'Custom Logo';
      await saveCustomLogo(userId, {
        name: cleanName,
        mimeType: file.type || 'image/png',
        dataUrl,
        width,
        height,
      });
      showToast(t('icons.customLogoSaved'));
      insertIconCat = 'custom';
      if (leftDrawerMode === 'insert' && insertTab === 'icons') renderInsertDrawer();
    } catch {
      showToast(t('toasts.imageError'));
    }
  });

  const onDragOver = (e) => {
    if (draggedInsertItem || e.dataTransfer?.types?.includes('Files')) {
      e.preventDefault();
      if (!draggedInsertItem) dropHint.hidden = false;
    }
  };
  const onDragLeave = (e) => {
    if (e.target === root || !root.contains(e.relatedTarget)) {
      dropHint.hidden = true;
    }
  };
  const onDrop = async (e) => {
    e.preventDefault();
    dropHint.hidden = true;
    const rect = canvas.getBoundingClientRect();
    const worldPos = engine.screenToWorld(e.clientX - rect.left, e.clientY - rect.top);

    if (draggedInsertItem) {
      const payload = draggedInsertItem;
      draggedInsertItem = null;
      if (payload.kind === 'liveWidget') {
        const wEl = createLiveWidgetElement(payload.smartType, { x: worldPos.x, y: worldPos.y });
        engine.insertElements([wEl], { atCenter: false, worldPos });
        showToast(t('smart.inserted', { name: payload.name }));
      } else if (payload.kind === 'customWidget') {
        const cwEl = createCustomWidgetInstance(payload.def, { x: worldPos.x, y: worldPos.y, linked: false });
        engine.insertElements([cwEl], { atCenter: false, worldPos });
        showToast(t('smart.inserted', { name: payload.name }));
      } else if (payload.kind === 'smart') {
        const smartEl = createSmartObjectElement(payload.smartType, worldPos.x, worldPos.y);
        engine.insertElements([smartEl], { atCenter: false, worldPos });
        showToast(t('smart.inserted', { name: payload.name }));
      } else if (payload.kind === 'document') {
        const docEl = createDocumentElement(worldPos.x, worldPos.y);
        engine.insertElements([docEl], { atCenter: false, worldPos });
        showToast(t('documents.inserted'));
      } else if (payload.kind === 'businessComponent') {
        engine.insertElements(instantiateBusinessComponent(payload.item, { group: false }), { atCenter: false, worldPos });
        showToast(t('toasts.assetInserted', { name: payload.name }));
      } else if (payload.kind === 'brandIcon') {
        const iconEl = createBrandIconElement(payload.item, { x: worldPos.x, y: worldPos.y, showLabel: true });
        engine.insertElements([iconEl], { atCenter: false, worldPos });
        showToast(t('toasts.assetInserted', { name: payload.item.title }));
      } else if (payload.kind === 'template') {
        engine.insertElements(instantiateTemplate(payload.item, { group: false }), { atCenter: false, worldPos });
        recordRecentTemplate(payload.item.id);
        showToast(t('toasts.templateInserted', { name: getLocalizedTemplateName(payload.item, t.lang) }));
      } else if (payload.kind === 'personalTemplate') {
        engine.insertElements(instantiateElements(payload.item.elements || [], { group: false }), { atCenter: false, worldPos });
        showToast(t('toasts.templateInserted', { name: payload.item.name }));
      } else if (payload.kind === 'asset') {
        const elems = payload.item.isCustom
          ? instantiateElements(payload.item.elements, { group: true })
          : instantiateAsset(payload.item.raw);
        engine.insertElements(elems, { atCenter: false, worldPos });
        showToast(t('toasts.assetInserted', { name: payload.item.name }));
      }
      return;
    }

    const files = Array.from(e.dataTransfer?.files || []);
    for (const file of files) {
      if (file.type.startsWith('image/')) {
        await placeImageFile(file, worldPos);
      }
    }
  };
  root.addEventListener('dragover', onDragOver);
  root.addEventListener('dragleave', onDragLeave);
  root.addEventListener('drop', onDrop);

  // Paste image from clipboard
  const onPaste = async (e) => {
    if (activeInlineEditor || isTypingTarget(document.activeElement)) return;
    const items = Array.from(e.clipboardData?.items || []);
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault();
          await placeImageFile(file);
          return;
        }
      }
    }
  };
  window.addEventListener('paste', onPaste);

  // ---------- Keyboard Shortcuts (Configurable + Strictly Guarded When Typing) ----------
  const onKeyDown = (e) => {
    if (activeInlineEditor || isTypingTarget(e.target) || isTypingTarget(document.activeElement)) return;

    if (!modalBackdrop.hidden) {
      if (e.key === 'Escape') closeModal();
      return;
    }

    if (presentationActive) {
      if (e.key === 'Escape') {
        e.preventDefault();
        stopPresentationMode();
      } else if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
        e.preventDefault();
        stepPresentation(1);
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        stepPresentation(-1);
      }
      return;
    }

    const mod = e.ctrlKey || e.metaKey;
    const key = e.key.toLowerCase();

    if (e.altKey && key === 'i') {
      e.preventDefault();
      e.stopPropagation();
      setInteractionMode(interactionMode === 'design' ? 'interactive' : 'design');
      return;
    }

    if (mod && key === 'k') {
      e.preventDefault();
      e.stopPropagation();
      openCommandPalette();
      return;
    }

    // Mindmap Studio keyboard shortcuts (Design Mode when a mindmap node is selected)
    if (!mod && !e.altKey && interactionMode === 'design') {
      const sel = engine.getSelectedElements();
      const single = sel.length === 1 ? sel[0] : null;
      const isMindmapNode =
        single &&
        (single.mindmapNode ||
          single.mindmapRole ||
          (activeBoard?.workspaceMode === 'mindmap' && ['rect', 'ellipse'].includes(single.type)));
      if (isMindmapNode) {
        if (e.key === 'Tab') {
          e.preventDefault();
          const { child, arrow } = createMindmapNodePair(engine.elements, single, { text: t('studios.newTopic') });
          engine.elements.push(child, arrow);
          engine.selectedIds = new Set([child.id]);
          engine.pushHistory();
          engine.scheduleRender();
          engine.editingElementId = child.id;
          requestAnimationFrame(() => openInlineEditor(child, { isNew: false }));
          return;
        }
        if (e.key === 'Enter') {
          e.preventDefault();
          const { child, arrow } = createMindmapSiblingPair(engine.elements, single, { text: t('studios.newTopic') });
          engine.elements.push(child, arrow);
          engine.selectedIds = new Set([child.id]);
          engine.pushHistory();
          engine.scheduleRender();
          engine.editingElementId = child.id;
          requestAnimationFrame(() => openInlineEditor(child, { isNew: false }));
          return;
        }
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
          const next = navigateMindmapByKey(engine.elements, single, e.key);
          if (next) {
            e.preventDefault();
            engine.selectById(next.id, false);
            return;
          }
        }
      }
    }

    if (e.code === 'Space') {
      e.preventDefault();
      engine.setSpacePan(true);
      return;
    }

    if (mod && key === 'z') {
      e.preventDefault();
      if (e.shiftKey) engine.redo();
      else engine.undo();
      return;
    }
    if (mod && key === 'y') {
      e.preventDefault();
      engine.redo();
      return;
    }
    if (mod && e.shiftKey && key === 't') {
      e.preventDefault();
      reopenLastClosedTab();
      return;
    }
    if (mod && key === 'c') {
      if (engine.copySelected()) {
        writeSharedClipboard(engine.clipboard);
        e.preventDefault();
        showToast(t('toasts.copied'));
      }
      return;
    }
    if (mod && key === 'v') {
      const shared = readSharedClipboard();
      if (!engine.clipboard.length && shared.length) engine.clipboard = shared;
      if (engine.pasteClipboard(24)) {
        e.preventDefault();
        showToast(t('toasts.pasted'));
      }
      return;
    }
    if (mod && key === 'd') {
      e.preventDefault();
      engine.duplicateSelected();
      return;
    }
    if (mod && key === 'a') {
      e.preventDefault();
      engine.selectAll();
      return;
    }
    if (mod && key === 'g') {
      e.preventDefault();
      if (e.shiftKey) engine.ungroupSelected();
      else engine.groupSelected();
      return;
    }
    if (mod && key === 'l') {
      e.preventDefault();
      engine.toggleLockSelected();
      return;
    }
    if (mod && key === '0') {
      e.preventDefault();
      engine.resetZoom();
      return;
    }
    if (mod && key === '1') {
      e.preventDefault();
      engine.fitToContent();
      return;
    }

    if (mod || e.altKey) return;

    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      engine.deleteSelected();
      return;
    }
    if (e.key === 'Escape') {
      if (focusMode) {
        setFocusMode(false);
        return;
      }
      closeContextMenu();
      engine.clearSelection();
      engine.setTool('select');
      return;
    }
    if (e.key === '?') {
      openShortcutsModal();
      return;
    }
    if (e.key === '=' || e.key === '+') {
      engine.zoomAt(1.25);
      return;
    }
    if (e.key === '-') {
      engine.zoomAt(1 / 1.25);
      return;
    }
    if (e.key === ']') {
      engine.reorderSelected('forward');
      return;
    }
    if (e.key === '[') {
      engine.reorderSelected('backward');
      return;
    }

    // Dynamic configurable tool shortcuts
    const sc = prefs.shortcuts || DEFAULT_SHORTCUTS;
    for (const [toolId, boundKey] of Object.entries(sc)) {
      if (String(boundKey || '').toLowerCase() === key) {
        e.preventDefault();
        if (toolId === 'image') {
          imageInput.value = '';
          imageInput.click();
        } else {
          engine.setTool(toolId);
        }
        return;
      }
    }
  };

  const onKeyUp = (e) => {
    if (e.code === 'Space') {
      engine.setSpacePan(false);
    }
  };

  const onPageHide = () => {
    if (dirtySave) persistCurrentBoard(true);
  };

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('pagehide', onPageHide);

  renderPropertiesPanel();
  renderContextBar();

  let cleanedUp = false;
  const cleanup = () => {
    if (cleanedUp) return;
    cleanedUp = true;
    if (activeInlineEditor) commitInlineEditor();
    if (dirtySave) persistCurrentBoard(true);
    clearTimeout(saveTimer);
    clearTimeout(toastTimer);
    if (drawerThumbObserver) drawerThumbObserver.disconnect();
    resizeObserver.disconnect();
    document.removeEventListener('pointerdown', onOutsidePointerDown);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('paste', onPaste);
    window.removeEventListener('pagehide', onPageHide);
    closeSplitView();
    interactiveLayer.destroy();
    engine.destroy();
  };

  return {
    cleanup,
    getActiveBoard: () => activeBoard,
    openBoard: switchToBoard,
    insertTemplateElements: (elems) => {
      engine.insertElements(elems, { atCenter: true });
      persistCurrentBoard(false);
    },
  };
}
