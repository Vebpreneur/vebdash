/**
 * Whiteboard Studio 2.2.1 — Research Studio, Business Studio & Mindmap Studio
 *
 * - Mindmap Studio: quick child/sibling creation, keyboard navigation, collapse/expand branches,
 *   automatic horizontal/vertical/radial layouts, branch colors, fit branch, outline conversion.
 * - Research Studio: structured research outline, verification status filtering
 *   (Verified vs Observation vs Hypothesis), quick card insertion, visual connector linking.
 * - Business Studio: outline navigation for frames, Opportunity Scoring, Idea Incubator,
 *   and quick access to the existing 110 Business Components library.
 */

import { generateId } from './store.v221.js';
import { createDocumentElement } from './documents.v221.js';
import {
  createLiveWidgetElement,
  isBusinessSmartType,
  isResearchSmartType,
} from './live-widgets.v221.js';

export const MINDMAP_BRANCH_COLORS = Object.freeze([
  '#2563eb',
  '#059669',
  '#7c3aed',
  '#d97706',
  '#dc2626',
  '#0891b2',
  '#4f46e5',
  '#ea580c',
]);

// ============================================================================
// Mindmap Graph & Automatic Layout Engine
// ============================================================================
function buildMindmapGraph(elements) {
  const nodes = new Map();
  const childrenMap = new Map();
  const parentMap = new Map();
  const edgeByChild = new Map();

  for (const el of elements || []) {
    if (el.type === 'arrow' || el.type === 'line') {
      const s = el.startBinding?.elementId;
      const e = el.endBinding?.elementId;
      if (s && e && s !== e) {
        if (!childrenMap.has(s)) childrenMap.set(s, []);
        if (!childrenMap.get(s).includes(e)) childrenMap.get(s).push(e);
        if (!parentMap.has(e)) {
          parentMap.set(e, s);
          edgeByChild.set(e, el);
        }
      }
    } else if (el.type !== 'frame') {
      nodes.set(el.id, el);
    }
  }
  return { nodes, childrenMap, parentMap, edgeByChild };
}

export function findMindmapRoot(elements, startEl) {
  if (!startEl) return null;
  const { nodes, parentMap } = buildMindmapGraph(elements);
  let cur = startEl.id;
  const seen = new Set();
  while (parentMap.has(cur) && !seen.has(cur)) {
    seen.add(cur);
    cur = parentMap.get(cur);
  }
  return nodes.get(cur) || startEl;
}

export function collectBranchDescendantIds(elements, nodeId) {
  const { childrenMap } = buildMindmapGraph(elements);
  const result = [];
  const stack = [...(childrenMap.get(nodeId) || [])];
  const seen = new Set([nodeId]);
  while (stack.length) {
    const id = stack.pop();
    if (seen.has(id)) continue;
    seen.add(id);
    result.push(id);
    for (const c of childrenMap.get(id) || []) stack.push(c);
  }
  return result;
}

function makeConnectorArrow(fromEl, toEl, color) {
  const sx = fromEl.x + (fromEl.width || 160);
  const sy = fromEl.y + (fromEl.height || 52) / 2;
  const ex = toEl.x;
  const ey = toEl.y + (toEl.height || 52) / 2;
  return {
    id: generateId('el'),
    type: 'arrow',
    x: Math.round(sx),
    y: Math.round(sy),
    x2: Math.round(ex),
    y2: Math.round(ey),
    width: Math.abs(ex - sx),
    height: Math.abs(ey - sy),
    rotation: 0,
    stroke: color || '#2563eb',
    fill: 'transparent',
    strokeWidth: 2,
    strokeStyle: 'solid',
    opacity: 1,
    locked: false,
    groupId: null,
    mindmapEdge: true,
    startBinding: { elementId: fromEl.id, anchor: 'right' },
    endBinding: { elementId: toEl.id, anchor: 'left' },
  };
}

