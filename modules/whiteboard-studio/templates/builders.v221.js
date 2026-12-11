/**
 * Whiteboard Studio 2.0 — Structured Template Object Builders & Validator.
 * Compiles compact declarative template specs into rich, editable Canvas 2D objects
 * with real frames, shapes, sticky notes, typography, and bound connector arrows.
 */

import { generateId } from '../store.v221.js';

export const VALID_ELEMENT_TYPES = new Set([
  'frame',
  'rect',
  'ellipse',
  'diamond',
  'triangle',
  'sticky',
  'text',
  'line',
  'arrow',
  'pen',
  'highlighter',
  'image',
]);

const PALETTES = {
  neutral: { accent: '#171717', soft: '#f4f4f5', border: '#d4d4d8', text: '#171717', sticky: '#fef08a' },
  blue: { accent: '#2563eb', soft: '#eff6ff', border: '#93c5fd', text: '#1e3a8a', sticky: '#bfdbfe' },
  emerald: { accent: '#059669', soft: '#ecfdf5', border: '#6ee7b7', text: '#064e3b', sticky: '#bbf7d0' },
  amber: { accent: '#d97706', soft: '#fffbeb', border: '#fcd34d', text: '#78350f', sticky: '#fef08a' },
  violet: { accent: '#7c3aed', soft: '#f5f3ff', border: '#c4b5fd', text: '#4c1d95', sticky: '#ddd6fe' },
  rose: { accent: '#e11d48', soft: '#fff1f2', border: '#fda4af', text: '#881337', sticky: '#fbcfe8' },
  cyan: { accent: '#0891b2', soft: '#ecfeff', border: '#67e8f9', text: '#164e63', sticky: '#cffafe' },
  orange: { accent: '#ea580c', soft: '#fff7ed', border: '#fdba74', text: '#7c2d12', sticky: '#fed7aa' },
};

const PALETTE_CYCLE = ['blue', 'emerald', 'violet', 'amber', 'rose', 'cyan', 'orange', 'neutral'];

function getPal(name, idx = 0) {
  return PALETTES[name] || PALETTES[PALETTE_CYCLE[idx % PALETTE_CYCLE.length]];
}

function mkFrame(id, x, y, width, height, title, stroke = '#d4d4d8', fill = 'rgba(23,23,23,0.018)') {
  return {
    id,
    type: 'frame',
    x,
    y,
    width,
    height,
    rotation: 0,
    title,
    stroke,
    fill,
    strokeWidth: 1.5,
    opacity: 1,
    locked: false,
    groupId: null,
  };
}

function mkRect(id, x, y, width, height, text = '', opts = {}) {
  return {
    id,
    type: 'rect',
    x,
    y,
    width,
    height,
    rotation: 0,
    stroke: opts.stroke ?? '#171717',
    fill: opts.fill ?? '#ffffff',
    strokeWidth: opts.strokeWidth ?? 1.5,
    strokeStyle: opts.strokeStyle ?? 'solid',
    opacity: opts.opacity ?? 1,
    cornerRadius: opts.cornerRadius ?? 8,
    text,
    textColor: opts.textColor ?? '#171717',
    fontFamily: opts.fontFamily ?? 'sans',
    fontSize: opts.fontSize ?? 14,
    fontWeight: opts.fontWeight ?? '600',
    fontStyle: 'normal',
    textAlign: opts.textAlign ?? 'center',
    locked: false,
    groupId: null,
  };
}

function mkEllipse(id, x, y, width, height, text = '', opts = {}) {
  return {
    ...mkRect(id, x, y, width, height, text, opts),
    type: 'ellipse',
    cornerRadius: 0,
  };
}

function mkDiamond(id, x, y, width, height, text = '', opts = {}) {
  return {
    ...mkRect(id, x, y, width, height, text, opts),
    type: 'diamond',
    cornerRadius: 0,
  };
}

function mkText(id, x, y, width, height, text, opts = {}) {
  return {
    id,
    type: 'text',
    x,
    y,
    width,
    height,
    rotation: 0,
    text,
    textColor: opts.textColor ?? '#171717',
    fontFamily: opts.fontFamily ?? 'sans',
    fontSize: opts.fontSize ?? 15,
    fontWeight: opts.fontWeight ?? '600',
    fontStyle: opts.fontStyle ?? 'normal',
    textAlign: opts.textAlign ?? 'left',
    opacity: 1,
    locked: false,
    groupId: null,
  };
}

function mkSticky(id, x, y, width, height, text, fill = '#fef08a', textColor = '#27272a') {
  return {
    id,
    type: 'sticky',
    x,
    y,
    width,
    height,
    rotation: 0,
    fill,
    textColor,
    text,
    fontFamily: 'sans',
    fontSize: 13,
    fontWeight: '500',
    fontStyle: 'normal',
    textAlign: 'left',
    opacity: 1,
    locked: false,
    groupId: null,
  };
}

