/**
 * Whiteboard Studio 2.2.1 — Connected Smart Objects Engine
 *
 * Safe, typed, cycle-free dataflow connections between compatible whiteboard objects:
 * - checklist -> progress
 * - table -> chart
 * - kanban -> project-progress
 * - calendar -> countdown
 * - table -> manual-stats (sum / avg / count / min / max)
 * - task-list -> daily-planner
 * - board-link / board-navigator -> linked board
 *
 * Zero arbitrary executable expressions or eval().
 */

import { generateId, structuredCloneSafe } from './store.v221.js';

export const CONNECTION_RULES = Object.freeze([
  {
    id: 'checklist-to-progress',
    sourceSmartTypes: ['checklist', 'task-list'],
    targetSmartTypes: ['progress', 'project-progress'],
    label: { en: 'Checklist / Tasks → Progress Bar', sv: 'Checklista / Uppgifter → Förloppsindikator' },
    desc: { en: 'Computes completion percentage automatically.', sv: 'Beräknar slutförandegrad automatiskt.' },
  },
  {
    id: 'table-to-chart',
    sourceSmartTypes: ['table'],
    targetSmartTypes: ['chart'],
    label: { en: 'Table → Chart', sv: 'Tabell → Diagram' },
    desc: { en: 'Plots selected label & numeric value columns.', sv: 'Ritar valda etikett- och sifferkolumner.' },
  },
  {
    id: 'kanban-to-project-progress',
    sourceSmartTypes: ['kanban'],
    targetSmartTypes: ['project-progress', 'progress'],
    label: { en: 'Kanban → Project Progress', sv: 'Kanban → Projektframsteg' },
    desc: { en: 'Calculates completed cards in final column.', sv: 'Beräknar färdiga kort i sista kolumnen.' },
  },
  {
    id: 'calendar-to-countdown',
    sourceSmartTypes: ['calendar'],
    targetSmartTypes: ['countdown'],
    label: { en: 'Calendar Event → Countdown', sv: 'Kalenderhändelse → Nedräkning' },
    desc: { en: 'Syncs next upcoming calendar event date.', sv: 'Synkar nästa kommande kalenderhändelse.' },
  },
  {
    id: 'table-to-stats',
    sourceSmartTypes: ['table'],
    targetSmartTypes: ['manual-stats'],
    label: { en: 'Numeric Table → Statistics Card', sv: 'Siffertabell → Statistikkort' },
    desc: { en: 'Aggregates a numeric column (Sum, Avg, Min, Max, Count).', sv: 'Summerar eller beräknar en numerisk kolumn.' },
  },
  {
    id: 'tasks-to-planner',
    sourceSmartTypes: ['task-list'],
    targetSmartTypes: ['daily-planner'],
    label: { en: 'Task List → Daily Planner', sv: 'Uppgiftslista → Dagsplanering' },
    desc: { en: 'Surfaces active tasks inside your Daily Planner.', sv: 'Visar aktiva uppgifter i din dagsplanering.' },
  },
]);

export function getMatchingRule(sourceEl, targetEl) {
  if (!sourceEl || !targetEl || sourceEl.id === targetEl.id) return null;
  const sType = sourceEl.smartType;
  const tType = targetEl.smartType;
  if (!sType || !tType) return null;
  return (
    CONNECTION_RULES.find(
      (r) => r.sourceSmartTypes.includes(sType) && r.targetSmartTypes.includes(tType)
    ) || null
  );
}

/**
 * Prevents direct self-links and multi-hop circular dependencies via DFS.
 */
export function wouldCreateCycle(connections, sourceId, targetId) {
  if (!sourceId || !targetId) return true;
  if (sourceId === targetId) return true;
  const adj = new Map();
  for (const c of connections || []) {
    if (!adj.has(c.sourceId)) adj.set(c.sourceId, []);
    adj.get(c.sourceId).push(c.targetId);
  }
  // Check if sourceId is already reachable from targetId
  const stack = [targetId];
  const visited = new Set();
  while (stack.length) {
    const cur = stack.pop();
    if (cur === sourceId) return true;
    if (visited.has(cur)) continue;
    visited.add(cur);
    for (const nxt of adj.get(cur) || []) stack.push(nxt);
  }
  return false;
}

export function createConnectionDefinition({ sourceId, targetId, ruleId, config = {} }) {
  return {
    id: generateId('conn'),
    sourceId,
    targetId,
    ruleId,
    config: {
      labelColumn: Number(config.labelColumn) || 0,
      valueColumn: Number(config.valueColumn ?? 1),
      aggregation: config.aggregation || 'sum', // 'sum' | 'avg' | 'min' | 'max' | 'count'
      eventId: config.eventId || '',
    },
    createdAt: Date.now(),
  };
}