export function createMindmapNodePair(elements, parentEl, { text = 'New Branch', color } = {}) {
  const { childrenMap } = buildMindmapGraph(elements);
  const existingChildren = childrenMap.get(parentEl.id) || [];
  const branchColor =
    color ||
    parentEl.branchColor ||
    MINDMAP_BRANCH_COLORS[existingChildren.length % MINDMAP_BRANCH_COLORS.length];

  const x = Math.round(parentEl.x + (parentEl.width || 170) + 96);
  const y = Math.round(parentEl.y + existingChildren.length * 82);
  const child = {
    id: generateId('mm'),
    type: 'rect',
    x,
    y,
    width: 176,
    height: 54,
    rotation: 0,
    stroke: branchColor,
    fill: '#ffffff',
    strokeWidth: 2,
    strokeStyle: 'solid',
    opacity: 1,
    cornerRadius: 12,
    text,
    textColor: '#171717',
    fontFamily: 'sans',
    fontSize: 13.5,
    fontWeight: '600',
    fontStyle: 'normal',
    textAlign: 'center',
    locked: false,
    groupId: null,
    mindmapNode: true,
    branchColor,
    collapsedBranch: false,
  };
  const arrow = makeConnectorArrow(parentEl, child, branchColor);
  return { child, arrow };
}

export function createMindmapSiblingPair(elements, nodeEl, { text = 'Sibling Topic' } = {}) {
  const { nodes, parentMap } = buildMindmapGraph(elements);
  const parentId = parentMap.get(nodeEl.id);
  const parentEl = parentId ? nodes.get(parentId) : null;
  if (!parentEl) {
    // Root node: create a child instead
    return createMindmapNodePair(elements, nodeEl, { text });
  }
  return createMindmapNodePair(elements, parentEl, {
    text,
    color: nodeEl.branchColor || parentEl.branchColor,
  });
}

export function toggleMindmapBranchCollapse(elements, nodeEl) {
  const nextCollapsed = !nodeEl.collapsedBranch;
  nodeEl.collapsedBranch = nextCollapsed;
  const descendants = new Set(collectBranchDescendantIds(elements, nodeEl.id));
  for (const el of elements) {
    if (descendants.has(el.id)) {
      el.hidden = nextCollapsed;
    } else if (
      (el.type === 'arrow' || el.type === 'line') &&
      (descendants.has(el.endBinding?.elementId) || descendants.has(el.startBinding?.elementId))
    ) {
      el.hidden = nextCollapsed;
    }
  }
  return { collapsed: nextCollapsed, affectedCount: descendants.size };
}

/**
 * Deterministic layout engine for Mindmaps:
 * mode: 'horizontal' | 'vertical' | 'radial'
 * Preserves all node text, colors, icons, and edge relationships cleanly.
 */
