/**
 * Whiteboard Studio 2.2.1 — Personal Widget Builder (No-Code, Zero Arbitrary JS/HTML)
 *
 * Allows users to compose reusable personal workspace widgets from safe declarative blocks:
 * text, heading, image, icon, button, link, list, checklist, stat, progress, table, note,
 * timer, divider, container.
 *
 * Supports Independent widget instances (snapshot) and Linked widget instances (synced with library).
 */

import { generateId, structuredCloneSafe } from './store.v221.js';
import { BRAND_ICONS, getBrandIconBySlug } from './assets/brand-icons.v221.js';
import { isSafeHttpUrl } from './smart-objects.v221.js';

export const WIDGET_BLOCK_TYPES = Object.freeze([
  { id: 'heading', label: { en: 'Heading', sv: 'Rubrik' } },
  { id: 'text', label: { en: 'Text', sv: 'Text' } },
  { id: 'stat', label: { en: 'Manual Stat', sv: 'Statistik' } },
  { id: 'progress', label: { en: 'Progress Bar', sv: 'Förloppsindikator' } },
  { id: 'checklist', label: { en: 'Checklist', sv: 'Checklista' } },
  { id: 'list', label: { en: 'List', sv: 'Lista' } },
  { id: 'button', label: { en: 'Button', sv: 'Knapp' } },
  { id: 'link', label: { en: 'Link', sv: 'Länk' } },
  { id: 'note', label: { en: 'Note Pad', sv: 'Anteckning' } },
  { id: 'table', label: { en: 'Table', sv: 'Tabell' } },
  { id: 'timer', label: { en: 'Timer', sv: 'Timer' } },
  { id: 'icon', label: { en: 'Brand Icon', sv: 'Varumärkesikon' } },
  { id: 'image', label: { en: 'Image', sv: 'Bild' } },
  { id: 'divider', label: { en: 'Divider', sv: 'Avdelare' } },
  { id: 'container', label: { en: 'Container Box', sv: 'Behållare' } },
]);

export function createWidgetBlock(type) {
  const id = generateId('wb');
  switch (type) {
    case 'heading':
      return { id, type: 'heading', text: 'Section Title', level: 2 };
    case 'text':
      return { id, type: 'text', text: 'Clear explanatory copy for your personal workspace.' };
    case 'stat':
      return { id, type: 'stat', label: 'Weekly Focus', value: '12', unit: 'hrs', delta: '+2 hrs' };
    case 'progress':
      return { id, type: 'progress', label: 'Milestone Progress', value: 60 };
    case 'checklist':
      return {
        id,
        type: 'checklist',
        items: [
          { id: generateId('ci'), text: 'First action item', done: false },
          { id: generateId('ci'), text: 'Second action item', done: true },
        ],
      };
    case 'list':
      return { id, type: 'list', items: ['Key bullet one', 'Key bullet two'] };
    case 'button':
      return { id, type: 'button', label: 'Increment Counter', action: 'counter', count: 0, url: '', targetBoardId: '' };
    case 'link':
      return { id, type: 'link', label: 'Open Reference', url: 'https://developer.mozilla.org' };
    case 'note':
      return { id, type: 'note', text: 'Editable scratch note...' };
    case 'table':
      return {
        id,
        type: 'table',
        rows: [
          ['Item', 'Status'],
          ['Alpha', 'Active'],
          ['Beta', 'Planned'],
        ],
      };
    case 'timer':
      return { id, type: 'timer', label: 'Quick Timer', durationSec: 300, remainingSec: 300, running: false };
    case 'icon':
      return { id, type: 'icon', slug: 'github', label: 'GitHub', size: 28 };
    case 'image':
      return { id, type: 'image', dataUrl: '', caption: 'Local image' };
    case 'divider':
      return { id, type: 'divider' };
    case 'container':
      return { id, type: 'container', title: 'Group Container', text: 'Grouped notes or metrics' };
    default:
      return { id, type: 'text', text: 'Text block' };
  }
}

export function createEmptyWidgetDefinition({ name = 'My Workspace Widget', category = 'Personal' } = {}) {
  return {
    id: generateId('wdef'),
    name,
    category,
    description: 'Custom no-code widget composed of safe workspace blocks.',
    width: 340,
    height: 270,
    layout: {
      columns: 1,
      gap: 10,
      padding: 14,
      align: 'stretch',
      bgColor: '#ffffff',
      borderColor: '#e4e4e7',
      accentColor: '#2563eb',
      radius: 12,
    },
    blocks: [
      createWidgetBlock('heading'),
      createWidgetBlock('stat'),
      createWidgetBlock('checklist'),
    ],
  };
}

/**
 * Instantiates a saved widget definition onto a canvas.
 * linked = true keeps structure synced when the definition is updated in the library.
 * linked = false creates a fully independent snapshot copy.
 */