function anchorPoint(el, anchor) {
  if (anchor === 'top') return { x: el.x + el.width / 2, y: el.y };
  if (anchor === 'bottom') return { x: el.x + el.width / 2, y: el.y + el.height };
  if (anchor === 'left') return { x: el.x, y: el.y + el.height / 2 };
  if (anchor === 'right') return { x: el.x + el.width, y: el.y + el.height / 2 };
  return { x: el.x + el.width / 2, y: el.y + el.height / 2 };
}

function mkArrow(id, fromEl, fromAnchor, toEl, toAnchor, opts = {}) {
  const p1 = anchorPoint(fromEl, fromAnchor);
  const p2 = anchorPoint(toEl, toAnchor);
  return {
    id,
    type: opts.lineOnly ? 'line' : 'arrow',
    x: p1.x,
    y: p1.y,
    x2: p2.x,
    y2: p2.y,
    rotation: 0,
    stroke: opts.stroke ?? '#52525b',
    strokeWidth: opts.strokeWidth ?? 1.8,
    strokeStyle: opts.strokeStyle ?? 'solid',
    opacity: 1,
    arrowStart: Boolean(opts.arrowStart),
    arrowEnd: opts.lineOnly ? false : opts.arrowEnd !== false,
    startBinding: { elementId: fromEl.id, anchor: fromAnchor },
    endBinding: { elementId: toEl.id, anchor: toAnchor },
    locked: false,
    groupId: null,
  };
}

/**
 * Compile a template definition into editable whiteboard elements.
 */