export function layoutMindmap(elements, anchorEl, mode = 'horizontal') {
  const root = findMindmapRoot(elements, anchorEl);
  if (!root) return { moved: 0, rootId: null };
  const { nodes, childrenMap } = buildMindmapGraph(elements);
  const visited = new Set();

  function buildTree(id, depth = 0) {
    if (visited.has(id) || !nodes.has(id)) return null;
    visited.add(id);
    const el = nodes.get(id);
    const kids = el.collapsedBranch
      ? []
      : (childrenMap.get(id) || []).map((cid) => buildTree(cid, depth + 1)).filter(Boolean);
    return { id, el, depth, kids, span: 1 };
  }

  const tree = buildTree(root.id, 0);
  if (!tree) return { moved: 0, rootId: null };

  function computeSpan(node) {
    if (!node.kids.length) {
      node.span = 1;
      return 1;
    }
    let total = 0;
    for (const k of node.kids) total += computeSpan(k);
    node.span = Math.max(1, total);
    return node.span;
  }
  computeSpan(tree);

  const originX = root.x;
  const originY = root.y;
  let moved = 0;

  if (mode === 'horizontal') {
    const gapX = 248;
    const gapY = 84;
    function placeH(node, depth, startRow) {
      const centerRow = startRow + (node.span - 1) / 2;
      const nx = Math.round(originX + depth * gapX);
      const ny = Math.round(originY + (centerRow - (tree.span - 1) / 2) * gapY);
      node.el.x = nx;
      node.el.y = ny;
      moved++;
      let cur = startRow;
      for (const k of node.kids) {
        placeH(k, depth + 1, cur);
        cur += k.span;
      }
    }
    placeH(tree, 0, 0);
  } else if (mode === 'vertical') {
    const gapX = 216;
    const gapY = 124;
    function placeV(node, depth, startCol) {
      const centerCol = startCol + (node.span - 1) / 2;
      const nx = Math.round(originX + (centerCol - (tree.span - 1) / 2) * gapX);
      const ny = Math.round(originY + depth * gapY);
      node.el.x = nx;
      node.el.y = ny;
      moved++;
      let cur = startCol;
      for (const k of node.kids) {
        placeV(k, depth + 1, cur);
        cur += k.span;
      }
    }
    placeV(tree, 0, 0);
  } else {
    // Radial layout
    tree.el.x = originX;
    tree.el.y = originY;
    moved++;
    function placeRadial(node, angleStart, angleEnd, depth) {
      if (!node.kids.length) return;
      const radius = depth * 235;
      let curAngle = angleStart;
      const range = angleEnd - angleStart;
      for (const k of node.kids) {
        const share = range * (k.span / node.span);
        const mid = curAngle + share / 2;
        k.el.x = Math.round(originX + Math.cos(mid) * radius);
        k.el.y = Math.round(originY + Math.sin(mid) * radius);
        moved++;
        placeRadial(k, curAngle, curAngle + share, depth + 1);
        curAngle += share;
      }
    }
    placeRadial(tree, -Math.PI, Math.PI, 1);
  }

  // Re-snap all connected arrows cleanly to updated box positions
  for (const el of elements) {
    if (el.type !== 'arrow' && el.type !== 'line') continue;
    const s = nodes.get(el.startBinding?.elementId);
    const e = nodes.get(el.endBinding?.elementId);
    if (!s || !e) continue;
    if (mode === 'vertical') {
      el.startBinding.anchor = 'bottom';
      el.endBinding.anchor = 'top';
      el.x = Math.round(s.x + (s.width || 160) / 2);
      el.y = Math.round(s.y + (s.height || 52));
      el.x2 = Math.round(e.x + (e.width || 160) / 2);
      el.y2 = Math.round(e.y);
    } else if (mode === 'horizontal') {
      el.startBinding.anchor = 'right';
      el.endBinding.anchor = 'left';
      el.x = Math.round(s.x + (s.width || 160));
      el.y = Math.round(s.y + (s.height || 52) / 2);
      el.x2 = Math.round(e.x);
      el.y2 = Math.round(e.y + (e.height || 52) / 2);
    } else {
      const dx = e.x - s.x;
      const dy = e.y - s.y;
      if (Math.abs(dx) >= Math.abs(dy)) {
        el.startBinding.anchor = dx >= 0 ? 'right' : 'left';
        el.endBinding.anchor = dx >= 0 ? 'left' : 'right';
      } else {
        el.startBinding.anchor = dy >= 0 ? 'bottom' : 'top';
        el.endBinding.anchor = dy >= 0 ? 'top' : 'bottom';
      }
      el.x = Math.round(s.x + (s.width || 160) / 2);
      el.y = Math.round(s.y + (s.height || 52) / 2);
      el.x2 = Math.round(e.x + (e.width || 160) / 2);
      el.y2 = Math.round(e.y + (e.height || 52) / 2);
    }
  }

  return { moved, rootId: root.id };
}

export function navigateMindmapByKey(elements, selectedEl, key) {
  if (!selectedEl) return null;
  const { nodes, childrenMap, parentMap } = buildMindmapGraph(elements);
  if (key === 'ArrowRight') {
    const kids = (childrenMap.get(selectedEl.id) || []).filter((id) => !nodes.get(id)?.hidden);
    return kids.length ? nodes.get(kids[0]) : null;
  }
  if (key === 'ArrowLeft') {
    const pid = parentMap.get(selectedEl.id);
    return pid ? nodes.get(pid) : null;
  }
  if (key === 'ArrowUp' || key === 'ArrowDown') {
    const pid = parentMap.get(selectedEl.id);
    if (!pid) return null;
    const sibs = (childrenMap.get(pid) || []).filter((id) => !nodes.get(id)?.hidden);
    const idx = sibs.indexOf(selectedEl.id);
    if (idx < 0) return null;
    const nextIdx = key === 'ArrowUp' ? Math.max(0, idx - 1) : Math.min(sibs.length - 1, idx + 1);
    return nodes.get(sibs[nextIdx]) || null;
  }
  return null;
}

