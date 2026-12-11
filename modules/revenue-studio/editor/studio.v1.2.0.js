/**
 * Revenue Studio — Visual & Advanced Component Studio (v1.2.0)
 * Canva / Framer / Miro-inspired direct visual editing experience (default)
 * seamlessly paired with an optional Advanced Mode preserving nested groups,
 * full element hierarchy, disclosure rules, and version history.
 */

import { deepClone, el, uid, formatDateTime } from '../core/utils.v1.2.0.js';
import { iconSvg } from '../core/icons.v1.2.0.js';
import { t, getLocale } from '../core/i18n.v1.2.0.js';
import {
  ELEMENT_TYPES,
  createElement,
  createBlankComponent,
  applyProductToComponent,
  applyCollectionToComponent,
  applyBrandPresetToComponent,
} from '../components/elements.v1.2.0.js';
import { getVisualStyleList, defaultDesignForStyle, DESIGN_COLLECTIONS } from '../components/styles.v1.2.0.js';
import { mountComponentPreview } from '../components/renderer.v1.2.0.js';
import { WIDGET_TYPES } from '../widgets/interactive.v1.2.0.js';
import { BUILTIN_TEMPLATES, instantiateTemplate, searchTemplates } from '../templates/catalog.v1.2.0.js';
import { openModal, confirmDialog, showToast } from '../components/dialogs.v1.2.0.js';
import {
  ARTWORK_CATALOG,
  SHAPE_CATALOG,
  PATTERN_CATALOG,
  COLOR_PALETTES,
  FONT_COMBINATIONS,
  BUTTON_PRESETS,
  BADGE_PRESETS,
  COMMERCIAL_ELEMENT_PRESETS,
  BRAND_ICON_CATEGORIES,
  GENERAL_ICON_CATEGORIES,
  RESOURCE_LICENSES,
  searchBrandIcons,
  searchGeneralIcons,
  renderBrandIconSvg,
  renderGeneralIconSvg,
  renderArtworkSvg,
  renderShapeSvg,
  getResourcePrefs,
  toggleResourceFavorite,
  recordRecentResource,
  getSavedDesignElements,
  saveDesignElement,
  deleteSavedDesignElement,
} from '../resources/library.v1.2.0.js';
import { openVisualMediaPicker, buildImageAdjustControls, saveUploadedFileToMedia } from './media-picker.v1.2.0.js';
import {
  renderResourceGridEditor,
  renderExpandDeckEditor,
  renderProductCardsEditor,
  renderBentoGridEditor,
  renderTableEditor,
  renderAccordionEditor,
  renderListRowsEditor,
  renderInteractiveWidgetEditor,
} from './visual-editors.v1.2.0.js';
import {
  buildCommercialLinkSelector,
  openInlineCreateRecordModal,
  applyCommercialRecordToComponent,
} from './commercial-picker.v1.2.0.js';

function findElementContext(list, id, parent = null) {
  for (let i = 0; i < (list || []).length; i++) {
    if (list[i].id === id) return { element: list[i], list, index: i, parent };
    if (Array.isArray(list[i].children)) {
      const found = findElementContext(list[i].children, id, list[i]);
      if (found) return found;
    }
  }
  return null;
}

const ELEMENT_FRIENDLY_LABELS = {
  badge: 'Kicker / Label',
  heading: 'Heading',
  description: 'Paragraph',
  richtext: 'Editorial Text',
  statDisplay: 'Hero Metric / Date',
  artwork: 'Vector Illustration',
  image: 'Image / Visual',
  logo: 'Brand Logo',
  icon: 'Icon Highlight',
  videoThumb: 'Video Preview',
  price: 'Price & Savings',
  rating: 'Rating',
  button: 'Action Button',
  link: 'Text Link',
  expandDeck: 'Expandable Card Deck',
  resourceGrid: 'Resource Directory',
  bentoGrid: 'Bento Grid',
  carousel: 'Product Carousel',
  accordion: 'FAQ / Expandable Details',
  features: 'Feature List',
  proscons: 'Pros & Cons',
  list: 'Link List',
  table: 'Comparison Table',
  collection: 'Product Collection',
  form: 'Lead / Signup Form',
  interactive: 'Interactive Calculator / Quiz',
  group: 'Layout Group',
  perforation: 'Ticket Perforation',
  divider: 'Divider Line',
  disclosure: 'Commercial Disclosure',
};