function parseNumericCell(val) {
  const cleaned = String(val ?? '')
    .replace(/[,$\s€£kr%]/gi, '')
    .trim();
  if (!cleaned) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

/**
 * Evaluates all board connections deterministically in topological order and returns
 * { changed: boolean, elements: Array, statuses: Map<connId, { ok, message }> }.
 * Never uses eval(); gracefully handles missing/deleted source elements.
 */
export function propagateBoardConnections(elements, connections = []) {
  const list = Array.isArray(elements) ? elements : [];
  const conns = Array.isArray(connections) ? connections : [];
  const statuses = new Map();
  if (!conns.length) return { changed: false, elements: list, statuses };

  const byId = new Map(list.map((e) => [e.id, e]));
  let changed = false;

  // Build topological order (skipping any legacy cyclic edge safely)
  const indeg = new Map();
  const outgoing = new Map();
  for (const c of conns) {
    if (!outgoing.has(c.sourceId)) outgoing.set(c.sourceId, []);
    outgoing.get(c.sourceId).push(c);
    indeg.set(c.targetId, (indeg.get(c.targetId) || 0) + 1);
    if (!indeg.has(c.sourceId)) indeg.set(c.sourceId, 0);
  }
  const queue = [];
  for (const [id, deg] of indeg.entries()) {
    if (deg === 0) queue.push(id);
  }
  const orderedConns = [];
  const seenConns = new Set();
  while (queue.length) {
    const id = queue.shift();
    for (const c of outgoing.get(id) || []) {
      if (seenConns.has(c.id)) continue;
      seenConns.add(c.id);
      orderedConns.push(c);
      const nextDeg = (indeg.get(c.targetId) || 1) - 1;
      indeg.set(c.targetId, nextDeg);
      if (nextDeg <= 0) queue.push(c.targetId);
    }
  }

  for (const c of orderedConns) {
    const src = byId.get(c.sourceId);
    const dst = byId.get(c.targetId);
    if (!src || !dst) {
      statuses.set(c.id, { ok: false, missing: true, message: !src ? 'Source object missing' : 'Target object missing' });
      if (dst && dst.data) {
        if (dst.data.connectionWarning !== 'Source object missing') {
          dst.data.connectionWarning = 'Source object missing';
          changed = true;
        }
      }
      continue;
    }

    if (!dst.data) dst.data = {};
    if (dst.data.connectionWarning) {
      delete dst.data.connectionWarning;
      changed = true;
    }

    const sType = src.smartType;
    const tType = dst.smartType;
    const before = JSON.stringify(dst.data);

    if ((sType === 'checklist' || sType === 'task-list') && (tType === 'progress' || tType === 'project-progress')) {
      const items = Array.isArray(src.data?.items) ? src.data.items : [];
      const done = items.filter((i) => i.done).length;
      const pct = items.length ? Math.round((done / items.length) * 100) : 0;
      if (tType === 'progress') {
        dst.data.mode = 'linked';
        dst.data.sourceId = src.id;
        dst.data.value = pct;
        dst.data.label = `${src.title || 'Checklist'} (${done}/${items.length})`;
      } else {
        dst.data.progress = pct;
        dst.data.sourceLabel = `${src.title || 'Checklist'} (${done}/${items.length})`;
      }
      statuses.set(c.id, { ok: true, message: `${pct}% (${done}/${items.length})` });
    } else if (sType === 'kanban' && (tType === 'project-progress' || tType === 'progress')) {
      const cols = Array.isArray(src.data?.columns) ? src.data.columns : [];
      const totalCards = cols.reduce((acc, col) => acc + (col.cards?.length || 0), 0);
      const doneCol = cols.find((col) => /done|complete|klar|fardig|färdig/i.test(col.title || '')) || cols[cols.length - 1];
      const doneCards = doneCol?.cards?.length || 0;
      const pct = totalCards ? Math.round((doneCards / totalCards) * 100) : 0;
      if (tType === 'progress') {
        dst.data.mode = 'manual';
        dst.data.value = pct;
        dst.data.label = `${src.title || 'Kanban'} (${doneCards}/${totalCards})`;
      } else {
        dst.data.progress = pct;
        dst.data.sourceLabel = `${src.title || 'Kanban'} · ${doneCards}/${totalCards} done`;
      }
      statuses.set(c.id, { ok: true, message: `${pct}% (${doneCards}/${totalCards} cards)` });
    } else if (sType === 'table' && tType === 'chart') {
      const rows = Array.isArray(src.data?.rows) ? src.data.rows : [];
      const hasSeparateHeaders = Array.isArray(src.data?.headers) && src.data.headers.length > 0;
      const lCol = Math.max(0, Number(c.config?.labelColumn) || 0);
      const vCol = Math.max(0, Number(c.config?.valueColumn ?? 1));
      const dataRows = hasSeparateHeaders ? rows : (rows.length > 1 && parseNumericCell(rows[0]?.[vCol]) === null ? rows.slice(1) : rows);
      const labels = [];
      const values = [];
      const points = [];
      for (const r of dataRows) {
        if (!Array.isArray(r)) continue;
        const lbl = String(r[lCol] ?? '').trim();
        const num = parseNumericCell(r[vCol]);
        if (lbl || num !== null) {
          const cleanLbl = lbl || `Row ${labels.length + 1}`;
          const cleanVal = num ?? 0;
          labels.push(cleanLbl);
          values.push(cleanVal);
          points.push({ label: cleanLbl, value: cleanVal });
        }
      }
      dst.data.points = points;
      dst.data.labels = labels;
      dst.data.values = values;
      dst.data.sourceLabel = src.title || 'Table';
      statuses.set(c.id, { ok: true, message: `${points.length} points synced` });
    } else if (sType === 'table' && tType === 'manual-stats') {
      const rows = Array.isArray(src.data?.rows) ? src.data.rows : [];
      const hasSeparateHeaders = Array.isArray(src.data?.headers) && src.data.headers.length > 0;
      const headers = hasSeparateHeaders ? src.data.headers : (Array.isArray(rows[0]) ? rows[0] : []);
      const vCol = Math.max(0, Number(c.config?.valueColumn ?? 1));
      const agg = c.config?.aggregation || 'sum';
      const startRow = hasSeparateHeaders ? 0 : (rows.length > 1 && parseNumericCell(rows[0]?.[vCol]) === null ? 1 : 0);
      const nums = [];
      for (let r = startRow; r < rows.length; r++) {
        const n = parseNumericCell(rows[r]?.[vCol]);
        if (n !== null) nums.push(n);
      }
      let out = 0;
      if (agg === 'count') out = nums.length;
      else if (agg === 'sum') out = nums.reduce((a, b) => a + b, 0);
      else if (agg === 'avg') out = nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;
      else if (agg === 'min') out = nums.length ? Math.min(...nums) : 0;
      else if (agg === 'max') out = nums.length ? Math.max(...nums) : 0;
      const rounded = Math.round(out * 100) / 100;
      dst.data.value = String(rounded);
      dst.data.sourceLabel = `${agg.toUpperCase()}(${headers[vCol] || `Col ${vCol + 1}`}) from ${src.title || 'Table'}`;
      statuses.set(c.id, { ok: true, message: `${agg.toUpperCase()} = ${rounded}` });
    } else if (sType === 'calendar' && tType === 'countdown') {
      const evs = Array.isArray(src.data?.events) ? src.data.events : [];
      const todayStr = new Date().toISOString().slice(0, 10);
      let chosen = c.config?.eventId ? evs.find((e) => e.id === c.config.eventId) : null;
      if (!chosen) {
        const sorted = [...evs]
          .filter((e) => e && e.date)
          .sort((a, b) => String(a.date).localeCompare(String(b.date)));
        chosen = sorted.find((e) => String(e.date) >= todayStr) || sorted[0] || null;
      }
      if (chosen) {
        dst.data.targetDate = chosen.date;
        dst.data.label = chosen.title || 'Calendar Event';
        dst.data.sourceLabel = src.title || 'Calendar';
        statuses.set(c.id, { ok: true, message: `${chosen.title} (${chosen.date})` });
      } else {
        statuses.set(c.id, { ok: false, message: 'No events in calendar' });
      }
    } else if (sType === 'task-list' && tType === 'daily-planner') {
      const items = Array.isArray(src.data?.items) ? src.data.items : [];
      dst.data.syncedTasks = items
        .filter((it) => !it.done)
        .slice(0, 8)
        .map((it) => ({
          id: it.id,
          text: it.text,
          priority: it.priority || 'medium',
          due: it.due || '',
          sourceId: src.id,
        }));
      dst.data.sourceLabel = src.title || 'Task List';
      statuses.set(c.id, { ok: true, message: `${dst.data.syncedTasks.length} active tasks` });
    } else {
      statuses.set(c.id, { ok: false, message: 'Incompatible object types' });
    }

    if (JSON.stringify(dst.data) !== before) {
      changed = true;
    }
  }

  return { changed, elements: list, statuses };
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
 * Visual Connection Configuration Modal with explicit Save & Cancel, cycle prevention,
 * missing-source inspection, and column/aggregation settings.
 */
export function openConnectionsModal(modalBackdrop, { elements, connections = [], t, onSave, onClose }) {
  modalBackdrop.innerHTML = '';
  const lang = t?.lang || 'en';
  const smartEls = (elements || []).filter((e) => e.type === 'smart');
  const byId = new Map(smartEls.map((e) => [e.id, e]));
  let draftConns = structuredCloneSafe(connections || []);
  let dirty = false;
  let errorText = '';

  const listWrap = elNode('div', { className: 'wbs-form-stack' });
  const formWrap = elNode('div', { className: 'wbs-settings-card' });
  const statusSpan = elNode('span', { className: 'wbs-unsaved-indicator', text: '' });
  const errorBanner = elNode('div', { className: 'wbs-val-error', hidden: true });

  const markDirty = () => {
    dirty = true;
    statusSpan.textContent = t('persistence.unsavedChanges');
  };

  function showError(msg) {
    errorText = msg || '';
    errorBanner.textContent = errorText;
    errorBanner.hidden = !errorText;
  }

  function renderList() {
    listWrap.innerHTML = '';
    const { statuses } = propagateBoardConnections(structuredCloneSafe(elements || []), draftConns);

    if (!draftConns.length) {
      listWrap.appendChild(elNode('div', { className: 'wbs-empty-inline', text: t('connections.empty') }));
      return;
    }

    draftConns.forEach((c, idx) => {
      const src = byId.get(c.sourceId);
      const dst = byId.get(c.targetId);
      const st = statuses.get(c.id);
      const row = elNode('div', { className: 'wbs-conn-row' }, [
        elNode('div', { className: 'wbs-conn-meta' }, [
          elNode('div', {
            className: 'wbs-conn-title',
            text: `${src ? src.title || src.smartType : 'Missing source'} → ${dst ? dst.title || dst.smartType : 'Missing target'}`,
          }),
          elNode('div', {
            className: `wbs-text-subtle${st?.ok === false ? ' wbs-text-danger' : ''}`,
            text: st?.message || c.ruleId,
          }),
        ]),
        elNode('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-sm wbs-btn-danger',
          text: t('actions.delete'),
          onClick: () => {
            draftConns.splice(idx, 1);
            markDirty();
            renderList();
          },
        }),
      ]);
      listWrap.appendChild(row);
    });
  }

  function renderCreator() {
    formWrap.innerHTML = '';
    if (smartEls.length < 2) {
      formWrap.appendChild(elNode('div', { className: 'wbs-text-subtle', text: t('connections.needTwoObjects') }));
      return;
    }

    let srcId = smartEls[0]?.id || '';
    let dstId = '';
    let valueColumn = 1;
    let labelColumn = 0;
    let aggregation = 'sum';

    const srcSelect = elNode(
      'select',
      {
        className: 'wbs-select',
        style: 'flex:1;',
        onChange: (e) => {
          srcId = e.target.value;
          refreshTargets();
        },
      },
      smartEls.map((e) => elNode('option', { value: e.id, text: `${e.title || e.smartType} (${e.smartType})` }))
    );

    const dstSelect = elNode('select', {
      className: 'wbs-select',
      style: 'flex:1;',
      onChange: (e) => {
        dstId = e.target.value;
        renderExtraConfig();
      },
    });

    const extraWrap = elNode('div', { className: 'wbs-row-gap', style: 'margin-top:8px;flex-wrap:wrap;' });
    const ruleDesc = elNode('div', { className: 'wbs-text-subtle', style: 'margin-top:6px;' });

    const addBtn = elNode('button', {
      type: 'button',
      className: 'wbs-btn wbs-btn-sm wbs-btn-primary',
      text: t('connections.add'),
      onClick: () => {
        showError('');
        const src = byId.get(srcId);
        const dst = byId.get(dstId);
        const rule = getMatchingRule(src, dst);
        if (!rule) {
          showError(t('connections.incompatible'));
          return;
        }
        if (wouldCreateCycle(draftConns, srcId, dstId)) {
          showError(t('connections.cyclePrevented'));
          return;
        }
        const exists = draftConns.some((c) => c.sourceId === srcId && c.targetId === dstId);
        if (exists) {
          showError(t('connections.duplicate'));
          return;
        }
        draftConns.push(
          createConnectionDefinition({
            sourceId: srcId,
            targetId: dstId,
            ruleId: rule.id,
            config: { labelColumn, valueColumn, aggregation },
          })
        );
        markDirty();
        renderList();
      },
    });

    function renderExtraConfig() {
      extraWrap.innerHTML = '';
      const src = byId.get(srcId);
      const dst = byId.get(dstId);
      const rule = getMatchingRule(src, dst);
      ruleDesc.textContent = rule ? rule.desc[lang] || rule.desc.en : t('connections.noCompatibleTargets');
      addBtn.disabled = !rule;
      if (!rule) return;

      if (src.smartType === 'table') {
        const headers = Array.isArray(src.data?.rows?.[0]) ? src.data.rows[0] : ['Col 1', 'Col 2'];
        if (dst.smartType === 'chart') {
          extraWrap.append(
            elNode('label', { className: 'wbs-field' }, [
              elNode('span', { text: 'Label column' }),
              elNode(
                'select',
                { className: 'wbs-select', onChange: (e) => (labelColumn = Number(e.target.value)) },
                headers.map((h, i) => elNode('option', { value: String(i), text: String(h || `Col ${i + 1}`), selected: i === labelColumn }))
              ),
            ])
          );
        }
        extraWrap.append(
          elNode('label', { className: 'wbs-field' }, [
            elNode('span', { text: 'Value column' }),
            elNode(
              'select',
              { className: 'wbs-select', onChange: (e) => (valueColumn = Number(e.target.value)) },
              headers.map((h, i) => elNode('option', { value: String(i), text: String(h || `Col ${i + 1}`), selected: i === Math.min(valueColumn, headers.length - 1) }))
            ),
          ])
        );
        if (dst.smartType === 'manual-stats') {
          extraWrap.append(
            elNode('label', { className: 'wbs-field' }, [
              elNode('span', { text: 'Aggregation' }),
              elNode(
                'select',
                { className: 'wbs-select', onChange: (e) => (aggregation = e.target.value) },
                ['sum', 'avg', 'count', 'min', 'max'].map((a) =>
                  elNode('option', { value: a, text: a.toUpperCase(), selected: a === aggregation })
                )
              ),
            ])
          );
        }
      }
    }

    function refreshTargets() {
      dstSelect.innerHTML = '';
      const src = byId.get(srcId);
      const compatible = smartEls.filter((cand) => Boolean(getMatchingRule(src, cand)));
      if (!compatible.length) {
        dstId = '';
        dstSelect.appendChild(elNode('option', { value: '', text: t('connections.noCompatibleTargets') }));
      } else {
        dstId = compatible[0].id;
        for (const cand of compatible) {
          dstSelect.appendChild(elNode('option', { value: cand.id, text: `${cand.title || cand.smartType} (${cand.smartType})` }));
        }
      }
      renderExtraConfig();
    }

    formWrap.append(
      elNode('div', { className: 'wbs-field-label', text: t('connections.createNew') }),
      elNode('div', { className: 'wbs-row-gap', style: 'margin-top:6px;flex-wrap:wrap;' }, [srcSelect, elNode('span', { text: '→' }), dstSelect, addBtn]),
      extraWrap,
      ruleDesc
    );
    refreshTargets();
  }

  renderCreator();
  renderList();

  const saveBtn = elNode('button', {
    type: 'button',
    className: 'wbs-btn wbs-btn-primary',
    text: t('actions.save'),
    onClick: async () => {
      try {
        await onSave(draftConns);
        dirty = false;
        onClose();
      } catch (err) {
        showError(`${t('persistence.saveFailed')}: ${err instanceof Error ? err.message : String(err)}`);
      }
    },
  });

  const modal = elNode('div', { className: 'wbs-modal wbs-modal-lg' }, [
    elNode('div', { className: 'wbs-modal-header' }, [
      elNode('div', { className: 'wbs-modal-title-group' }, [
        elNode('span', { className: 'wbs-modal-title', text: t('connections.title') }),
        elNode('span', { className: 'wbs-modal-subtitle', text: t('connections.subtitle') }),
      ]),
      elNode('button', { type: 'button', className: 'wbs-btn wbs-btn-sm', text: '×', onClick: onClose }),
    ]),
    errorBanner,
    elNode('div', { className: 'wbs-modal-body wbs-form-stack' }, [formWrap, listWrap]),
    elNode('div', { className: 'wbs-modal-footer wbs-flex-between' }, [
      statusSpan,
      elNode('div', { className: 'wbs-row-gap' }, [
        elNode('button', { type: 'button', className: 'wbs-btn wbs-btn-outline', text: t('actions.cancel'), onClick: onClose }),
        saveBtn,
      ]),
    ]),
  ]);

  modal.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Escape') onClose();
  });

  modalBackdrop.appendChild(modal);
  modalBackdrop.hidden = false;
}