/**
 * Converts a mindmap hierarchy into an editable Document Object with headings and bullet lists.
 */
export function mindmapToDocumentOutline(elements, anchorEl) {
  const root = findMindmapRoot(elements, anchorEl);
  if (!root) return null;
  const { nodes, childrenMap } = buildMindmapGraph(elements);
  const visited = new Set();
  const blocks = [];

  function walk(id, depth) {
    if (visited.has(id) || !nodes.has(id)) return;
    visited.add(id);
    const el = nodes.get(id);
    const label = String(el.text || el.title || el.name || 'Node').replace(/\n+/g, ' ').trim();
    const kids = childrenMap.get(id) || [];
    if (depth === 0) {
      blocks.push({ id: generateId('blk'), type: 'heading', level: 1, text: label });
    } else if (depth === 1) {
      blocks.push({ id: generateId('blk'), type: 'heading', level: 2, text: label });
      const leafKids = kids.filter((cid) => (childrenMap.get(cid) || []).length === 0);
      if (leafKids.length) {
        const items = [];
        for (const lcid of leafKids) {
          visited.add(lcid);
          const lEl = nodes.get(lcid);
          if (lEl) items.push(String(lEl.text || lEl.title || 'Item').replace(/\n+/g, ' ').trim());
        }
        if (items.length) blocks.push({ id: generateId('blk'), type: 'bullet', items });
      }
    } else {
      blocks.push({ id: generateId('blk'), type: 'paragraph', text: `${'  '.repeat(depth - 1)}• ${label}` });
    }
    for (const cid of kids) {
      if (!visited.has(cid)) walk(cid, depth + 1);
    }
  }

  walk(root.id, 0);
  const doc = createDocumentElement({
    x: Math.round(root.x + 60),
    y: Math.round(root.y + 220),
    title: `${String(root.text || 'Mindmap').split('\n')[0]} — Outline`,
  });
  doc.blocks = blocks.length ? blocks : doc.blocks;
  return doc;
}

// ============================================================================
// Studio Side Panels (Research Studio, Business Studio, Mindmap Studio)
// ============================================================================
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