export function createCustomWidgetInstance(widgetDef, { x = 120, y = 120, linked = false } = {}) {
  const def = structuredCloneSafe(widgetDef || createEmptyWidgetDefinition());
  return {
    id: generateId('sm'),
    type: 'smart',
    smartType: 'custom-widget',
    title: def.name || 'Custom Widget',
    name: def.name || 'Custom Widget',
    x: Math.round(x),
    y: Math.round(y),
    width: Number(def.width) || 340,
    height: Number(def.height) || 270,
    rotation: 0,
    opacity: 1,
    locked: false,
    hidden: false,
    groupId: null,
    accentColor: def.layout?.accentColor || '#2563eb',
    bgColor: def.layout?.bgColor || '#ffffff',
    fontSize: 13,
    data: {
      widgetDefId: def.id,
      linked: Boolean(linked),
      category: def.category || 'Personal',
      layout: structuredCloneSafe(def.layout || {}),
      blocks: structuredCloneSafe(def.blocks || []),
    },
  };
}

/**
 * Syncs linked widget instances on a board with updated definitions from the library,
 * preserving user runtime interaction values (checklist ticks, counter counts, note text) where block IDs match.
 */
export function syncLinkedWidgetInstances(elements, widgetDefs = []) {
  const defMap = new Map((widgetDefs || []).map((d) => [d.id, d]));
  let changed = false;
  for (const el of elements || []) {
    if (el.type !== 'smart' || el.smartType !== 'custom-widget') continue;
    if (!el.data?.linked || !el.data?.widgetDefId) continue;
    const def = defMap.get(el.data.widgetDefId);
    if (!def) continue;

    const prevBlocksById = new Map((el.data.blocks || []).map((b) => [b.id, b]));
    const nextBlocks = (def.blocks || []).map((b) => {
      const prev = prevBlocksById.get(b.id);
      const clone = structuredCloneSafe(b);
      if (prev && prev.type === clone.type) {
        if (clone.type === 'button' && prev.count !== undefined) clone.count = prev.count;
        if (clone.type === 'note' && prev.text !== undefined) clone.text = prev.text;
        if (clone.type === 'checklist' && Array.isArray(prev.items)) {
          const prevDone = new Map(prev.items.map((i) => [i.id, i.done]));
          clone.items = (clone.items || []).map((i) => ({ ...i, done: prevDone.has(i.id) ? prevDone.get(i.id) : i.done }));
        }
      }
      return clone;
    });

    const nextLayout = structuredCloneSafe(def.layout || {});
    if (
      el.title !== def.name ||
      JSON.stringify(el.data.layout) !== JSON.stringify(nextLayout) ||
      JSON.stringify(el.data.blocks) !== JSON.stringify(nextBlocks)
    ) {
      el.title = def.name;
      el.name = def.name;
      el.accentColor = nextLayout.accentColor || el.accentColor;
      el.bgColor = nextLayout.bgColor || el.bgColor;
      el.data.layout = nextLayout;
      el.data.blocks = nextBlocks;
      changed = true;
    }
  }
  return changed;
}

/**
 * Groups selected canvas elements into a reusable declarative widget definition.
 */
export function createWidgetDefFromSelection(selectedElements, { name = 'Grouped Widget', category = 'Personal' } = {}) {
  const sorted = [...(selectedElements || [])].sort((a, b) => (a.y - b.y) || (a.x - b.x));
  const blocks = [];
  for (const el of sorted) {
    if (el.type === 'text' || el.type === 'sticky') {
      const txt = String(el.text || '').trim();
      if (!txt) continue;
      if ((el.fontSize || 14) >= 18) blocks.push({ id: generateId('wb'), type: 'heading', text: txt, level: 2 });
      else blocks.push({ id: generateId('wb'), type: 'text', text: txt });
    } else if (el.type === 'icon' && el.iconSlug) {
      blocks.push({ id: generateId('wb'), type: 'icon', slug: el.iconSlug, label: el.iconTitle || el.iconSlug, size: 28 });
    } else if (el.type === 'smart') {
      if (el.smartType === 'checklist') {
        blocks.push({ id: generateId('wb'), type: 'checklist', items: structuredCloneSafe(el.data?.items || []) });
      } else if (el.smartType === 'progress') {
        blocks.push({ id: generateId('wb'), type: 'progress', label: el.title || 'Progress', value: Number(el.data?.value) || 0 });
      } else if (el.smartType === 'manual-stats') {
        blocks.push({
          id: generateId('wb'),
          type: 'stat',
          label: el.data?.label || el.title || 'Metric',
          value: String(el.data?.value ?? '0'),
          unit: el.data?.unit || '',
          delta: el.data?.delta || '',
        });
      } else if (el.smartType === 'table') {
        blocks.push({ id: generateId('wb'), type: 'table', rows: structuredCloneSafe(el.data?.rows || [['A', 'B']]) });
      } else if (el.smartType === 'bookmark' && el.data?.url) {
        blocks.push({ id: generateId('wb'), type: 'link', label: el.title || el.data.url, url: el.data.url });
      } else if (el.smartType === 'quick-notes' || el.smartType === 'scratchpad') {
        blocks.push({ id: generateId('wb'), type: 'note', text: el.data?.content || '' });
      } else {
        blocks.push({ id: generateId('wb'), type: 'container', title: el.title || el.smartType, text: el.smartType });
      }
    } else if (el.text) {
      blocks.push({ id: generateId('wb'), type: 'text', text: String(el.text) });
    }
  }
  if (!blocks.length) blocks.push(createWidgetBlock('heading'), createWidgetBlock('text'));
  return {
    ...createEmptyWidgetDefinition({ name, category }),
    blocks,
  };
}

