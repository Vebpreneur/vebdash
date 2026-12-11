/**
 * Whiteboard Studio — 60fps Infinite Canvas 2D Vector Engine.
 * Structured editable object model, Path2D caching, viewport culling,
 * connected arrows, frames, grouping, locking, alignment, and PNG/SVG/JSON export.
 */

import { generateId, structuredCloneSafe } from './store.v221.js';
import { drawRichElement, richElementToSvg } from './rich-renderers.v221.js';

export const FONT_STACKS = {
  sans: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  serif: 'Georgia, Cambria, "Times New Roman", Times, serif',
  mono: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  hand: '"Comic Sans MS", "Segoe Print", "Bradley Hand", cursive',
};

const HANDLE_SIZE = 8;
const ROTATE_OFFSET = 26;
const SNAP_THRESHOLD_SCREEN = 6;
const CONNECTOR_SNAP_SCREEN = 18;
const MAX_HISTORY = 100;

export function getElementBounds(el) {
  if (el.type === 'line' || el.type === 'arrow') {
    const minX = Math.min(el.x, el.x2);
    const minY = Math.min(el.y, el.y2);
    const maxX = Math.max(el.x, el.x2);
    const maxY = Math.max(el.y, el.y2);
    return {
      x: minX,
      y: minY,
      width: Math.max(1, maxX - minX),
      height: Math.max(1, maxY - minY),
    };
  }
  const x = el.width < 0 ? el.x + el.width : el.x;
  const y = el.height < 0 ? el.y + el.height : el.y;
  return {
    x,
    y,
    width: Math.max(1, Math.abs(el.width || 1)),
    height: Math.max(1, Math.abs(el.height || 1)),
  };
}

export function getRotatedAABB(el) {
  const b = getElementBounds(el);
  const rot = ((el.rotation || 0) * Math.PI) / 180;
  if (!rot || el.type === 'line' || el.type === 'arrow') {
    const pad = (el.strokeWidth || 2) + 8;
    return { minX: b.x - pad, minY: b.y - pad, maxX: b.x + b.width + pad, maxY: b.y + b.height + pad };
  }
  const cx = b.x + b.width / 2;
  const cy = b.y + b.height / 2;
  const cos = Math.cos(rot);
  const sin = Math.sin(rot);
  const hw = b.width / 2;
  const hh = b.height / 2;
  const corners = [
    [-hw, -hh],
    [hw, -hh],
    [hw, hh],
    [-hw, hh],
  ];
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const [dx, dy] of corners) {
    const wx = cx + dx * cos - dy * sin;
    const wy = cy + dx * sin + dy * cos;
    if (wx < minX) minX = wx;
    if (wy < minY) minY = wy;
    if (wx > maxX) maxX = wx;
    if (wy > maxY) maxY = wy;
  }
  const pad = (el.strokeWidth || 2) + 8;
  return { minX: minX - pad, minY: minY - pad, maxX: maxX + pad, maxY: maxY + pad };
}

export function getSelectionBounds(elements) {
  if (!elements.length) return null;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const el of elements) {
    const b = getElementBounds(el);
    if (b.x < minX) minX = b.x;
    if (b.y < minY) minY = b.y;
    if (b.x + b.width > maxX) maxX = b.x + b.width;
    if (b.y + b.height > maxY) maxY = b.y + b.height;
  }
  return { x: minX, y: minY, width: Math.max(1, maxX - minX), height: Math.max(1, maxY - minY) };
}

function worldToLocal(px, py, el) {
  const b = getElementBounds(el);
  const cx = b.x + b.width / 2;
  const cy = b.y + b.height / 2;
  const rad = -((el.rotation || 0) * Math.PI) / 180;
  const dx = px - cx;
  const dy = py - cy;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return {
    x: cx + dx * cos - dy * sin,
    y: cy + dx * sin + dy * cos,
  };
}