export function buildTemplateElements(tpl) {
  const layout = tpl.layout || 'columns';
  const cfg = tpl.config || {};
  const title = tpl.name?.en || tpl.id;
  const pal = getPal(cfg.palette || 'blue');
  let seq = 0;
  const uid = (p = 't') => `${tpl.id}_${p}_${++seq}`;
  const els = [];

  if (layout === 'canvasGrid') {
    // Classic multi-zone canvas (BMC, Lean Canvas, Value Prop, Strategy Canvas)
    const cells = cfg.cells || [];
    const colW = 210;
    const rowH = 190;
    const maxCol = Math.max(...cells.map((c) => c.col + (c.colSpan || 1)), 5);
    const maxRow = Math.max(...cells.map((c) => c.row + (c.rowSpan || 1)), 3);
    const pad = 28;
    const gap = 12;
    const totalW = pad * 2 + maxCol * colW + (maxCol - 1) * gap;
    const totalH = pad * 2 + 56 + maxRow * rowH + (maxRow - 1) * gap;
    els.push(mkFrame(uid('f'), 0, 0, totalW, totalH, title));
    els.push(mkText(uid('h'), pad, 20, totalW - pad * 2, 34, title, { fontSize: 22, fontWeight: '700' }));

    cells.forEach((cell, idx) => {
      const cp = getPal(cell.color, idx);
      const x = pad + cell.col * (colW + gap);
      const y = pad + 48 + cell.row * (rowH + gap);
      const w = (cell.colSpan || 1) * colW + ((cell.colSpan || 1) - 1) * gap;
      const h = (cell.rowSpan || 1) * rowH + ((cell.rowSpan || 1) - 1) * gap;
      els.push(mkRect(uid('box'), x, y, w, h, '', { fill: '#ffffff', stroke: cp.border, cornerRadius: 10 }));
      els.push(
        mkRect(uid('hdr'), x, y, w, 36, cell.title, {
          fill: cp.soft,
          stroke: cp.border,
          textColor: cp.text,
          fontSize: 13,
          fontWeight: '700',
          cornerRadius: 8,
        })
      );
      if (cell.hint) {
        els.push(mkText(uid('hint'), x + 12, y + 44, w - 24, 34, cell.hint, { fontSize: 11, fontWeight: '400', textColor: '#71717a' }));
      }
      if (cell.note) {
        els.push(mkSticky(uid('st'), x + 14, y + 76, Math.min(w - 28, 180), Math.min(h - 90, 96), cell.note, cp.sticky));
      }
    });
    return els;
  }

  if (layout === 'matrix2x2') {
    const quads = cfg.quadrants || [
      { title: 'Quadrant 1', hint: 'High Priority', note: 'Key item', color: 'emerald' },
      { title: 'Quadrant 2', hint: 'Plan Next', note: 'Strategic focus', color: 'blue' },
      { title: 'Quadrant 3', hint: 'Delegate / Monitor', note: 'Secondary item', color: 'amber' },
      { title: 'Quadrant 4', hint: 'Eliminate / Low', note: 'De-prioritize', color: 'rose' },
    ];
    const qw = 360;
    const qh = 250;
    const gap = 16;
    const leftPad = 68;
    const topPad = 84;
    const totalW = leftPad + qw * 2 + gap + 36;
    const totalH = topPad + qh * 2 + gap + 56;
    els.push(mkFrame(uid('f'), 0, 0, totalW, totalH, title));
    els.push(mkText(uid('h'), leftPad, 22, totalW - 100, 32, title, { fontSize: 22, fontWeight: '700' }));

    if (cfg.xAxis) {
      els.push(mkText(uid('xa'), leftPad, totalH - 36, qw * 2 + gap, 24, cfg.xAxis, { fontSize: 13, textAlign: 'center', textColor: '#52525b' }));
    }
    if (cfg.yAxis) {
      els.push(mkText(uid('ya'), 10, topPad + qh - 14, 54, 48, cfg.yAxis, { fontSize: 12, textAlign: 'center', textColor: '#52525b' }));
    }

    quads.slice(0, 4).forEach((q, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = leftPad + col * (qw + gap);
      const y = topPad + row * (qh + gap);
      const qp = getPal(q.color, idx);
      els.push(mkRect(uid('q'), x, y, qw, qh, '', { fill: qp.soft, stroke: qp.border, cornerRadius: 12 }));
      els.push(mkText(uid('qt'), x + 16, y + 14, qw - 32, 26, q.title, { fontSize: 15, fontWeight: '700', textColor: qp.text }));
      if (q.hint) {
        els.push(mkText(uid('qh'), x + 16, y + 40, qw - 32, 24, q.hint, { fontSize: 12, fontWeight: '400', textColor: '#52525b' }));
      }
      const notes = Array.isArray(q.notes) ? q.notes : [q.note || 'Add note...'];
      notes.slice(0, 2).forEach((n, ni) => {
        els.push(mkSticky(uid('st'), x + 16 + ni * 168, y + 78, 156, 134, n, qp.sticky));
      });
    });
    return els;
  }

  if (layout === 'columns') {
    const cols = cfg.columns || [];
    const colW = cols.length > 5 ? 200 : 230;
    const colH = 440;
    const gap = 16;
    const pad = 28;
    const totalW = pad * 2 + cols.length * colW + Math.max(0, cols.length - 1) * gap;
    const totalH = pad * 2 + 54 + colH;
    els.push(mkFrame(uid('f'), 0, 0, totalW, totalH, title));
    els.push(mkText(uid('h'), pad, 20, totalW - pad * 2, 32, title, { fontSize: 22, fontWeight: '700' }));

    cols.forEach((col, idx) => {
      const cp = getPal(col.color, idx);
      const x = pad + idx * (colW + gap);
      const y = pad + 48;
      els.push(mkRect(uid('col'), x, y, colW, colH, '', { fill: '#ffffff', stroke: '#e4e4e7', cornerRadius: 10 }));
      els.push(
        mkRect(uid('ch'), x, y, colW, 42, col.title, {
          fill: cp.soft,
          stroke: cp.border,
          textColor: cp.text,
          fontSize: 13.5,
          fontWeight: '700',
          cornerRadius: 8,
        })
      );
      const items = col.items || ['Item 1', 'Item 2'];
      items.slice(0, 3).forEach((item, ii) => {
        const iy = y + 58 + ii * 118;
        if (cfg.cardStyle === 'rect') {
          els.push(mkRect(uid('card'), x + 12, iy, colW - 24, 102, item, { fill: '#fafafa', stroke: '#d4d4d8', fontSize: 13, fontWeight: '500', textAlign: 'left' }));
        } else {
          els.push(mkSticky(uid('st'), x + 14, iy, colW - 28, 104, item, cp.sticky));
        }
      });
    });
    return els;
  }

  if (layout === 'flowchart') {
    const steps = cfg.steps || [];
    const nodeW = 190;
    const nodeH = 78;
    const gapX = 76;
    const pad = 42;
    const totalW = pad * 2 + steps.length * nodeW + Math.max(0, steps.length - 1) * gapX;
    const hasBranches = steps.some((s) => s.branch);
    const totalH = hasBranches ? 460 : 280;
    els.push(mkFrame(uid('f'), 0, 0, totalW, totalH, title));
    els.push(mkText(uid('h'), pad, 22, totalW - pad * 2, 32, title, { fontSize: 22, fontWeight: '700' }));

    const nodes = [];
    const mainY = 120;
    steps.forEach((step, idx) => {
      const sp = getPal(step.color, idx);
      const x = pad + idx * (nodeW + gapX);
      let node;
      if (step.shape === 'ellipse') {
        node = mkEllipse(uid('n'), x, mainY, nodeW, nodeH, step.label, { fill: sp.soft, stroke: sp.accent, textColor: sp.text });
      } else if (step.shape === 'diamond') {
        node = mkDiamond(uid('n'), x + 10, mainY - 18, nodeW - 20, nodeH + 36, step.label, { fill: sp.soft, stroke: sp.accent, textColor: sp.text, fontSize: 13 });
      } else {
        node = mkRect(uid('n'), x, mainY, nodeW, nodeH, step.label, { fill: '#ffffff', stroke: sp.accent, textColor: '#171717', cornerRadius: 10 });
      }
      els.push(node);
      nodes.push(node);

      if (idx > 0) {
        els.push(mkArrow(uid('a'), nodes[idx - 1], 'right', node, 'left', { stroke: '#52525b' }));
      }
      if (step.branch) {
        const br = mkRect(uid('br'), x, mainY + 178, nodeW, 74, step.branch, {
          fill: '#fff7ed',
          stroke: '#ea580c',
          textColor: '#7c2d12',
          cornerRadius: 10,
          fontSize: 13,
        });
        els.push(br);
        els.push(mkArrow(uid('ba'), node, 'bottom', br, 'top', { stroke: '#ea580c', strokeStyle: 'dashed' }));
      }
    });
    return els;
  }

  if (layout === 'architecture') {
    const tiers = cfg.tiers || [];
    const pad = 32;
    const tierH = 128;
    const tierGap = 38;
    const maxNodes = Math.max(...tiers.map((t) => (t.nodes || []).length), 3);
    const nodeW = 186;
    const nodeGap = 24;
    const innerW = maxNodes * nodeW + (maxNodes - 1) * nodeGap;
    const totalW = pad * 2 + innerW + 48;
    const totalH = pad * 2 + 54 + tiers.length * tierH + Math.max(0, tiers.length - 1) * tierGap;
    els.push(mkFrame(uid('f'), 0, 0, totalW, totalH, title));
    els.push(mkText(uid('h'), pad, 20, totalW - pad * 2, 32, title, { fontSize: 22, fontWeight: '700' }));

    const tierNodeGroups = [];
    tiers.forEach((tier, ti) => {
      const tp = getPal(tier.color, ti);
      const ty = pad + 52 + ti * (tierH + tierGap);
      els.push(mkRect(uid('tier'), pad, ty, totalW - pad * 2, tierH, '', { fill: tp.soft, stroke: tp.border, strokeStyle: 'dashed', cornerRadius: 12 }));
      els.push(mkText(uid('tl'), pad + 14, ty + 10, 260, 22, tier.name, { fontSize: 12, fontWeight: '700', textColor: tp.text }));

      const count = tier.nodes.length;
      const rowW = count * nodeW + (count - 1) * nodeGap;
      const startX = pad + (totalW - pad * 2 - rowW) / 2;
      const created = [];
      tier.nodes.forEach((label, ni) => {
        const nx = startX + ni * (nodeW + nodeGap);
        const ny = ty + 38;
        const n = mkRect(uid('node'), nx, ny, nodeW, 68, label, {
          fill: '#ffffff',
          stroke: tp.accent,
          textColor: '#171717',
          cornerRadius: 8,
          fontSize: 13,
        });
        els.push(n);
        created.push(n);
      });
      tierNodeGroups.push(created);

      if (ti > 0) {
        const prev = tierNodeGroups[ti - 1];
        created.forEach((currNode, ci) => {
          const srcNode = prev[Math.min(ci, prev.length - 1)];
          if (srcNode) els.push(mkArrow(uid('ca'), srcNode, 'bottom', currNode, 'top', { stroke: '#52525b' }));
        });
      }
    });
    return els;
  }

  if (layout === 'erSchema') {
    const tables = cfg.tables || [];
    const cols = Math.min(3, Math.max(2, tables.length));
    const cardW = 240;
    const gapX = 64;
    const gapY = 56;
    const pad = 36;
    const rows = Math.ceil(tables.length / cols);
    const cardH = 196;
    const totalW = pad * 2 + cols * cardW + (cols - 1) * gapX;
    const totalH = pad * 2 + 54 + rows * cardH + Math.max(0, rows - 1) * gapY;
    els.push(mkFrame(uid('f'), 0, 0, totalW, totalH, title));
    els.push(mkText(uid('h'), pad, 20, totalW - pad * 2, 32, title, { fontSize: 22, fontWeight: '700' }));

    const tableBoxes = [];
    tables.forEach((tbl, idx) => {
      const tp = getPal(tbl.color, idx);
      const c = idx % cols;
      const r = Math.floor(idx / cols);
      const x = pad + c * (cardW + gapX);
      const y = pad + 52 + r * (cardH + gapY);
      const body = mkRect(uid('tbl'), x, y, cardW, cardH, '', { fill: '#ffffff', stroke: tp.accent, cornerRadius: 8 });
      els.push(body);
      els.push(mkRect(uid('th'), x, y, cardW, 38, tbl.name, { fill: tp.soft, stroke: tp.accent, textColor: tp.text, fontSize: 13.5, fontFamily: 'mono', cornerRadius: 6 }));
      const fieldsText = (tbl.fields || []).join('\n');
      els.push(mkText(uid('tf'), x + 12, y + 48, cardW - 24, cardH - 58, fieldsText, { fontSize: 12, fontWeight: '400', fontFamily: 'mono', textColor: '#3f3f46' }));
      tableBoxes.push(body);
    });

    (cfg.relations || []).forEach(([fromIdx, toIdx]) => {
      const a = tableBoxes[fromIdx];
      const b = tableBoxes[toIdx];
      if (a && b) {
        const sameRow = Math.abs(a.y - b.y) < 20;
        els.push(mkArrow(uid('rel'), a, sameRow ? 'right' : 'bottom', b, sameRow ? 'left' : 'top', { stroke: '#2563eb' }));
      }
    });
    return els;
  }

  if (layout === 'timeline') {
    const phases = cfg.phases || [];
    const lanes = cfg.lanes || ['Stream 1', 'Stream 2', 'Stream 3'];
    const phaseW = 220;
    const laneH = 88;
    const labelW = 160;
    const pad = 28;
    const totalW = pad * 2 + labelW + phases.length * phaseW;
    const totalH = pad * 2 + 96 + lanes.length * laneH;
    els.push(mkFrame(uid('f'), 0, 0, totalW, totalH, title));
    els.push(mkText(uid('h'), pad, 20, totalW - pad * 2, 32, title, { fontSize: 22, fontWeight: '700' }));

    phases.forEach((ph, pi) => {
      const x = pad + labelW + pi * phaseW;
      els.push(mkRect(uid('ph'), x, pad + 48, phaseW - 6, 38, ph, { fill: '#f4f4f5', stroke: '#d4d4d8', fontSize: 13, cornerRadius: 6 }));
    });

    lanes.forEach((lane, li) => {
      const lp = getPal(null, li);
      const y = pad + 96 + li * laneH;
      els.push(mkRect(uid('ln'), pad, y, labelW - 10, laneH - 12, lane, { fill: lp.soft, stroke: lp.border, textColor: lp.text, fontSize: 13, cornerRadius: 8 }));
      const bars = (cfg.bars || []).filter((b) => b.lane === li);
      if (bars.length) {
        bars.forEach((bar) => {
          const bx = pad + labelW + bar.start * phaseW + 6;
          const bw = Math.max(100, (bar.span || 1) * phaseW - 16);
          els.push(mkRect(uid('bar'), bx, y + 14, bw, 46, bar.label, { fill: lp.accent, stroke: lp.accent, textColor: '#ffffff', fontSize: 12.5, cornerRadius: 8 }));
        });
      } else {
        const bx = pad + labelW + (li % phases.length) * phaseW + 8;
        const bw = Math.min(phaseW * 1.6, totalW - bx - pad);
        els.push(mkRect(uid('bar'), bx, y + 14, bw, 46, `${lane} Deliverable`, { fill: lp.accent, stroke: lp.accent, textColor: '#ffffff', fontSize: 12.5, cornerRadius: 8 }));
      }
    });
    return els;
  }

  if (layout === 'mindmap') {
    const branches = cfg.branches || [];
    const totalW = 1040;
    const totalH = 660;
    const cx = totalW / 2;
    const cy = totalH / 2 + 16;
    els.push(mkFrame(uid('f'), 0, 0, totalW, totalH, title));
    els.push(mkText(uid('h'), 28, 20, totalW - 56, 30, title, { fontSize: 20, fontWeight: '700' }));

    const center = mkEllipse(uid('root'), cx - 95, cy - 42, 190, 84, cfg.center || title, {
      fill: pal.accent,
      stroke: pal.accent,
      textColor: '#ffffff',
      fontSize: 15,
    });
    els.push(center);

    const leftBranches = branches.slice(0, Math.ceil(branches.length / 2));
    const rightBranches = branches.slice(Math.ceil(branches.length / 2));

    const placeSide = (list, dir) => {
      const spacing = Math.min(165, 500 / Math.max(1, list.length));
      const startY = cy - ((list.length - 1) * spacing) / 2;
      list.forEach((br, idx) => {
        const bp = getPal(br.color, idx + (dir > 0 ? 3 : 0));
        const bx = dir < 0 ? cx - 310 : cx + 150;
        const by = startY + idx * spacing - 26;
        const bNode = mkRect(uid('b'), bx, by, 160, 52, br.title, {
          fill: bp.soft,
          stroke: bp.accent,
          textColor: bp.text,
          cornerRadius: 24,
          fontSize: 13,
        });
        els.push(bNode);
        els.push(mkArrow(uid('ba'), center, dir < 0 ? 'left' : 'right', bNode, dir < 0 ? 'right' : 'left', { stroke: bp.accent, lineOnly: true }));

        (br.children || []).slice(0, 2).forEach((child, ci) => {
          const lx = dir < 0 ? bx - 178 : bx + 182;
          const ly = by - 20 + ci * 48;
          const leaf = mkRect(uid('lf'), lx, ly, 154, 38, child, {
            fill: '#ffffff',
            stroke: bp.border,
            textColor: '#27272a',
            cornerRadius: 8,
            fontSize: 12,
            fontWeight: '500',
          });
          els.push(leaf);
          els.push(mkArrow(uid('la'), bNode, dir < 0 ? 'left' : 'right', leaf, dir < 0 ? 'right' : 'left', { stroke: bp.border, lineOnly: true }));
        });
      });
    };

    placeSide(leftBranches, -1);
    placeSide(rightBranches, 1);
    return els;
  }

  if (layout === 'funnel') {
    const stages = cfg.stages || [];
    const totalW = 920;
    const stageH = 74;
    const gap = 14;
    const totalH = 110 + stages.length * (stageH + gap);
    els.push(mkFrame(uid('f'), 0, 0, totalW, totalH, title));
    els.push(mkText(uid('h'), 32, 22, totalW - 64, 32, title, { fontSize: 22, fontWeight: '700' }));

    const maxBarW = 540;
    stages.forEach((st, idx) => {
      const sp = getPal(st.color, idx);
      const frac = 1 - (idx / Math.max(1, stages.length)) * 0.55;
      const bw = Math.round(maxBarW * frac);
      const bx = 42 + Math.round((maxBarW - bw) / 2);
      const by = 82 + idx * (stageH + gap);
      const box = mkRect(uid('st'), bx, by, bw, stageH, st.name, {
        fill: sp.soft,
        stroke: sp.accent,
        textColor: sp.text,
        fontSize: 15,
        cornerRadius: 10,
      });
      els.push(box);
      const note = mkRect(uid('sn'), 614, by + 6, 266, stageH - 12, st.metric || st.detail || 'KPI & Conversion Action', {
        fill: '#ffffff',
        stroke: '#e4e4e7',
        textColor: '#3f3f46',
        fontSize: 12.5,
        fontWeight: '500',
        textAlign: 'left',
        cornerRadius: 8,
      });
      els.push(note);
      els.push(mkArrow(uid('fa'), box, 'right', note, 'left', { stroke: sp.border, strokeStyle: 'dashed' }));
    });
    return els;
  }

  if (layout === 'journey') {
    const stages = cfg.stages || ['Awareness', 'Consideration', 'Onboarding', 'Active Use', 'Advocacy'];
    const lanes = cfg.lanes || ['User Actions', 'Touchpoints', 'Pain Points', 'Opportunities'];
    const colW = 196;
    const laneH = 112;
    const labelW = 154;
    const pad = 24;
    const totalW = pad * 2 + labelW + stages.length * (colW + 10);
    const totalH = pad * 2 + 96 + lanes.length * (laneH + 10);
    els.push(mkFrame(uid('f'), 0, 0, totalW, totalH, title));
    els.push(mkText(uid('h'), pad, 20, totalW - pad * 2, 32, title, { fontSize: 22, fontWeight: '700' }));

    stages.forEach((st, si) => {
      const x = pad + labelW + si * (colW + 10);
      els.push(mkRect(uid('sh'), x, pad + 48, colW, 40, st, { fill: '#171717', stroke: '#171717', textColor: '#ffffff', fontSize: 13, cornerRadius: 8 }));
    });

    lanes.forEach((ln, li) => {
      const lp = getPal(null, li);
      const y = pad + 98 + li * (laneH + 10);
      els.push(mkRect(uid('lh'), pad, y, labelW - 10, laneH, ln, { fill: lp.soft, stroke: lp.border, textColor: lp.text, fontSize: 13, cornerRadius: 8 }));
      stages.forEach((st, si) => {
        const x = pad + labelW + si * (colW + 10);
        const sample = (cfg.samples && cfg.samples[li] && cfg.samples[li][si]) || `${ln} — ${st}`;
        els.push(mkSticky(uid('c'), x + 8, y + 8, colW - 16, laneH - 16, sample, lp.sticky));
      });
    });
    return els;
  }

  if (layout === 'wireframe') {
    const kind = cfg.kind || 'desktop';
    const isMobile = kind === 'mobile';
    const fw = isMobile ? 390 : 960;
    const fh = isMobile ? 760 : 620;
    const pad = 32;
    els.push(mkFrame(uid('f'), 0, 0, fw + pad * 2, fh + pad * 2 + 32, title));
    els.push(mkText(uid('h'), pad, 16, fw, 28, title, { fontSize: 19, fontWeight: '700' }));

    const bx = pad;
    const by = pad + 32;
    // Device/Browser shell
    els.push(mkRect(uid('shell'), bx, by, fw, fh, '', { fill: '#ffffff', stroke: '#27272a', strokeWidth: 2, cornerRadius: isMobile ? 28 : 12 }));
    // Top bar
    els.push(mkRect(uid('nav'), bx, by, fw, 48, cfg.navLabel || (isMobile ? 'App Header' : 'Logo   ·   Features   ·   Pricing   ·   Docs   ·   Sign In'), { fill: '#f4f4f5', stroke: '#d4d4d8', fontSize: 13, cornerRadius: isMobile ? 24 : 10 }));

    const blocks = cfg.blocks || [
      { x: 0.04, y: 0.12, w: 0.92, h: 0.26, label: 'Hero Headline & Primary Value Proposition', fill: '#eff6ff', stroke: '#93c5fd' },
      { x: 0.04, y: 0.42, w: 0.29, h: 0.34, label: 'Feature Card 01', fill: '#fafafa', stroke: '#d4d4d8' },
      { x: 0.355, y: 0.42, w: 0.29, h: 0.34, label: 'Feature Card 02', fill: '#fafafa', stroke: '#d4d4d8' },
      { x: 0.67, y: 0.42, w: 0.29, h: 0.34, label: 'Feature Card 03', fill: '#fafafa', stroke: '#d4d4d8' },
      { x: 0.04, y: 0.80, w: 0.92, h: 0.14, label: 'Footer & Secondary Links', fill: '#f4f4f5', stroke: '#d4d4d8' },
    ];
    blocks.forEach((b) => {
      els.push(
        mkRect(uid('blk'), bx + Math.round(b.x * fw), by + Math.round(b.y * fh), Math.round(b.w * fw), Math.round(b.h * fh), b.label, {
          fill: b.fill || '#fafafa',
          stroke: b.stroke || '#d4d4d8',
          textColor: b.textColor || '#27272a',
          fontSize: b.fontSize || 13,
          cornerRadius: b.radius ?? 8,
        })
      );
    });
    return els;
  }

  if (layout === 'cycle') {
    const steps = cfg.steps || ['Plan', 'Build', 'Measure', 'Learn'];
    const totalW = 780;
    const totalH = 680;
    const cx = totalW / 2;
    const cy = totalH / 2 + 24;
    const radius = 210;
    els.push(mkFrame(uid('f'), 0, 0, totalW, totalH, title));
    els.push(mkText(uid('h'), 28, 22, totalW - 56, 32, title, { fontSize: 22, fontWeight: '700' }));

    if (cfg.center) {
      els.push(mkEllipse(uid('ctr'), cx - 80, cy - 42, 160, 84, cfg.center, { fill: '#f4f4f5', stroke: '#a1a1aa', fontSize: 14 }));
    }

    const nodes = [];
    steps.forEach((st, idx) => {
      const sp = getPal(null, idx);
      const angle = (idx / steps.length) * Math.PI * 2 - Math.PI / 2;
      const nx = Math.round(cx + Math.cos(angle) * radius - 86);
      const ny = Math.round(cy + Math.sin(angle) * radius - 38);
      const node = mkRect(uid('n'), nx, ny, 172, 76, st, { fill: sp.soft, stroke: sp.accent, textColor: sp.text, cornerRadius: 12, fontSize: 13.5 });
      els.push(node);
      nodes.push(node);
    });
    for (let i = 0; i < nodes.length; i++) {
      const curr = nodes[i];
      const next = nodes[(i + 1) % nodes.length];
      els.push(mkArrow(uid('ca'), curr, 'center', next, 'center', { stroke: '#52525b' }));
    }
    return els;
  }

  if (layout === 'tree') {
    const rootLabel = cfg.root || title;
    const children = cfg.children || [];
    const colW = 190;
    const gap = 22;
    const pad = 32;
    const totalW = Math.max(760, pad * 2 + children.length * colW + Math.max(0, children.length - 1) * gap);
    const totalH = 520;
    els.push(mkFrame(uid('f'), 0, 0, totalW, totalH, title));
    els.push(mkText(uid('h'), pad, 20, totalW - pad * 2, 30, title, { fontSize: 21, fontWeight: '700' }));

    const rootNode = mkRect(uid('root'), Math.round((totalW - 240) / 2), 76, 240, 62, rootLabel, {
      fill: pal.accent,
      stroke: pal.accent,
      textColor: '#ffffff',
      cornerRadius: 10,
      fontSize: 15,
    });
    els.push(rootNode);

    const rowW = children.length * colW + Math.max(0, children.length - 1) * gap;
    const startX = Math.round((totalW - rowW) / 2);

    children.forEach((ch, idx) => {
      const cp = getPal(ch.color, idx);
      const cx = startX + idx * (colW + gap);
      const mid = mkRect(uid('mid'), cx, 200, colW, 58, ch.title, {
        fill: cp.soft,
        stroke: cp.accent,
        textColor: cp.text,
        cornerRadius: 10,
        fontSize: 13.5,
      });
      els.push(mid);
      els.push(mkArrow(uid('a1'), rootNode, 'bottom', mid, 'top', { stroke: '#71717a' }));

      (ch.leaves || []).slice(0, 3).forEach((lf, li) => {
        const ly = 304 + li * 64;
        const leaf = mkRect(uid('lf'), cx + 8, ly, colW - 16, 48, lf, {
          fill: '#ffffff',
          stroke: cp.border,
          textColor: '#27272a',
          cornerRadius: 8,
          fontSize: 12.5,
          fontWeight: '500',
        });
        els.push(leaf);
        if (li === 0) els.push(mkArrow(uid('a2'), mid, 'bottom', leaf, 'top', { stroke: cp.border }));
      });
    });
    return els;
  }

  if (layout === 'table') {
    const headers = cfg.headers || ['Item', 'Owner', 'Priority', 'Status', 'Notes'];
    const rows = cfg.rows || [
      ['Workstream A', 'Lead', 'High', 'Active', 'On schedule'],
      ['Workstream B', 'Design', 'Medium', 'Review', 'Pending feedback'],
      ['Workstream C', 'Eng', 'High', 'Planned', 'Starts next sprint'],
      ['Workstream D', 'QA', 'Low', 'Backlog', 'Needs scope'],
    ];
    const colW = 180;
    const rowH = 54;
    const pad = 28;
    const totalW = pad * 2 + headers.length * colW;
    const totalH = pad * 2 + 56 + (rows.length + 1) * rowH;
    els.push(mkFrame(uid('f'), 0, 0, totalW, totalH, title));
    els.push(mkText(uid('h'), pad, 20, totalW - pad * 2, 32, title, { fontSize: 22, fontWeight: '700' }));

    headers.forEach((h, ci) => {
      els.push(mkRect(uid('th'), pad + ci * colW, pad + 48, colW - 4, rowH - 6, h, { fill: '#171717', stroke: '#171717', textColor: '#ffffff', fontSize: 13, cornerRadius: 6 }));
    });
    rows.forEach((row, ri) => {
      row.forEach((cell, ci) => {
        els.push(
          mkRect(uid('td'), pad + ci * colW, pad + 48 + (ri + 1) * rowH, colW - 4, rowH - 6, cell, {
            fill: ci === 0 ? '#f4f4f5' : '#ffffff',
            stroke: '#e4e4e7',
            textColor: '#171717',
            fontSize: 12.5,
            fontWeight: ci === 0 ? '600' : '400',
            cornerRadius: 6,
          })
        );
      });
    });
    return els;
  }

  // Fallback: split / persona structured board
  const sections = cfg.sections || [
    { title: 'Overview', note: 'Context & goals', color: 'blue' },
    { title: 'Key Insights', note: 'Evidence & observations', color: 'emerald' },
    { title: 'Action Plan', note: 'Next milestones', color: 'amber' },
  ];
  const cols = Math.min(3, sections.length);
  const rows = Math.ceil(sections.length / cols);
  const bw = 280;
  const bh = 210;
  const gap = 16;
  const pad = 28;
  const totalW = pad * 2 + cols * bw + (cols - 1) * gap;
  const totalH = pad * 2 + 54 + rows * bh + (rows - 1) * gap;
  els.push(mkFrame(uid('f'), 0, 0, totalW, totalH, title));
  els.push(mkText(uid('h'), pad, 20, totalW - pad * 2, 32, title, { fontSize: 22, fontWeight: '700' }));

  sections.forEach((sec, idx) => {
    const sp = getPal(sec.color, idx);
    const c = idx % cols;
    const r = Math.floor(idx / cols);
    const x = pad + c * (bw + gap);
    const y = pad + 48 + r * (bh + gap);
    els.push(mkRect(uid('sec'), x, y, bw, bh, '', { fill: '#ffffff', stroke: sp.border, cornerRadius: 10 }));
    els.push(mkRect(uid('sh'), x, y, bw, 38, sec.title, { fill: sp.soft, stroke: sp.border, textColor: sp.text, fontSize: 13.5, cornerRadius: 8 }));
    els.push(mkSticky(uid('st'), x + 16, y + 54, bw - 32, bh - 70, sec.note || 'Add details...', sp.sticky));
  });
  return els;
}