export async function renderStudioView(container, app) {
  const { store } = app;
  let draft = app.activeComponent ? deepClone(app.activeComponent) : createBlankComponent();
  if (!app.activeComponent) app.activeComponent = deepClone(draft);
  let lastSavedSnapshot = deepClone(draft);

  const state = {
    draft,
    mode: 'visual', // 'visual' (default) | 'advanced'
    selectedId: draft.elements?.[0]?.id || null,
    selectedCardIdx: 0,
    viewport: 'desktop', // desktop | tablet | mobile
    cleanPreview: false,
    leftTab: 'resources', // resources | insert | templates | commercial | design | layers
    resSubTab: 'brands', // brands | icons | artwork | uploads | saved
    resQuery: '',
    resBrandCat: 'All',
    resIconCat: 'All',
    rightTab: 'element', // element | design | disclosure | history
    leftCollapsed: false,
    rightCollapsed: false,
    leftWidth: 300,
    rightWidth: 332,
    showQuickDock: true,
    saveStatus: app.activeComponentIsUnsaved ? 'unsaved' : 'saved',
    undoStack: [],
    redoStack: [],
    dragLayerId: null,
    tplQuery: '',
    contentMode: 'linked',
    commercialTab: 'products', // products | partners | offers | links | collections
  };

  let [
    partners,
    products,
    offers,
    collections,
    links,
    brands,
    mediaItems,
    personalTemplates,
    resourcePrefs,
    savedElements,
    settings,
  ] = await Promise.all([
    store.getAll('partners'),
    store.getAll('products'),
    store.getAll('offers'),
    store.getAll('collections'),
    store.getAll('links'),
    store.getAll('brandPresets'),
    store.getAll('media'),
    store.getAll('personalTemplates'),
    getResourcePrefs(store),
    getSavedDesignElements(store),
    store.getSettings(),
  ]);

  const allTemplates = [...personalTemplates.map((pt) => ({ ...pt, isPersonal: true })), ...BUILTIN_TEMPLATES];
  let autoSaveTimer = null;

  function pushHistory() {
    state.undoStack.push(deepClone(state.draft));
    if (state.undoStack.length > 50) state.undoStack.shift();
    state.redoStack = [];
    state.saveStatus = 'unsaved';
    app.activeComponent = deepClone(state.draft);
    app.activeComponentIsUnsaved = true;
    updateSaveIndicator();
    if (settings.autoSaveDrafts && state.draft.id) {
      clearTimeout(autoSaveTimer);
      autoSaveTimer = setTimeout(async () => {
        const exists = await store.get('components', state.draft.id);
        if (exists && state.saveStatus === 'unsaved') {
          await handleSave({ createVersion: false, silent: true });
        }
      }, 2600);
    }
  }

  function undo() {
    if (!state.undoStack.length) return;
    state.redoStack.push(deepClone(state.draft));
    state.draft = state.undoStack.pop();
    state.saveStatus = 'unsaved';
    app.activeComponent = deepClone(state.draft);
    renderWorkspace();
  }

  function redo() {
    if (!state.redoStack.length) return;
    state.undoStack.push(deepClone(state.draft));
    state.draft = state.redoStack.pop();
    state.saveStatus = 'unsaved';
    app.activeComponent = deepClone(state.draft);
    renderWorkspace();
  }

  async function handleSave({ createVersion = true, silent = false } = {}) {
    state.saveStatus = 'saving';
    updateSaveIndicator();
    const saved = await store.saveComponent(state.draft, {
      createVersion,
      versionNote: state.mode === 'visual' ? 'Saved from Visual Editor' : 'Saved from Advanced Editor',
    });
    state.draft = deepClone(saved);
    lastSavedSnapshot = deepClone(saved);
    app.activeComponent = deepClone(saved);
    app.activeComponentIsUnsaved = false;
    state.saveStatus = 'saved';
    updateSaveIndicator();
    if (!silent) showToast(t('common.saved'), 'success');
    if (state.rightTab === 'history') renderRightPanel();
  }

  async function handleCancelRevert() {
    if (state.saveStatus === 'saved') {
      showToast('No unsaved changes to discard.', 'info');
      return;
    }
    const ok = await confirmDialog({
      title: 'Discard Unsaved Changes?',
      message: 'Revert this component back to its last saved state?',
      confirmLabel: 'Revert Changes',
      danger: true,
    });
    if (!ok) return;
    state.draft = deepClone(lastSavedSnapshot);
    state.undoStack = [];
    state.redoStack = [];
    state.saveStatus = 'saved';
    app.activeComponent = deepClone(state.draft);
    app.activeComponentIsUnsaved = false;
    showToast('Reverted to last saved version', 'info');
    renderWorkspace();
  }

  function handleSaveAs() {
    let newName = `${state.draft.name} (Copy)`;
    openModal({
      title: t('common.saveAs'),
      body: el('div', { className: 'rs-field-stack' }, [
        el('label', { className: 'rs-field' }, [
          el('span', { text: t('studio.componentName') }),
          el('input', { className: 'rs-input', value: newName, onInput: (e) => { newName = e.target.value; } }),
        ]),
      ]),
      saveLabel: t('common.save'),
      cancelLabel: t('common.cancel'),
      onSave: async () => {
        const copy = deepClone(state.draft);
        copy.id = uid('cmp');
        copy.name = newName.trim() || 'Untitled Component';
        copy.version = 1;
        const saved = await store.saveComponent(copy, { createVersion: true, versionNote: 'Created via Save As' });
        state.draft = deepClone(saved);
        lastSavedSnapshot = deepClone(saved);
        app.activeComponent = deepClone(saved);
        state.saveStatus = 'saved';
        showToast(`Saved "${saved.name}"`, 'success');
        renderWorkspace();
      },
    });
  }

  function handleSaveAsPersonalTemplate() {
    let tplName = state.draft.name;
    let purpose = 'Personal reusable commercial template';
    openModal({
      title: t('common.saveTemplate'),
      body: el('div', { className: 'rs-field-stack' }, [
        el('label', { className: 'rs-field' }, [
          el('span', { text: t('common.name') }),
          el('input', { className: 'rs-input', value: tplName, onInput: (e) => { tplName = e.target.value; } }),
        ]),
        el('label', { className: 'rs-field' }, [
          el('span', { text: t('common.description') }),
          el('input', { className: 'rs-input', value: purpose, onInput: (e) => { purpose = e.target.value; } }),
        ]),
      ]),
      saveLabel: t('common.save'),
      cancelLabel: t('common.cancel'),
      onSave: async () => {
        await store.put('personalTemplates', {
          id: uid('ptpl'),
          name: tplName.trim() || 'Personal Template',
          purpose,
          category: state.draft.category || 'cards',
          styleId: state.draft.design?.styleId || 'custom',
          tags: [...(state.draft.tags || []), 'personal'],
          isPersonal: true,
          componentData: deepClone(state.draft),
        });
        showToast('Saved to Personal Templates', 'success');
      },
    });
  }

  function handleSaveSelectedElementAsReusable(element) {
    if (!element) return;
    let blockName = `${ELEMENT_FRIENDLY_LABELS[element.type] || element.type} Block`;
    openModal({
      title: 'Save Reusable Design Element',
      subtitle: 'Reuse this configured element or group in any future component.',
      body: el('label', { className: 'rs-field' }, [
        el('span', { text: 'Saved Element Name' }),
        el('input', { className: 'rs-input', value: blockName, onInput: (e) => { blockName = e.target.value; } }),
      ]),
      saveLabel: 'Save Element',
      cancelLabel: 'Cancel',
      onSave: async () => {
        savedElements = await saveDesignElement(store, { name: blockName.trim() || 'Saved Element', element });
        showToast('Element saved to Personal Resources', 'success');
        if (state.leftTab === 'resources' && state.resSubTab === 'saved') renderLeftPanel();
      },
    });
  }

  // Insert a new element cleanly (after selected element or at end)
  function insertElement(newEl, targetId = null) {
    pushHistory();
    const list = state.draft.elements;
    const anchor = targetId || state.selectedId;
    const ctx = anchor ? findElementContext(list, anchor) : null;
    if (ctx) {
      ctx.list.splice(ctx.index + 1, 0, newEl);
    } else {
      list.push(newEl);
    }
    state.selectedId = newEl.id;
    state.selectedCardIdx = 0;
    state.rightTab = 'element';
    renderWorkspace();
  }

  // Insert or apply a dragged/clicked Visual Library Resource
  async function insertResourcePayload(payload, targetId = null) {
    if (!payload) return;
    if (payload.recentMeta) {
      try { resourcePrefs = await recordRecentResource(store, payload.recentMeta); } catch (_) { /* ignore */ }
    }
    if (payload.kind === 'brand-icon') {
      insertElement(createElement('logo', {
        props: { name: payload.label || 'Brand', brandIconSlug: payload.slug, brandIconColor: payload.hex ? `#${payload.hex}` : '', src: '', tagline: '' },
      }), targetId);
    } else if (payload.kind === 'general-icon') {
      insertElement(createElement('icon', {
        props: { generalIconName: payload.name, label: payload.name.replace(/-/g, ' '), size: 22 },
      }), targetId);
    } else if (payload.kind === 'artwork') {
      insertElement(createElement('artwork', {
        props: { artworkKey: payload.artworkKey, aspectRatio: '16/10', mask: 'rounded' },
      }), targetId);
    } else if (payload.kind === 'shape') {
      insertElement(createElement('artwork', {
        props: { shapeKey: payload.shapeKey, aspectRatio: '16/10', mask: 'none' },
      }), targetId);
    } else if (payload.kind === 'media') {
      insertElement(createElement('image', {
        props: { src: payload.src, mediaId: payload.mediaId || '', alt: payload.label || 'Uploaded visual', aspectRatio: '16/10', fit: 'cover', position: '50% 50%', zoom: 1, mask: 'rounded' },
      }), targetId);
    } else if (payload.kind === 'preset-element') {
      const clone = createElement(payload.element.type, { props: deepClone(payload.element.props || {}) });
      insertElement(clone, targetId);
    } else if (payload.kind === 'saved-element') {
      const clone = deepClone(payload.element);
      const refreshIds = (node) => {
        node.id = uid('el');
        if (Array.isArray(node.children)) node.children.forEach(refreshIds);
      };
      refreshIds(clone);
      insertElement(clone, targetId);
    }
  }

  // Handle direct inline text edits from double-clicking on the canvas
  function handleInlineTextEdit(elId, field, value, cardIdx) {
    const ctx = findElementContext(state.draft.elements, elId);
    if (!ctx) return;
    pushHistory();
    const elem = ctx.element;
    const p = elem.props || (elem.props = {});

    if (cardIdx !== null && cardIdx !== undefined) {
      if (elem.type === 'expandDeck' && p.cards?.[cardIdx]) p.cards[cardIdx][field] = value;
      else if (elem.type === 'resourceGrid' && p.items?.[cardIdx]) p.items[cardIdx][field] = value;
      else if (elem.type === 'bentoGrid' && p.tiles?.[cardIdx]) p.tiles[cardIdx][field] = value;
      else if ((elem.type === 'collection' || elem.type === 'carousel') && p.items?.[cardIdx]) p.items[cardIdx][field] = value;
      else if (elem.type === 'accordion' && p.items?.[cardIdx]) p.items[cardIdx][field] = value;
      else if (elem.type === 'features' && Array.isArray(p.items)) p.items[cardIdx] = value;
    } else if (elem.type === 'richtext' && field === 'paragraphs') {
      p.paragraphs = value.split('\n').map((s) => s.trim()).filter(Boolean);
    } else {
      p[field] = value;
    }
    renderCanvas();
    renderRightPanel();
  }

  // Open visual replacement picker when double-clicking an image/logo/artwork/icon on canvas
  function openVisualReplaceForElement(elId) {
    const ctx = findElementContext(state.draft.elements, elId);
    if (!ctx) return;
    const elem = ctx.element;
    const mode = elem.type === 'logo' ? 'logo' : elem.type === 'icon' ? 'icon' : 'image';
    openVisualMediaPicker({
      store,
      mode,
      title: `Replace ${ELEMENT_FRIENDLY_LABELS[elem.type] || 'Visual'}`,
      current: elem.props,
      onSelect: async (res) => {
        pushHistory();
        const p = elem.props;
        if (res.kind === 'upload' || res.kind === 'url') {
          p.src = res.src;
          p.mediaId = res.mediaId || '';
          p.brandIconSlug = '';
          p.shapeKey = '';
          if (res.alt && !p.alt) p.alt = res.alt;
          if (res.kind === 'upload') mediaItems = await store.getAll('media');
        } else if (res.kind === 'brand-icon') {
          p.brandIconSlug = res.brandIconSlug;
          p.brandIconColor = res.brandIconColor || '';
          if (elem.type === 'logo' && res.name) p.name = res.name;
          p.src = '';
          p.shapeKey = '';
        } else if (res.kind === 'studio-logo') {
          p.logoKey = res.logoKey;
          if (elem.type === 'logo' && res.name) p.name = res.name;
          p.brandIconSlug = '';
          p.src = '';
        } else if (res.kind === 'artwork') {
          p.artworkKey = res.artworkKey;
          p.src = '';
          p.shapeKey = '';
          p.brandIconSlug = '';
        } else if (res.kind === 'shape') {
          p.shapeKey = res.shapeKey;
          p.src = '';
          p.artworkKey = '';
          p.brandIconSlug = '';
        } else if (res.kind === 'general-icon') {
          p.generalIconName = res.generalIconName;
          p.brandIconSlug = '';
          p.src = '';
        } else if (res.kind === 'clear') {
          p.src = '';
          p.mediaId = '';
          p.brandIconSlug = '';
          p.shapeKey = '';
        }
        renderWorkspace();
      },
    });
  }

  // Reorder elements directly from canvas drag-and-drop
  function handleReorderElements(sourceId, targetId) {
    const srcCtx = findElementContext(state.draft.elements, sourceId);
    const dstCtx = findElementContext(state.draft.elements, targetId);
    if (!srcCtx || !dstCtx || srcCtx.element === dstCtx.element) return;
    pushHistory();
    const [moved] = srcCtx.list.splice(srcCtx.index, 1);
    const newDst = findElementContext(state.draft.elements, targetId);
    if (newDst) newDst.list.splice(newDst.index, 0, moved);
    else state.draft.elements.push(moved);
    state.selectedId = moved.id;
    renderWorkspace();
  }

  // Keyboard shortcuts (Ctrl/Cmd+Z undo, Ctrl/Cmd+Shift+Z redo, Ctrl/Cmd+S save)
  const onKeyDown = (e) => {
    if (!root.isConnected) {
      document.removeEventListener('keydown', onKeyDown);
      return;
    }
    const mod = e.metaKey || e.ctrlKey;
    if (!mod) return;
    if (e.key.toLowerCase() === 's') {
      e.preventDefault();
      handleSave();
    } else if (e.key.toLowerCase() === 'z' && !e.target.closest('input, textarea, [contenteditable="true"]')) {
      e.preventDefault();
      if (e.shiftKey) redo();
      else undo();
    }
  };
  document.addEventListener('keydown', onKeyDown);

  // Root layout nodes with collapsible & resizable left/right panels
  container.innerHTML = '';
  const root = el('div', { className: 'rs-studio' });
  const toolbar = el('div', { className: 'rs-studio-toolbar' });
  const body = el('div', { className: 'rs-studio-body rs-studio-body-v2' });
  const leftPanel = el('aside', { className: 'rs-studio-left' });
  const leftResizer = el('div', { className: 'rs-studio-resizer', title: 'Drag to resize left panel' });
  const centerPanel = el('section', { className: 'rs-studio-center' });
  const rightResizer = el('div', { className: 'rs-studio-resizer', title: 'Drag to resize inspector' });
  const rightPanel = el('aside', { className: 'rs-studio-right' });

  body.append(leftPanel, leftResizer, centerPanel, rightResizer, rightPanel);
  root.append(toolbar, body);
  container.appendChild(root);

  function applyPanelLayout() {
    root.classList.toggle('is-clean-preview', state.cleanPreview);
    const showLeft = !state.cleanPreview && !state.leftCollapsed;
    const showRight = !state.cleanPreview && !state.rightCollapsed;
    leftPanel.style.display = showLeft ? 'flex' : 'none';
    leftResizer.style.display = showLeft ? 'block' : 'none';
    rightPanel.style.display = showRight ? 'flex' : 'none';
    rightResizer.style.display = showRight ? 'block' : 'none';

    const cols = [];
    if (showLeft) cols.push(`${state.leftWidth}px`, '5px');
    cols.push('minmax(0, 1fr)');
    if (showRight) cols.push('5px', `${state.rightWidth}px`);
    body.style.gridTemplateColumns = cols.join(' ');
  }

  // Drag-to-resize panel splitters
  function wireSplitter(handle, side) {
    handle.addEventListener('mousedown', (e) => {
      e.preventDefault();
      const startX = e.clientX;
      const startW = side === 'left' ? state.leftWidth : state.rightWidth;
      handle.classList.add('is-dragging');
      const onMove = (ev) => {
        const dx = ev.clientX - startX;
        const next = side === 'left' ? startW + dx : startW - dx;
        if (side === 'left') state.leftWidth = Math.max(240, Math.min(440, next));
        else state.rightWidth = Math.max(260, Math.min(480, next));
        applyPanelLayout();
      };
      const onUp = () => {
        handle.classList.remove('is-dragging');
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
      };
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    });
  }
  wireSplitter(leftResizer, 'left');
  wireSplitter(rightResizer, 'right');

  let statusEl = null;

  function updateSaveIndicator() {
    if (!statusEl) return;
    statusEl.className = `rs-save-state is-${state.saveStatus}`;
    statusEl.textContent = state.saveStatus === 'saved'
      ? t('common.saved')
      : state.saveStatus === 'saving'
        ? t('common.saving')
        : t('common.unsaved');
  }

  function renderToolbar() {
    toolbar.innerHTML = '';
    const nameInput = el('input', {
      className: 'rs-studio-name-input',
      value: state.draft.name || '',
      placeholder: t('studio.componentName'),
      'aria-label': t('studio.componentName'),
      onInput: (e) => {
        state.draft.name = e.target.value;
        state.saveStatus = 'unsaved';
        app.activeComponent = deepClone(state.draft);
        updateSaveIndicator();
      },
    });

    statusEl = el('span', { className: `rs-save-state is-${state.saveStatus}` });
    updateSaveIndicator();

    // Visual vs Advanced Mode Switcher
    const modeSwitch = el('div', { className: 'rs-segmented rs-mode-switch', title: 'Switch between simple Visual Editor and full Advanced Editor' }, [
      el('button', {
        type: 'button',
        className: `rs-seg-btn${state.mode === 'visual' ? ' is-active' : ''}`,
        text: 'Visual Editor',
        onClick: () => {
          state.mode = 'visual';
          if (state.leftTab === 'layers') state.leftTab = 'resources';
          if (state.rightTab === 'disclosure' || state.rightTab === 'history') state.rightTab = 'element';
          renderWorkspace();
        },
      }),
      el('button', {
        type: 'button',
        className: `rs-seg-btn${state.mode === 'advanced' ? ' is-active' : ''}`,
        text: 'Advanced',
        onClick: () => {
          state.mode = 'advanced';
          state.leftTab = 'layers';
          renderWorkspace();
        },
      }),
    ]);

    const leftGroup = el('div', { className: 'rs-toolbar-group' }, [
      el('button', {
        type: 'button',
        className: 'rs-btn-icon',
        title: state.leftCollapsed ? 'Show left creative drawer' : 'Collapse left creative drawer',
        html: iconSvg(state.leftCollapsed ? 'chevron-right' : 'chevron-left', 15),
        onClick: () => { state.leftCollapsed = !state.leftCollapsed; applyPanelLayout(); renderToolbar(); },
      }),
      nameInput,
      statusEl,
    ]);

    const centerGroup = el('div', { className: 'rs-toolbar-group' }, [
      modeSwitch,
      el('div', { className: 'rs-segmented' }, [
        ['desktop', 'monitor', t('studio.desktop')],
        ['tablet', 'tablet', t('studio.tablet')],
        ['mobile', 'smartphone', t('studio.mobile')],
      ].map(([vp, ico, lbl]) => el('button', {
        type: 'button',
        className: `rs-seg-btn${state.viewport === vp ? ' is-active' : ''}`,
        title: lbl,
        html: iconSvg(ico, 14),
        onClick: () => { state.viewport = vp; renderToolbar(); renderCanvas(); },
      }))),
      el('button', {
        type: 'button',
        className: `rs-btn rs-btn-sm ${state.cleanPreview ? 'rs-btn-primary' : 'rs-btn-secondary'}`,
        html: `${iconSvg('eye', 14)}<span>${state.cleanPreview ? 'Back to Edit' : 'Preview'}</span>`,
        onClick: () => { state.cleanPreview = !state.cleanPreview; renderWorkspace(); },
      }),
    ]);

    const rightGroup = el('div', { className: 'rs-toolbar-group' }, [
      el('button', { type: 'button', className: 'rs-btn-icon', title: 'Undo (Ctrl+Z)', disabled: !state.undoStack.length, html: iconSvg('undo', 15), onClick: undo }),
      el('button', { type: 'button', className: 'rs-btn-icon', title: 'Redo (Ctrl+Shift+Z)', disabled: !state.redoStack.length, html: iconSvg('redo', 15), onClick: redo }),
      state.saveStatus === 'unsaved'
        ? el('button', { type: 'button', className: 'rs-btn rs-btn-ghost rs-btn-sm', text: 'Cancel', onClick: handleCancelRevert })
        : null,
      el('button', { type: 'button', className: 'rs-btn rs-btn-secondary rs-btn-sm', text: t('common.saveAs'), onClick: handleSaveAs }),
      el('button', {
        type: 'button',
        className: 'rs-btn rs-btn-primary rs-btn-sm',
        html: `${iconSvg('save', 14)}<span>${t('common.save')}</span>`,
        onClick: () => handleSave({ createVersion: true }),
      }),
      el('button', {
        type: 'button',
        className: 'rs-btn rs-btn-secondary rs-btn-sm',
        html: `${iconSvg('download', 14)}<span>${t('common.export')}</span>`,
        onClick: async () => {
          if (state.saveStatus === 'unsaved') await handleSave({ createVersion: true, silent: true });
          app.exportComponentId = state.draft.id;
          app.navigate('export');
        },
      }),
      el('button', {
        type: 'button',
        className: 'rs-btn-icon',
        title: state.rightCollapsed ? 'Show inspector panel' : 'Collapse inspector panel',
        html: iconSvg(state.rightCollapsed ? 'chevron-left' : 'chevron-right', 15),
        onClick: () => { state.rightCollapsed = !state.rightCollapsed; applyPanelLayout(); renderToolbar(); },
      }),
    ]);

    toolbar.append(leftGroup, centerGroup, rightGroup);
  }

  /**
   * LEFT CREATIVE DRAWER
   * Visual Mode: Resources | Insert | Templates | Commercial | Design
   * Advanced Mode adds: Layers (nested element structure tree)
   */
  function renderLeftPanel() {
    leftPanel.innerHTML = '';
    const tabs = state.mode === 'advanced'
      ? [
          ['layers', 'Layers'],
          ['resources', 'Resources'],
          ['templates', 'Templates'],
          ['commercial', 'Commercial'],
          ['design', 'Design'],
        ]
      : [
          ['resources', 'Resources'],
          ['insert', 'Insert'],
          ['templates', 'Templates'],
          ['commercial', 'Commercial'],
          ['design', 'Design'],
        ];

    const tabBar = el('div', { className: 'rs-panel-tabs rs-panel-tabs-5' }, tabs.map(([id, label]) => el('button', {
      type: 'button',
      className: `rs-panel-tab${state.leftTab === id ? ' is-active' : ''}`,
      text: label,
      onClick: () => { state.leftTab = id; renderLeftPanel(); },
    })));

    const scroll = el('div', { className: 'rs-panel-scroll' });

    if (state.leftTab === 'resources') {
      renderResourcesDrawer(scroll);
    } else if (state.leftTab === 'insert') {
      renderVisualInsertDrawer(scroll);
    } else if (state.leftTab === 'layers') {
      renderAdvancedLayersDrawer(scroll);
    } else if (state.leftTab === 'templates') {
      renderTemplatesDrawer(scroll);
    } else if (state.leftTab === 'commercial') {
      renderCommercialDrawer(scroll);
    } else if (state.leftTab === 'design') {
      renderVisualDesignControls(scroll);
    }

    leftPanel.append(tabBar, scroll);
  }

  function makeDraggableResourceTile(tile, payload) {
    tile.setAttribute('draggable', 'true');
    tile.addEventListener('dragstart', (e) => {
      try {
        e.dataTransfer.setData('application/x-rs-resource', JSON.stringify(payload));
        e.dataTransfer.effectAllowed = 'copy';
      } catch (_) { /* ignore */ }
    });
    return tile;
  }

  function renderResourcesDrawer(scroll) {
    const subTabs = [
      ['brands', 'Brands'],
      ['icons', 'Icons'],
      ['artwork', 'Art & Shapes'],
      ['uploads', 'Uploads'],
      ['saved', 'Saved'],
    ];
    scroll.appendChild(el('div', { className: 'rs-visual-chip-row', style: { marginBottom: '10px' } }, subTabs.map(([id, lbl]) => el('button', {
      type: 'button',
      className: `rs-visual-chip${state.resSubTab === id ? ' is-active' : ''}`,
      text: lbl,
      onClick: () => { state.resSubTab = id; state.resQuery = ''; renderLeftPanel(); },
    }))));

    scroll.appendChild(el('p', {
      className: 'rs-hint-text',
      text: 'Click or drag any visual directly onto the canvas.',
    }));

    if (state.resSubTab === 'brands') {
      const searchBox = el('input', {
        className: 'rs-input',
        type: 'search',
        value: state.resQuery,
        placeholder: 'Search 560+ brand logos...',
        style: { marginBottom: '6px' },
        onInput: (e) => { state.resQuery = e.target.value; renderBrandResults(); },
      });
      const catSel = el('select', {
        className: 'rs-select',
        style: { marginBottom: '10px' },
        onChange: (e) => { state.resBrandCat = e.target.value; renderBrandResults(); },
      }, BRAND_ICON_CATEGORIES.map((c) => el('option', { value: c, text: c, selected: state.resBrandCat === c })));
      const grid = el('div', { className: 'rs-res-lib-grid' });

      const renderBrandResults = () => {
        grid.innerHTML = '';
        const list = searchBrandIcons(state.resQuery, state.resBrandCat, 60);
        list.forEach((b) => {
          const favKey = `brand:${b.slug}`;
          const isFav = resourcePrefs.favorites.includes(favKey);
          const payload = {
            kind: 'brand-icon',
            slug: b.slug,
            label: b.title,
            hex: b.hex,
            recentMeta: { key: favKey, kind: 'brand-icon', label: b.title, slug: b.slug, hex: b.hex },
          };
          const tile = makeDraggableResourceTile(el('div', { className: 'rs-res-tile' }, [
            el('button', {
              type: 'button',
              className: 'rs-res-tile-main',
              title: `Insert ${b.title} logo`,
              onClick: () => insertResourcePayload(payload),
            }, [
              el('div', { html: renderBrandIconSvg(b.slug, { size: 24, boxed: true }) }),
              el('span', { text: b.title }),
            ]),
            el('button', {
              type: 'button',
              className: `rs-res-fav-btn${isFav ? ' is-fav' : ''}`,
              title: isFav ? 'Remove favorite' : 'Save favorite',
              html: iconSvg('star', 11),
              onClick: async (ev) => {
                ev.stopPropagation();
                resourcePrefs = await toggleResourceFavorite(store, favKey);
                renderBrandResults();
              },
            }),
          ]), payload);
          grid.appendChild(tile);
        });
      };
      renderBrandResults();
      scroll.append(searchBox, catSel, grid);
    } else if (state.resSubTab === 'icons') {
      const searchBox = el('input', {
        className: 'rs-input',
        type: 'search',
        value: state.resQuery,
        placeholder: 'Search 1,200+ icons...',
        style: { marginBottom: '6px' },
        onInput: (e) => { state.resQuery = e.target.value; renderIconResults(); },
      });
      const catSel = el('select', {
        className: 'rs-select',
        style: { marginBottom: '10px' },
        onChange: (e) => { state.resIconCat = e.target.value; renderIconResults(); },
      }, GENERAL_ICON_CATEGORIES.map((c) => el('option', { value: c, text: c, selected: state.resIconCat === c })));
      const grid = el('div', { className: 'rs-res-lib-grid' });

      const renderIconResults = () => {
        grid.innerHTML = '';
        const list = searchGeneralIcons(state.resQuery, state.resIconCat, 72);
        list.forEach((ic) => {
          const favKey = `icon:${ic.name}`;
          const isFav = resourcePrefs.favorites.includes(favKey);
          const payload = {
            kind: 'general-icon',
            name: ic.name,
            recentMeta: { key: favKey, kind: 'general-icon', label: ic.name, name: ic.name },
          };
          const tile = makeDraggableResourceTile(el('div', { className: 'rs-res-tile' }, [
            el('button', {
              type: 'button',
              className: 'rs-res-tile-main',
              title: `Insert ${ic.name} icon`,
              onClick: () => insertResourcePayload(payload),
            }, [
              el('div', { html: renderGeneralIconSvg(ic.name, { size: 20 }) }),
              el('span', { text: ic.name }),
            ]),
            el('button', {
              type: 'button',
              className: `rs-res-fav-btn${isFav ? ' is-fav' : ''}`,
              html: iconSvg('star', 11),
              onClick: async (ev) => {
                ev.stopPropagation();
                resourcePrefs = await toggleResourceFavorite(store, favKey);
                renderIconResults();
              },
            }),
          ]), payload);
          grid.appendChild(tile);
        });
      };
      renderIconResults();
      scroll.append(searchBox, catSel, grid);
    } else if (state.resSubTab === 'artwork') {
      scroll.appendChild(el('div', { className: 'rs-panel-section-title', text: 'Vector Illustrations (22)' }));
      const artGrid = el('div', { className: 'rs-res-art-grid' });
      Object.entries(ARTWORK_CATALOG).forEach(([key, meta]) => {
        const payload = {
          kind: 'artwork',
          artworkKey: key,
          recentMeta: { key: `art:${key}`, kind: 'artwork', label: meta.label, artworkKey: key },
        };
        artGrid.appendChild(makeDraggableResourceTile(el('button', {
          type: 'button',
          className: 'rs-res-art-tile',
          onClick: () => insertResourcePayload(payload),
        }, [
          el('div', { className: 'rs-res-art-preview', html: renderArtworkSvg(key) }),
          el('span', { text: meta.label }),
        ]), payload));
      });
      scroll.appendChild(artGrid);

      scroll.appendChild(el('div', { className: 'rs-panel-section-title', style: { marginTop: '14px' }, text: 'Decorative & Organic Shapes (18)' }));
      const shGrid = el('div', { className: 'rs-res-art-grid' });
      SHAPE_CATALOG.forEach((sh) => {
        const payload = {
          kind: 'shape',
          shapeKey: sh.id,
          recentMeta: { key: `shape:${sh.id}`, kind: 'shape', label: sh.label, shapeKey: sh.id },
        };
        shGrid.appendChild(makeDraggableResourceTile(el('button', {
          type: 'button',
          className: 'rs-res-art-tile',
          onClick: () => insertResourcePayload(payload),
        }, [
          el('div', { className: 'rs-res-art-preview', html: renderShapeSvg(sh.id) }),
          el('span', { text: sh.label }),
        ]), payload));
      });
      scroll.appendChild(shGrid);
    } else if (state.resSubTab === 'uploads') {
      const fileInp = el('input', {
        type: 'file',
        accept: 'image/*',
        style: { display: 'none' },
        onChange: async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          try {
            const saved = await saveUploadedFileToMedia(store, f);
            mediaItems = await store.getAll('media');
            showToast(`Uploaded "${saved.name}"`, 'success');
            insertResourcePayload({ kind: 'media', src: saved.dataUrl, mediaId: saved.id, label: saved.name });
          } catch (err) {
            showToast(err.message || 'Upload failed', 'error');
          }
        },
      });
      scroll.appendChild(el('div', { className: 'rs-field-stack', style: { marginBottom: '12px' } }, [
        fileInp,
        el('button', {
          type: 'button',
          className: 'rs-btn rs-btn-primary rs-btn-sm',
          html: `${iconSvg('upload', 14)}<span>Upload Image from Computer</span>`,
          onClick: () => fileInp.click(),
        }),
      ]));

      if (!mediaItems.length) {
        scroll.appendChild(el('p', { className: 'rs-hint-text', text: 'Your uploaded images and logos will appear here for one-click reuse across components.' }));
      } else {
        const grid = el('div', { className: 'rs-res-art-grid' });
        mediaItems.forEach((m) => {
          const payload = { kind: 'media', src: m.dataUrl, mediaId: m.id, label: m.name };
          grid.appendChild(makeDraggableResourceTile(el('button', {
            type: 'button',
            className: 'rs-res-art-tile',
            onClick: () => insertResourcePayload(payload),
          }, [
            el('img', { src: m.dataUrl, alt: m.name, className: 'rs-res-upload-img' }),
            el('span', { text: m.name }),
          ]), payload));
        });
        scroll.appendChild(grid);
      }
    } else if (state.resSubTab === 'saved') {
      scroll.appendChild(el('div', { className: 'rs-panel-section-title', text: `Saved Reusable Elements (${savedElements.length})` }));
      if (!savedElements.length) {
        scroll.appendChild(el('p', { className: 'rs-hint-text', text: 'Select any element on the canvas and click "Save Block" in the floating toolbar to build your personal reusable kit.' }));
      } else {
        const list = el('div', { className: 'rs-mini-list', style: { marginBottom: '14px' } });
        savedElements.forEach((sv) => {
          list.appendChild(el('div', { className: 'rs-mini-card' }, [
            el('div', { className: 'rs-row-actions', style: { justifyContent: 'space-between' } }, [
              el('div', {}, [
                el('div', { className: 'rs-mini-card-title', text: sv.name }),
                el('div', { className: 'rs-mini-card-meta', text: ELEMENT_FRIENDLY_LABELS[sv.type] || sv.type }),
              ]),
              el('div', { className: 'rs-row-actions' }, [
                el('button', {
                  type: 'button',
                  className: 'rs-btn rs-btn-secondary rs-btn-xs',
                  text: 'Insert',
                  onClick: () => insertResourcePayload({ kind: 'saved-element', element: sv.element }),
                }),
                el('button', {
                  type: 'button',
                  className: 'rs-mini-icon is-danger',
                  html: iconSvg('trash', 12),
                  onClick: async () => {
                    savedElements = await deleteSavedDesignElement(store, sv.id);
                    renderLeftPanel();
                  },
                }),
              ]),
            ]),
          ]));
        });
        scroll.appendChild(list);
      }

      if (resourcePrefs.recents.length) {
        scroll.appendChild(el('div', { className: 'rs-panel-section-title', text: 'Recently Used Visuals' }));
        const recGrid = el('div', { className: 'rs-res-lib-grid', style: { marginBottom: '14px' } });
        resourcePrefs.recents.slice(0, 12).forEach((r) => {
          const thumbHtml = r.kind === 'brand-icon'
            ? renderBrandIconSvg(r.slug, { size: 22, boxed: true })
            : r.kind === 'general-icon'
              ? renderGeneralIconSvg(r.name, { size: 20 })
              : r.kind === 'artwork'
                ? renderArtworkSvg(r.artworkKey)
                : r.kind === 'shape'
                  ? renderShapeSvg(r.shapeKey)
                  : iconSvg('sparkles', 18);
          recGrid.appendChild(el('button', {
            type: 'button',
            className: 'rs-res-tile rs-res-tile-main',
            onClick: () => insertResourcePayload(r),
          }, [
            el('div', { style: { width: '28px', height: '24px', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }, html: thumbHtml }),
            el('span', { text: r.label || r.key }),
          ]));
        });
        scroll.appendChild(recGrid);
      }

      // License & Attribution Info Button
      scroll.appendChild(el('button', {
        type: 'button',
        className: 'rs-btn rs-btn-ghost rs-btn-xs',
        text: 'Bundled Resource Licenses & Attribution',
        onClick: () => {
          openModal({
            title: 'Bundled Visual Resource Licenses',
            subtitle: 'All visual assets are bundled locally with zero external CDN dependencies.',
            body: el('div', { className: 'rs-mini-list' }, RESOURCE_LICENSES.map((lic) => el('div', { className: 'rs-mini-card' }, [
              el('div', { className: 'rs-mini-card-title', text: `${lic.name} — ${lic.license}` }),
              el('div', { className: 'rs-mini-card-meta', text: lic.count }),
              el('p', { className: 'rs-hint-text', style: { margin: '4px 0 0 0' }, text: lic.note }),
            ]))),
            showSave: false,
            cancelLabel: 'Close',
          });
        },
      }));
    }
  }

  function renderVisualInsertDrawer(scroll) {
    scroll.appendChild(el('div', { className: 'rs-panel-section-title', text: 'Ready-to-Use Commercial Blocks' }));
    const comGrid = el('div', { className: 'rs-insert-grid', style: { marginBottom: '14px' } });
    COMMERCIAL_ELEMENT_PRESETS.forEach((pre) => {
      const payload = { kind: 'preset-element', element: pre.element };
      comGrid.appendChild(makeDraggableResourceTile(el('button', {
        type: 'button',
        className: 'rs-insert-card',
        onClick: () => insertResourcePayload(payload),
      }, [
        el('div', { className: 'rs-insert-card-title', text: pre.label }),
        el('div', { className: 'rs-insert-card-desc', text: pre.desc }),
      ]), payload));
    });
    scroll.appendChild(comGrid);

    scroll.appendChild(el('div', { className: 'rs-panel-section-title', text: 'Labels & Badges' }));
    const badgeRow = el('div', { className: 'rs-visual-chip-row', style: { marginBottom: '14px' } });
    BADGE_PRESETS.forEach((bp) => {
      badgeRow.appendChild(el('button', {
        type: 'button',
        className: 'rs-visual-chip',
        text: bp.label,
        onClick: () => insertElement(createElement('badge', { props: deepClone(bp.props) })),
      }));
    });
    scroll.appendChild(badgeRow);

    scroll.appendChild(el('div', { className: 'rs-panel-section-title', text: 'All Content Elements' }));
    const simpleTypes = ELEMENT_TYPES.filter((et) => et.type !== 'group' || state.mode === 'advanced');
    scroll.appendChild(el('div', { className: 'rs-element-palette' }, simpleTypes.map((et) => el('button', {
      type: 'button',
      className: 'rs-palette-btn',
      text: `+ ${ELEMENT_FRIENDLY_LABELS[et.type] || et.label}`,
      onClick: () => insertElement(createElement(et.type)),
    }))));
  }

  function renderAdvancedLayersDrawer(scroll) {
    scroll.appendChild(el('div', { className: 'rs-panel-section-title', text: t('studio.layers') }));
    const layerList = el('div', { className: 'rs-layer-list' });

    const renderLayerNodes = (list, depth = 0) => {
      (list || []).forEach((elem, idx) => {
        const isSel = elem.id === state.selectedId;
        const row = el('div', {
          className: `rs-layer-row${isSel ? ' is-selected' : ''}${elem.visible === false ? ' is-hidden' : ''}`,
          style: { paddingLeft: `${10 + depth * 16}px` },
          draggable: true,
          onClick: () => { state.selectedId = elem.id; state.selectedCardIdx = 0; renderWorkspace(); },
        }, [
          el('span', { className: 'rs-layer-grip', html: iconSvg('grip', 13) }),
          el('span', { className: 'rs-layer-label', text: ELEMENT_FRIENDLY_LABELS[elem.type] || elem.type }),
          el('div', { className: 'rs-layer-actions' }, [
            el('button', {
              type: 'button',
              className: 'rs-mini-icon',
              title: elem.visible === false ? 'Show' : 'Hide',
              html: iconSvg(elem.visible === false ? 'eye-off' : 'eye', 12),
              onClick: (ev) => { ev.stopPropagation(); pushHistory(); elem.visible = elem.visible === false; renderWorkspace(); },
            }),
            el('button', {
              type: 'button',
              className: 'rs-mini-icon',
              title: 'Duplicate',
              html: iconSvg('copy', 12),
              onClick: (ev) => {
                ev.stopPropagation();
                pushHistory();
                const cp = deepClone(elem);
                cp.id = uid('el');
                list.splice(idx + 1, 0, cp);
                state.selectedId = cp.id;
                renderWorkspace();
              },
            }),
            el('button', {
              type: 'button',
              className: 'rs-mini-icon is-danger',
              title: 'Remove',
              html: iconSvg('trash', 12),
              onClick: (ev) => {
                ev.stopPropagation();
                pushHistory();
                list.splice(idx, 1);
                if (state.selectedId === elem.id) state.selectedId = state.draft.elements[0]?.id || null;
                renderWorkspace();
              },
            }),
          ]),
        ]);

        row.addEventListener('dragstart', () => { state.dragLayerId = elem.id; });
        row.addEventListener('dragover', (ev) => { ev.preventDefault(); row.classList.add('is-drag-over'); });
        row.addEventListener('dragleave', () => row.classList.remove('is-drag-over'));
        row.addEventListener('drop', (ev) => {
          ev.preventDefault();
          row.classList.remove('is-drag-over');
          if (state.dragLayerId && state.dragLayerId !== elem.id) handleReorderElements(state.dragLayerId, elem.id);
          state.dragLayerId = null;
        });

        layerList.appendChild(row);
        if (Array.isArray(elem.children)) renderLayerNodes(elem.children, depth + 1);
      });
    };

    renderLayerNodes(state.draft.elements);
    scroll.appendChild(layerList);

    scroll.appendChild(el('div', { className: 'rs-panel-section-title', style: { marginTop: '14px' }, text: 'Add Element or Nested Group' }));
    scroll.appendChild(el('div', { className: 'rs-element-palette' }, ELEMENT_TYPES.map((et) => el('button', {
      type: 'button',
      className: 'rs-palette-btn',
      text: `+ ${et.label}`,
      onClick: () => insertElement(createElement(et.type)),
    }))));
  }

  function renderTemplatesDrawer(scroll) {
    const searchInp = el('input', {
      className: 'rs-input',
      type: 'search',
      value: state.tplQuery,
      placeholder: `Search ${allTemplates.length} templates...`,
      onInput: (e) => { state.tplQuery = e.target.value; renderTplMatches(); },
    });
    const listHost = el('div', { className: 'rs-mini-list', style: { marginTop: '10px' } });
    const renderTplMatches = () => {
      listHost.innerHTML = '';
      const matches = searchTemplates(allTemplates, { query: state.tplQuery }).slice(0, 32);
      matches.forEach((tpl) => {
        const col = DESIGN_COLLECTIONS[tpl.styleId];
        listHost.appendChild(el('div', { className: 'rs-mini-card' }, [
          el('div', { className: 'rs-mini-card-title', text: tpl.name }),
          el('div', { className: 'rs-mini-card-meta', text: `${col?.label || tpl.styleId} · ${tpl.category}${tpl.featured ? ' · Flagship' : ''}` }),
          el('button', {
            type: 'button',
            className: 'rs-btn rs-btn-secondary rs-btn-xs',
            text: 'Use Template',
            onClick: () => {
              pushHistory();
              const inst = instantiateTemplate(tpl);
              inst.id = state.draft.id;
              state.draft = inst;
              state.selectedId = inst.elements[0]?.id || null;
              state.selectedCardIdx = 0;
              showToast(`Loaded "${tpl.name}"`, 'success');
              renderWorkspace();
            },
          }),
        ]));
      });
    };
    renderTplMatches();
    scroll.append(searchInp, listHost);
  }

  function renderCommercialDrawer(scroll) {
    // Linked vs Copy toggle
    scroll.appendChild(el('div', { className: 'rs-field', style: { marginBottom: '10px' } }, [
      el('span', { text: 'Connection Mode' }),
      el('div', { className: 'rs-segmented', style: { width: '100%' } }, [
        ['linked', 'Linked Record'],
        ['independent', 'Independent Copy'],
      ].map(([m, lbl]) => el('button', {
        type: 'button',
        className: `rs-seg-btn${state.contentMode === m ? ' is-active' : ''}`,
        style: { flex: '1' },
        text: lbl,
        onClick: () => { state.contentMode = m; renderLeftPanel(); },
      }))),
    ]));

    if (state.draft.contentSource?.recordName) {
      scroll.appendChild(el('div', {
        className: 'rs-linked-hint',
        style: { marginBottom: '10px' },
        text: `Active source: ${state.draft.contentSource.recordName} (${state.draft.contentSource.mode === 'linked' ? 'Linked' : 'Independent Copy'}) — any field can still be overridden directly.`,
      }));
    }

    const subTabs = [
      ['products', `Products (${products.length})`],
      ['partners', `Partners (${partners.length})`],
      ['offers', `Offers (${offers.length})`],
      ['links', `Links (${links.length})`],
      ['collections', `Collections (${collections.length})`],
    ];
    scroll.appendChild(el('div', { className: 'rs-visual-chip-row', style: { marginBottom: '10px' } }, subTabs.map(([id, lbl]) => el('button', {
      type: 'button',
      className: `rs-visual-chip${state.commercialTab === id ? ' is-active' : ''}`,
      text: lbl,
      onClick: () => { state.commercialTab = id; renderLeftPanel(); },
    }))));

    // Inline Create button right inside editor!
    if (state.commercialTab !== 'collections') {
      const singularMap = { products: 'product', partners: 'partner', offers: 'offer', links: 'link' };
      const labelMap = { products: 'New Product / Service', partners: 'New Partner Program', offers: 'New Offer / Deal', links: 'New Commercial Link' };
      scroll.appendChild(el('button', {
        type: 'button',
        className: 'rs-btn rs-btn-primary rs-btn-xs',
        style: { width: '100%', marginBottom: '10px' },
        html: `${iconSvg('plus', 13)}<span>Create ${labelMap[state.commercialTab]}</span>`,
        onClick: () => openInlineCreateRecordModal({
          store,
          type: singularMap[state.commercialTab],
          onCreated: async (rec) => {
            [partners, products, offers, links] = await Promise.all([
              store.getAll('partners'),
              store.getAll('products'),
              store.getAll('offers'),
              store.getAll('links'),
            ]);
            pushHistory();
            if (state.commercialTab === 'products') applyProductToComponent(state.draft, rec, state.contentMode);
            else applyCommercialRecordToComponent(state.draft, { type: singularMap[state.commercialTab], record: rec, mode: state.contentMode });
            renderWorkspace();
          },
        }),
      }));
    }

    const list = el('div', { className: 'rs-mini-list' });
    const records = state.commercialTab === 'products' ? products
      : state.commercialTab === 'partners' ? partners
      : state.commercialTab === 'offers' ? offers
      : state.commercialTab === 'links' ? links
      : collections;

    if (!records.length) {
      scroll.appendChild(el('p', { className: 'rs-hint-text', text: `No ${state.commercialTab} saved yet. Create one right above without leaving your component.` }));
    } else {
      records.forEach((rec) => {
        list.appendChild(el('div', { className: 'rs-mini-card' }, [
          el('div', { className: 'rs-mini-card-title', text: rec.name }),
          el('div', { className: 'rs-mini-card-meta', text: rec.price ? `${rec.price} ${rec.currency || ''}` : (rec.finalUrl || rec.websiteUrl || rec.discountLabel || `${(rec.productIds || []).length} items`) }),
          el('button', {
            type: 'button',
            className: 'rs-btn rs-btn-secondary rs-btn-xs',
            text: `Apply (${state.contentMode === 'linked' ? 'Linked' : 'Copy'})`,
            onClick: () => {
              pushHistory();
              if (state.commercialTab === 'products') {
                applyProductToComponent(state.draft, rec, state.contentMode);
              } else if (state.commercialTab === 'collections') {
                applyCollectionToComponent(state.draft, rec, products, state.contentMode);
              } else {
                const tMap = { partners: 'partner', offers: 'offer', links: 'link' };
                applyCommercialRecordToComponent(state.draft, { type: tMap[state.commercialTab], record: rec, mode: state.contentMode });
              }
              showToast(`Applied "${rec.name}"`, 'success');
              renderWorkspace();
            },
          }),
        ]));
      });
      scroll.appendChild(list);
    }
  }

  /**
   * VISUAL DESIGN CONTROLS (shared cleanly by Left Design tab and Right Design tab)
   */
  function renderVisualDesignControls(host) {
    const d = state.draft.design;
    const stack = el('div', { className: 'rs-field-stack' });

    // 1. Visual Color Palettes (16 curated visual swatches)
    stack.appendChild(el('div', { className: 'rs-panel-section-title', text: 'Color Palettes' }));
    stack.appendChild(el('div', { className: 'rs-palette-grid' }, COLOR_PALETTES.map((pal) => el('button', {
      type: 'button',
      className: `rs-palette-card${d.background === pal.background && d.accent === pal.accent ? ' is-active' : ''}`,
      title: pal.label,
      onClick: () => {
        pushHistory();
        Object.assign(d, {
          background: pal.background,
          surface: pal.surface,
          text: pal.text,
          muted: pal.muted,
          accent: pal.accent,
          accentText: pal.accentText,
          accentSecondary: pal.accentSecondary,
          borderColor: pal.border,
          gradient: '',
        });
        renderWorkspace();
      },
    }, [
      el('div', { className: 'rs-palette-swatches' }, [
        el('span', { style: { background: pal.background } }),
        el('span', { style: { background: pal.accent } }),
        el('span', { style: { background: pal.accentSecondary } }),
      ]),
      el('span', { className: 'rs-palette-name', text: pal.label }),
    ]))));

    // 2. Visual Typography Pairings
    stack.appendChild(el('div', { className: 'rs-panel-section-title', style: { marginTop: '6px' }, text: 'Typography Combinations' }));
    stack.appendChild(el('div', { className: 'rs-font-grid' }, FONT_COMBINATIONS.map((fc) => el('button', {
      type: 'button',
      className: `rs-font-card${d.headingFont === fc.headingFont ? ' is-active' : ''}`,
      onClick: () => {
        pushHistory();
        d.headingFont = fc.headingFont;
        d.bodyFont = fc.bodyFont;
        renderWorkspace();
      },
    }, [
      el('span', { className: 'rs-font-sample', style: { fontFamily: fc.headingFont }, text: fc.sample }),
      el('div', {}, [
        el('div', { className: 'rs-font-label', text: fc.label }),
        el('div', { className: 'rs-font-tag', text: fc.tag }),
      ]),
    ]))));

    // 3. Visual Layout Variants
    stack.appendChild(el('div', { className: 'rs-panel-section-title', style: { marginTop: '6px' }, text: 'Layout & Alignment' }));
    stack.appendChild(el('div', { className: 'rs-visual-chip-row' }, [
      ['stack', 'Vertical'],
      ['asymmetric-left', 'Split 60/40'],
      ['asymmetric-right', 'Split 40/60'],
      ['split', 'Split 50/50'],
      ['horizontal', 'Banner Row'],
      ['grid', 'Multi-Col'],
      ['bento', 'Bento'],
    ].map(([val, lbl]) => el('button', {
      type: 'button',
      className: `rs-visual-chip${(d.layout || 'stack') === val ? ' is-active' : ''}`,
      text: lbl,
      onClick: () => { pushHistory(); d.layout = val; renderWorkspace(); },
    }))));

    stack.appendChild(el('div', { className: 'rs-visual-chip-row' }, [
      ['left', 'Align Left'],
      ['center', 'Align Center'],
      ['right', 'Align Right'],
    ].map(([val, lbl]) => el('button', {
      type: 'button',
      className: `rs-visual-chip${(d.align || 'left') === val ? ' is-active' : ''}`,
      text: lbl,
      onClick: () => { pushHistory(); d.align = val; renderWorkspace(); },
    }))));

    // 4. Background Image Upload + Patterns
    stack.appendChild(el('div', { className: 'rs-panel-section-title', style: { marginTop: '6px' }, text: 'Background & Patterns' }));
    stack.appendChild(el('div', { className: 'rs-row-actions' }, [
      el('button', {
        type: 'button',
        className: 'rs-btn rs-btn-secondary rs-btn-xs',
        style: { flex: '1' },
        html: `${iconSvg('image', 13)}<span>${d.backgroundImage ? 'Change Background Image' : 'Upload Background Image'}</span>`,
        onClick: () => openVisualMediaPicker({
          store,
          mode: 'background',
          title: 'Choose Component Background Image',
          current: { src: d.backgroundImage },
          onSelect: async (res) => {
            pushHistory();
            if (res.kind === 'upload' || res.kind === 'url') {
              d.backgroundImage = res.src;
              if (!d.backgroundOverlay) d.backgroundOverlay = 0.25;
              if (res.kind === 'upload') mediaItems = await store.getAll('media');
            } else if (res.kind === 'clear') {
              d.backgroundImage = '';
              d.backgroundOverlay = 0;
            }
            renderWorkspace();
          },
        }),
      }),
      d.backgroundImage
        ? el('button', {
            type: 'button',
            className: 'rs-btn rs-btn-ghost rs-btn-xs',
            text: 'Clear',
            onClick: () => { pushHistory(); d.backgroundImage = ''; d.backgroundOverlay = 0; renderWorkspace(); },
          })
        : null,
    ]));

    if (d.backgroundImage) {
      stack.appendChild(el('label', { className: 'rs-field' }, [
        el('span', { text: `Readability Overlay (${Math.round((Number(d.backgroundOverlay) || 0) * 100)}%)` }),
        el('input', {
          type: 'range',
          min: '0',
          max: '0.75',
          step: '0.05',
          value: String(d.backgroundOverlay || 0),
          onInput: (e) => { pushHistory(); d.backgroundOverlay = Number(e.target.value); renderCanvas(); },
        }),
      ]));
    }

    stack.appendChild(el('div', { className: 'rs-pattern-grid' }, PATTERN_CATALOG.map((pat) => el('button', {
      type: 'button',
      className: `rs-pattern-card${(d.bgGraphic || 'none') === pat.id ? ' is-active' : ''}`,
      title: pat.label,
      onClick: () => { pushHistory(); d.bgGraphic = pat.id; renderWorkspace(); },
    }, [
      el('div', { className: 'rs-pattern-swatch', style: pat.preview }),
      el('span', { text: pat.label }),
    ]))));

    // 5. Button Style Visual Cards
    stack.appendChild(el('div', { className: 'rs-panel-section-title', style: { marginTop: '6px' }, text: 'Button Style' }));
    stack.appendChild(el('div', { className: 'rs-visual-chip-row' }, [
      ['pill', 'Pill'],
      ['rounded', 'Rounded'],
      ['sharp', 'Sharp'],
    ].map(([shape, lbl]) => el('button', {
      type: 'button',
      className: `rs-visual-chip${(d.buttonShape || 'rounded') === shape ? ' is-active' : ''}`,
      text: lbl,
      onClick: () => { pushHistory(); d.buttonShape = shape; d.buttonRadius = shape === 'pill' ? 999 : shape === 'sharp' ? 2 : 10; renderWorkspace(); },
    }))));

    // 6. Spacing, Corner Radius, Border & Shadow Sliders
    stack.appendChild(el('div', { className: 'rs-panel-section-title', style: { marginTop: '6px' }, text: 'Spacing, Corners & Frame' }));
    stack.appendChild(el('div', { className: 'rs-field-row-2' }, [
      el('label', { className: 'rs-field' }, [
        el('span', { text: `Padding (${d.padding ?? 24}px)` }),
        el('input', { type: 'range', min: '8', max: '56', value: String(d.padding ?? 24), onInput: (e) => { pushHistory(); d.padding = Number(e.target.value); renderCanvas(); } }),
      ]),
      el('label', { className: 'rs-field' }, [
        el('span', { text: `Corners (${d.borderRadius ?? 12}px)` }),
        el('input', { type: 'range', min: '0', max: '36', value: String(d.borderRadius ?? 12), onInput: (e) => { pushHistory(); d.borderRadius = Number(e.target.value); renderCanvas(); } }),
      ]),
    ]));
    stack.appendChild(el('div', { className: 'rs-field-row-2' }, [
      el('label', { className: 'rs-field' }, [
        el('span', { text: `Item Gap (${d.gap ?? 16}px)` }),
        el('input', { type: 'range', min: '6', max: '40', value: String(d.gap ?? 16), onInput: (e) => { pushHistory(); d.gap = Number(e.target.value); renderCanvas(); } }),
      ]),
      el('label', { className: 'rs-field' }, [
        el('span', { text: `Max Width (${d.maxWidth ?? 920}px)` }),
        el('input', { type: 'range', min: '320', max: '1240', step: '20', value: String(d.maxWidth ?? 920), onInput: (e) => { pushHistory(); d.maxWidth = Number(e.target.value); renderCanvas(); } }),
      ]),
    ]));

    stack.appendChild(el('div', { className: 'rs-visual-chip-row' }, [
      ['solid', 'Clean Border'],
      ['brutalist', 'Brutalist Frame'],
      ['editorial-rules', 'Editorial Rules'],
      ['double', 'Double Frame'],
      ['none', 'Borderless'],
    ].map(([bt, lbl]) => el('button', {
      type: 'button',
      className: `rs-visual-chip${(d.borderTreatment || 'solid') === bt ? ' is-active' : ''}`,
      text: lbl,
      onClick: () => { pushHistory(); d.borderTreatment = bt; renderWorkspace(); },
    }))));

    // 7. One-Click 20 Design Collections
    stack.appendChild(el('div', { className: 'rs-panel-section-title', style: { marginTop: '6px' }, text: '20 Design Collections (One-Click)' }));
    stack.appendChild(el('div', { className: 'rs-palette-grid' }, getVisualStyleList().map((st) => el('button', {
      type: 'button',
      className: `rs-palette-card${d.styleId === st.id ? ' is-active' : ''}`,
      title: st.tagline || st.label,
      onClick: () => {
        pushHistory();
        const nextD = defaultDesignForStyle(st.id);
        state.draft.design = { ...nextD, layout: d.layout, columns: d.columns, maxWidth: d.maxWidth, align: d.align };
        renderWorkspace();
      },
    }, [
      el('div', { className: 'rs-palette-swatches' }, [
        el('span', { style: { background: st.background } }),
        el('span', { style: { background: st.accent } }),
        el('span', { style: { background: st.accentSecondary || st.borderColor } }),
      ]),
      el('span', { className: 'rs-palette-name', text: st.label }),
    ]))));

    // 8. Brand Presets
    if (brands.length) {
      stack.appendChild(el('div', { className: 'rs-panel-section-title', style: { marginTop: '6px' }, text: 'Saved Brand Presets' }));
      const bList = el('div', { className: 'rs-mini-list' });
      brands.forEach((bp) => {
        bList.appendChild(el('div', { className: 'rs-mini-card' }, [
          el('div', { className: 'rs-row-actions', style: { justifyContent: 'space-between' } }, [
            el('div', {}, [
              el('div', { className: 'rs-mini-card-title', text: bp.name }),
              el('div', { className: 'rs-swatch-row', style: { marginTop: '4px' } }, [
                el('span', { className: 'rs-swatch', style: { background: bp.colors?.background || '#fff' } }),
                el('span', { className: 'rs-swatch', style: { background: bp.colors?.accent || '#111' } }),
              ]),
            ]),
            el('button', {
              type: 'button',
              className: 'rs-btn rs-btn-secondary rs-btn-xs',
              text: 'Apply',
              onClick: () => {
                pushHistory();
                applyBrandPresetToComponent(state.draft, bp);
                showToast(`Applied "${bp.name}"`, 'success');
                renderWorkspace();
              },
            }),
          ]),
        ]));
      });
      stack.appendChild(bList);
    }

    host.appendChild(stack);
  }

  /**
   * CENTER DIRECT VISUAL EDITING CANVAS
   * Includes: Contextual Floating Toolbar, Direct Double-Click Text Editing,
   * Visual Resizing Handle, Drag-and-Drop Reordering, and Whiteboard-style Quick Insert Dock.
   */
  function renderCanvas() {
    centerPanel.innerHTML = '';
    const vpWidth = state.viewport === 'mobile' ? '390px' : state.viewport === 'tablet' ? '768px' : '100%';
    const selCtx = state.selectedId ? findElementContext(state.draft.elements, state.selectedId) : null;

    const metaBar = el('div', { className: 'rs-canvas-meta' }, [
      el('span', {
        text: state.cleanPreview
          ? `Distraction-Free Preview (${state.viewport})`
          : 'Double-click any text to edit inline · Click cards or images to edit · Drag to reorder',
      }),
      el('div', { className: 'rs-row-actions' }, [
        !state.cleanPreview
          ? el('button', {
              type: 'button',
              className: 'rs-btn rs-btn-ghost rs-btn-xs',
              text: state.showQuickDock ? 'Hide Insert Dock' : 'Show Insert Dock',
              onClick: () => { state.showQuickDock = !state.showQuickDock; renderCanvas(); },
            })
          : null,
        el('span', { text: `${state.draft.design?.maxWidth || 920}px` }),
      ]),
    ]);

    const stage = el('div', { className: 'rs-canvas-stage' });
    const canvasStack = el('div', { className: 'rs-canvas-stack', style: { maxWidth: vpWidth } });

    // Contextual Floating Action Toolbar above the active component / selected element
    if (!state.cleanPreview && selCtx) {
      const elem = selCtx.element;
      const isVisualEl = ['image', 'artwork', 'logo', 'icon'].includes(elem.type);
      const isActionEl = ['button', 'link'].includes(elem.type);

      const floatBar = el('div', { className: 'rs-floating-bar' }, [
        el('span', { className: 'rs-floating-label', text: ELEMENT_FRIENDLY_LABELS[elem.type] || elem.type }),
        isVisualEl
          ? el('button', {
              type: 'button',
              className: 'rs-btn rs-btn-primary rs-btn-xs',
              html: `${iconSvg('upload', 12)}<span>Replace Visual</span>`,
              onClick: () => openVisualReplaceForElement(elem.id),
            })
          : null,
        isActionEl
          ? el('button', {
              type: 'button',
              className: 'rs-btn rs-btn-secondary rs-btn-xs',
              html: `${iconSvg('link', 12)}<span>Edit Link</span>`,
              onClick: () => {
                state.rightCollapsed = false;
                state.rightTab = 'element';
                applyPanelLayout();
                renderRightPanel();
              },
            })
          : null,
        el('button', {
          type: 'button',
          className: 'rs-mini-icon',
          title: 'Move up',
          disabled: selCtx.index === 0,
          html: iconSvg('arrow-up', 13),
          onClick: () => {
            if (selCtx.index <= 0) return;
            pushHistory();
            const [m] = selCtx.list.splice(selCtx.index, 1);
            selCtx.list.splice(selCtx.index - 1, 0, m);
            renderWorkspace();
          },
        }),
        el('button', {
          type: 'button',
          className: 'rs-mini-icon',
          title: 'Move down',
          disabled: selCtx.index >= selCtx.list.length - 1,
          html: iconSvg('arrow-down', 13),
          onClick: () => {
            if (selCtx.index >= selCtx.list.length - 1) return;
            pushHistory();
            const [m] = selCtx.list.splice(selCtx.index, 1);
            selCtx.list.splice(selCtx.index + 1, 0, m);
            renderWorkspace();
          },
        }),
        el('button', {
          type: 'button',
          className: 'rs-mini-icon',
          title: 'Duplicate element',
          html: iconSvg('copy', 13),
          onClick: () => {
            pushHistory();
            const cp = deepClone(elem);
            cp.id = uid('el');
            selCtx.list.splice(selCtx.index + 1, 0, cp);
            state.selectedId = cp.id;
            renderWorkspace();
          },
        }),
        el('button', {
          type: 'button',
          className: 'rs-btn rs-btn-ghost rs-btn-xs',
          title: 'Save this element as a reusable personal design block',
          text: 'Save Block',
          onClick: () => handleSaveSelectedElementAsReusable(elem),
        }),
        el('button', {
          type: 'button',
          className: 'rs-mini-icon is-danger',
          title: 'Delete element',
          html: iconSvg('trash', 13),
          onClick: () => {
            pushHistory();
            selCtx.list.splice(selCtx.index, 1);
            state.selectedId = state.draft.elements[0]?.id || null;
            renderWorkspace();
          },
        }),
      ]);
      canvasStack.appendChild(floatBar);
    }

    const viewportBox = el('div', {
      className: `rs-canvas-viewport is-${state.viewport}`,
      style: { position: 'relative' },
    });

    const mountTarget = el('div');
    viewportBox.appendChild(mountTarget);

    // Visual responsive width resizer handle on right edge of canvas (Desktop mode)
    if (!state.cleanPreview && state.viewport === 'desktop') {
      const widthHandle = el('div', {
        className: 'rs-width-resize-handle',
        title: 'Drag horizontally to resize component max-width',
      });
      widthHandle.addEventListener('mousedown', (e) => {
        e.preventDefault();
        const startX = e.clientX;
        const startW = Number(state.draft.design?.maxWidth) || 920;
        const onMove = (ev) => {
          const nextW = Math.max(320, Math.min(1240, Math.round((startW + (ev.clientX - startX) * 1.5) / 10) * 10));
          state.draft.design.maxWidth = nextW;
          renderCanvas();
        };
        const onUp = () => {
          pushHistory();
          window.removeEventListener('mousemove', onMove);
          window.removeEventListener('mouseup', onUp);
          renderRightPanel();
        };
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
      });
      viewportBox.appendChild(widthHandle);
    }

    mountComponentPreview(mountTarget, state.draft, {
      scope: 'rsx-studio-live',
      selectable: !state.cleanPreview,
      selectedId: state.selectedId,
      selectedCardIdx: state.selectedCardIdx,
      onSelectElement: (id) => {
        state.selectedId = id;
        state.selectedCardIdx = 0;
        state.rightTab = 'element';
        renderCanvas();
        renderRightPanel();
        if (state.mode === 'advanced' && state.leftTab === 'layers') renderLeftPanel();
      },
      onSelectCard: (elId, idx) => {
        state.selectedId = elId;
        state.selectedCardIdx = idx;
        state.rightTab = 'element';
        renderCanvas();
        renderRightPanel();
      },
      onInlineEdit: handleInlineTextEdit,
      onDoubleClickVisual: openVisualReplaceForElement,
      onReorderElements: handleReorderElements,
      onDropResource: insertResourcePayload,
    });

    canvasStack.appendChild(viewportBox);
    stage.appendChild(canvasStack);
    centerPanel.append(metaBar, stage);

    // Whiteboard Studio-inspired Floating Quick Insert Dock at bottom of canvas
    if (!state.cleanPreview && state.showQuickDock) {
      const dockItems = [
        ['heading', 'type', 'Heading'],
        ['description', 'align-left', 'Text'],
        ['image', 'image', 'Image'],
        ['logo', 'sparkles', 'Logo'],
        ['button', 'external-link', 'Button'],
        ['price', 'tag', 'Price'],
        ['expandDeck', 'layers', 'Card Deck'],
        ['resourceGrid', 'grid', 'Directory'],
        ['accordion', 'list', 'FAQ'],
      ];
      centerPanel.appendChild(el('div', { className: 'rs-quick-dock' }, [
        ...dockItems.map(([type, ico, lbl]) => el('button', {
          type: 'button',
          className: 'rs-dock-btn',
          title: `Insert ${lbl}`,
          html: `${iconSvg(ico, 14)}<span>${lbl}</span>`,
          onClick: () => insertElement(createElement(type)),
        })),
        el('button', {
          type: 'button',
          className: 'rs-dock-btn is-accent',
          title: 'Open Visual Resource Library',
          html: `${iconSvg('plus', 14)}<span>More</span>`,
          onClick: () => {
            state.leftCollapsed = false;
            state.leftTab = 'resources';
            applyPanelLayout();
            renderLeftPanel();
          },
        }),
      ]));
    }
  }

  /**
   * RIGHT CONTEXTUAL INSPECTOR
   * Visual Mode: Clean, focused Selected Element / Card Editor + Quick Design tab
   * Advanced Mode: Adds Disclosure Rules & Version History tabs
   */
  function renderRightPanel() {
    rightPanel.innerHTML = '';
    const rTabs = state.mode === 'advanced'
      ? [
          ['element', t('studio.rightTabElement')],
          ['design', t('studio.rightTabDesign')],
          ['disclosure', t('studio.rightTabDisclosure')],
          ['history', t('studio.rightTabHistory')],
        ]
      : [
          ['element', 'Edit Selected'],
          ['design', 'Style & Theme'],
        ];

    const tabBar = el('div', {
      className: `rs-panel-tabs${state.mode === 'visual' ? ' rs-panel-tabs-2' : ''}`,
    }, rTabs.map(([id, label]) => el('button', {
      type: 'button',
      className: `rs-panel-tab${state.rightTab === id ? ' is-active' : ''}`,
      text: label,
      onClick: () => { state.rightTab = id; renderRightPanel(); },
    })));

    const scroll = el('div', { className: 'rs-panel-scroll' });

    if (state.rightTab === 'element') {
      const ctx = state.selectedId ? findElementContext(state.draft.elements, state.selectedId) : null;
      if (!ctx) {
        scroll.appendChild(el('p', { className: 'rs-hint-text', text: 'Click any text, image, button, or card on the canvas to customize it here.' }));
      } else {
        renderElementInspector(scroll, ctx);
      }
    } else if (state.rightTab === 'design') {
      renderVisualDesignControls(scroll);
    } else if (state.rightTab === 'disclosure') {
      renderDisclosureInspector(scroll);
    } else if (state.rightTab === 'history') {
      renderHistoryInspector(scroll);
    }

    rightPanel.append(tabBar, scroll);
  }

  function renderElementInspector(scroll, ctx) {
    const elem = ctx.element;
    const p = elem.props || (elem.props = {});
    const commit = () => { pushHistory(); renderCanvas(); };
    const commitAndRefresh = () => { pushHistory(); renderWorkspace(); };

    const head = el('div', { className: 'rs-inspector-header' }, [
      el('strong', { text: ELEMENT_FRIENDLY_LABELS[elem.type] || elem.type }),
      el('div', { className: 'rs-row-actions' }, [
        el('button', {
          type: 'button',
          className: 'rs-btn rs-btn-ghost rs-btn-xs',
          text: 'Duplicate',
          onClick: () => {
            pushHistory();
            const cp = deepClone(elem);
            cp.id = uid('el');
            ctx.list.splice(ctx.index + 1, 0, cp);
            state.selectedId = cp.id;
            renderWorkspace();
          },
        }),
        el('button', {
          type: 'button',
          className: 'rs-btn rs-btn-ghost rs-btn-xs',
          style: { color: 'var(--rs-red)' },
          text: 'Remove',
          onClick: () => {
            pushHistory();
            ctx.list.splice(ctx.index, 1);
            state.selectedId = state.draft.elements[0]?.id || null;
            renderWorkspace();
          },
        }),
      ]),
    ]);
    scroll.appendChild(head);

    const fields = el('div', { className: 'rs-field-stack' });
    const addText = (label, key, placeholder = '') => {
      fields.appendChild(el('label', { className: 'rs-field' }, [
        el('span', { text: label }),
        el('input', { className: 'rs-input', value: p[key] ?? '', placeholder, onInput: (e) => { p[key] = e.target.value; commit(); } }),
      ]));
    };
    const addTextarea = (label, key, rows = 3) => {
      fields.appendChild(el('label', { className: 'rs-field' }, [
        el('span', { text: label }),
        el('textarea', { className: 'rs-textarea', rows, value: p[key] ?? '', onInput: (e) => { p[key] = e.target.value; commit(); } }),
      ]));
    };

    const visualCtx = {
      store,
      links,
      products,
      widgetTypes: WIDGET_TYPES,
      selectedCardIdx: state.selectedCardIdx,
      onSelectCard: (idx) => { state.selectedCardIdx = idx; renderCanvas(); renderRightPanel(); },
      onCommit: commit,
      onCommitAndRefresh: commitAndRefresh,
    };

    switch (elem.type) {
      case 'badge':
        addText('Label Text', 'text', '01 / FEATURED');
        fields.appendChild(el('div', { className: 'rs-visual-chip-row' }, [
          ['kicker', 'Clean Kicker'],
          ['mono', 'Mono Index'],
          ['editorial', 'Editorial Italic'],
        ].map(([st, lbl]) => el('button', {
          type: 'button',
          className: `rs-visual-chip${(p.style || 'kicker') === st ? ' is-active' : ''}`,
          text: lbl,
          onClick: () => { p.style = st; commitAndRefresh(); },
        }))));
        fields.appendChild(el('label', { className: 'rs-checkbox' }, [
          el('input', { type: 'checkbox', checked: Boolean(p.showArrow), onChange: (e) => { p.showArrow = e.target.checked; commit(); } }),
          el('span', { text: 'Show corner arrow ↗' }),
        ]));
        break;

      case 'heading':
        addText('Heading Text', 'text');
        fields.appendChild(el('label', { className: 'rs-field' }, [
          el('span', { text: `Font Size (${p.size || 28}px)` }),
          el('input', { type: 'range', min: '16', max: '68', value: String(p.size || 28), onInput: (e) => { p.size = Number(e.target.value); commit(); } }),
        ]));
        fields.appendChild(el('label', { className: 'rs-checkbox' }, [
          el('input', { type: 'checkbox', checked: Boolean(p.uppercase), onChange: (e) => { p.uppercase = e.target.checked; commit(); } }),
          el('span', { text: 'Uppercase display style' }),
        ]));
        break;

      case 'description':
        addTextarea('Description Text', 'text', 4);
        break;

      case 'richtext': {
        const paras = Array.isArray(p.paragraphs) ? p.paragraphs : [''];
        const list = el('div', { className: 'rs-field-stack' });
        paras.forEach((txt, idx) => {
          list.appendChild(el('div', { className: 'rs-vlist-row', style: { alignItems: 'flex-start' } }, [
            el('textarea', {
              className: 'rs-textarea',
              rows: 2,
              value: txt,
              onInput: (e) => { paras[idx] = e.target.value; p.paragraphs = paras; commit(); },
            }),
            paras.length > 1
              ? el('button', { type: 'button', className: 'rs-mini-icon is-danger', html: iconSvg('trash', 12), onClick: () => { paras.splice(idx, 1); p.paragraphs = paras; commitAndRefresh(); } })
              : null,
          ]));
        });
        fields.append(list, el('button', {
          type: 'button',
          className: 'rs-btn rs-btn-secondary rs-btn-xs',
          html: `${iconSvg('plus', 12)}<span>Add Paragraph</span>`,
          onClick: () => { paras.push('New paragraph...'); p.paragraphs = paras; commitAndRefresh(); },
        }));
        break;
      }

      case 'statDisplay':
        fields.appendChild(el('div', { className: 'rs-field-row-2' }, [
          el('label', { className: 'rs-field' }, [
            el('span', { text: 'Hero Figure / Date' }),
            el('input', { className: 'rs-input', value: p.value || '', placeholder: '+42% or 18', onInput: (e) => { p.value = e.target.value; commit(); } }),
          ]),
          el('label', { className: 'rs-field' }, [
            el('span', { text: 'Unit / Month' }),
            el('input', { className: 'rs-input', value: p.unit || '', placeholder: 'JUN', onInput: (e) => { p.unit = e.target.value; commit(); } }),
          ]),
        ]));
        addText('Headline Label', 'label');
        addTextarea('Supporting Caption', 'caption', 2);
        fields.appendChild(el('label', { className: 'rs-field' }, [
          el('span', { text: `Display Size (${p.size || 54}px)` }),
          el('input', { type: 'range', min: '28', max: '96', value: String(p.size || 54), onInput: (e) => { p.size = Number(e.target.value); commit(); } }),
        ]));
        fields.appendChild(el('label', { className: 'rs-checkbox' }, [
          el('input', { type: 'checkbox', checked: Boolean(p.verticalUnit), onChange: (e) => { p.verticalUnit = e.target.checked; commit(); } }),
          el('span', { text: 'Rotate unit vertically (ticket date style)' }),
        ]));
        break;

      case 'image':
      case 'artwork':
        fields.appendChild(buildImageAdjustControls(p, {
          onUpdate: (patch) => { Object.assign(p, patch); commitAndRefresh(); },
          onOpenPicker: () => openVisualReplaceForElement(elem.id),
          onClear: () => { p.src = ''; p.mediaId = ''; commitAndRefresh(); },
        }));
        addText('Caption (Optional)', 'caption');
        addText('Alt Text (Accessibility)', 'alt');
        break;

      case 'logo':
        fields.appendChild(el('button', {
          type: 'button',
          className: 'rs-btn rs-btn-primary rs-btn-sm',
          html: `${iconSvg('upload', 14)}<span>Upload Logo or Pick Brand Icon</span>`,
          onClick: () => openVisualReplaceForElement(elem.id),
        }));
        addText('Brand Name', 'name');
        addText('Short Tagline (Optional)', 'tagline');
        fields.appendChild(el('label', { className: 'rs-field' }, [
          el('span', { text: `Logo Size (${p.size || 34}px)` }),
          el('input', { type: 'range', min: '20', max: '72', value: String(p.size || 34), onInput: (e) => { p.size = Number(e.target.value); commit(); } }),
        ]));
        break;

      case 'icon':
        fields.appendChild(el('button', {
          type: 'button',
          className: 'rs-btn rs-btn-primary rs-btn-sm',
          html: `${iconSvg('grid', 14)}<span>Browse 1,200+ Icons & Brand Marks</span>`,
          onClick: () => openVisualReplaceForElement(elem.id),
        }));
        addText('Highlight Label', 'label');
        fields.appendChild(el('div', { className: 'rs-field-row-2' }, [
          el('label', { className: 'rs-field' }, [
            el('span', { text: `Size (${p.size || 20}px)` }),
            el('input', { type: 'range', min: '14', max: '56', value: String(p.size || 20), onInput: (e) => { p.size = Number(e.target.value); commit(); } }),
          ]),
          el('label', { className: 'rs-field' }, [
            el('span', { text: 'Icon Color' }),
            el('input', { type: 'color', value: p.color || '#111111', onInput: (e) => { p.color = e.target.value; commit(); } }),
          ]),
        ]));
        break;

      case 'videoThumb':
        addText('Video Title', 'title');
        addText('Duration', 'duration', '02:45');
        fields.appendChild(el('button', {
          type: 'button',
          className: 'rs-btn rs-btn-secondary rs-btn-sm',
          html: `${iconSvg('upload', 14)}<span>${p.thumbnailUrl ? 'Replace Video Thumbnail' : 'Upload Video Thumbnail'}</span>`,
          onClick: () => openVisualMediaPicker({
            store,
            mode: 'image',
            title: 'Choose Video Thumbnail',
            current: { src: p.thumbnailUrl },
            onSelect: (res) => {
              p.thumbnailUrl = res.kind === 'clear' ? '' : (res.src || '');
              commitAndRefresh();
            },
          }),
        }));
        fields.appendChild(buildCommercialLinkSelector({
          links,
          store,
          currentUrl: p.url || '',
          linkBinding: elem.linkBinding,
          onChange: ({ url, linkBinding }) => { p.url = url; elem.linkBinding = linkBinding; commit(); },
        }));
        break;

      case 'price':
        fields.appendChild(el('div', { className: 'rs-field-row-2' }, [
          el('label', { className: 'rs-field' }, [
            el('span', { text: 'Current Price' }),
            el('input', { className: 'rs-input', value: p.amount || '', placeholder: '49', onInput: (e) => { p.amount = e.target.value; commit(); } }),
          ]),
          el('label', { className: 'rs-field' }, [
            el('span', { text: 'Previous Price' }),
            el('input', { className: 'rs-input', value: p.previousAmount || '', placeholder: '79', onInput: (e) => { p.previousAmount = e.target.value; commit(); } }),
          ]),
        ]));
        fields.appendChild(el('div', { className: 'rs-field-row-2' }, [
          el('label', { className: 'rs-field' }, [
            el('span', { text: 'Currency' }),
            el('input', { className: 'rs-input', value: p.currency || 'USD', onInput: (e) => { p.currency = e.target.value; commit(); } }),
          ]),
          el('label', { className: 'rs-field' }, [
            el('span', { text: 'Billing Interval' }),
            el('input', { className: 'rs-input', value: p.interval || '', placeholder: '/month', onInput: (e) => { p.interval = e.target.value; commit(); } }),
          ]),
        ]));
        addText('Discount / Offer Note', 'discountLabel', 'Save 20% annually');
        break;

      case 'rating':
        fields.appendChild(el('div', { className: 'rs-field-row-2' }, [
          el('label', { className: 'rs-field' }, [
            el('span', { text: 'Score' }),
            el('input', { className: 'rs-input', value: p.score || '', placeholder: '4.8', onInput: (e) => { p.score = e.target.value; commit(); } }),
          ]),
          el('label', { className: 'rs-field' }, [
            el('span', { text: 'Out of' }),
            el('input', { className: 'rs-input', value: p.maxScore || '5', onInput: (e) => { p.maxScore = e.target.value; commit(); } }),
          ]),
        ]));
        addText('Source Label', 'source');
        break;

      case 'button':
        addText('Button Label', 'label', 'Explore Offer');
        fields.appendChild(buildCommercialLinkSelector({
          links,
          store,
          currentUrl: p.url || '',
          linkBinding: elem.linkBinding,
          onChange: ({ url, linkBinding }) => { p.url = url; elem.linkBinding = linkBinding; commit(); },
        }));
        fields.appendChild(el('div', { className: 'rs-field' }, [
          el('span', { text: 'Visual Style' }),
          el('div', { className: 'rs-visual-chip-row' }, BUTTON_PRESETS.slice(0, 6).map((bp) => el('button', {
            type: 'button',
            className: `rs-visual-chip${p.variant === bp.variant && (p.arrow || 'up-right') === bp.arrow ? ' is-active' : ''}`,
            text: bp.label,
            onClick: () => {
              p.variant = bp.variant;
              p.arrow = bp.arrow;
              p.fullWidth = Boolean(bp.fullWidth);
              commitAndRefresh();
            },
          }))),
        ]));
        fields.appendChild(el('label', { className: 'rs-checkbox' }, [
          el('input', { type: 'checkbox', checked: Boolean(p.fullWidth), onChange: (e) => { p.fullWidth = e.target.checked; commit(); } }),
          el('span', { text: 'Stretch to full width' }),
        ]));
        fields.appendChild(el('label', { className: 'rs-checkbox' }, [
          el('input', { type: 'checkbox', checked: p.openNewTab !== false, onChange: (e) => { p.openNewTab = e.target.checked; commit(); } }),
          el('span', { text: 'Open destination in new tab' }),
        ]));
        break;

      case 'link':
        addText('Link Text', 'label');
        fields.appendChild(buildCommercialLinkSelector({
          links,
          store,
          currentUrl: p.url || '',
          linkBinding: elem.linkBinding,
          onChange: ({ url, linkBinding }) => { p.url = url; elem.linkBinding = linkBinding; commit(); },
        }));
        break;

      case 'resourceGrid':
        fields.appendChild(renderResourceGridEditor(elem, visualCtx));
        break;

      case 'expandDeck':
        fields.appendChild(renderExpandDeckEditor(elem, visualCtx));
        break;

      case 'collection':
      case 'carousel':
        fields.appendChild(renderProductCardsEditor(elem, visualCtx));
        break;

      case 'bentoGrid':
        fields.appendChild(renderBentoGridEditor(elem, visualCtx));
        break;

      case 'table':
        fields.appendChild(renderTableEditor(elem, visualCtx));
        break;

      case 'accordion':
        fields.appendChild(renderAccordionEditor(elem, visualCtx));
        break;

      case 'features':
      case 'proscons':
      case 'list':
        fields.appendChild(renderListRowsEditor(elem, visualCtx));
        break;

      case 'interactive':
        fields.appendChild(renderInteractiveWidgetEditor(elem, visualCtx));
        break;

      case 'form':
        addText('Form Heading', 'title');
        addText('Submit Button Label', 'submitLabel');
        addText('Form Action Endpoint (Optional)', 'actionUrl');
        addText('Privacy Note', 'privacyNote');
        break;

      case 'disclosure':
        addText('Disclosure Notice Text', 'text');
        break;

      case 'group':
        fields.appendChild(el('div', { className: 'rs-visual-chip-row' }, [
          ['column', 'Stack'],
          ['row', 'Row'],
          ['between', 'Space Between'],
        ].map(([dir, lbl]) => el('button', {
          type: 'button',
          className: `rs-visual-chip${(p.direction || 'column') === dir ? ' is-active' : ''}`,
          text: lbl,
          onClick: () => { p.direction = dir; commitAndRefresh(); },
        }))));
        fields.appendChild(el('div', { className: 'rs-field-row-2' }, [
          el('label', { className: 'rs-field' }, [
            el('span', { text: `Gap (${p.gap || 12}px)` }),
            el('input', { type: 'range', min: '0', max: '40', value: String(p.gap || 12), onInput: (e) => { p.gap = Number(e.target.value); commit(); } }),
          ]),
          el('label', { className: 'rs-field' }, [
            el('span', { text: `Padding (${p.padding || 0}px)` }),
            el('input', { type: 'range', min: '0', max: '36', value: String(p.padding || 0), onInput: (e) => { p.padding = Number(e.target.value); commit(); } }),
          ]),
        ]));
        break;

      case 'perforation':
      case 'divider':
        fields.appendChild(el('p', { className: 'rs-hint-text', text: 'Visual separator element. Drag it up or down to divide sections cleanly.' }));
        break;

      default:
        break;
    }

    scroll.appendChild(fields);
  }

  function renderDisclosureInspector(scroll) {
    const disc = state.draft.disclosure || (state.draft.disclosure = { enabled: true, type: 'affiliate', placement: 'bottom', text: '', relSponsored: true });
    scroll.appendChild(el('div', { className: 'rs-field-stack' }, [
      el('label', { className: 'rs-checkbox' }, [
        el('input', { type: 'checkbox', checked: disc.enabled !== false, onChange: (e) => { pushHistory(); disc.enabled = e.target.checked; renderCanvas(); } }),
        el('span', { text: 'Display commercial disclosure label' }),
      ]),
      el('label', { className: 'rs-field' }, [
        el('span', { text: 'Disclosure Type' }),
        el('select', {
          className: 'rs-select',
          onChange: (e) => {
            pushHistory();
            disc.type = e.target.value;
            disc.text = t(`disclosures.defaultTexts.${e.target.value}`) || disc.text;
            renderCanvas();
            renderRightPanel();
          },
        }, ['affiliate', 'advertisement', 'sponsored', 'partner', 'commercial', 'none'].map((k) => el('option', { value: k, text: t(`disclosures.${k}`), selected: disc.type === k }))),
      ]),
      el('label', { className: 'rs-field' }, [
        el('span', { text: 'Placement' }),
        el('select', {
          className: 'rs-select',
          onChange: (e) => { pushHistory(); disc.placement = e.target.value; renderCanvas(); },
        }, [['bottom', 'Bottom of component'], ['top', 'Top of component'], ['none', 'Hidden']].map(([v, l]) => el('option', { value: v, text: l, selected: disc.placement === v }))),
      ]),
      el('label', { className: 'rs-field' }, [
        el('span', { text: 'Disclosure Text' }),
        el('textarea', { className: 'rs-textarea', rows: 2, value: disc.text || '', onInput: (e) => { pushHistory(); disc.text = e.target.value; renderCanvas(); } }),
      ]),
      el('label', { className: 'rs-checkbox' }, [
        el('input', { type: 'checkbox', checked: disc.relSponsored !== false, onChange: (e) => { pushHistory(); disc.relSponsored = e.target.checked; renderCanvas(); } }),
        el('span', { text: t('studio.relSponsored') }),
      ]),
      el('button', {
        type: 'button',
        className: 'rs-btn rs-btn-secondary rs-btn-sm',
        text: t('common.saveTemplate'),
        onClick: handleSaveAsPersonalTemplate,
      }),
    ]));
  }

  async function renderHistoryInspector(scroll) {
    scroll.innerHTML = '<div class="rs-hint-text">Loading version history...</div>';
    const versions = state.draft.id ? await store.getComponentVersions(state.draft.id) : [];
    scroll.innerHTML = '';
    if (!versions.length) {
      scroll.appendChild(el('p', { className: 'rs-hint-text', text: 'Save this component to record restoreable version snapshots.' }));
      return;
    }
    const list = el('div', { className: 'rs-mini-list' });
    versions.forEach((v) => {
      list.appendChild(el('div', { className: 'rs-mini-card' }, [
        el('div', { className: 'rs-mini-card-title', text: `v${v.version} — ${v.note || 'Saved'}` }),
        el('div', { className: 'rs-mini-card-meta', text: formatDateTime(v.createdAt, getLocale()) }),
        el('button', {
          type: 'button',
          className: 'rs-btn rs-btn-secondary rs-btn-xs',
          text: 'Restore Snapshot',
          onClick: () => {
            if (!v.snapshot) return;
            pushHistory();
            state.draft = deepClone(v.snapshot);
            state.selectedId = state.draft.elements[0]?.id || null;
            showToast(`Restored version ${v.version}`, 'success');
            renderWorkspace();
          },
        }),
      ]));
    });
    scroll.appendChild(list);
  }

  function renderWorkspace() {
    applyPanelLayout();
    renderToolbar();
    if (!state.cleanPreview && !state.leftCollapsed) renderLeftPanel();
    renderCanvas();
    if (!state.cleanPreview && !state.rightCollapsed) renderRightPanel();
  }

  renderWorkspace();
}