export function exportWidgetDefinitionJson(widgetDef) {
  const { key, userId, ...clean } = widgetDef;
  return {
    format: 'whiteboard-studio-widget',
    version: 1,
    exportedAt: new Date().toISOString(),
    widget: clean,
  };
}

export function validateWidgetImportJson(raw) {
  let parsed = raw;
  if (typeof raw === 'string') {
    try {
      parsed = JSON.parse(raw);
    } catch (err) {
      return { ok: false, error: `Invalid JSON: ${err.message}` };
    }
  }
  const w = parsed?.widget || parsed;
  if (!w || typeof w !== 'object' || !Array.isArray(w.blocks)) {
    return { ok: false, error: 'Missing widget blocks array.' };
  }
  const allowed = new Set(WIDGET_BLOCK_TYPES.map((t) => t.id));
  const safeBlocks = w.blocks
    .filter((b) => b && allowed.has(b.type))
    .map((b) => ({
      ...structuredCloneSafe(b),
      id: b.id || generateId('wb'),
      url: b.url && isSafeHttpUrl(b.url) ? b.url : '',
    }));
  return {
    ok: true,
    widget: {
      ...createEmptyWidgetDefinition({ name: String(w.name || 'Imported Widget'), category: String(w.category || 'Personal') }),
      description: String(w.description || ''),
      width: Math.max(220, Math.min(900, Number(w.width) || 340)),
      height: Math.max(140, Math.min(900, Number(w.height) || 270)),
      layout: { ...createEmptyWidgetDefinition().layout, ...(w.layout || {}) },
      blocks: safeBlocks.length ? safeBlocks : [createWidgetBlock('text')],
    },
  };
}

function elNode(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'className') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
    else if (v !== undefined && v !== null && v !== false) node.setAttribute(k, v === true ? '' : String(v));
  }
  for (const c of Array.isArray(children) ? children : [children]) {
    if (c == null || c === false) continue;
    node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
  }
  return node;
}

/**
 * Renders a safe declarative preview of a custom widget (zero raw HTML / zero JS).
 */