/**
 * Instantiate elements with fresh unique IDs, preserved internal connector bindings,
 * optional coordinate offset, and optional grouping.
 */
export function instantiateElements(sourceElements, { offsetX = 0, offsetY = 0, group = false } = {}) {
  const idMap = new Map();
  const groupId = group ? generateId('grp') : null;

  const cloned = (sourceElements || []).map((src) => {
    const nextId = generateId('el');
    idMap.set(src.id, nextId);
    const copy = JSON.parse(JSON.stringify(src));
    copy.id = nextId;
    copy.locked = false;
    copy.x = (copy.x || 0) + offsetX;
    copy.y = (copy.y || 0) + offsetY;
    if (copy.type === 'line' || copy.type === 'arrow') {
      copy.x2 = (copy.x2 || 0) + offsetX;
      copy.y2 = (copy.y2 || 0) + offsetY;
    }
    if (groupId && copy.type !== 'frame') {
      copy.groupId = groupId;
    }
    return copy;
  });

  for (const el of cloned) {
    if (el.startBinding && el.startBinding.elementId) {
      el.startBinding = idMap.has(el.startBinding.elementId)
        ? { ...el.startBinding, elementId: idMap.get(el.startBinding.elementId) }
        : null;
    }
    if (el.endBinding && el.endBinding.elementId) {
      el.endBinding = idMap.has(el.endBinding.elementId)
        ? { ...el.endBinding, elementId: idMap.get(el.endBinding.elementId) }
        : null;
    }
  }

  return cloned;
}