function localToWorld(px, py, cx, cy, rotationDeg) {
  const rad = ((rotationDeg || 0) * Math.PI) / 180;
  const dx = px - cx;
  const dy = py - cy;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return {
    x: cx + dx * cos - dy * sin,
    y: cy + dx * sin + dy * cos,
  };
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function canConnectTo(el) {
  return (
    el.type === 'rect' ||
    el.type === 'ellipse' ||
    el.type === 'diamond' ||
    el.type === 'triangle' ||
    el.type === 'sticky' ||
    el.type === 'image' ||
    el.type === 'frame' ||
    el.type === 'icon' ||
    el.type === 'smart' ||
    el.type === 'document' ||
    el.type === 'board-link'
  );
}

export function getElementAnchors(el) {
  const b = getElementBounds(el);
  const cx = b.x + b.width / 2;
  const cy = b.y + b.height / 2;
  const raw = [
    { anchor: 'top', x: cx, y: b.y },
    { anchor: 'right', x: b.x + b.width, y: cy },
    { anchor: 'bottom', x: cx, y: b.y + b.height },
    { anchor: 'left', x: b.x, y: cy },
  ];
  return raw.map((pt) => {
    const w = localToWorld(pt.x, pt.y, cx, cy, el.rotation || 0);
    return { anchor: pt.anchor, x: w.x, y: w.y };
  });
}

function getAnchorPoint(el, anchor) {
  const anchors = getElementAnchors(el);
  const found = anchors.find((a) => a.anchor === anchor);
  if (found) return found;
  const b = getElementBounds(el);
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
}

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapTextLines(ctx, text, maxWidth) {
  const paragraphs = String(text || '').split('\n');
  const lines = [];
  const safeMax = Math.max(24, maxWidth);
  for (const para of paragraphs) {
    if (!para) {
      lines.push('');
      continue;
    }
    const words = para.split(/\s+/);
    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width <= safeMax || !current) {
        current = test;
      } else {
        lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
  }
  return lines.length ? lines : [''];
}

export class WhiteboardEngine {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.minimapCanvas = options.minimapCanvas || null;
    this.minimapCtx = this.minimapCanvas ? this.minimapCanvas.getContext('2d') : null;

    this.onChange = options.onChange || (() => {});
    this.onSelectionChange = options.onSelectionChange || (() => {});
    this.onToolChange = options.onToolChange || (() => {});
    this.onCameraChange = options.onCameraChange || (() => {});
    this.onEditText = options.onEditText || (() => {});
    this.onOpenRichElement = options.onOpenRichElement || (() => {});
    this.onContextMenu = options.onContextMenu || (() => {});
    this.onNotice = options.onNotice || (() => {});
    this.loadAssetFn = options.loadAsset || (async () => null);
    this.boardLookup = options.boardLookup || (() => null);

    this.width = 800;
    this.height = 600;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.camera = { x: 0, y: 0, zoom: 1 };
    this.settings = {
      theme: 'light',
      background: 'dots',
      snapToGrid: false,
      smartGuides: true,
      gridSize: 24,
      customBgColor: '',
    };

    this.interactionMode = 'design'; // 'design' | 'interactive'
    this.boardConnections = [];
    this.tool = 'select';
    this.styleDefaults = {
      stroke: '#171717',
      fill: '#ffffff',
      textColor: '#171717',
      stickyColor: '#fef08a',
      highlighterColor: '#fde047',
      strokeWidth: 2,
      strokeStyle: 'solid',
      opacity: 1,
      cornerRadius: 10,
      fontFamily: 'sans',
      fontSize: 16,
      fontWeight: '500',
      fontStyle: 'normal',
      textAlign: 'left',
      arrowStart: false,
      arrowEnd: true,
    };

    this.elements = [];
    this.selectedIds = new Set();
    this.editingElementId = null;

    this.history = [];
    this.historyIndex = -1;
    this.clipboard = [];

    // Caches for 60fps rendering with thousands of vector paths
    this.pathCache = new WeakMap();
    this.imageCache = new Map();
    this.imageDataUrls = new Map();

    // Active interaction state
    this.isSpaceDown = false;
    this.pointer = {
      down: false,
      mode: null, // 'pan' | 'draw' | 'create' | 'move' | 'resize' | 'rotate' | 'marquee' | 'erase' | 'endpoint'
      startScreen: { x: 0, y: 0 },
      startWorld: { x: 0, y: 0 },
      lastScreen: { x: 0, y: 0 },
      lastWorld: { x: 0, y: 0 },
      activeElementId: null,
      handle: null,
      origElements: null,
      origSelectionBounds: null,
      movedFrameChildren: null,
      pointerId: null,
    };

    this.marquee = null;
    this.smartGuideLines = [];
    this.hoverAnchor = null;
    this.erasedIds = new Set();
    this.eraserCursor = null;
    this.pendingClickCreate = null;

    this.rafId = null;
    this.dirty = true;
    this.destroyed = false;

    this.minimapBounds = { minX: -500, minY: -400, maxX: 500, maxY: 400 };

    this._bindEvents();
    this._startLoop();
  }

  setMinimapCanvas(canvas) {
    this.minimapCanvas = canvas;
    this.minimapCtx = canvas ? canvas.getContext('2d') : null;
    this.scheduleRender();
  }

  resize(width, height) {
    const w = Math.max(1, Math.floor(width));
    const h = Math.max(1, Math.floor(height));
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = w;
    this.height = h;
    this.canvas.width = Math.floor(w * this.dpr);
    this.canvas.height = Math.floor(h * this.dpr);
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    this.scheduleRender();
  }

  loadBoard(board) {
    this.elements = structuredCloneSafe(board.elements || []);
    this.camera = {
      x: Number(board.camera?.x) || 0,
      y: Number(board.camera?.y) || 0,
      zoom: Math.max(0.1, Math.min(8, Number(board.camera?.zoom) || 1)),
    };
    this.settings = {
      theme: board.settings?.theme || 'light',
      background: board.settings?.background || 'dots',
      snapToGrid: Boolean(board.settings?.snapToGrid),
      smartGuides: board.settings?.smartGuides !== false,
      gridSize: Number(board.settings?.gridSize) || 24,
      customBgColor: board.settings?.customBgColor || '',
    };
    this.boardConnections = structuredCloneSafe(board.connections || []);
    this.selectedIds.clear();
    this.editingElementId = null;
    this.history = [structuredCloneSafe(this.elements)];
    this.historyIndex = 0;
    this.preloadAssets();
    this.onSelectionChange(this.getSelectedElements());
    this.onCameraChange({ ...this.camera });
    this.scheduleRender();
  }

  setInteractionMode(mode) {
    this.interactionMode = mode === 'interactive' ? 'interactive' : 'design';
    if (this.interactionMode === 'interactive') {
      this.selectedIds.clear();
      this.editingElementId = null;
      this.marquee = null;
      this.onSelectionChange([]);
    }
    this._updateCursor();
    this.scheduleRender();
  }

  setBoardConnections(connections) {
    this.boardConnections = Array.isArray(connections) ? structuredCloneSafe(connections) : [];
    this.scheduleRender();
  }

  focusElement(elementId, padding = 110) {
    const el = this.elements.find((e) => e.id === elementId);
    if (!el) return false;
    this.zoomToElement(el, padding);
    if (this.interactionMode === 'design') {
      this.selectById(el.id, false);
    }
    return true;
  }

  preloadAssets() {
    for (const el of this.elements) {
      if (el.type === 'image' && el.assetId && !this.imageCache.has(el.assetId)) {
        this._ensureImageLoaded(el.assetId);
      }
    }
  }

  async _ensureImageLoaded(assetId) {
    if (this.imageCache.has(assetId)) return;
    this.imageCache.set(assetId, 'loading');
    try {
      const asset = await this.loadAssetFn(assetId);
      if (!asset || !asset.dataUrl) {
        this.imageCache.delete(assetId);
        return;
      }
      this.imageDataUrls.set(assetId, asset.dataUrl);
      const img = new Image();
      img.onload = () => {
        this.imageCache.set(assetId, img);
        this.scheduleRender();
      };
      img.onerror = () => {
        this.imageCache.delete(assetId);
      };
      img.src = asset.dataUrl;
    } catch {
      this.imageCache.delete(assetId);
    }
  }

  registerImageAsset(assetId, dataUrl, imgElement = null) {
    this.imageDataUrls.set(assetId, dataUrl);
    if (imgElement) {
      this.imageCache.set(assetId, imgElement);
      this.scheduleRender();
    } else {
      const img = new Image();
      img.onload = () => {
        this.imageCache.set(assetId, img);
        this.scheduleRender();
      };
      img.src = dataUrl;
    }
  }

  setTool(tool) {
    this.tool = tool;
    if (tool !== 'select') {
      this.selectedIds.clear();
      this.onSelectionChange([]);
    }
    this._updateCursor();
    this.onToolChange(tool);
    this.scheduleRender();
  }

  setSettings(patch) {
    this.settings = { ...this.settings, ...patch };
    if (patch.theme === 'dark' && this.styleDefaults.stroke === '#171717') {
      this.styleDefaults.stroke = '#f5f5f5';
      this.styleDefaults.textColor = '#f5f5f5';
      this.styleDefaults.fill = '#18181b';
    } else if (patch.theme === 'light' && this.styleDefaults.stroke === '#f5f5f5') {
      this.styleDefaults.stroke = '#171717';
      this.styleDefaults.textColor = '#171717';
      this.styleDefaults.fill = '#ffffff';
    }
    this.onChange({ settingsOnly: true });
    this.scheduleRender();
  }

  setStyleDefaults(patch) {
    this.styleDefaults = { ...this.styleDefaults, ...patch };
  }

  getSelectedElements() {
    return this.elements.filter((el) => this.selectedIds.has(el.id));
  }

  selectById(id, additive = false) {
    const target = this.elements.find((e) => e.id === id);
    if (!target) return;
    if (!additive) this.selectedIds.clear();
    if (target.groupId) {
      for (const el of this.elements) {
        if (el.groupId === target.groupId) this.selectedIds.add(el.id);
      }
    } else {
      this.selectedIds.add(id);
    }
    this.onSelectionChange(this.getSelectedElements());
    this.scheduleRender();
  }

  selectAll() {
    this.selectedIds = new Set(this.elements.filter((e) => !e.hidden).map((e) => e.id));
    this.onSelectionChange(this.getSelectedElements());
    this.scheduleRender();
  }

  clearSelection() {
    if (this.selectedIds.size === 0) return;
    this.selectedIds.clear();
    this.onSelectionChange([]);
    this.scheduleRender();
  }

  // Coordinate conversions
  screenToWorld(sx, sy) {
    return {
      x: sx / this.camera.zoom + this.camera.x,
      y: sy / this.camera.zoom + this.camera.y,
    };
  }

  worldToScreen(wx, wy) {
    return {
      x: (wx - this.camera.x) * this.camera.zoom,
      y: (wy - this.camera.y) * this.camera.zoom,
    };
  }

  // History management
  pushHistory() {
    const snap = structuredCloneSafe(this.elements);
    if (this.historyIndex < this.history.length - 1) {
      this.history = this.history.slice(0, this.historyIndex + 1);
    }
    this.history.push(snap);
    if (this.history.length > MAX_HISTORY) {
      this.history.shift();
    } else {
      this.historyIndex++;
    }
    this.onChange();
  }

  canUndo() {
    return this.historyIndex > 0;
  }

  canRedo() {
    return this.historyIndex < this.history.length - 1;
  }

  undo() {
    if (!this.canUndo()) return false;
    this.historyIndex--;
    this.elements = structuredCloneSafe(this.history[this.historyIndex]);
    this.selectedIds = new Set(
      Array.from(this.selectedIds).filter((id) => this.elements.some((e) => e.id === id))
    );
    this.preloadAssets();
    this.onSelectionChange(this.getSelectedElements());
    this.onChange();
    this.scheduleRender();
    return true;
  }

  redo() {
    if (!this.canRedo()) return false;
    this.historyIndex++;
    this.elements = structuredCloneSafe(this.history[this.historyIndex]);
    this.selectedIds = new Set(
      Array.from(this.selectedIds).filter((id) => this.elements.some((e) => e.id === id))
    );
    this.preloadAssets();
    this.onSelectionChange(this.getSelectedElements());
    this.onChange();
    this.scheduleRender();
    return true;
  }

  // Mutations
  updateSelected(patch, commit = true) {
    const selected = this.getSelectedElements();
    if (!selected.length) return;
    let changed = false;
    for (const el of selected) {
      if (el.locked && patch.locked === undefined) continue;
      Object.assign(el, patch);
      changed = true;
    }
    if (!changed) return;
    this.updateBoundConnectors();
    if (commit) this.pushHistory();
    else this.onChange();
    this.onSelectionChange(this.getSelectedElements());
    this.scheduleRender();
  }

  updateElementById(id, patch, commit = true) {
    const el = this.elements.find((e) => e.id === id);
    if (!el) return;
    Object.assign(el, patch);
    this.updateBoundConnectors();
    if (commit) this.pushHistory();
    else this.onChange();
    this.onSelectionChange(this.getSelectedElements());
    this.scheduleRender();
  }

  deleteSelected() {
    if (!this.selectedIds.size) return;
    const lockedCount = this.getSelectedElements().filter((e) => e.locked).length;
    const before = this.elements.length;
    this.elements = this.elements.filter((el) => !this.selectedIds.has(el.id) || el.locked);
    if (this.elements.length === before) {
      if (lockedCount > 0) this.onNotice('locked');
      return;
    }
    // Detach bindings pointing to deleted elements
    const remainingIds = new Set(this.elements.map((e) => e.id));
    for (const el of this.elements) {
      if (el.startBinding && !remainingIds.has(el.startBinding.elementId)) el.startBinding = null;
      if (el.endBinding && !remainingIds.has(el.endBinding.elementId)) el.endBinding = null;
    }
    this.selectedIds.clear();
    this.pushHistory();
    this.onSelectionChange([]);
    this.scheduleRender();
  }

  clearAll() {
    if (!this.elements.length) return;
    this.elements = [];
    this.selectedIds.clear();
    this.pushHistory();
    this.onSelectionChange([]);
    this.scheduleRender();
  }

  copySelected() {
    const selected = this.getSelectedElements();
    if (!selected.length) return false;
    this.clipboard = structuredCloneSafe(selected);
    return true;
  }

  pasteClipboard(offset = 24) {
    if (!this.clipboard.length) return false;
    const idMap = new Map();
    const groupMap = new Map();
    const clones = structuredCloneSafe(this.clipboard).map((el) => {
      const oldId = el.id;
      const newId = generateId('el');
      idMap.set(oldId, newId);
      el.id = newId;
      el.locked = false;
      if (el.groupId) {
        if (!groupMap.has(el.groupId)) groupMap.set(el.groupId, generateId('grp'));
        el.groupId = groupMap.get(el.groupId);
      }
      el.x += offset;
      el.y += offset;
      if (el.type === 'line' || el.type === 'arrow') {
        el.x2 += offset;
        el.y2 += offset;
      }
      return el;
    });
    for (const el of clones) {
      if (el.startBinding) {
        el.startBinding = idMap.has(el.startBinding.elementId)
          ? { ...el.startBinding, elementId: idMap.get(el.startBinding.elementId) }
          : null;
      }
      if (el.endBinding) {
        el.endBinding = idMap.has(el.endBinding.elementId)
          ? { ...el.endBinding, elementId: idMap.get(el.endBinding.elementId) }
          : null;
      }
    }
    this.elements.push(...clones);
    this.selectedIds = new Set(clones.map((c) => c.id));
    this.clipboard = structuredCloneSafe(clones);
    this.pushHistory();
    this.onSelectionChange(this.getSelectedElements());
    this.scheduleRender();
    return true;
  }

  duplicateSelected() {
    if (!this.copySelected()) return false;
    return this.pasteClipboard(24);
  }

  groupSelected() {
    const selected = this.getSelectedElements().filter((e) => !e.locked);
    if (selected.length < 2) return false;
    const grpId = generateId('grp');
    for (const el of selected) {
      el.groupId = grpId;
    }
    this.pushHistory();
    this.onSelectionChange(this.getSelectedElements());
    this.scheduleRender();
    return true;
  }

  ungroupSelected() {
    const selected = this.getSelectedElements().filter((e) => !e.locked && e.groupId);
    if (!selected.length) return false;
    for (const el of selected) {
      el.groupId = null;
    }
    this.pushHistory();
    this.onSelectionChange(this.getSelectedElements());
    this.scheduleRender();
    return true;
  }

  toggleLockSelected() {
    const selected = this.getSelectedElements();
    if (!selected.length) return;
    const shouldLock = selected.some((e) => !e.locked);
    for (const el of selected) {
      el.locked = shouldLock;
    }
    this.pushHistory();
    this.onSelectionChange(this.getSelectedElements());
    this.scheduleRender();
  }

  reorderSelected(direction) {
    if (!this.selectedIds.size) return;
    const selected = this.elements.filter((e) => this.selectedIds.has(e.id));
    const others = this.elements.filter((e) => !this.selectedIds.has(e.id));

    if (direction === 'front') {
      this.elements = [...others, ...selected];
    } else if (direction === 'back') {
      this.elements = [...selected, ...others];
    } else if (direction === 'forward') {
      const arr = [...this.elements];
      for (let i = arr.length - 2; i >= 0; i--) {
        if (this.selectedIds.has(arr[i].id) && !this.selectedIds.has(arr[i + 1].id)) {
          [arr[i], arr[i + 1]] = [arr[i + 1], arr[i]];
        }
      }
      this.elements = arr;
    } else if (direction === 'backward') {
      const arr = [...this.elements];
      for (let i = 1; i < arr.length; i++) {
        if (this.selectedIds.has(arr[i].id) && !this.selectedIds.has(arr[i - 1].id)) {
          [arr[i], arr[i - 1]] = [arr[i - 1], arr[i]];
        }
      }
      this.elements = arr;
    }
    this.pushHistory();
    this.onSelectionChange(this.getSelectedElements());
    this.scheduleRender();
  }

  alignSelected(mode) {
    const selected = this.getSelectedElements().filter((e) => !e.locked);
    if (selected.length < 2) return;
    const boxes = selected.map((el) => ({ el, b: getElementBounds(el) }));
    const minX = Math.min(...boxes.map((i) => i.b.x));
    const maxX = Math.max(...boxes.map((i) => i.b.x + i.b.width));
    const minY = Math.min(...boxes.map((i) => i.b.y));
    const maxY = Math.max(...boxes.map((i) => i.b.y + i.b.height));
    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;

    const shift = (el, dx, dy) => {
      el.x += dx;
      el.y += dy;
      if (el.type === 'line' || el.type === 'arrow') {
        el.x2 += dx;
        el.y2 += dy;
      }
    };

    if (mode === 'left') {
      for (const { el, b } of boxes) shift(el, minX - b.x, 0);
    } else if (mode === 'centerH') {
      for (const { el, b } of boxes) shift(el, centerX - (b.x + b.width / 2), 0);
    } else if (mode === 'right') {
      for (const { el, b } of boxes) shift(el, maxX - (b.x + b.width), 0);
    } else if (mode === 'top') {
      for (const { el, b } of boxes) shift(el, 0, minY - b.y);
    } else if (mode === 'centerV') {
      for (const { el, b } of boxes) shift(el, 0, centerY - (b.y + b.height / 2));
    } else if (mode === 'bottom') {
      for (const { el, b } of boxes) shift(el, 0, maxY - (b.y + b.height));
    } else if (mode === 'distributeH' && boxes.length >= 3) {
      boxes.sort((a, b) => a.b.x - b.b.x);
      const totalWidth = boxes.reduce((s, i) => s + i.b.width, 0);
      const span = boxes[boxes.length - 1].b.x + boxes[boxes.length - 1].b.width - boxes[0].b.x;
      const gap = (span - totalWidth) / (boxes.length - 1);
      let cursor = boxes[0].b.x;
      for (const { el, b } of boxes) {
        shift(el, cursor - b.x, 0);
        cursor += b.width + gap;
      }
    } else if (mode === 'distributeV' && boxes.length >= 3) {
      boxes.sort((a, b) => a.b.y - b.b.y);
      const totalHeight = boxes.reduce((s, i) => s + i.b.height, 0);
      const span = boxes[boxes.length - 1].b.y + boxes[boxes.length - 1].b.height - boxes[0].b.y;
      const gap = (span - totalHeight) / (boxes.length - 1);
      let cursor = boxes[0].b.y;
      for (const { el, b } of boxes) {
        shift(el, 0, cursor - b.y);
        cursor += b.height + gap;
      }
    }

    this.updateBoundConnectors();
    this.pushHistory();
    this.onSelectionChange(this.getSelectedElements());
    this.scheduleRender();
  }

  addImageElement(assetId, naturalWidth, naturalHeight, worldPos = null) {
    const maxDim = 420;
    let w = naturalWidth || 320;
    let h = naturalHeight || 240;
    if (w > maxDim || h > maxDim) {
      const ratio = Math.min(maxDim / w, maxDim / h);
      w = Math.round(w * ratio);
      h = Math.round(h * ratio);
    }
    const center = worldPos || this.screenToWorld(this.width / 2, this.height / 2);
    const el = {
      id: generateId('el'),
      type: 'image',
      x: Math.round(center.x - w / 2),
      y: Math.round(center.y - h / 2),
      width: w,
      height: h,
      rotation: 0,
      assetId,
      opacity: 1,
      cornerRadius: 8,
      locked: false,
      groupId: null,
    };
    this.elements.push(el);
    this.selectedIds = new Set([el.id]);
    this.setTool('select');
    this.pushHistory();
    this.onSelectionChange(this.getSelectedElements());
    this.scheduleRender();
    return el;
  }

  // Camera controls
  zoomAt(factor, screenX = this.width / 2, screenY = this.height / 2) {
    const before = this.screenToWorld(screenX, screenY);
    const nextZoom = Math.max(0.1, Math.min(8, this.camera.zoom * factor));
    this.camera.zoom = nextZoom;
    this.camera.x = before.x - screenX / nextZoom;
    this.camera.y = before.y - screenY / nextZoom;
    this.onCameraChange({ ...this.camera });
    this.scheduleRender();
  }

  setZoom(zoom) {
    const factor = Math.max(0.1, Math.min(8, zoom)) / this.camera.zoom;
    this.zoomAt(factor, this.width / 2, this.height / 2);
  }

  resetZoom() {
    this.setZoom(1);
  }

  fitToContent(padding = 80) {
    const visible = this.elements.filter((e) => !e.hidden);
    if (!visible.length) {
      this.camera = { x: -this.width / 2, y: -this.height / 2, zoom: 1 };
      this.onCameraChange({ ...this.camera });
      this.scheduleRender();
      return;
    }
    const b = getSelectionBounds(visible);
    const availW = Math.max(120, this.width - padding * 2);
    const availH = Math.max(120, this.height - padding * 2);
    const zoom = Math.max(0.15, Math.min(2, Math.min(availW / b.width, availH / b.height)));
    this.camera.zoom = zoom;
    this.camera.x = b.x + b.width / 2 - this.width / (2 * zoom);
    this.camera.y = b.y + b.height / 2 - this.height / (2 * zoom);
    this.onCameraChange({ ...this.camera });
    this.scheduleRender();
  }

  zoomToSelection(padding = 84) {
    const selected = this.getSelectedElements().filter((e) => !e.hidden);
    if (!selected.length) {
      this.fitToContent(padding);
      return;
    }
    const b = getSelectionBounds(selected);
    const availW = Math.max(120, this.width - padding * 2);
    const availH = Math.max(120, this.height - padding * 2);
    const zoom = Math.max(0.15, Math.min(2.5, Math.min(availW / b.width, availH / b.height)));
    this.camera.zoom = zoom;
    this.camera.x = b.x + b.width / 2 - this.width / (2 * zoom);
    this.camera.y = b.y + b.height / 2 - this.height / (2 * zoom);
    this.onCameraChange({ ...this.camera });
    this.scheduleRender();
  }

  zoomToElement(el, padding = 72) {
    if (!el) return;
    const b = getElementBounds(el);
    const availW = Math.max(120, this.width - padding * 2);
    const availH = Math.max(120, this.height - padding * 2);
    const zoom = Math.max(0.15, Math.min(2.5, Math.min(availW / b.width, availH / b.height)));
    this.camera.zoom = zoom;
    this.camera.x = b.x + b.width / 2 - this.width / (2 * zoom);
    this.camera.y = b.y + b.height / 2 - this.height / (2 * zoom);
    this.onCameraChange({ ...this.camera });
    this.scheduleRender();
  }

  getFrames() {
    return this.elements
      .filter((e) => e.type === 'frame' && !e.hidden)
      .sort((a, b) => {
        const rowDiff = Math.round(a.y / 200) - Math.round(b.y / 200);
        return rowDiff !== 0 ? rowDiff : a.x - b.x;
      });
  }

  insertElements(rawElements, { atCenter = true, worldPos = null, group = false } = {}) {
    if (!Array.isArray(rawElements) || !rawElements.length) return [];
    const clones = structuredCloneSafe(rawElements);
    const bounds = getSelectionBounds(clones);
    let dx = 0;
    let dy = 0;
    if (worldPos) {
      dx = worldPos.x - (bounds.x + bounds.width / 2);
      dy = worldPos.y - (bounds.y + bounds.height / 2);
    } else if (atCenter) {
      const center = this.screenToWorld(this.width / 2, this.height / 2);
      dx = center.x - (bounds.x + bounds.width / 2);
      dy = center.y - (bounds.y + bounds.height / 2);
    }
    const grpId = group && clones.length > 1 ? generateId('grp') : null;
    for (const el of clones) {
      el.x += dx;
      el.y += dy;
      if (el.type === 'line' || el.type === 'arrow') {
        el.x2 += dx;
        el.y2 += dy;
      }
      if (grpId && !el.groupId) el.groupId = grpId;
    }
    this.elements.push(...clones);
    this.selectedIds = new Set(clones.map((c) => c.id));
    this.preloadAssets();
    this.pushHistory();
    this.setTool('select');
    this.onSelectionChange(this.getSelectedElements());
    this.scheduleRender();
    return clones;
  }

  measureTextBox(text, el) {
    const ctx = this.ctx;
    const fontSize = el.fontSize || 18;
    const fontWeight = el.fontWeight || '500';
    const fontStyle = el.fontStyle || 'normal';
    const stack = FONT_STACKS[el.fontFamily] || FONT_STACKS.sans;
    ctx.save();
    ctx.font = `${fontStyle} ${fontWeight} ${fontSize}px ${stack}`;
    const rawLines = String(text || '').split('\n');
    let maxLineW = 0;
    for (const ln of rawLines) {
      const w = ctx.measureText(ln || ' ').width;
      if (w > maxLineW) maxLineW = w;
    }
    ctx.restore();
    const pad = el.type === 'sticky' ? 32 : 16;
    const lineH = fontSize * 1.38;
    return {
      width: Math.max(120, Math.min(920, Math.ceil(maxLineW + pad + 18))),
      height: Math.max(Math.ceil(fontSize * 1.8), Math.ceil(rawLines.length * lineH + 14)),
    };
  }

  panToWorldCenter(wx, wy) {
    this.camera.x = wx - this.width / (2 * this.camera.zoom);
    this.camera.y = wy - this.height / (2 * this.camera.zoom);
    this.onCameraChange({ ...this.camera });
    this.scheduleRender();
  }

  updateBoundConnectors() {
    const byId = new Map(this.elements.map((e) => [e.id, e]));
    for (const el of this.elements) {
      if (el.type !== 'line' && el.type !== 'arrow') continue;
      if (el.startBinding) {
        const target = byId.get(el.startBinding.elementId);
        if (target) {
          const pt = getAnchorPoint(target, el.startBinding.anchor);
          el.x = pt.x;
          el.y = pt.y;
        }
      }
      if (el.endBinding) {
        const target = byId.get(el.endBinding.elementId);
        if (target) {
          const pt = getAnchorPoint(target, el.endBinding.anchor);
          el.x2 = pt.x;
          el.y2 = pt.y;
        }
      }
    }
  }

  // Hit testing
  hitTestElement(wx, wy, el) {
    const tol = Math.max(6, (el.strokeWidth || 2) / 2 + 4) / this.camera.zoom;

    if (el.type === 'line' || el.type === 'arrow') {
      return distToSegment(wx, wy, el.x, el.y, el.x2, el.y2) <= tol;
    }

    const local = worldToLocal(wx, wy, el);
    const b = getElementBounds(el);

    if (el.type === 'pen' || el.type === 'highlighter') {
      if (
        local.x < b.x - tol ||
        local.x > b.x + b.width + tol ||
        local.y < b.y - tol ||
        local.y > b.y + b.height + tol
      ) {
        return false;
      }
      const pts = el.points || [];
      const hitTol = Math.max(tol, (el.strokeWidth || 2) / 2 + 3 / this.camera.zoom);
      if (pts.length === 1) {
        return Math.hypot(local.x - (el.x + pts[0].x), local.y - (el.y + pts[0].y)) <= hitTol;
      }
      for (let i = 1; i < pts.length; i++) {
        const d = distToSegment(
          local.x,
          local.y,
          el.x + pts[i - 1].x,
          el.y + pts[i - 1].y,
          el.x + pts[i].x,
          el.y + pts[i].y
        );
        if (d <= hitTol) return true;
      }
      return false;
    }

    if (el.type === 'frame') {
      // Hit frame title bar or border edge (so clicking empty space inside frame can start marquee)
      const inTitle =
        local.x >= b.x &&
        local.x <= b.x + Math.min(b.width, 220) &&
        local.y >= b.y - 28 / this.camera.zoom &&
        local.y <= b.y + 4 / this.camera.zoom;
      if (inTitle) return true;
      const onLeft = Math.abs(local.x - b.x) <= tol && local.y >= b.y - tol && local.y <= b.y + b.height + tol;
      const onRight = Math.abs(local.x - (b.x + b.width)) <= tol && local.y >= b.y - tol && local.y <= b.y + b.height + tol;
      const onTop = Math.abs(local.y - b.y) <= tol && local.x >= b.x - tol && local.x <= b.x + b.width + tol;
      const onBottom = Math.abs(local.y - (b.y + b.height)) <= tol && local.x >= b.x - tol && local.x <= b.x + b.width + tol;
      return onLeft || onRight || onTop || onBottom;
    }

    if (el.type === 'ellipse') {
      const rx = b.width / 2 + tol;
      const ry = b.height / 2 + tol;
      const cx = b.x + b.width / 2;
      const cy = b.y + b.height / 2;
      const norm = ((local.x - cx) ** 2) / (rx * rx) + ((local.y - cy) ** 2) / (ry * ry);
      return norm <= 1;
    }

    if (el.type === 'diamond') {
      const cx = b.x + b.width / 2;
      const cy = b.y + b.height / 2;
      const nx = Math.abs(local.x - cx) / (b.width / 2 + tol);
      const ny = Math.abs(local.y - cy) / (b.height / 2 + tol);
      return nx + ny <= 1;
    }

    return (
      local.x >= b.x - tol &&
      local.x <= b.x + b.width + tol &&
      local.y >= b.y - tol &&
      local.y <= b.y + b.height + tol
    );
  }

  hitTestTopElement(wx, wy) {
    // Non-frames on top of frames; ignore hidden elements
    for (let i = this.elements.length - 1; i >= 0; i--) {
      const el = this.elements[i];
      if (el.hidden || el.type === 'frame') continue;
      if (this.hitTestElement(wx, wy, el)) return el;
    }
    for (let i = this.elements.length - 1; i >= 0; i--) {
      const el = this.elements[i];
      if (el.hidden || el.type !== 'frame') continue;
      if (this.hitTestElement(wx, wy, el)) return el;
    }
    return null;
  }

  hitTestHandle(sx, sy) {
    const selected = this.getSelectedElements();
    if (!selected.length) return null;
    if (selected.every((e) => e.locked)) return null;

    const hitRadius = 9;
    if (selected.length === 1 && (selected[0].type === 'line' || selected[0].type === 'arrow')) {
      const el = selected[0];
      const p1 = this.worldToScreen(el.x, el.y);
      const p2 = this.worldToScreen(el.x2, el.y2);
      if (Math.hypot(sx - p1.x, sy - p1.y) <= hitRadius + 2) return 'start';
      if (Math.hypot(sx - p2.x, sy - p2.y) <= hitRadius + 2) return 'end';
      return null;
    }

    const single = selected.length === 1 ? selected[0] : null;
    const b = single ? getElementBounds(single) : getSelectionBounds(selected);
    const rot = single ? single.rotation || 0 : 0;
    const cx = b.x + b.width / 2;
    const cy = b.y + b.height / 2;

    const handleCoords = {
      nw: [b.x, b.y],
      n: [cx, b.y],
      ne: [b.x + b.width, b.y],
      e: [b.x + b.width, cy],
      se: [b.x + b.width, b.y + b.height],
      s: [cx, b.y + b.height],
      sw: [b.x, b.y + b.height],
      w: [b.x, cy],
    };

    for (const [name, [hx, hy]] of Object.entries(handleCoords)) {
      const wpt = localToWorld(hx, hy, cx, cy, rot);
      const spt = this.worldToScreen(wpt.x, wpt.y);
      if (Math.hypot(sx - spt.x, sy - spt.y) <= hitRadius) return name;
    }

    if (single && single.type !== 'frame') {
      const rotWorld = localToWorld(cx, b.y - ROTATE_OFFSET / this.camera.zoom, cx, cy, rot);
      const rotScreen = this.worldToScreen(rotWorld.x, rotWorld.y);
      if (Math.hypot(sx - rotScreen.x, sy - rotScreen.y) <= hitRadius + 2) return 'rotate';
    }

    return null;
  }

  findNearestConnectorAnchor(wx, wy, excludeId = null) {
    const maxDist = CONNECTOR_SNAP_SCREEN / this.camera.zoom;
    let best = null;
    let bestDist = maxDist;
    for (let i = this.elements.length - 1; i >= 0; i--) {
      const el = this.elements[i];
      if (el.hidden || el.id === excludeId || !canConnectTo(el)) continue;
      const anchors = getElementAnchors(el);
      for (const a of anchors) {
        const d = Math.hypot(wx - a.x, wy - a.y);
        if (d < bestDist) {
          bestDist = d;
          best = { elementId: el.id, anchor: a.anchor, x: a.x, y: a.y };
        }
      }
    }
    return best;
  }

  snapCoord(val) {
    if (!this.settings.snapToGrid) return val;
    const g = this.settings.gridSize || 24;
    return Math.round(val / g) * g;
  }

  // Event bindings
  _bindEvents() {
    this._onPointerDown = this._handlePointerDown.bind(this);
    this._onPointerMove = this._handlePointerMove.bind(this);
    this._onPointerUp = this._handlePointerUp.bind(this);
    this._onWheel = this._handleWheel.bind(this);
    this._onDblClick = this._handleDblClick.bind(this);
    this._onContextMenu = (e) => {
      e.preventDefault();
      const { sx, sy, world } = this._getPointerPos(e);
      const hit = this.hitTestTopElement(world.x, world.y);
      if (hit && !this.selectedIds.has(hit.id)) {
        this.selectById(hit.id, false);
      }
      this.onContextMenu({ clientX: e.clientX, clientY: e.clientY, sx, sy, world, hit });
    };

    this.canvas.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointercancel', this._onPointerUp);
    this.canvas.addEventListener('wheel', this._onWheel, { passive: false });
    this.canvas.addEventListener('dblclick', this._onDblClick);
    this.canvas.addEventListener('contextmenu', this._onContextMenu);
  }

  setSpacePan(active) {
    this.isSpaceDown = active;
    this._updateCursor();
  }

  _getPointerPos(e) {
    const rect = this.canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    return { sx, sy, world: this.screenToWorld(sx, sy) };
  }

  _handleWheel(e) {
    e.preventDefault();
    const { sx, sy } = this._getPointerPos(e);
    if (e.ctrlKey || e.metaKey) {
      const zoomFactor = Math.exp(-e.deltaY * 0.0022);
      this.zoomAt(zoomFactor, sx, sy);
    } else {
      this.camera.x += e.deltaX / this.camera.zoom;
      this.camera.y += e.deltaY / this.camera.zoom;
      this.onCameraChange({ ...this.camera });
      this.scheduleRender();
    }
  }

  _handleDblClick(e) {
    if (this.interactionMode === 'interactive') return;
    if (this.tool !== 'select') return;
    const { world } = this._getPointerPos(e);
    const hit = this.hitTestTopElement(world.x, world.y);
    if (!hit) return;
    if (hit.locked) {
      this.onNotice('locked');
      return;
    }
    if (hit.type === 'smart' || hit.type === 'document' || hit.type === 'board-link') {
      e.preventDefault();
      this.onOpenRichElement(hit);
      return;
    }
    if (
      hit.type === 'text' ||
      hit.type === 'sticky' ||
      hit.type === 'rect' ||
      hit.type === 'ellipse' ||
      hit.type === 'diamond' ||
      hit.type === 'triangle' ||
      hit.type === 'frame'
    ) {
      e.preventDefault();
      this.editingElementId = hit.id;
      this.onEditText(hit, { isNew: false });
      this.scheduleRender();
    }
  }

  _handlePointerDown(e) {
    if (e.button === 2) return;
    const { sx, sy, world } = this._getPointerPos(e);

    // Interactive Mode: canvas background supports smooth pan & zoom only; objects cannot be accidentally moved/resized
    if (this.interactionMode === 'interactive') {
      this.canvas.setPointerCapture?.(e.pointerId);
      this.pointer.down = true;
      this.pointer.pointerId = e.pointerId;
      this.pointer.startScreen = { x: sx, y: sy };
      this.pointer.lastScreen = { x: sx, y: sy };
      this.pointer.startWorld = { x: world.x, y: world.y };
      this.pointer.lastWorld = { x: world.x, y: world.y };
      this.pointer.mode = 'pan';
      this._updateCursor();
      return;
    }

    // CRITICAL BUG #1 FIX: For direct Text & Sticky placement, NEVER call setPointerCapture
    // and NEVER mount/focus the textarea during pointerdown. Instead prevent default canvas
    // focus stealing, record the click position, and mount the inline editor cleanly on pointerup
    // once the browser's click/focus gesture completes.
    if (e.button === 0 && !this.isSpaceDown && (this.tool === 'text' || this.tool === 'sticky')) {
      e.preventDefault();
      e.stopPropagation();
      this.pointer.down = true;
      this.pointer.mode = 'clickCreate';
      this.pointer.pointerId = e.pointerId;
      this.pointer.startScreen = { x: sx, y: sy };
      this.pointer.startWorld = { x: world.x, y: world.y };
      this.pendingClickCreate = {
        tool: this.tool,
        world: { x: world.x, y: world.y },
        pointerId: e.pointerId,
      };
      return;
    }

    this.canvas.setPointerCapture?.(e.pointerId);

    this.pointer.down = true;
    this.pointer.pointerId = e.pointerId;
    this.pointer.startScreen = { x: sx, y: sy };
    this.pointer.lastScreen = { x: sx, y: sy };
    this.pointer.startWorld = { x: world.x, y: world.y };
    this.pointer.lastWorld = { x: world.x, y: world.y };
    this.smartGuideLines = [];

    // Middle click, Space+drag, or Hand tool => Pan
    if (e.button === 1 || this.isSpaceDown || this.tool === 'hand') {
      this.pointer.mode = 'pan';
      this._updateCursor();
      return;
    }

    // Eraser tool
    if (this.tool === 'eraser') {
      this.pointer.mode = 'erase';
      this.erasedIds.clear();
      this.eraserCursor = { x: sx, y: sy };
      const hit = this.hitTestTopElement(world.x, world.y);
      if (hit && !hit.locked) this.erasedIds.add(hit.id);
      this.scheduleRender();
      return;
    }

    // Pen / Highlighter
    if (this.tool === 'pen' || this.tool === 'highlighter') {
      const isHighlighter = this.tool === 'highlighter';
      const el = {
        id: generateId('el'),
        type: this.tool,
        x: world.x,
        y: world.y,
        width: 1,
        height: 1,
        rotation: 0,
        points: [{ x: 0, y: 0, p: e.pressure > 0 ? e.pressure : 0.5 }],
        stroke: isHighlighter ? this.styleDefaults.highlighterColor : this.styleDefaults.stroke,
        strokeWidth: isHighlighter ? Math.max(16, this.styleDefaults.strokeWidth * 5) : this.styleDefaults.strokeWidth,
        opacity: isHighlighter ? 0.38 : this.styleDefaults.opacity,
        locked: false,
        groupId: null,
      };
      this.elements.push(el);
      this.pointer.mode = 'draw';
      this.pointer.activeElementId = el.id;
      this.scheduleRender();
      return;
    }

    // Geometric shapes, lines, arrows, frames
    if (['rect', 'ellipse', 'diamond', 'triangle', 'line', 'arrow', 'frame'].includes(this.tool)) {
      const wx = this.snapCoord(world.x);
      const wy = this.snapCoord(world.y);
      let el;
      if (this.tool === 'line' || this.tool === 'arrow') {
        const snap = this.findNearestConnectorAnchor(world.x, world.y);
        const startX = snap ? snap.x : wx;
        const startY = snap ? snap.y : wy;
        el = {
          id: generateId('el'),
          type: this.tool,
          x: startX,
          y: startY,
          x2: startX,
          y2: startY,
          rotation: 0,
          stroke: this.styleDefaults.stroke,
          strokeWidth: this.styleDefaults.strokeWidth,
          strokeStyle: this.styleDefaults.strokeStyle,
          opacity: this.styleDefaults.opacity,
          arrowStart: this.tool === 'arrow' ? this.styleDefaults.arrowStart : false,
          arrowEnd: this.tool === 'arrow' ? this.styleDefaults.arrowEnd : false,
          startBinding: snap ? { elementId: snap.elementId, anchor: snap.anchor } : null,
          endBinding: null,
          locked: false,
          groupId: null,
        };
      } else if (this.tool === 'frame') {
        const isDark = this.settings.theme === 'dark';
        el = {
          id: generateId('el'),
          type: 'frame',
          x: wx,
          y: wy,
          width: 1,
          height: 1,
          rotation: 0,
          title: `Frame ${this.elements.filter((i) => i.type === 'frame').length + 1}`,
          stroke: isDark ? '#3f3f46' : '#d4d4d8',
          fill: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(23,23,23,0.02)',
          strokeWidth: 1.5,
          opacity: 1,
          locked: false,
          groupId: null,
        };
      } else {
        el = {
          id: generateId('el'),
          type: this.tool,
          x: wx,
          y: wy,
          width: 1,
          height: 1,
          rotation: 0,
          stroke: this.styleDefaults.stroke,
          fill: this.styleDefaults.fill,
          strokeWidth: this.styleDefaults.strokeWidth,
          strokeStyle: this.styleDefaults.strokeStyle,
          opacity: this.styleDefaults.opacity,
          cornerRadius: this.tool === 'rect' ? this.styleDefaults.cornerRadius : 0,
          text: '',
          textColor: this.styleDefaults.textColor,
          fontFamily: this.styleDefaults.fontFamily,
          fontSize: this.styleDefaults.fontSize,
          fontWeight: this.styleDefaults.fontWeight,
          fontStyle: this.styleDefaults.fontStyle,
          textAlign: 'center',
          locked: false,
          groupId: null,
        };
      }
      this.elements.push(el);
      this.pointer.mode = 'create';
      this.pointer.activeElementId = el.id;
      this.scheduleRender();
      return;
    }

    // Select tool
    if (this.tool === 'select') {
      const handle = this.hitTestHandle(sx, sy);
      if (handle) {
        if (handle === 'start' || handle === 'end') {
          this.pointer.mode = 'endpoint';
          this.pointer.handle = handle;
          this.pointer.activeElementId = Array.from(this.selectedIds)[0];
        } else if (handle === 'rotate') {
          this.pointer.mode = 'rotate';
          const el = this.getSelectedElements()[0];
          this.pointer.activeElementId = el.id;
          this.pointer.origElements = new Map([[el.id, structuredCloneSafe(el)]]);
        } else {
          this.pointer.mode = 'resize';
          this.pointer.handle = handle;
          const selected = this.getSelectedElements();
          this.pointer.origElements = new Map(selected.map((el) => [el.id, structuredCloneSafe(el)]));
          this.pointer.origSelectionBounds =
            selected.length === 1 ? getElementBounds(selected[0]) : getSelectionBounds(selected);
        }
        return;
      }

      const hit = this.hitTestTopElement(world.x, world.y);
      if (hit) {
        if (e.shiftKey) {
          if (this.selectedIds.has(hit.id)) {
            if (hit.groupId) {
              for (const el of this.elements) {
                if (el.groupId === hit.groupId) this.selectedIds.delete(el.id);
              }
            } else {
              this.selectedIds.delete(hit.id);
            }
          } else {
            this.selectById(hit.id, true);
          }
          this.onSelectionChange(this.getSelectedElements());
        } else if (!this.selectedIds.has(hit.id)) {
          this.selectById(hit.id, false);
        }

        const selected = this.getSelectedElements();
        const unlocked = selected.filter((el) => !el.locked);
        if (!unlocked.length) {
          this.onNotice('locked');
          this.pointer.mode = null;
          this.scheduleRender();
          return;
        }

        // If moving a frame, capture unlocked child elements inside the frame
        const frameChildren = new Set();
        for (const el of unlocked) {
          if (el.type === 'frame') {
            const fb = getElementBounds(el);
            for (const other of this.elements) {
              if (other.id === el.id || other.type === 'frame' || other.locked || this.selectedIds.has(other.id)) continue;
              const ob = getElementBounds(other);
              const ocx = ob.x + ob.width / 2;
              const ocy = ob.y + ob.height / 2;
              if (ocx >= fb.x && ocx <= fb.x + fb.width && ocy >= fb.y && ocy <= fb.y + fb.height) {
                frameChildren.add(other.id);
              }
            }
          }
        }

        const movingEls = [
          ...unlocked,
          ...this.elements.filter((el) => frameChildren.has(el.id)),
        ];
        this.pointer.mode = 'move';
        this.pointer.movedFrameChildren = frameChildren;
        this.pointer.origElements = new Map(movingEls.map((el) => [el.id, structuredCloneSafe(el)]));
        this.pointer.origSelectionBounds = getSelectionBounds(unlocked);
        this.scheduleRender();
        return;
      }

      // Start marquee selection
      if (!e.shiftKey) {
        this.selectedIds.clear();
        this.onSelectionChange([]);
      }
      this.pointer.mode = 'marquee';
      this.marquee = { x1: world.x, y1: world.y, x2: world.x, y2: world.y };
      this.scheduleRender();
    }
  }

  _handlePointerMove(e) {
    const { sx, sy, world } = this._getPointerPos(e);

    if (!this.pointer.down) {
      if (this.tool === 'eraser') {
        this.eraserCursor = { x: sx, y: sy };
        this.scheduleRender();
      } else if (this.tool === 'line' || this.tool === 'arrow') {
        const snap = this.findNearestConnectorAnchor(world.x, world.y);
        if (JSON.stringify(snap) !== JSON.stringify(this.hoverAnchor)) {
          this.hoverAnchor = snap;
          this.scheduleRender();
        }
      } else if (this.tool === 'select') {
        this._updateHoverCursor(sx, sy, world);
      }
      return;
    }

    const mode = this.pointer.mode;
    if (mode === 'pan') {
      const dx = sx - this.pointer.lastScreen.x;
      const dy = sy - this.pointer.lastScreen.y;
      this.camera.x -= dx / this.camera.zoom;
      this.camera.y -= dy / this.camera.zoom;
      this.pointer.lastScreen = { x: sx, y: sy };
      this.onCameraChange({ ...this.camera });
      this.scheduleRender();
      return;
    }

    if (mode === 'erase') {
      this.eraserCursor = { x: sx, y: sy };
      const hit = this.hitTestTopElement(world.x, world.y);
      if (hit && !hit.locked) {
        this.erasedIds.add(hit.id);
      }
      this.scheduleRender();
      return;
    }

    if (mode === 'draw') {
      const el = this.elements.find((i) => i.id === this.pointer.activeElementId);
      if (!el) return;
      const rx = world.x - el.x;
      const ry = world.y - el.y;
      const last = el.points[el.points.length - 1];
      const minStep = 1.5 / this.camera.zoom;
      if (!last || Math.hypot(rx - last.x, ry - last.y) >= minStep) {
        el.points.push({ x: rx, y: ry, p: e.pressure > 0 ? e.pressure : 0.5 });
        this.pathCache.delete(el);
        this.scheduleRender();
      }
      return;
    }

    if (mode === 'create') {
      const el = this.elements.find((i) => i.id === this.pointer.activeElementId);
      if (!el) return;
      if (el.type === 'line' || el.type === 'arrow') {
        const snap = this.findNearestConnectorAnchor(world.x, world.y, el.id);
        this.hoverAnchor = snap;
        if (snap) {
          el.x2 = snap.x;
          el.y2 = snap.y;
          el.endBinding = { elementId: snap.elementId, anchor: snap.anchor };
        } else {
          let tx = this.snapCoord(world.x);
          let ty = this.snapCoord(world.y);
          if (e.shiftKey) {
            const dx = tx - el.x;
            const dy = ty - el.y;
            const angle = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4);
            const len = Math.hypot(dx, dy);
            tx = el.x + Math.cos(angle) * len;
            ty = el.y + Math.sin(angle) * len;
          }
          el.x2 = tx;
          el.y2 = ty;
          el.endBinding = null;
        }
      } else {
        const sx0 = this.pointer.startWorld.x;
        const sy0 = this.pointer.startWorld.y;
        let dx = this.snapCoord(world.x) - this.snapCoord(sx0);
        let dy = this.snapCoord(world.y) - this.snapCoord(sy0);
        if (e.shiftKey) {
          const size = Math.max(Math.abs(dx), Math.abs(dy));
          dx = Math.sign(dx || 1) * size;
          dy = Math.sign(dy || 1) * size;
        }
        el.x = dx < 0 ? this.snapCoord(sx0) + dx : this.snapCoord(sx0);
        el.y = dy < 0 ? this.snapCoord(sy0) + dy : this.snapCoord(sy0);
        el.width = Math.max(2, Math.abs(dx));
        el.height = Math.max(2, Math.abs(dy));
      }
      this.scheduleRender();
      return;
    }

    if (mode === 'endpoint') {
      const el = this.elements.find((i) => i.id === this.pointer.activeElementId);
      if (!el) return;
      const snap = this.findNearestConnectorAnchor(world.x, world.y, el.id);
      this.hoverAnchor = snap;
      const px = snap ? snap.x : this.snapCoord(world.x);
      const py = snap ? snap.y : this.snapCoord(world.y);
      if (this.pointer.handle === 'start') {
        el.x = px;
        el.y = py;
        el.startBinding = snap ? { elementId: snap.elementId, anchor: snap.anchor } : null;
      } else {
        el.x2 = px;
        el.y2 = py;
        el.endBinding = snap ? { elementId: snap.elementId, anchor: snap.anchor } : null;
      }
      this.scheduleRender();
      return;
    }

    if (mode === 'move') {
      let dx = world.x - this.pointer.startWorld.x;
      let dy = world.y - this.pointer.startWorld.y;
      const origB = this.pointer.origSelectionBounds;

      if (this.settings.snapToGrid && origB) {
        const g = this.settings.gridSize || 24;
        dx = Math.round((origB.x + dx) / g) * g - origB.x;
        dy = Math.round((origB.y + dy) / g) * g - origB.y;
      }

      // Smart alignment guides against unselected elements
      this.smartGuideLines = [];
      if (this.settings.smartGuides && origB && !e.altKey) {
        const tol = SNAP_THRESHOLD_SCREEN / this.camera.zoom;
        const movingIds = new Set(this.pointer.origElements.keys());
        const candX = [origB.x + dx, origB.x + origB.width / 2 + dx, origB.x + origB.width + dx];
        const candY = [origB.y + dy, origB.y + origB.height / 2 + dy, origB.y + origB.height + dy];

        let snapDx = null;
        let snapDy = null;
        let guideX = null;
        let guideY = null;

        for (const other of this.elements) {
          if (movingIds.has(other.id)) continue;
          const ob = getElementBounds(other);
          const ox = [ob.x, ob.x + ob.width / 2, ob.x + ob.width];
          const oy = [ob.y, ob.y + ob.height / 2, ob.y + ob.height];

          for (const cx of candX) {
            for (const tx of ox) {
              const diff = tx - cx;
              if (Math.abs(diff) <= tol && (snapDx === null || Math.abs(diff) < Math.abs(snapDx))) {
                snapDx = diff;
                guideX = {
                  x: tx,
                  y1: Math.min(origB.y + dy, ob.y) - 20,
                  y2: Math.max(origB.y + origB.height + dy, ob.y + ob.height) + 20,
                };
              }
            }
          }
          for (const cy of candY) {
            for (const ty of oy) {
              const diff = ty - cy;
              if (Math.abs(diff) <= tol && (snapDy === null || Math.abs(diff) < Math.abs(snapDy))) {
                snapDy = diff;
                guideY = {
                  y: ty,
                  x1: Math.min(origB.x + dx, ob.x) - 20,
                  x2: Math.max(origB.x + origB.width + dx, ob.x + ob.width) + 20,
                };
              }
            }
          }
        }
        if (snapDx !== null) {
          dx += snapDx;
          this.smartGuideLines.push({ axis: 'v', ...guideX });
        }
        if (snapDy !== null) {
          dy += snapDy;
          this.smartGuideLines.push({ axis: 'h', ...guideY });
        }
      }

      for (const [id, orig] of this.pointer.origElements.entries()) {
        const el = this.elements.find((i) => i.id === id);
        if (!el) continue;
        el.x = orig.x + dx;
        el.y = orig.y + dy;
        if (el.type === 'line' || el.type === 'arrow') {
          el.x2 = orig.x2 + dx;
          el.y2 = orig.y2 + dy;
          if (el.startBinding && !this.pointer.origElements.has(el.startBinding.elementId)) el.startBinding = null;
          if (el.endBinding && !this.pointer.origElements.has(el.endBinding.elementId)) el.endBinding = null;
        }
      }
      this.updateBoundConnectors();
      this.scheduleRender();
      return;
    }

    if (mode === 'rotate') {
      const el = this.elements.find((i) => i.id === this.pointer.activeElementId);
      const orig = this.pointer.origElements.get(el?.id);
      if (!el || !orig) return;
      const b = getElementBounds(orig);
      const cx = b.x + b.width / 2;
      const cy = b.y + b.height / 2;
      let deg = (Math.atan2(world.y - cy, world.x - cx) * 180) / Math.PI + 90;
      if (e.shiftKey) {
        deg = Math.round(deg / 15) * 15;
      }
      el.rotation = ((deg % 360) + 360) % 360;
      this.updateBoundConnectors();
      this.scheduleRender();
      return;
    }

    if (mode === 'resize') {
      const handle = this.pointer.handle;
      const origB = this.pointer.origSelectionBounds;
      const selectedIds = Array.from(this.pointer.origElements.keys());
      const isSingle = selectedIds.length === 1;
      const singleOrig = isSingle ? this.pointer.origElements.get(selectedIds[0]) : null;
      const rot = singleOrig ? singleOrig.rotation || 0 : 0;

      // Compute delta in local (unrotated) space for single element
      let dx = world.x - this.pointer.startWorld.x;
      let dy = world.y - this.pointer.startWorld.y;
      if (rot) {
        const rad = (-rot * Math.PI) / 180;
        const cos = Math.cos(rad);
        const sin = Math.sin(rad);
        const ldx = dx * cos - dy * sin;
        const ldy = dx * sin + dy * cos;
        dx = ldx;
        dy = ldy;
      }

      let x = origB.x;
      let y = origB.y;
      let w = origB.width;
      let h = origB.height;

      if (handle.includes('e')) w = origB.width + dx;
      if (handle.includes('w')) {
        x = origB.x + dx;
        w = origB.width - dx;
      }
      if (handle.includes('s')) h = origB.height + dy;
      if (handle.includes('n')) {
        y = origB.y + dy;
        h = origB.height - dy;
      }

      if (this.settings.snapToGrid) {
        const g = this.settings.gridSize || 24;
        if (handle.includes('e')) w = Math.max(g, Math.round(w / g) * g);
        if (handle.includes('s')) h = Math.max(g, Math.round(h / g) * g);
      }

      const keepAspect = e.shiftKey || (isSingle && singleOrig.type === 'image' && handle.length === 2);
      if (keepAspect && origB.width > 0 && origB.height > 0) {
        const aspect = origB.width / origB.height;
        if (Math.abs(w / origB.width) > Math.abs(h / origB.height)) {
          const nextH = Math.sign(h || 1) * (Math.abs(w) / aspect);
          if (handle.includes('n')) y = origB.y + origB.height - nextH;
          h = nextH;
        } else {
          const nextW = Math.sign(w || 1) * (Math.abs(h) * aspect);
          if (handle.includes('w')) x = origB.x + origB.width - nextW;
          w = nextW;
        }
      }

      w = Math.max(12, w);
      h = Math.max(12, h);
      if (handle.includes('w') && w === 12) x = origB.x + origB.width - 12;
      if (handle.includes('n') && h === 12) y = origB.y + origB.height - 12;

      const sxScale = w / Math.max(1, origB.width);
      const syScale = h / Math.max(1, origB.height);

      for (const [id, orig] of this.pointer.origElements.entries()) {
        const el = this.elements.find((i) => i.id === id);
        if (!el || el.locked) continue;
        if (el.type === 'line' || el.type === 'arrow') {
          el.x = x + (orig.x - origB.x) * sxScale;
          el.y = y + (orig.y - origB.y) * syScale;
          el.x2 = x + (orig.x2 - origB.x) * sxScale;
          el.y2 = y + (orig.y2 - origB.y) * syScale;
        } else if (el.type === 'pen' || el.type === 'highlighter') {
          el.x = x + (orig.x - origB.x) * sxScale;
          el.y = y + (orig.y - origB.y) * syScale;
          el.width = Math.max(2, orig.width * sxScale);
          el.height = Math.max(2, orig.height * syScale);
          el.points = orig.points.map((pt) => ({ x: pt.x * sxScale, y: pt.y * syScale, p: pt.p }));
          this.pathCache.delete(el);
        } else {
          el.x = x + (orig.x - origB.x) * sxScale;
          el.y = y + (orig.y - origB.y) * syScale;
          el.width = Math.max(12, orig.width * sxScale);
          el.height = Math.max(12, orig.height * syScale);
        }
      }
      this.updateBoundConnectors();
      this.scheduleRender();
      return;
    }

    if (mode === 'marquee' && this.marquee) {
      this.marquee.x2 = world.x;
      this.marquee.y2 = world.y;
      this.scheduleRender();
    }
  }

  _handlePointerUp(e) {
    if (!this.pointer.down) return;
    const mode = this.pointer.mode;
    this.pointer.down = false;
    this.pointer.mode = null;
    this.smartGuideLines = [];
    this.hoverAnchor = null;

    // Complete standalone Text or Sticky creation cleanly on pointerup
    if (mode === 'clickCreate' && this.pendingClickCreate) {
      const pending = this.pendingClickCreate;
      this.pendingClickCreate = null;
      const isSticky = pending.tool === 'sticky';
      const wx = this.snapCoord(pending.world.x);
      const wy = this.snapCoord(pending.world.y);
      const isDark = this.settings.theme === 'dark';
      const defaultTxtColor =
        isDark && this.styleDefaults.textColor === '#171717'
          ? '#f5f5f5'
          : !isDark && this.styleDefaults.textColor === '#f5f5f5'
          ? '#171717'
          : this.styleDefaults.textColor || (isDark ? '#f5f5f5' : '#171717');

      const el = isSticky
        ? {
            id: generateId('el'),
            type: 'sticky',
            x: wx - 105,
            y: wy - 95,
            width: 210,
            height: 190,
            rotation: 0,
            fill: this.styleDefaults.stickyColor || '#fef08a',
            textColor: '#27272a',
            text: '',
            fontFamily: this.styleDefaults.fontFamily,
            fontSize: 15,
            fontWeight: '500',
            fontStyle: 'normal',
            textAlign: 'left',
            opacity: 1,
            locked: false,
            groupId: null,
          }
        : {
            id: generateId('el'),
            type: 'text',
            x: wx,
            y: wy - 14,
            width: 220,
            height: 38,
            rotation: 0,
            text: '',
            textColor: defaultTxtColor,
            fontFamily: this.styleDefaults.fontFamily,
            fontSize: this.styleDefaults.fontSize || 18,
            fontWeight: this.styleDefaults.fontWeight || '500',
            fontStyle: this.styleDefaults.fontStyle || 'normal',
            textAlign: this.styleDefaults.textAlign || 'left',
            opacity: this.styleDefaults.opacity ?? 1,
            locked: false,
            groupId: null,
          };

      this.elements.push(el);
      this.selectedIds = new Set([el.id]);
      if (isSticky) {
        this.pushHistory();
      }
      this.setTool('select');
      this.editingElementId = el.id;
      this.onSelectionChange(this.getSelectedElements());
      this.scheduleRender();
      // Mount inline editor after pointerup event finishes dispatching
      requestAnimationFrame(() => {
        if (!this.destroyed && this.editingElementId === el.id) {
          this.onEditText(el, { isNew: true });
        }
      });
      return;
    }

    if (mode === 'erase') {
      if (this.erasedIds.size > 0) {
        this.elements = this.elements.filter((el) => !this.erasedIds.has(el.id));
        const remainingIds = new Set(this.elements.map((i) => i.id));
        for (const el of this.elements) {
          if (el.startBinding && !remainingIds.has(el.startBinding.elementId)) el.startBinding = null;
          if (el.endBinding && !remainingIds.has(el.endBinding.elementId)) el.endBinding = null;
        }
        this.erasedIds.clear();
        this.pushHistory();
      }
      this.scheduleRender();
      return;
    }

    if (mode === 'draw') {
      const el = this.elements.find((i) => i.id === this.pointer.activeElementId);
      if (el && el.points.length > 0) {
        // Normalize stroke points to tight local bbox
        let minX = Infinity;
        let minY = Infinity;
        let maxX = -Infinity;
        let maxY = -Infinity;
        for (const pt of el.points) {
          if (pt.x < minX) minX = pt.x;
          if (pt.y < minY) minY = pt.y;
          if (pt.x > maxX) maxX = pt.x;
          if (pt.y > maxY) maxY = pt.y;
        }
        el.x += minX;
        el.y += minY;
        el.width = Math.max(4, maxX - minX);
        el.height = Math.max(4, maxY - minY);
        el.points = el.points.map((pt) => ({ x: pt.x - minX, y: pt.y - minY, p: pt.p }));
        this.pathCache.delete(el);
        this.pushHistory();
      }
      this.scheduleRender();
      return;
    }

    if (mode === 'create') {
      const el = this.elements.find((i) => i.id === this.pointer.activeElementId);
      if (el) {
        const isTiny =
          el.type === 'line' || el.type === 'arrow'
            ? Math.hypot(el.x2 - el.x, el.y2 - el.y) < 8
            : el.width < 10 && el.height < 10;
        if (isTiny) {
          // Provide sensible default size on single click
          if (el.type === 'line' || el.type === 'arrow') {
            el.x2 = el.x + 140;
            el.y2 = el.y;
          } else if (el.type === 'frame') {
            el.width = 480;
            el.height = 320;
          } else {
            el.width = 140;
            el.height = 96;
          }
        }
        this.selectedIds = new Set([el.id]);
        this.pushHistory();
        this.setTool('select');
        this.onSelectionChange(this.getSelectedElements());
      }
      this.scheduleRender();
      return;
    }

    if (mode === 'move' || mode === 'resize' || mode === 'rotate' || mode === 'endpoint') {
      const { sx, sy } = this._getPointerPos(e);
      const moved = Math.hypot(sx - this.pointer.startScreen.x, sy - this.pointer.startScreen.y) > 2;
      if (moved) {
        this.pushHistory();
        this.onSelectionChange(this.getSelectedElements());
      }
      this.pointer.origElements = null;
      this.scheduleRender();
      return;
    }

    if (mode === 'marquee' && this.marquee) {
      const minX = Math.min(this.marquee.x1, this.marquee.x2);
      const maxX = Math.max(this.marquee.x1, this.marquee.x2);
      const minY = Math.min(this.marquee.y1, this.marquee.y2);
      const maxY = Math.max(this.marquee.y1, this.marquee.y2);
      if (maxX - minX > 4 || maxY - minY > 4) {
        for (const el of this.elements) {
          if (el.hidden) continue;
          const b = getElementBounds(el);
          const intersects = !(b.x + b.width < minX || b.x > maxX || b.y + b.height < minY || b.y > maxY);
          if (intersects) {
            if (el.groupId) {
              for (const g of this.elements) {
                if (g.groupId === el.groupId) this.selectedIds.add(g.id);
              }
            } else {
              this.selectedIds.add(el.id);
            }
          }
        }
        this.onSelectionChange(this.getSelectedElements());
      }
      this.marquee = null;
      this.scheduleRender();
      return;
    }

    this._updateCursor();
  }

  _updateCursor() {
    if (this.pointer.mode === 'pan') {
      this.canvas.style.cursor = 'grabbing';
      return;
    }
    if (this.interactionMode === 'interactive') {
      this.canvas.style.cursor = 'grab';
      return;
    }
    if (this.isSpaceDown || this.tool === 'hand') {
      this.canvas.style.cursor = 'grab';
      return;
    }
    if (this.tool === 'select') {
      this.canvas.style.cursor = 'default';
      return;
    }
    if (this.tool === 'text') {
      this.canvas.style.cursor = 'text';
      return;
    }
    if (this.tool === 'eraser') {
      this.canvas.style.cursor = 'none';
      return;
    }
    this.canvas.style.cursor = 'crosshair';
  }

  _updateHoverCursor(sx, sy, world) {
    if (this.interactionMode === 'interactive') {
      this.canvas.style.cursor = 'grab';
      return;
    }
    if (this.isSpaceDown) {
      this.canvas.style.cursor = 'grab';
      return;
    }
    const h = this.hitTestHandle(sx, sy);
    if (h) {
      const map = {
        nw: 'nwse-resize',
        se: 'nwse-resize',
        ne: 'nesw-resize',
        sw: 'nesw-resize',
        n: 'ns-resize',
        s: 'ns-resize',
        e: 'ew-resize',
        w: 'ew-resize',
        rotate: 'grab',
        start: 'move',
        end: 'move',
      };
      this.canvas.style.cursor = map[h] || 'pointer';
      return;
    }
    const hit = this.hitTestTopElement(world.x, world.y);
    this.canvas.style.cursor = hit ? 'move' : 'default';
  }

  // Rendering pipeline (60fps dirty-flag rAF)
  scheduleRender() {
    this.dirty = true;
  }

  _startLoop() {
    const tick = () => {
      if (this.destroyed) return;
      if (this.dirty) {
        this.dirty = false;
        this.render();
      }
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  _getStrokePath(el) {
    let cached = this.pathCache.get(el);
    if (cached) return cached;
    const path = new Path2D();
    const pts = el.points || [];
    if (pts.length === 1) {
      path.moveTo(pts[0].x, pts[0].y);
      path.lineTo(pts[0].x + 0.01, pts[0].y + 0.01);
    } else if (pts.length > 1) {
      path.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length - 1; i++) {
        const midX = (pts[i].x + pts[i + 1].x) / 2;
        const midY = (pts[i].y + pts[i + 1].y) / 2;
        path.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
      }
      const last = pts[pts.length - 1];
      path.lineTo(last.x, last.y);
    }
    this.pathCache.set(el, path);
    return path;
  }

  render() {
    const ctx = this.ctx;
    const isDark = this.settings.theme === 'dark';

    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // 1. Canvas background
    ctx.fillStyle = this.settings.customBgColor || (isDark ? '#0a0a0a' : '#fafafa');
    ctx.fillRect(0, 0, this.width, this.height);

    // 2. Adaptive background pattern (dots / grid / plain)
    this._renderBackgroundPattern(ctx, isDark);

    // 3. World transform
    ctx.save();
    ctx.scale(this.camera.zoom, this.camera.zoom);
    ctx.translate(-this.camera.x, -this.camera.y);

    // Viewport culling bounds in world space
    const margin = 80 / this.camera.zoom;
    const viewMinX = this.camera.x - margin;
    const viewMinY = this.camera.y - margin;
    const viewMaxX = this.camera.x + this.width / this.camera.zoom + margin;
    const viewMaxY = this.camera.y + this.height / this.camera.zoom + margin;

    // Draw frames first, then all other visible elements in z-order
    for (let pass = 0; pass < 2; pass++) {
      for (const el of this.elements) {
        if (el.hidden) continue;
        const isFrame = el.type === 'frame';
        if ((pass === 0 && !isFrame) || (pass === 1 && isFrame)) continue;

        const aabb = getRotatedAABB(el);
        if (aabb.maxX < viewMinX || aabb.minX > viewMaxX || aabb.maxY < viewMinY || aabb.minY > viewMaxY) {
          continue;
        }
        const erasing = this.erasedIds.has(el.id);
        this._drawElement(ctx, el, {
          isDark,
          erasing,
          hideText: this.editingElementId === el.id,
        });
      }
    }

    // 3b. Visual indicators for Connected Smart Objects (v2.2)
    if (this.boardConnections && this.boardConnections.length > 0) {
      const byId = new Map(this.elements.map((e) => [e.id, e]));
      ctx.save();
      ctx.strokeStyle = isDark ? 'rgba(96, 165, 250, 0.55)' : 'rgba(37, 99, 235, 0.45)';
      ctx.lineWidth = Math.max(1.5, 1.5 / this.camera.zoom);
      ctx.setLineDash([6 / this.camera.zoom, 4 / this.camera.zoom]);
      for (const conn of this.boardConnections) {
        if (conn.enabled === false) continue;
        const src = byId.get(conn.sourceId);
        const tgt = byId.get(conn.targetId);
        if (!src || !tgt || src.hidden || tgt.hidden) continue;
        const sb = getElementBounds(src);
        const tb = getElementBounds(tgt);
        const sx = sb.x + sb.width;
        const sy = sb.y + sb.height / 2;
        const tx = tb.x;
        const ty = tb.y + tb.height / 2;
        const midX = (sx + tx) / 2;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.bezierCurveTo(midX, sy, midX, ty, tx, ty);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 4. Smart alignment guides
    if (this.smartGuideLines.length > 0) {
      ctx.save();
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 1 / this.camera.zoom;
      ctx.setLineDash([4 / this.camera.zoom, 3 / this.camera.zoom]);
      for (const g of this.smartGuideLines) {
        ctx.beginPath();
        if (g.axis === 'v') {
          ctx.moveTo(g.x, g.y1);
          ctx.lineTo(g.x, g.y2);
        } else {
          ctx.moveTo(g.x1, g.y);
          ctx.lineTo(g.x2, g.y);
        }
        ctx.stroke();
      }
      ctx.restore();
    }

    // 5. Connector anchor highlight
    if (this.hoverAnchor) {
      ctx.save();
      ctx.fillStyle = '#2563eb';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2 / this.camera.zoom;
      ctx.beginPath();
      ctx.arc(this.hoverAnchor.x, this.hoverAnchor.y, 6 / this.camera.zoom, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 6. Marquee box
    if (this.marquee) {
      const mx = Math.min(this.marquee.x1, this.marquee.x2);
      const my = Math.min(this.marquee.y1, this.marquee.y2);
      const mw = Math.abs(this.marquee.x2 - this.marquee.x1);
      const mh = Math.abs(this.marquee.y2 - this.marquee.y1);
      ctx.save();
      ctx.fillStyle = 'rgba(37, 99, 235, 0.08)';
      ctx.strokeStyle = '#2563eb';
      ctx.lineWidth = 1 / this.camera.zoom;
      ctx.fillRect(mx, my, mw, mh);
      ctx.strokeRect(mx, my, mw, mh);
      ctx.restore();
    }

    ctx.restore();

    // 7. Screen-space crisp selection chrome & handles (Design Mode only)
    if (this.interactionMode !== 'interactive') {
      this._renderSelectionOverlay(ctx, isDark);
    }

    // 8. Eraser cursor
    if (this.tool === 'eraser' && this.eraserCursor) {
      ctx.save();
      ctx.strokeStyle = isDark ? '#e4e4e7' : '#27272a';
      ctx.fillStyle = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(this.eraserCursor.x, this.eraserCursor.y, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();

    // 9. Minimap
    if (this.minimapCtx && this.minimapCanvas) {
      this._renderMinimap(isDark);
    }
  }

  _renderBackgroundPattern(ctx, isDark) {
    const bg = this.settings.background;
    if (bg === 'plain') return;

    let step = this.settings.gridSize || 24;
    while (step * this.camera.zoom < 14) step *= 2;
    while (step * this.camera.zoom > 96) step /= 2;

    const startX = Math.floor(this.camera.x / step) * step;
    const startY = Math.floor(this.camera.y / step) * step;
    const endX = this.camera.x + this.width / this.camera.zoom;
    const endY = this.camera.y + this.height / this.camera.zoom;

    if (bg === 'dots') {
      ctx.fillStyle = isDark ? 'rgba(255,255,255,0.13)' : 'rgba(0,0,0,0.14)';
      const r = this.camera.zoom > 0.7 ? 1.15 : 0.9;
      for (let x = startX; x <= endX; x += step) {
        const sx = (x - this.camera.x) * this.camera.zoom;
        for (let y = startY; y <= endY; y += step) {
          const sy = (y - this.camera.y) * this.camera.zoom;
          ctx.fillRect(sx - r * 0.5, sy - r * 0.5, r * 1.4, r * 1.4);
        }
      }
    } else if (bg === 'grid') {
      ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.065)' : 'rgba(0,0,0,0.065)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = startX; x <= endX; x += step) {
        const sx = Math.round((x - this.camera.x) * this.camera.zoom) + 0.5;
        ctx.moveTo(sx, 0);
        ctx.lineTo(sx, this.height);
      }
      for (let y = startY; y <= endY; y += step) {
        const sy = Math.round((y - this.camera.y) * this.camera.zoom) + 0.5;
        ctx.moveTo(0, sy);
        ctx.lineTo(this.width, sy);
      }
      ctx.stroke();
    }
  }

  _drawElement(ctx, el, { isDark, erasing = false, hideText = false } = {}) {
    ctx.save();
    ctx.globalAlpha = (el.opacity ?? 1) * (erasing ? 0.25 : 1);

    if (el.type === 'line' || el.type === 'arrow') {
      this._drawLineOrArrow(ctx, el);
      ctx.restore();
      return;
    }

    const b = getElementBounds(el);
    const cx = b.x + b.width / 2;
    const cy = b.y + b.height / 2;

    if (el.rotation) {
      ctx.translate(cx, cy);
      ctx.rotate((el.rotation * Math.PI) / 180);
      ctx.translate(-cx, -cy);
    }

    if (el.type === 'pen' || el.type === 'highlighter') {
      ctx.translate(el.x, el.y);
      ctx.strokeStyle = el.stroke || '#171717';
      ctx.lineWidth = el.strokeWidth || 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke(this._getStrokePath(el));
      ctx.restore();
      return;
    }

    if (el.type === 'frame') {
      ctx.fillStyle = el.fill || (isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)');
      ctx.strokeStyle = el.stroke || (isDark ? '#3f3f46' : '#d4d4d8');
      ctx.lineWidth = el.strokeWidth || 1.5;
      this._roundRectPath(ctx, b.x, b.y, b.width, b.height, 8);
      ctx.fill();
      ctx.stroke();
      if (!hideText && el.title) {
        ctx.fillStyle = isDark ? '#a1a1aa' : '#52525b';
        ctx.font = `600 13px ${FONT_STACKS.sans}`;
        ctx.textBaseline = 'bottom';
        ctx.textAlign = 'left';
        ctx.fillText(el.title, b.x + 2, b.y - 8);
      }
      ctx.restore();
      return;
    }

    if (el.type === 'sticky') {
      ctx.save();
      ctx.shadowColor = isDark ? 'rgba(0,0,0,0.45)' : 'rgba(0,0,0,0.12)';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 6;
      ctx.fillStyle = el.fill || '#fef08a';
      this._roundRectPath(ctx, b.x, b.y, b.width, b.height, 6);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = 'rgba(0,0,0,0.08)';
      ctx.lineWidth = 1;
      this._roundRectPath(ctx, b.x, b.y, b.width, b.height, 6);
      ctx.stroke();

      if (!hideText && el.text) {
        this._drawTextBlock(ctx, el, b, 16);
      }
      ctx.restore();
      return;
    }

    if (el.type === 'text') {
      if (!hideText && el.text) {
        this._drawTextBlock(ctx, el, b, 4);
      }
      ctx.restore();
      return;
    }

    if (el.type === 'image') {
      const img = this.imageCache.get(el.assetId);
      ctx.save();
      this._roundRectPath(ctx, b.x, b.y, b.width, b.height, el.cornerRadius || 0);
      ctx.clip();
      if (img && img !== 'loading') {
        ctx.drawImage(img, b.x, b.y, b.width, b.height);
      } else {
        ctx.fillStyle = isDark ? '#18181b' : '#f4f4f5';
        ctx.fillRect(b.x, b.y, b.width, b.height);
        ctx.strokeStyle = isDark ? '#3f3f46' : '#d4d4d8';
        ctx.lineWidth = 1;
        ctx.strokeRect(b.x, b.y, b.width, b.height);
      }
      ctx.restore();
      ctx.restore();
      return;
    }

    if (el.type === 'icon' || el.type === 'smart' || el.type === 'document' || el.type === 'board-link') {
      drawRichElement(ctx, el, {
        isDark,
        allElements: this.elements,
        boardLookup: this.boardLookup,
      });
      ctx.restore();
      return;
    }

    // Geometric shapes: rect, ellipse, diamond, triangle
    this._applyStrokeDash(ctx, el.strokeStyle, el.strokeWidth);
    ctx.strokeStyle = el.stroke || '#171717';
    ctx.lineWidth = el.strokeWidth ?? 2;
    ctx.lineJoin = 'round';
    const hasFill = el.fill && el.fill !== 'transparent';
    if (hasFill) ctx.fillStyle = el.fill;

    ctx.beginPath();
    if (el.type === 'rect') {
      this._roundRectPath(ctx, b.x, b.y, b.width, b.height, el.cornerRadius || 0);
    } else if (el.type === 'ellipse') {
      ctx.ellipse(cx, cy, b.width / 2, b.height / 2, 0, 0, Math.PI * 2);
    } else if (el.type === 'diamond') {
      ctx.moveTo(cx, b.y);
      ctx.lineTo(b.x + b.width, cy);
      ctx.lineTo(cx, b.y + b.height);
      ctx.lineTo(b.x, cy);
      ctx.closePath();
    } else if (el.type === 'triangle') {
      ctx.moveTo(cx, b.y);
      ctx.lineTo(b.x + b.width, b.y + b.height);
      ctx.lineTo(b.x, b.y + b.height);
      ctx.closePath();
    }
    if (hasFill) ctx.fill();
    if ((el.strokeWidth ?? 2) > 0 && el.stroke !== 'transparent') ctx.stroke();

    if (!hideText && el.text) {
      ctx.setLineDash([]);
      this._drawTextBlock(ctx, el, b, 12, true);
    }

    ctx.restore();
  }

  _drawLineOrArrow(ctx, el) {
    ctx.strokeStyle = el.stroke || '#171717';
    ctx.fillStyle = el.stroke || '#171717';
    ctx.lineWidth = el.strokeWidth || 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    this._applyStrokeDash(ctx, el.strokeStyle, el.strokeWidth);

    ctx.beginPath();
    ctx.moveTo(el.x, el.y);
    ctx.lineTo(el.x2, el.y2);
    ctx.stroke();

    ctx.setLineDash([]);
    const headLen = Math.max(10, (el.strokeWidth || 2) * 4.2);
    const angle = Math.atan2(el.y2 - el.y, el.x2 - el.x);

    if (el.arrowEnd) {
      this._drawArrowhead(ctx, el.x2, el.y2, angle, headLen);
    }
    if (el.arrowStart) {
      this._drawArrowhead(ctx, el.x, el.y, angle + Math.PI, headLen);
    }
  }

  _drawArrowhead(ctx, x, y, angle, size) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - size * Math.cos(angle - Math.PI / 6), y - size * Math.sin(angle - Math.PI / 6));
    ctx.moveTo(x, y);
    ctx.lineTo(x - size * Math.cos(angle + Math.PI / 6), y - size * Math.sin(angle + Math.PI / 6));
    ctx.stroke();
  }

  _drawTextBlock(ctx, el, b, pad = 8, centerVertically = false) {
    const fontSize = el.fontSize || 16;
    const fontWeight = el.fontWeight || '400';
    const fontStyle = el.fontStyle || 'normal';
    const stack = FONT_STACKS[el.fontFamily] || FONT_STACKS.sans;
    ctx.font = `${fontStyle} ${fontWeight} ${fontSize}px ${stack}`;
    ctx.fillStyle = el.textColor || el.stroke || '#171717';
    ctx.textBaseline = 'top';

    const align = el.textAlign || (centerVertically ? 'center' : 'left');
    ctx.textAlign = align;

    const lines = wrapTextLines(ctx, el.text, b.width - pad * 2);
    const lineHeight = fontSize * 1.38;
    const totalH = lines.length * lineHeight;
    let startY = b.y + pad;
    if (centerVertically) {
      startY = b.y + (b.height - totalH) / 2;
      if (el.type === 'triangle') startY += b.height * 0.14;
    }

    let drawX = b.x + pad;
    if (align === 'center') drawX = b.x + b.width / 2;
    else if (align === 'right') drawX = b.x + b.width - pad;

    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], drawX, startY + i * lineHeight);
    }
  }

  _roundRectPath(ctx, x, y, w, h, r) {
    const radius = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  _applyStrokeDash(ctx, style, width = 2) {
    const w = Math.max(1.5, width);
    if (style === 'dashed') ctx.setLineDash([w * 4, w * 2.5]);
    else if (style === 'dotted') ctx.setLineDash([w, w * 2.2]);
    else ctx.setLineDash([]);
  }

  _renderSelectionOverlay(ctx, isDark) {
    const selected = this.getSelectedElements();
    if (!selected.length) return;

    const accent = '#2563eb';
    const lockedColor = '#71717a';
    const allLocked = selected.every((e) => e.locked);
    const strokeCol = allLocked ? lockedColor : accent;

    // Single line/arrow selection
    if (selected.length === 1 && (selected[0].type === 'line' || selected[0].type === 'arrow')) {
      const el = selected[0];
      const p1 = this.worldToScreen(el.x, el.y);
      const p2 = this.worldToScreen(el.x2, el.y2);
      ctx.save();
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
      ctx.setLineDash([]);
      if (!el.locked) {
        for (const p of [p1, p2]) {
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = accent;
          ctx.lineWidth = 1.75;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
      ctx.restore();
      return;
    }

    const single = selected.length === 1 ? selected[0] : null;
    const b = single ? getElementBounds(single) : getSelectionBounds(selected);
    const rot = single ? single.rotation || 0 : 0;
    const cx = b.x + b.width / 2;
    const cy = b.y + b.height / 2;

    const corners = [
      localToWorld(b.x, b.y, cx, cy, rot),
      localToWorld(b.x + b.width, b.y, cx, cy, rot),
      localToWorld(b.x + b.width, b.y + b.height, cx, cy, rot),
      localToWorld(b.x, b.y + b.height, cx, cy, rot),
    ].map((p) => this.worldToScreen(p.x, p.y));

    ctx.save();
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = 1.25;
    if (allLocked) ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(corners[0].x, corners[0].y);
    ctx.lineTo(corners[1].x, corners[1].y);
    ctx.lineTo(corners[2].x, corners[2].y);
    ctx.lineTo(corners[3].x, corners[3].y);
    ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw individual subtle outlines if multi-selected
    if (!single) {
      ctx.strokeStyle = 'rgba(37, 99, 235, 0.35)';
      ctx.lineWidth = 1;
      for (const el of selected) {
        const eb = getElementBounds(el);
        const s1 = this.worldToScreen(eb.x, eb.y);
        const s2 = this.worldToScreen(eb.x + eb.width, eb.y + eb.height);
        ctx.strokeRect(s1.x, s1.y, s2.x - s1.x, s2.y - s1.y);
      }
    }

    if (!allLocked) {
      const handles = [
        [b.x, b.y],
        [cx, b.y],
        [b.x + b.width, b.y],
        [b.x + b.width, cy],
        [b.x + b.width, b.y + b.height],
        [cx, b.y + b.height],
        [b.x, b.y + b.height],
        [b.x, cy],
      ];

      ctx.fillStyle = isDark ? '#09090b' : '#ffffff';
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.5;
      for (const [hx, hy] of handles) {
        const wpt = localToWorld(hx, hy, cx, cy, rot);
        const spt = this.worldToScreen(wpt.x, wpt.y);
        ctx.fillRect(spt.x - HANDLE_SIZE / 2, spt.y - HANDLE_SIZE / 2, HANDLE_SIZE, HANDLE_SIZE);
        ctx.strokeRect(spt.x - HANDLE_SIZE / 2, spt.y - HANDLE_SIZE / 2, HANDLE_SIZE, HANDLE_SIZE);
      }

      if (single && single.type !== 'frame') {
        const topMid = this.worldToScreen(
          localToWorld(cx, b.y, cx, cy, rot).x,
          localToWorld(cx, b.y, cx, cy, rot).y
        );
        const rotPt = this.worldToScreen(
          localToWorld(cx, b.y - ROTATE_OFFSET / this.camera.zoom, cx, cy, rot).x,
          localToWorld(cx, b.y - ROTATE_OFFSET / this.camera.zoom, cx, cy, rot).y
        );
        ctx.beginPath();
        ctx.moveTo(topMid.x, topMid.y);
        ctx.lineTo(rotPt.x, rotPt.y);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(rotPt.x, rotPt.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  _renderMinimap(isDark) {
    const mCanvas = this.minimapCanvas;
    const mCtx = this.minimapCtx;
    const mw = mCanvas.width;
    const mh = mCanvas.height;

    mCtx.clearRect(0, 0, mw, mh);
    mCtx.fillStyle = isDark ? '#111111' : '#ffffff';
    mCtx.fillRect(0, 0, mw, mh);

    const viewMinX = this.camera.x;
    const viewMinY = this.camera.y;
    const viewMaxX = this.camera.x + this.width / this.camera.zoom;
    const viewMaxY = this.camera.y + this.height / this.camera.zoom;

    let minX = viewMinX;
    let minY = viewMinY;
    let maxX = viewMaxX;
    let maxY = viewMaxY;

    for (const el of this.elements) {
      const b = getElementBounds(el);
      if (b.x < minX) minX = b.x;
      if (b.y < minY) minY = b.y;
      if (b.x + b.width > maxX) maxX = b.x + b.width;
      if (b.y + b.height > maxY) maxY = b.y + b.height;
    }

    const pad = 160;
    minX -= pad;
    minY -= pad;
    maxX += pad;
    maxY += pad;
    this.minimapBounds = { minX, minY, maxX, maxY };

    const spanX = Math.max(1, maxX - minX);
    const spanY = Math.max(1, maxY - minY);
    const scale = Math.min((mw - 12) / spanX, (mh - 12) / spanY);
    const offX = (mw - spanX * scale) / 2;
    const offY = (mh - spanY * scale) / 2;

    const toMini = (wx, wy) => ({
      x: offX + (wx - minX) * scale,
      y: offY + (wy - minY) * scale,
    });

    // Draw simplified visible elements
    for (const el of this.elements) {
      if (el.hidden) continue;
      const b = getElementBounds(el);
      const p1 = toMini(b.x, b.y);
      const ew = Math.max(2, b.width * scale);
      const eh = Math.max(2, b.height * scale);
      if (el.type === 'frame') {
        mCtx.strokeStyle = isDark ? '#52525b' : '#a1a1aa';
        mCtx.lineWidth = 1;
        mCtx.strokeRect(p1.x, p1.y, ew, eh);
      } else if (el.type === 'sticky') {
        mCtx.fillStyle = el.fill || '#fef08a';
        mCtx.fillRect(p1.x, p1.y, ew, eh);
      } else if (el.type === 'line' || el.type === 'arrow') {
        const s = toMini(el.x, el.y);
        const e = toMini(el.x2, el.y2);
        mCtx.strokeStyle = isDark ? '#a1a1aa' : '#52525b';
        mCtx.lineWidth = 1;
        mCtx.beginPath();
        mCtx.moveTo(s.x, s.y);
        mCtx.lineTo(e.x, e.y);
        mCtx.stroke();
      } else {
        mCtx.fillStyle =
          el.fill && el.fill !== 'transparent'
            ? el.fill
            : el.stroke || (isDark ? '#d4d4d8' : '#3f3f46');
        mCtx.globalAlpha = 0.75;
        mCtx.fillRect(p1.x, p1.y, ew, eh);
        mCtx.globalAlpha = 1;
      }
    }

    // Viewport rectangle
    const vp1 = toMini(viewMinX, viewMinY);
    const vp2 = toMini(viewMaxX, viewMaxY);
    mCtx.fillStyle = 'rgba(37, 99, 235, 0.12)';
    mCtx.strokeStyle = '#2563eb';
    mCtx.lineWidth = 1.25;
    mCtx.fillRect(vp1.x, vp1.y, vp2.x - vp1.x, vp2.y - vp1.y);
    mCtx.strokeRect(vp1.x, vp1.y, vp2.x - vp1.x, vp2.y - vp1.y);
  }

  minimapClientToWorld(mx, my) {
    if (!this.minimapCanvas) return { x: 0, y: 0 };
    const { minX, minY, maxX, maxY } = this.minimapBounds;
    const mw = this.minimapCanvas.width;
    const mh = this.minimapCanvas.height;
    const spanX = Math.max(1, maxX - minX);
    const spanY = Math.max(1, maxY - minY);
    const scale = Math.min((mw - 12) / spanX, (mh - 12) / spanY);
    const offX = (mw - spanX * scale) / 2;
    const offY = (mh - spanY * scale) / 2;
    return {
      x: minX + (mx - offX) / scale,
      y: minY + (my - offY) / scale,
    };
  }

  // Export PNG (HiDPI 2x)
  async exportPNG({ padding = 48, scale = 2, includeBackground = true } = {}) {
    const b = this.elements.length
      ? getSelectionBounds(this.elements)
      : { x: 0, y: 0, width: 800, height: 600 };
    const outW = Math.max(100, Math.ceil(b.width + padding * 2));
    const outH = Math.max(100, Math.ceil(b.height + padding * 2));

    const off = document.createElement('canvas');
    off.width = outW * scale;
    off.height = outH * scale;
    const octx = off.getContext('2d');
    const isDark = this.settings.theme === 'dark';

    octx.scale(scale, scale);
    if (includeBackground) {
      octx.fillStyle = this.settings.customBgColor || (isDark ? '#0a0a0a' : '#fafafa');
      octx.fillRect(0, 0, outW, outH);
    }
    octx.translate(-b.x + padding, -b.y + padding);

    const visible = this.elements.filter((e) => !e.hidden);
    for (let pass = 0; pass < 2; pass++) {
      for (const el of visible) {
        const isFrame = el.type === 'frame';
        if ((pass === 0 && !isFrame) || (pass === 1 && isFrame)) continue;
        this._drawElement(octx, el, { isDark });
      }
    }

    return new Promise((resolve) => {
      off.toBlob((blob) => resolve(blob), 'image/png');
    });
  }

  // Export clean standalone SVG
  exportSVG({ padding = 48, includeBackground = true } = {}) {
    const visible = this.elements.filter((e) => !e.hidden);
    const b = visible.length
      ? getSelectionBounds(visible)
      : { x: 0, y: 0, width: 800, height: 600 };
    const vbX = Math.floor(b.x - padding);
    const vbY = Math.floor(b.y - padding);
    const vbW = Math.ceil(b.width + padding * 2);
    const vbH = Math.ceil(b.height + padding * 2);
    const isDark = this.settings.theme === 'dark';

    const parts = [];
    parts.push(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${vbW}" height="${vbH}" viewBox="${vbX} ${vbY} ${vbW} ${vbH}">`
    );
    if (includeBackground) {
      parts.push(`<rect x="${vbX}" y="${vbY}" width="${vbW}" height="${vbH}" fill="${escapeXml(this.settings.customBgColor || (isDark ? '#0a0a0a' : '#fafafa'))}" />`);
    }

    const ordered = [
      ...visible.filter((e) => e.type === 'frame'),
      ...visible.filter((e) => e.type !== 'frame'),
    ];

    for (const el of ordered) {
      parts.push(this._elementToSvg(el, isDark));
    }
    parts.push('</svg>');
    return parts.join('\n');
  }

  _elementToSvg(el, isDark) {
    const opacity = el.opacity ?? 1;
    const dash =
      el.strokeStyle === 'dashed'
        ? ` stroke-dasharray="${(el.strokeWidth || 2) * 4} ${(el.strokeWidth || 2) * 2.5}"`
        : el.strokeStyle === 'dotted'
        ? ` stroke-dasharray="${el.strokeWidth || 2} ${(el.strokeWidth || 2) * 2.2}"`
        : '';

    if (el.type === 'line' || el.type === 'arrow') {
      const stroke = escapeXml(el.stroke || '#171717');
      const sw = el.strokeWidth || 2;
      const headLen = Math.max(10, sw * 4.2);
      const angle = Math.atan2(el.y2 - el.y, el.x2 - el.x);
      let heads = '';
      const headPath = (x, y, a) => {
        const x1 = x - headLen * Math.cos(a - Math.PI / 6);
        const y1 = y - headLen * Math.sin(a - Math.PI / 6);
        const x2 = x - headLen * Math.cos(a + Math.PI / 6);
        const y2 = y - headLen * Math.sin(a + Math.PI / 6);
        return `<path d="M ${x1} ${y1} L ${x} ${y} L ${x2} ${y2}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" />`;
      };
      if (el.arrowEnd) heads += headPath(el.x2, el.y2, angle);
      if (el.arrowStart) heads += headPath(el.x, el.y, angle + Math.PI);
      return `<g opacity="${opacity}"><line x1="${el.x}" y1="${el.y}" x2="${el.x2}" y2="${el.y2}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round"${dash} />${heads}</g>`;
    }

    const b = getElementBounds(el);
    const cx = b.x + b.width / 2;
    const cy = b.y + b.height / 2;
    const transform = el.rotation ? ` transform="rotate(${el.rotation} ${cx} ${cy})"` : '';

    if (el.type === 'pen' || el.type === 'highlighter') {
      const pts = el.points || [];
      if (!pts.length) return '';
      let d = `M ${el.x + pts[0].x} ${el.y + pts[0].y}`;
      for (let i = 1; i < pts.length; i++) {
        d += ` L ${el.x + pts[i].x} ${el.y + pts[i].y}`;
      }
      return `<path d="${d}" fill="none" stroke="${escapeXml(el.stroke)}" stroke-width="${el.strokeWidth || 2}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}"${transform} />`;
    }

    const svgText = (text, color, fontSize, fontWeight, fontStyle, fontFamily, align, box, pad, centerV) => {
      if (!text) return '';
      const stack = escapeXml(FONT_STACKS[fontFamily] || FONT_STACKS.sans);
      const anchor = align === 'center' ? 'middle' : align === 'right' ? 'end' : 'start';
      const x = align === 'center' ? box.x + box.width / 2 : align === 'right' ? box.x + box.width - pad : box.x + pad;
      const lines = String(text).split('\n');
      const lh = fontSize * 1.38;
      let startY = centerV ? box.y + (box.height - lines.length * lh) / 2 + fontSize : box.y + pad + fontSize;
      const tspans = lines
        .map((ln, idx) => `<tspan x="${x}" y="${startY + idx * lh}">${escapeXml(ln)}</tspan>`)
        .join('');
      return `<text fill="${escapeXml(color)}" font-family="${stack}" font-size="${fontSize}" font-weight="${fontWeight}" font-style="${fontStyle}" text-anchor="${anchor}">${tspans}</text>`;
    };

    if (el.type === 'frame') {
      const titleSvg = el.title
        ? `<text x="${b.x + 2}" y="${b.y - 8}" fill="${isDark ? '#a1a1aa' : '#52525b'}" font-family="${escapeXml(FONT_STACKS.sans)}" font-size="13" font-weight="600">${escapeXml(el.title)}</text>`
        : '';
      return `<g opacity="${opacity}"${transform}><rect x="${b.x}" y="${b.y}" width="${b.width}" height="${b.height}" rx="8" fill="${escapeXml(el.fill || 'none')}" stroke="${escapeXml(el.stroke || '#d4d4d8')}" stroke-width="${el.strokeWidth || 1.5}" />${titleSvg}</g>`;
    }

    if (el.type === 'sticky') {
      const txt = svgText(
        el.text,
        el.textColor || '#27272a',
        el.fontSize || 15,
        el.fontWeight || '500',
        el.fontStyle || 'normal',
        el.fontFamily || 'sans',
        el.textAlign || 'left',
        b,
        16,
        false
      );
      return `<g opacity="${opacity}"${transform}><rect x="${b.x}" y="${b.y}" width="${b.width}" height="${b.height}" rx="6" fill="${escapeXml(el.fill || '#fef08a')}" stroke="rgba(0,0,0,0.08)" stroke-width="1" />${txt}</g>`;
    }

    if (el.type === 'text') {
      const txt = svgText(
        el.text,
        el.textColor || '#171717',
        el.fontSize || 16,
        el.fontWeight || '400',
        el.fontStyle || 'normal',
        el.fontFamily || 'sans',
        el.textAlign || 'left',
        b,
        4,
        false
      );
      return `<g opacity="${opacity}"${transform}>${txt}</g>`;
    }

    if (el.type === 'icon' || el.type === 'smart' || el.type === 'document' || el.type === 'board-link') {
      return richElementToSvg(el, isDark);
    }

    if (el.type === 'image') {
      const href = this.imageDataUrls.get(el.assetId) || '';
      if (!href) return '';
      return `<image href="${escapeXml(href)}" x="${b.x}" y="${b.y}" width="${b.width}" height="${b.height}" opacity="${opacity}" preserveAspectRatio="none"${transform} />`;
    }

    const fill = escapeXml(el.fill && el.fill !== 'transparent' ? el.fill : 'none');
    const stroke = escapeXml(el.stroke || '#171717');
    const sw = el.strokeWidth ?? 2;
    let shapeSvg = '';
    if (el.type === 'rect') {
      shapeSvg = `<rect x="${b.x}" y="${b.y}" width="${b.width}" height="${b.height}" rx="${el.cornerRadius || 0}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${dash} />`;
    } else if (el.type === 'ellipse') {
      shapeSvg = `<ellipse cx="${cx}" cy="${cy}" rx="${b.width / 2}" ry="${b.height / 2}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${dash} />`;
    } else if (el.type === 'diamond') {
      const pts = `${cx},${b.y} ${b.x + b.width},${cy} ${cx},${b.y + b.height} ${b.x},${cy}`;
      shapeSvg = `<polygon points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"${dash} />`;
    } else if (el.type === 'triangle') {
      const pts = `${cx},${b.y} ${b.x + b.width},${b.y + b.height} ${b.x},${b.y + b.height}`;
      shapeSvg = `<polygon points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"${dash} />`;
    }
    const label = el.text
      ? svgText(
          el.text,
          el.textColor || el.stroke || '#171717',
          el.fontSize || 16,
          el.fontWeight || '500',
          el.fontStyle || 'normal',
          el.fontFamily || 'sans',
          el.textAlign || 'center',
          b,
          12,
          true
        )
      : '';
    return `<g opacity="${opacity}"${transform}>${shapeSvg}${label}</g>`;
  }

  destroy() {
    this.destroyed = true;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerUp);
    this.canvas.removeEventListener('wheel', this._onWheel);
    this.canvas.removeEventListener('dblclick', this._onDblClick);
    this.canvas.removeEventListener('contextmenu', this._onContextMenu);
  }
}