export function renderWidgetDeclarativePreview(container, widgetDef, { boards = [], interactive = false, onBlockMutate, onOpenBoard } = {}) {
  container.innerHTML = '';
  const layout = widgetDef.layout || {};
  const cols = Math.max(1, Math.min(3, Number(layout.columns) || 1));
  const root = elNode('div', {
    className: 'wbs-cw-surface',
    style: `display:grid;grid-template-columns:repeat(${cols},minmax(0,1fr));gap:${Number(layout.gap) || 10}px;padding:${Number(layout.padding) || 14}px;background:${layout.bgColor || '#ffffff'};border:1px solid ${layout.borderColor || '#e4e4e7'};border-radius:${Number(layout.radius) || 12}px;align-items:${layout.align || 'stretch'};`,
  });

  const accent = layout.accentColor || '#2563eb';

  for (const blk of widgetDef.blocks || []) {
    if (blk.type === 'heading') {
      root.appendChild(elNode('div', { className: 'wbs-cw-heading', text: blk.text || 'Heading' }));
    } else if (blk.type === 'text') {
      root.appendChild(elNode('div', { className: 'wbs-cw-text', text: blk.text || '' }));
    } else if (blk.type === 'divider') {
      root.appendChild(elNode('hr', { className: 'wbs-cw-divider' }));
    } else if (blk.type === 'stat') {
      root.appendChild(
        elNode('div', { className: 'wbs-cw-stat' }, [
          elNode('div', { className: 'wbs-cw-stat-label', text: blk.label || 'Metric' }),
          elNode('div', { className: 'wbs-cw-stat-val', style: `color:${accent};`, text: `${blk.value ?? '0'}${blk.unit ? ` ${blk.unit}` : ''}` }),
          blk.delta ? elNode('div', { className: 'wbs-cw-stat-delta', text: blk.delta }) : null,
        ])
      );
    } else if (blk.type === 'progress') {
      const pct = Math.max(0, Math.min(100, Number(blk.value) || 0));
      root.appendChild(
        elNode('div', { className: 'wbs-cw-progress' }, [
          elNode('div', { className: 'wbs-flex-between' }, [
            elNode('span', { className: 'wbs-cw-stat-label', text: blk.label || 'Progress' }),
            elNode('span', { className: 'wbs-prop-value', text: `${pct}%` }),
          ]),
          elNode('div', { className: 'wbs-smart-track' }, [
            elNode('div', { className: 'wbs-smart-fill', style: `width:${pct}%;background:${accent};` }),
          ]),
        ])
      );
    } else if (blk.type === 'checklist') {
      const list = elNode('div', { className: 'wbs-cw-list' });
      for (const it of blk.items || []) {
        const cb = elNode('input', {
          type: 'checkbox',
          className: 'wbs-checkbox',
          checked: Boolean(it.done),
          disabled: !interactive,
          onChange: (e) => {
            it.done = e.target.checked;
            onBlockMutate?.();
          },
        });
        list.appendChild(
          elNode('label', { className: `wbs-cw-check-row${it.done ? ' is-done' : ''}` }, [cb, elNode('span', { text: it.text || '' })])
        );
      }
      root.appendChild(list);
    } else if (blk.type === 'list') {
      const ul = elNode('ul', { className: 'wbs-cw-bullets' });
      for (const it of blk.items || []) ul.appendChild(elNode('li', { text: String(it) }));
      root.appendChild(ul);
    } else if (blk.type === 'link') {
      const safe = isSafeHttpUrl(blk.url);
      if (safe) {
        root.appendChild(
          elNode('a', {
            className: 'wbs-cw-link',
            href: blk.url,
            target: '_blank',
            rel: 'noopener noreferrer',
            style: `color:${accent};`,
            text: `${blk.label || blk.url} ↗`,
          })
        );
      } else {
        root.appendChild(elNode('span', { className: 'wbs-text-subtle', text: blk.label || 'Invalid URL' }));
      }
    } else if (blk.type === 'button') {
      const btnText =
        blk.action === 'counter' ? `${blk.label || 'Count'} (${blk.count ?? 0})` : blk.label || 'Action';
      root.appendChild(
        elNode('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-sm wbs-btn-primary',
          style: `background:${accent};border-color:${accent};`,
          text: btnText,
          onClick: () => {
            if (!interactive) return;
            if (blk.action === 'counter') {
              blk.count = (Number(blk.count) || 0) + 1;
              onBlockMutate?.();
            } else if (blk.action === 'board' && blk.targetBoardId) {
              onOpenBoard?.(blk.targetBoardId);
            } else if (blk.action === 'url' && isSafeHttpUrl(blk.url)) {
              const a = document.createElement('a');
              a.href = blk.url;
              a.target = '_blank';
              a.rel = 'noopener noreferrer';
              a.click();
            }
          },
        })
      );
    } else if (blk.type === 'note') {
      if (interactive) {
        const ta = elNode('textarea', {
          className: 'wbs-cw-note-input',
          rows: 3,
          onChange: (e) => {
            blk.text = e.target.value;
            onBlockMutate?.();
          },
        });
        ta.value = blk.text || '';
        root.appendChild(ta);
      } else {
        root.appendChild(elNode('div', { className: 'wbs-cw-note-box', text: blk.text || '' }));
      }
    } else if (blk.type === 'table') {
      const tbl = elNode('table', { className: 'wbs-cw-table' });
      (blk.rows || []).forEach((r, ri) => {
        const tr = elNode('tr');
        (Array.isArray(r) ? r : []).forEach((cell) => {
          tr.appendChild(elNode(ri === 0 ? 'th' : 'td', { text: String(cell ?? '') }));
        });
        tbl.appendChild(tr);
      });
      root.appendChild(tbl);
    } else if (blk.type === 'timer') {
      const mins = Math.floor((Number(blk.remainingSec ?? blk.durationSec ?? 300)) / 60);
      const secs = Math.floor((Number(blk.remainingSec ?? blk.durationSec ?? 300)) % 60);
      root.appendChild(
        elNode('div', { className: 'wbs-cw-timer' }, [
          elNode('span', { className: 'wbs-cw-stat-label', text: blk.label || 'Timer' }),
          elNode('span', { className: 'wbs-prop-value', text: `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}` }),
        ])
      );
    } else if (blk.type === 'icon') {
      const ic = getBrandIconBySlug(blk.slug);
      const wrap = elNode('div', { className: 'wbs-row-gap' });
      if (ic) {
        const svgNS = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(svgNS, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('width', String(blk.size || 24));
        svg.setAttribute('height', String(blk.size || 24));
        const p = document.createElementNS(svgNS, 'path');
        p.setAttribute('d', ic.path);
        p.setAttribute('fill', `#${ic.hex}`);
        svg.appendChild(p);
        wrap.appendChild(svg);
      }
      wrap.appendChild(elNode('span', { className: 'wbs-cw-text', text: blk.label || ic?.title || blk.slug }));
      root.appendChild(wrap);
    } else if (blk.type === 'image') {
      if (blk.dataUrl && blk.dataUrl.startsWith('data:image/')) {
        root.appendChild(elNode('img', { src: blk.dataUrl, alt: blk.caption || 'Widget image', className: 'wbs-doc-img' }));
      } else {
        root.appendChild(elNode('div', { className: 'wbs-empty-inline', text: blk.caption || 'No image selected' }));
      }
    } else if (blk.type === 'container') {
      root.appendChild(
        elNode('div', { className: 'wbs-cw-container' }, [
          elNode('div', { className: 'wbs-cw-heading', style: 'font-size:12.5px;', text: blk.title || 'Container' }),
          elNode('div', { className: 'wbs-cw-text', text: blk.text || '' }),
        ])
      );
    }
  }

  container.appendChild(root);
}