export function renderResearchStudioPanel(container, { elements, t, onInsertSmart, onFocusElement, onLinkElements }) {
  container.innerHTML = '';
  let statusFilter = 'all';
  let query = '';
  let linkFromId = '';

  const researchCards = (elements || []).filter((e) => e.type === 'smart' && isResearchSmartType(e.smartType));
  const listWrap = elNode('div', { className: 'wbs-form-stack', style: 'margin-top:10px;' });

  const renderList = () => {
    listWrap.innerHTML = '';
    const filtered = researchCards.filter((c) => {
      const st = c.data?.verificationStatus || 'observation';
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      if (!query) return true;
      const hay = `${c.title || ''} ${c.smartType} ${c.data?.summary || ''} ${c.data?.quote || ''} ${c.data?.description || ''} ${(c.data?.tags || []).join(' ')}`.toLowerCase();
      return hay.includes(query);
    });

    if (!filtered.length) {
      listWrap.appendChild(elNode('div', { className: 'wbs-empty-inline', text: t('researchStudio.empty') }));
      return;
    }

    for (const c of filtered) {
      const ver = c.data?.verificationStatus || 'observation';
      const isLinkingSource = linkFromId === c.id;
      listWrap.appendChild(
        elNode('div', { className: `wbs-studio-item${isLinkingSource ? ' is-active' : ''}` }, [
          elNode(
            'button',
            {
              type: 'button',
              className: 'wbs-studio-item-main',
              onClick: () => onFocusElement(c.id),
            },
            [
              elNode('div', { className: 'wbs-studio-item-title', text: c.title || c.smartType }),
              elNode('div', {
                className: 'wbs-text-subtle',
                text: `${c.smartType.replace('research-', '')} · ${ver}`,
              }),
            ]
          ),
          elNode('button', {
            type: 'button',
            className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
            text: linkFromId ? (isLinkingSource ? t('actions.cancel') : t('researchStudio.linkHere')) : t('researchStudio.link'),
            onClick: () => {
              if (!linkFromId) {
                linkFromId = c.id;
                renderList();
              } else if (linkFromId === c.id) {
                linkFromId = '';
                renderList();
              } else {
                onLinkElements(linkFromId, c.id);
                linkFromId = '';
                renderList();
              }
            },
          }),
        ])
      );
    }
  };

  const quickTypes = [
    ['research-source', 'Source'],
    ['research-competitor', 'Competitor'],
    ['research-evidence', 'Evidence'],
    ['research-finding', 'Finding'],
    ['research-opportunity', 'Opportunity'],
    ['research-question', 'Question'],
    ['research-decision', 'Decision'],
    ['research-inbox', 'Inbox'],
  ];

  container.append(
    elNode('div', { className: 'wbs-field-label', text: t('researchStudio.quickAdd') }),
    elNode(
      'div',
      { className: 'wbs-studio-btn-grid' },
      quickTypes.map(([id, lbl]) =>
        elNode('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
          text: `+ ${lbl}`,
          onClick: () => onInsertSmart(createLiveWidgetElement(id)),
        })
      )
    ),
    elNode('div', { className: 'wbs-field-label', style: 'margin-top:12px;', text: `${t('researchStudio.outline')} (${researchCards.length})` }),
    elNode('input', {
      className: 'wbs-input',
      style: 'margin-top:6px;',
      placeholder: t('researchStudio.searchPlaceholder'),
      onInput: (e) => {
        query = e.target.value.trim().toLowerCase();
        renderList();
      },
    }),
    elNode(
      'div',
      { className: 'wbs-segmented', style: 'margin-top:8px;' },
      [
        ['all', t('hub.all')],
        ['verified', t('researchStudio.verified')],
        ['observation', t('researchStudio.observation')],
        ['hypothesis', t('researchStudio.hypothesis')],
      ].map(([id, lbl]) =>
        elNode('button', {
          type: 'button',
          className: `wbs-seg-btn${statusFilter === id ? ' is-active' : ''}`,
          text: lbl,
          onClick: (e) => {
            statusFilter = id;
            for (const b of e.currentTarget.parentElement.children) b.classList.remove('is-active');
            e.currentTarget.classList.add('is-active');
            renderList();
          },
        })
      )
    ),
    listWrap
  );
  renderList();
}

export function renderBusinessStudioPanel(container, { elements, t, onInsertSmart, onOpenBusinessComponents, onFocusElement }) {
  container.innerHTML = '';
  const frames = (elements || []).filter((e) => e.type === 'frame');
  const bizObjects = (elements || []).filter(
    (e) => e.type === 'smart' && (isBusinessSmartType(e.smartType) || e.smartType === 'manual-stats' || e.smartType === 'income-expense' || e.smartType === 'kanban')
  );

  container.append(
    elNode('div', { className: 'wbs-field-label', text: t('businessStudio.tools') }),
    elNode('div', { className: 'wbs-studio-btn-grid' }, [
      elNode('button', {
        type: 'button',
        className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
        text: `+ ${t('businessStudio.opportunityScoring')}`,
        onClick: () => onInsertSmart(createLiveWidgetElement('opportunity-score')),
      }),
      elNode('button', {
        type: 'button',
        className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
        text: `+ ${t('businessStudio.ideaIncubator')}`,
        onClick: () => onInsertSmart(createLiveWidgetElement('idea-incubator')),
      }),
      elNode('button', {
        type: 'button',
        className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
        text: `+ ${t('liveWidgets.incomeExpense')}`,
        onClick: () => onInsertSmart(createLiveWidgetElement('income-expense')),
      }),
      elNode('button', {
        type: 'button',
        className: 'wbs-btn wbs-btn-sm wbs-btn-primary',
        text: t('businessStudio.openComponents'),
        onClick: onOpenBusinessComponents,
      }),
    ]),
    elNode('div', { className: 'wbs-field-label', style: 'margin-top:12px;', text: `${t('businessStudio.outline')} (${frames.length + bizObjects.length})` })
  );

  const list = elNode('div', { className: 'wbs-form-stack', style: 'margin-top:6px;' });
  for (const f of frames) {
    list.appendChild(
      elNode('button', {
        type: 'button',
        className: 'wbs-studio-item wbs-studio-item-main',
        text: `Frame · ${f.title || f.name || 'Untitled Frame'}`,
        onClick: () => onFocusElement(f.id),
      })
    );
  }
  for (const obj of bizObjects) {
    list.appendChild(
      elNode('button', {
        type: 'button',
        className: 'wbs-studio-item wbs-studio-item-main',
        text: `${obj.title || obj.smartType}`,
        onClick: () => onFocusElement(obj.id),
      })
    );
  }
  if (!frames.length && !bizObjects.length) {
    list.appendChild(elNode('div', { className: 'wbs-empty-inline', text: t('businessStudio.empty') }));
  }
  container.appendChild(list);
}