export function validateElementsSchema(elements) {
  const errors = [];
  const ids = new Set();
  for (const el of elements) {
    if (!el || typeof el !== 'object') {
      errors.push('Element is not an object');
      continue;
    }
    if (!el.id || ids.has(el.id)) errors.push(`Duplicate or missing element id: ${el.id}`);
    ids.add(el.id);
    if (!VALID_ELEMENT_TYPES.has(el.type)) errors.push(`Unsupported element type: ${el.type}`);
    if (!Number.isFinite(el.x) || !Number.isFinite(el.y)) errors.push(`Invalid coordinates on ${el.id}`);
    if (el.type === 'line' || el.type === 'arrow') {
      if (!Number.isFinite(el.x2) || !Number.isFinite(el.y2)) errors.push(`Invalid endpoint on ${el.id}`);
    } else if (!Number.isFinite(el.width) || !Number.isFinite(el.height)) {
      errors.push(`Invalid dimensions on ${el.id}`);
    }
  }
  for (const el of elements) {
    if (el.startBinding && !ids.has(el.startBinding.elementId)) {
      errors.push(`Broken startBinding on ${el.id}`);
    }
    if (el.endBinding && !ids.has(el.endBinding.elementId)) {
      errors.push(`Broken endBinding on ${el.id}`);
    }
  }
  return { valid: errors.length === 0, errors };
}