/**
 * Full Personal Widget Builder & Library view rendered inside Whiteboard Hub.
 */
export function renderWidgetBuilderHubView(
  container,
  { widgets = [], boards = [], t, onSaveWidget, onDeleteWidget, onInsertIntoBoard, onToast }
) {
  container.innerHTML = '';
  const lang = t?.lang || 'en';
  let activeCategory = 'all';
  let editingDraft = null;
  let dirty = false;

  const fileInput = elNode('input', { type: 'file', accept: '.json,application/json', hidden: true });
  fileInput.onchange = async () => {
    const f = fileInput.files?.[0];
    if (!f) return;
    const raw = await f.text();
    const res = validateWidgetImportJson(raw);
    if (!res.ok) {
      onToast(res.error);
      return;
    }
    await onSaveWidget(res.widget);
    onToast(t('widgetBuilder.imported'));
  };

  const viewWrap = elNode('div', { className: 'wbs-wb-hub-wrap' });
  container.append(fileInput, viewWrap);

  function render() {
    viewWrap.innerHTML = '';

    if (editingDraft) {
      renderEditorView();
      return;
    }

    const cats = ['all', ...new Set(widgets.map((w) => w.category || 'Personal'))];
    const filtered = activeCategory === 'all' ? widgets : widgets.filter((w) => (w.category || 'Personal') === activeCategory);

    const topBar = elNode('div', { className: 'wbs-flex-between', style: 'flex-wrap:wrap;gap:10px;margin-bottom:14px;' }, [
      elNode(
        'div',
        { className: 'wbs-segmented' },
        cats.map((cat) =>
          elNode('button', {
            type: 'button',
            className: `wbs-seg-btn${activeCategory === cat ? ' is-active' : ''}`,
            text: cat === 'all' ? t('hub.all') : cat,
            onClick: () => {
              activeCategory = cat;
              render();
            },
          })
        )
      ),
      elNode('div', { className: 'wbs-row-gap' }, [
        elNode('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-outline',
          text: t('widgetBuilder.importJson'),
          onClick: () => {
            fileInput.value = '';
            fileInput.click();
          },
        }),
        elNode('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-primary',
          text: t('widgetBuilder.createNew'),
          onClick: () => {
            editingDraft = createEmptyWidgetDefinition();
            dirty = true;
            render();
          },
        }),
      ]),
    ]);

    viewWrap.appendChild(topBar);

    if (!filtered.length) {
      viewWrap.appendChild(
        elNode('div', { className: 'wbs-empty-card' }, [
          elNode('div', { className: 'wbs-empty-title', text: t('widgetBuilder.emptyTitle') }),
          elNode('div', { className: 'wbs-text-subtle', text: t('widgetBuilder.emptyDesc') }),
          elNode('button', {
            type: 'button',
            className: 'wbs-btn wbs-btn-primary',
            style: 'margin-top:12px;',
            text: t('widgetBuilder.createNew'),
            onClick: () => {
              editingDraft = createEmptyWidgetDefinition();
              dirty = true;
              render();
            },
          }),
        ])
      );
      return;
    }

    const activeBoards = boards.filter((b) => !b.trashedAt && !b.archived);
    let targetBoardId = activeBoards[0]?.id || '';

    if (activeBoards.length) {
      viewWrap.appendChild(
        elNode('div', { className: 'wbs-row-gap', style: 'margin-bottom:12px;' }, [
          elNode('span', { className: 'wbs-text-subtle', text: t('widgetBuilder.insertTargetBoard') }),
          elNode(
            'select',
            {
              className: 'wbs-select',
              onChange: (e) => {
                targetBoardId = e.target.value;
              },
            },
            activeBoards.map((b) => elNode('option', { value: b.id, text: b.name, selected: b.id === targetBoardId }))
          ),
        ])
      );
    }

    const grid = elNode('div', { className: 'wbs-board-grid' });
    for (const w of filtered) {
      const previewBox = elNode('div', { className: 'wbs-wb-card-preview' });
      renderWidgetDeclarativePreview(previewBox, w, { boards: activeBoards, interactive: false });

      grid.appendChild(
        elNode('article', { className: 'wbs-board-card' }, [
          previewBox,
          elNode('div', { className: 'wbs-card-body' }, [
            elNode('div', { className: 'wbs-card-title', text: w.name }),
            elNode('div', {
              className: 'wbs-card-meta',
              text: `${w.category || 'Personal'} · ${(w.blocks || []).length} blocks · ${w.width}×${w.height}`,
            }),
            elNode('div', { className: 'wbs-row-gap', style: 'margin-top:10px;flex-wrap:wrap;' }, [
              activeBoards.length
                ? elNode('button', {
                    type: 'button',
                    className: 'wbs-btn wbs-btn-sm wbs-btn-primary',
                    text: t('widgetBuilder.insertLinked'),
                    onClick: () => onInsertIntoBoard(targetBoardId, w, true),
                  })
                : null,
              activeBoards.length
                ? elNode('button', {
                    type: 'button',
                    className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
                    text: t('widgetBuilder.insertIndependent'),
                    onClick: () => onInsertIntoBoard(targetBoardId, w, false),
                  })
                : null,
              elNode('button', {
                type: 'button',
                className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
                text: t('actions.edit'),
                onClick: () => {
                  editingDraft = structuredCloneSafe(w);
                  dirty = false;
                  render();
                },
              }),
              elNode('button', {
                type: 'button',
                className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
                text: t('actions.duplicate'),
                onClick: async () => {
                  const copy = structuredCloneSafe(w);
                  delete copy.key;
                  copy.id = generateId('wdef');
                  copy.name = `${w.name} (Copy)`;
                  await onSaveWidget(copy);
                  onToast(t('toasts.duplicated'));
                },
              }),
              elNode('button', {
                type: 'button',
                className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
                text: t('actions.exportJson'),
                onClick: () => {
                  const payload = exportWidgetDefinitionJson(w);
                  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `${(w.name || 'widget').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.widget.json`;
                  a.click();
                  setTimeout(() => URL.revokeObjectURL(url), 1500);
                },
              }),
              elNode('button', {
                type: 'button',
                className: 'wbs-btn wbs-btn-sm wbs-btn-danger',
                text: t('actions.delete'),
                onClick: async () => {
                  await onDeleteWidget(w.id);
                },
              }),
            ]),
          ]),
        ])
      );
    }
    viewWrap.appendChild(grid);
  }

  function renderEditorView() {
    const draft = editingDraft;
    const previewPane = elNode('div', { className: 'wbs-wb-live-preview' });
    const statusText = elNode('span', { className: 'wbs-unsaved-indicator', text: dirty ? t('persistence.unsavedChanges') : '' });
    const blocksList = elNode('div', { className: 'wbs-form-stack' });

    const refreshPreview = () => {
      dirty = true;
      statusText.textContent = t('persistence.unsavedChanges');
      renderWidgetDeclarativePreview(previewPane, draft, { boards, interactive: true });
    };

    const renderBlocks = () => {
      blocksList.innerHTML = '';
      (draft.blocks || []).forEach((blk, idx) => {
        const card = elNode('div', { className: 'wbs-wb-block-card' });
        const head = elNode('div', { className: 'wbs-flex-between', style: 'margin-bottom:6px;' }, [
          elNode('span', { className: 'wbs-field-label', text: `${idx + 1}. ${blk.type}` }),
          elNode('div', { className: 'wbs-row-gap' }, [
            elNode('button', {
              type: 'button',
              className: 'wbs-btn wbs-btn-sm',
              text: '↑',
              disabled: idx === 0,
              onClick: () => {
                [draft.blocks[idx - 1], draft.blocks[idx]] = [draft.blocks[idx], draft.blocks[idx - 1]];
                renderBlocks();
                refreshPreview();
              },
            }),
            elNode('button', {
              type: 'button',
              className: 'wbs-btn wbs-btn-sm',
              text: '↓',
              disabled: idx === draft.blocks.length - 1,
              onClick: () => {
                [draft.blocks[idx + 1], draft.blocks[idx]] = [draft.blocks[idx], draft.blocks[idx + 1]];
                renderBlocks();
                refreshPreview();
              },
            }),
            elNode('button', {
              type: 'button',
              className: 'wbs-btn wbs-btn-sm wbs-btn-danger',
              text: '×',
              onClick: () => {
                draft.blocks.splice(idx, 1);
                renderBlocks();
                refreshPreview();
              },
            }),
          ]),
        ]);
        card.appendChild(head);

        if (blk.type === 'heading' || blk.type === 'text' || blk.type === 'note') {
          card.appendChild(
            elNode('input', {
              className: 'wbs-input',
              value: blk.text || '',
              onInput: (e) => {
                blk.text = e.target.value;
                refreshPreview();
              },
            })
          );
        } else if (blk.type === 'stat') {
          card.appendChild(
            elNode('div', { className: 'wbs-row-gap' }, [
              elNode('input', { className: 'wbs-input', style: 'flex:1;', value: blk.label || '', placeholder: 'Label', onInput: (e) => { blk.label = e.target.value; refreshPreview(); } }),
              elNode('input', { className: 'wbs-input', style: 'width:80px;', value: blk.value || '', placeholder: 'Value', onInput: (e) => { blk.value = e.target.value; refreshPreview(); } }),
              elNode('input', { className: 'wbs-input', style: 'width:70px;', value: blk.unit || '', placeholder: 'Unit', onInput: (e) => { blk.unit = e.target.value; refreshPreview(); } }),
            ])
          );
        } else if (blk.type === 'progress') {
          card.appendChild(
            elNode('div', { className: 'wbs-row-gap' }, [
              elNode('input', { className: 'wbs-input', style: 'flex:1;', value: blk.label || '', onInput: (e) => { blk.label = e.target.value; refreshPreview(); } }),
              elNode('input', { type: 'number', className: 'wbs-input', style: 'width:76px;', min: '0', max: '100', value: String(blk.value ?? 50), onInput: (e) => { blk.value = Number(e.target.value) || 0; refreshPreview(); } }),
            ])
          );
        } else if (blk.type === 'link') {
          card.appendChild(
            elNode('div', { className: 'wbs-row-gap' }, [
              elNode('input', { className: 'wbs-input', style: 'flex:1;', value: blk.label || '', placeholder: 'Label', onInput: (e) => { blk.label = e.target.value; refreshPreview(); } }),
              elNode('input', { className: 'wbs-input', style: 'flex:1.4;', value: blk.url || '', placeholder: 'https://...', onInput: (e) => { blk.url = e.target.value; refreshPreview(); } }),
            ])
          );
        } else if (blk.type === 'button') {
          card.appendChild(
            elNode('div', { className: 'wbs-row-gap', style: 'flex-wrap:wrap;' }, [
              elNode('input', { className: 'wbs-input', style: 'flex:1;', value: blk.label || '', placeholder: 'Button label', onInput: (e) => { blk.label = e.target.value; refreshPreview(); } }),
              elNode(
                'select',
                { className: 'wbs-select', onChange: (e) => { blk.action = e.target.value; renderBlocks(); refreshPreview(); } },
                [
                  ['counter', 'Counter +1'],
                  ['url', 'Open URL'],
                  ['board', 'Open Board'],
                ].map(([v, l]) => elNode('option', { value: v, text: l, selected: (blk.action || 'counter') === v }))
              ),
              blk.action === 'url'
                ? elNode('input', { className: 'wbs-input', style: 'flex:1.2;', value: blk.url || '', placeholder: 'https://...', onInput: (e) => { blk.url = e.target.value; refreshPreview(); } })
                : null,
            ])
          );
        } else if (blk.type === 'checklist') {
          const ta = elNode('textarea', {
            className: 'wbs-textarea',
            rows: 3,
            placeholder: 'One checklist item per line',
            onInput: (e) => {
              blk.items = e.target.value
                .split('\n')
                .filter((l) => l.trim())
                .map((l, i) => ({ id: blk.items?.[i]?.id || generateId('ci'), text: l.trim(), done: Boolean(blk.items?.[i]?.done) }));
              refreshPreview();
            },
          });
          ta.value = (blk.items || []).map((i) => i.text).join('\n');
          card.appendChild(ta);
        } else if (blk.type === 'list') {
          const ta = elNode('textarea', {
            className: 'wbs-textarea',
            rows: 3,
            placeholder: 'One bullet per line',
            onInput: (e) => {
              blk.items = e.target.value.split('\n').filter((l) => l.trim());
              refreshPreview();
            },
          });
          ta.value = (blk.items || []).join('\n');
          card.appendChild(ta);
        } else if (blk.type === 'icon') {
          const sampleIcons = BRAND_ICONS.slice(0, 40);
          card.appendChild(
            elNode('div', { className: 'wbs-row-gap' }, [
              elNode(
                'select',
                { className: 'wbs-select', style: 'flex:1;', onChange: (e) => { blk.slug = e.target.value; const ic = getBrandIconBySlug(blk.slug); if (ic) blk.label = ic.title; refreshPreview(); } },
                sampleIcons.map((ic) => elNode('option', { value: ic.slug, text: ic.title, selected: blk.slug === ic.slug }))
              ),
              elNode('input', { className: 'wbs-input', style: 'flex:1;', value: blk.label || '', onInput: (e) => { blk.label = e.target.value; refreshPreview(); } }),
            ])
          );
        } else if (blk.type === 'container') {
          card.appendChild(
            elNode('div', { className: 'wbs-row-gap' }, [
              elNode('input', { className: 'wbs-input', style: 'flex:1;', value: blk.title || '', placeholder: 'Title', onInput: (e) => { blk.title = e.target.value; refreshPreview(); } }),
              elNode('input', { className: 'wbs-input', style: 'flex:1.4;', value: blk.text || '', placeholder: 'Content', onInput: (e) => { blk.text = e.target.value; refreshPreview(); } }),
            ])
          );
        } else if (blk.type === 'timer') {
          card.appendChild(
            elNode('div', { className: 'wbs-row-gap' }, [
              elNode('input', { className: 'wbs-input', style: 'flex:1;', value: blk.label || '', onInput: (e) => { blk.label = e.target.value; refreshPreview(); } }),
              elNode('input', {
                type: 'number',
                className: 'wbs-input',
                style: 'width:80px;',
                min: '1',
                value: String(Math.round((blk.durationSec || 300) / 60)),
                onInput: (e) => {
                  const sec = Math.max(60, (Number(e.target.value) || 5) * 60);
                  blk.durationSec = sec;
                  blk.remainingSec = sec;
                  refreshPreview();
                },
              }),
            ])
          );
        }
        blocksList.appendChild(card);
      });
    };

    const addBlockSelect = elNode(
      'select',
      { className: 'wbs-select', style: 'flex:1;' },
      WIDGET_BLOCK_TYPES.map((bt) => elNode('option', { value: bt.id, text: bt.label[lang] || bt.label.en }))
    );

    const headerActions = elNode('div', { className: 'wbs-flex-between', style: 'margin-bottom:14px;flex-wrap:wrap;gap:8px;' }, [
      elNode('div', { className: 'wbs-row-gap' }, [
        elNode('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-outline',
          text: `← ${t('actions.cancel')}`,
          onClick: () => {
            editingDraft = null;
            dirty = false;
            render();
          },
        }),
        statusText,
      ]),
      elNode('button', {
        type: 'button',
        className: 'wbs-btn wbs-btn-primary',
        text: t('actions.save'),
        onClick: async () => {
          await onSaveWidget(draft);
          editingDraft = null;
          dirty = false;
          onToast(t('widgetBuilder.saved'));
          render();
        },
      }),
    ]);

    const configCol = elNode('div', { className: 'wbs-form-stack' }, [
      elNode('div', { className: 'wbs-row-gap' }, [
        elNode('label', { className: 'wbs-field', style: 'flex:1.4;' }, [
          elNode('span', { text: t('hub.name') }),
          elNode('input', { className: 'wbs-input', value: draft.name || '', onInput: (e) => { draft.name = e.target.value; refreshPreview(); } }),
        ]),
        elNode('label', { className: 'wbs-field', style: 'flex:1;' }, [
          elNode('span', { text: 'Category' }),
          elNode('input', { className: 'wbs-input', value: draft.category || 'Personal', onInput: (e) => { draft.category = e.target.value; refreshPreview(); } }),
        ]),
      ]),
      elNode('div', { className: 'wbs-row-gap', style: 'flex-wrap:wrap;' }, [
        elNode('label', { className: 'wbs-field' }, [
          elNode('span', { text: 'Columns' }),
          elNode(
            'select',
            { className: 'wbs-select', onChange: (e) => { draft.layout.columns = Number(e.target.value) || 1; refreshPreview(); } },
            [1, 2, 3].map((n) => elNode('option', { value: String(n), text: String(n), selected: (draft.layout?.columns || 1) === n }))
          ),
        ]),
        elNode('label', { className: 'wbs-field' }, [
          elNode('span', { text: 'Gap' }),
          elNode('input', { type: 'number', className: 'wbs-input', style: 'width:68px;', value: String(draft.layout?.gap ?? 10), onInput: (e) => { draft.layout.gap = Number(e.target.value) || 8; refreshPreview(); } }),
        ]),
        elNode('label', { className: 'wbs-field' }, [
          elNode('span', { text: 'Accent' }),
          elNode('input', { type: 'color', className: 'wbs-color-native', value: draft.layout?.accentColor || '#2563eb', onInput: (e) => { draft.layout.accentColor = e.target.value; refreshPreview(); } }),
        ]),
        elNode('label', { className: 'wbs-field' }, [
          elNode('span', { text: 'Background' }),
          elNode('input', { type: 'color', className: 'wbs-color-native', value: draft.layout?.bgColor || '#ffffff', onInput: (e) => { draft.layout.bgColor = e.target.value; refreshPreview(); } }),
        ]),
        elNode('label', { className: 'wbs-field' }, [
          elNode('span', { text: 'Border' }),
          elNode('input', { type: 'color', className: 'wbs-color-native', value: draft.layout?.borderColor || '#e4e4e7', onInput: (e) => { draft.layout.borderColor = e.target.value; refreshPreview(); } }),
        ]),
      ]),
      elNode('div', { className: 'wbs-row-gap' }, [
        addBlockSelect,
        elNode('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-outline',
          text: `+ ${t('widgetBuilder.addBlock')}`,
          onClick: () => {
            draft.blocks.push(createWidgetBlock(addBlockSelect.value));
            renderBlocks();
            refreshPreview();
          },
        }),
      ]),
      blocksList,
    ]);

    const split = elNode('div', { className: 'wbs-ai-grid' }, [
      configCol,
      elNode('div', { className: 'wbs-form-stack' }, [
        elNode('div', { className: 'wbs-field-label', text: t('widgetBuilder.livePreview') }),
        previewPane,
      ]),
    ]);

    viewWrap.append(headerActions, split);
    renderBlocks();
    renderWidgetDeclarativePreview(previewPane, draft, { boards, interactive: true });
  }

  render();
}