export function renderMindmapStudioPanel(container, { selectedEl, t, onAddChild, onAddSibling, onToggleCollapse, onLayout, onFitBranch, onConvertOutline, onBranchColor }) {
  container.innerHTML = '';
  const hasNode = Boolean(selectedEl && selectedEl.type !== 'arrow' && selectedEl.type !== 'line');

  container.append(
    elNode('div', { className: 'wbs-field-label', text: t('mindmapStudio.nodeActions') }),
    elNode('div', { className: 'wbs-text-subtle', style: 'margin-bottom:8px;', text: hasNode ? (selectedEl.text || selectedEl.title || 'Selected node').split('\n')[0] : t('mindmapStudio.selectNodeHint') }),
    elNode('div', { className: 'wbs-studio-btn-grid' }, [
      elNode('button', { type: 'button', className: 'wbs-btn wbs-btn-sm wbs-btn-primary', disabled: !hasNode, text: `${t('mindmapStudio.addChild')} (Tab)`, onClick: onAddChild }),
      elNode('button', { type: 'button', className: 'wbs-btn wbs-btn-sm wbs-btn-outline', disabled: !hasNode, text: `${t('mindmapStudio.addSibling')} (Enter)`, onClick: onAddSibling }),
      elNode('button', { type: 'button', className: 'wbs-btn wbs-btn-sm wbs-btn-outline', disabled: !hasNode, text: selectedEl?.collapsedBranch ? t('mindmapStudio.expandBranch') : t('mindmapStudio.collapseBranch'), onClick: onToggleCollapse }),
      elNode('button', { type: 'button', className: 'wbs-btn wbs-btn-sm wbs-btn-outline', disabled: !hasNode, text: t('mindmapStudio.fitBranch'), onClick: onFitBranch }),
    ]),
    elNode('div', { className: 'wbs-field-label', style: 'margin-top:12px;', text: t('mindmapStudio.autoLayout') }),
    elNode('div', { className: 'wbs-studio-btn-grid' }, [
      elNode('button', { type: 'button', className: 'wbs-btn wbs-btn-sm wbs-btn-outline', disabled: !hasNode, text: t('mindmapStudio.horizontalTree'), onClick: () => onLayout('horizontal') }),
      elNode('button', { type: 'button', className: 'wbs-btn wbs-btn-sm wbs-btn-outline', disabled: !hasNode, text: t('mindmapStudio.verticalTree'), onClick: () => onLayout('vertical') }),
      elNode('button', { type: 'button', className: 'wbs-btn wbs-btn-sm wbs-btn-outline', disabled: !hasNode, text: t('mindmapStudio.radialLayout'), onClick: () => onLayout('radial') }),
      elNode('button', { type: 'button', className: 'wbs-btn wbs-btn-sm wbs-btn-outline', disabled: !hasNode, text: t('mindmapStudio.convertOutline'), onClick: onConvertOutline }),
    ]),
    elNode('div', { className: 'wbs-field-label', style: 'margin-top:12px;', text: t('mindmapStudio.branchColor') }),
    elNode(
      'div',
      { className: 'wbs-row-gap', style: 'flex-wrap:wrap;margin-top:6px;' },
      MINDMAP_BRANCH_COLORS.map((hex) =>
        elNode('button', {
          type: 'button',
          className: 'wbs-color-swatch',
          style: `background:${hex};width:22px;height:22px;border-radius:6px;`,
          disabled: !hasNode,
          onClick: () => onBranchColor(hex),
        })
      )
    )
  );
}
