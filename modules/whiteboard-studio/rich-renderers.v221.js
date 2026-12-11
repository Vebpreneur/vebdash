/**
 * Whiteboard Studio 2.1.0 — Canvas 2D & SVG Renderers for Rich v2.1 Objects
 * Supports:
 * - 'icon'       (locally bundled CC0 brand icons via Path2D)
 * - 'smart'      (12 interactive smart objects: checklist, kanban, table, calculator,
 *                 progress, countdown, bookmark, code, markdown, chart, timeline, calendar)
 * - 'document'   (rich block-based whiteboard document cards)
 * - 'board-link' (connected whiteboard preview cards + broken link indicators)
 */

const SANS_STACK = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
const MONO_STACK = 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function roundRect(ctx, x, y, w, h, r) {
  const rad = Math.max(0, Math.min(r || 0, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function clipText(ctx, text, x, y, maxW) {
  const str = String(text ?? '');
  if (!str || maxW <= 8) return;
  if (ctx.measureText(str).width <= maxW) {
    ctx.fillText(str, x, y);
    return;
  }
  let out = str;
  while (out.length > 1 && ctx.measureText(out + '…').width > maxW) {
    out = out.slice(0, -1);
  }
  ctx.fillText(out + '…', x, y);
}

/**
 * Safe arithmetic evaluator (recursive-descent parser, NO eval / Function).
 * Exported so both the Canvas preview and interactive Calculator widget share it.
 */
export function evaluateSafeArithmetic(expr) {
  const src = String(expr || '').trim();
  if (!src) return { ok: true, value: 0, formatted: '0' };
  if (src.length > 180) return { ok: false, error: 'Expression too long' };
  if (!/^[0-9+\-*/().%\s^]+$/.test(src)) {
    return { ok: false, error: 'Unsupported characters' };
  }

  const tokens = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let numStr = '';
      let dots = 0;
      while (i < src.length && /[0-9.]/.test(src[i])) {
        if (src[i] === '.') dots++;
        if (dots > 1) return { ok: false, error: 'Invalid decimal number' };
        numStr += src[i++];
      }
      const n = Number(numStr);
      if (!Number.isFinite(n)) return { ok: false, error: 'Invalid number' };
      tokens.push({ type: 'num', value: n });
      continue;
    }
    if ('+-*/()^%'.includes(ch)) {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }
    return { ok: false, error: `Unexpected token: ${ch}` };
  }

  let pos = 0;
  const peek = () => tokens[pos] || null;
  const consume = () => tokens[pos++];

  function parseExpr() {
    let left = parseTerm();
    while (peek() && peek().type === 'op' && (peek().value === '+' || peek().value === '-')) {
      const op = consume().value;
      const right = parseTerm();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  function parseTerm() {
    let left = parsePower();
    while (peek() && peek().type === 'op' && (peek().value === '*' || peek().value === '/' || peek().value === '%')) {
      const op = consume().value;
      const right = parsePower();
      if (op === '*') left = left * right;
      else if (op === '/') {
        if (right === 0) throw new Error('Division by zero');
        left = left / right;
      } else {
        if (right === 0) throw new Error('Modulo by zero');
        left = left % right;
      }
    }
    return left;
  }

  function parsePower() {
    let base = parseUnary();
    if (peek() && peek().type === 'op' && peek().value === '^') {
      consume();
      const exp = parsePower();
      if (Math.abs(exp) > 100) throw new Error('Exponent too large');
      base = Math.pow(base, exp);
    }
    return base;
  }

  function parseUnary() {
    if (peek() && peek().type === 'op' && (peek().value === '+' || peek().value === '-')) {
      const op = consume().value;
      const val = parseUnary();
      return op === '-' ? -val : val;
    }
    return parsePrimary();
  }

  function parsePrimary() {
    const tok = peek();
    if (!tok) throw new Error('Unexpected end of expression');
    if (tok.type === 'num') {
      consume();
      // Optional postfix % as percentage (e.g. 20% => 0.2) only when followed by non-number or end
      if (peek() && peek().type === 'op' && peek().value === '%') {
        const nextAfter = tokens[pos + 1];
        if (!nextAfter || (nextAfter.type === 'op' && nextAfter.value !== '(')) {
          consume();
          return tok.value / 100;
        }
      }
      return tok.value;
    }
    if (tok.type === 'op' && tok.value === '(') {
      consume();
      const val = parseExpr();
      if (!peek() || peek().value !== ')') throw new Error('Missing closing parenthesis');
      consume();
      return val;
    }
    throw new Error(`Unexpected token: ${tok.value}`);
  }

  try {
    const result = parseExpr();
    if (pos < tokens.length) return { ok: false, error: 'Unexpected trailing input' };
    if (!Number.isFinite(result)) return { ok: false, error: 'Result is not finite' };
    const rounded = Math.round(result * 1e8) / 1e8;
    return { ok: true, value: rounded, formatted: Number(rounded).toLocaleString('en-US', { maximumFractionDigits: 6 }) };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Invalid expression' };
  }
}

export function computeSmartProgress(el, allElements = []) {
  const data = el?.data || {};
  if (data.mode === 'checklist' && data.sourceChecklistId) {
    const src = (allElements || []).find((x) => x.id === data.sourceChecklistId && x.type === 'smart' && x.smartType === 'checklist');
    if (src && Array.isArray(src.data?.items) && src.data.items.length > 0) {
      const done = src.data.items.filter((it) => it.done).length;
      const pct = Math.round((done / src.data.items.length) * 100);
      return { pct, detail: `${done}/${src.data.items.length} (${src.title || 'Checklist'})` };
    }
    return { pct: 0, detail: 'Linked checklist empty' };
  }
  const pct = Math.max(0, Math.min(100, Number(data.value ?? 50)));
  return { pct, detail: `${pct}%` };
}

export function computeCountdownParts(targetDateStr) {
  if (!targetDateStr) return { label: 'Set target date', days: 0, hours: 0, mins: 0, past: false };
  const target = new Date(targetDateStr);
  if (Number.isNaN(target.getTime())) return { label: 'Invalid date', days: 0, hours: 0, mins: 0, past: false };
  const diffMs = target.getTime() - Date.now();
  const past = diffMs < 0;
  const abs = Math.abs(diffMs);
  const days = Math.floor(abs / 86400000);
  const hours = Math.floor((abs % 86400000) / 3600000);
  const mins = Math.floor((abs % 3600000) / 60000);
  return { label: past ? `${days}d ${hours}h ago` : `${days}d ${hours}h ${mins}m`, days, hours, mins, past };
}

const CHART_PALETTE = ['#171717', '#2563eb', '#059669', '#d97706', '#7c3aed', '#e11d48', '#0891b2', '#65a30d'];

export function drawRichElement(ctx, el, { isDark = false, allElements = [], boardLookup = null } = {}) {
  const x = el.x || 0;
  const y = el.y || 0;
  const w = Math.max(40, el.width || 240);
  const h = Math.max(40, el.height || 160);

  if (el.type === 'icon') {
    drawBrandIcon(ctx, el, { x, y, w, h, isDark });
    return;
  }
  if (el.type === 'board-link') {
    drawBoardLinkCard(ctx, el, { x, y, w, h, isDark, boardLookup });
    return;
  }
  if (el.type === 'document') {
    drawDocumentCard(ctx, el, { x, y, w, h, isDark });
    return;
  }
  if (el.type === 'smart') {
    drawSmartObject(ctx, el, { x, y, w, h, isDark, allElements });
    return;
  }
}

function drawBrandIcon(ctx, el, { x, y, w, h, isDark }) {
  const showLabel = el.showLabel !== false;
  const labelH = showLabel ? 22 : 0;
  const boxH = Math.max(24, h - labelH);
  const r = el.cornerRadius ?? 14;
  const bg = el.fillColor || el.fill || (isDark ? '#18181b' : '#ffffff');
  const border = isDark ? '#3f3f46' : '#e4e4e7';

  ctx.save();
  if (bg !== 'transparent') {
    ctx.fillStyle = bg;
    roundRect(ctx, x, y, w, boxH, r);
    ctx.fill();
    ctx.strokeStyle = border;
    ctx.lineWidth = 1.25;
    ctx.stroke();
  }

  if (el.iconPath && typeof Path2D !== 'undefined') {
    const pad = Math.min(w, boxH) * 0.22;
    const avail = Math.max(12, Math.min(w - pad * 2, boxH - pad * 2));
    const scale = avail / 24;
    const ox = x + (w - avail) / 2;
    const oy = y + (boxH - avail) / 2;
    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(scale, scale);
    ctx.fillStyle = el.iconColor || el.stroke || (isDark ? '#f4f4f5' : '#171717');
    try {
      ctx.fill(new Path2D(el.iconPath));
    } catch {
      // ignore invalid path
    }
    ctx.restore();
  }

  if (showLabel && (el.iconTitle || el.text)) {
    ctx.fillStyle = isDark ? '#e4e4e7' : '#27272a';
    ctx.font = `600 12px ${SANS_STACK}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    clipText(ctx, el.iconTitle || el.text, x + w / 2, y + boxH + 5, w + 16);
  }
  ctx.restore();
}

function drawBoardLinkCard(ctx, el, { x, y, w, h, isDark, boardLookup }) {
  const target = typeof boardLookup === 'function' ? boardLookup(el.targetBoardId) : null;
  const isBroken = Boolean(el.targetBoardId) && (!target || target.deletedAt);
  const accent = isBroken ? '#dc2626' : el.accentColor || '#2563eb';
  const surface = isDark ? '#141417' : '#ffffff';
  const border = isBroken ? '#dc2626' : isDark ? '#2e2e35' : '#e4e4e7';
  const textMain = isDark ? '#f4f4f5' : '#171717';
  const textMuted = isDark ? '#a1a1aa' : '#666666';

  ctx.save();
  ctx.fillStyle = surface;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = border;
  ctx.lineWidth = isBroken ? 1.75 : 1.25;
  ctx.stroke();

  // Top hairline bar
  ctx.fillStyle = accent;
  roundRect(ctx, x + 1, y + 1, w - 2, 5, 4);
  ctx.fill();

  ctx.fillStyle = accent;
  ctx.font = `600 10.5px ${MONO_STACK}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  clipText(ctx, isBroken ? 'BROKEN BOARD LINK' : 'LINKED WHITEBOARD', x + 14, y + 15, w - 28);

  const title = target ? target.name : el.targetBoardName || 'Untitled Board';
  ctx.fillStyle = textMain;
  ctx.font = `600 15px ${SANS_STACK}`;
  clipText(ctx, title, x + 14, y + 32, w - 28);

  const meta = isBroken
    ? 'Target board was deleted or moved to Trash'
    : target
      ? `${target.elements?.length || 0} objects · Double-click to open`
      : 'Double-click to open board';
  ctx.fillStyle = isBroken ? '#dc2626' : textMuted;
  ctx.font = `400 11.5px ${SANS_STACK}`;
  clipText(ctx, meta, x + 14, y + 54, w - 28);

  if (el.note && h > 95) {
    ctx.fillStyle = textMuted;
    ctx.font = `400 12px ${SANS_STACK}`;
    clipText(ctx, el.note, x + 14, y + 76, w - 28);
  }
  ctx.restore();
}

function drawDocumentCard(ctx, el, { x, y, w, h, isDark }) {
  const surface = el.bgColor || (isDark ? '#141417' : '#ffffff');
  const border = isDark ? '#2e2e35' : '#e4e4e7';
  const headerBg = isDark ? '#1c1c21' : '#f8f8f9';
  const textMain = isDark ? '#f4f4f5' : '#171717';
  const textMuted = isDark ? '#a1a1aa' : '#52525b';
  const blocks = Array.isArray(el.blocks) ? el.blocks : [];

  ctx.save();
  ctx.fillStyle = surface;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.25;
  ctx.stroke();

  // Clip interior
  roundRect(ctx, x, y, w, h, 10);
  ctx.clip();

  // Header
  ctx.fillStyle = headerBg;
  ctx.fillRect(x, y, w, 40);
  ctx.strokeStyle = border;
  ctx.beginPath();
  ctx.moveTo(x, y + 40);
  ctx.lineTo(x + w, y + 40);
  ctx.stroke();

  ctx.fillStyle = textMain;
  ctx.font = `600 14px ${SANS_STACK}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  clipText(ctx, el.title || 'Document', x + 14, y + 20, w - 82);

  ctx.fillStyle = textMuted;
  ctx.font = `500 10.5px ${MONO_STACK}`;
  ctx.textAlign = 'right';
  ctx.fillText(`${blocks.length} blk`, x + w - 12, y + 20);

  // Render preview of blocks
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  let cy = y + 52;
  const maxY = y + h - 14;
  for (const blk of blocks) {
    if (cy > maxY - 12) break;
    if (blk.type === 'heading') {
      const sz = blk.level === 1 ? 15 : blk.level === 2 ? 13.5 : 12.5;
      ctx.fillStyle = textMain;
      ctx.font = `700 ${sz}px ${SANS_STACK}`;
      clipText(ctx, blk.text || 'Heading', x + 14, cy, w - 28);
      cy += sz + 8;
    } else if (blk.type === 'paragraph') {
      ctx.fillStyle = textMuted;
      ctx.font = `400 12px ${SANS_STACK}`;
      clipText(ctx, blk.text || '', x + 14, cy, w - 28);
      cy += 18;
    } else if (blk.type === 'list') {
      const items = (blk.items || []).slice(0, 3);
      ctx.fillStyle = textMuted;
      ctx.font = `400 12px ${SANS_STACK}`;
      for (const it of items) {
        if (cy > maxY - 12) break;
        clipText(ctx, `• ${it}`, x + 18, cy, w - 32);
        cy += 16;
      }
      cy += 4;
    } else if (blk.type === 'checklist') {
      const items = (blk.items || []).slice(0, 3);
      ctx.font = `400 12px ${SANS_STACK}`;
      for (const it of items) {
        if (cy > maxY - 12) break;
        ctx.fillStyle = it.done ? '#059669' : textMuted;
        clipText(ctx, `${it.done ? '[x]' : '[ ]'} ${it.text || ''}`, x + 16, cy, w - 32);
        cy += 16;
      }
      cy += 4;
    } else if (blk.type === 'quote') {
      ctx.fillStyle = isDark ? '#27272a' : '#f4f4f5';
      roundRect(ctx, x + 14, cy, w - 28, 22, 4);
      ctx.fill();
      ctx.fillStyle = textMuted;
      ctx.font = `italic 11.5px ${SANS_STACK}`;
      clipText(ctx, `"${blk.text || ''}"`, x + 22, cy + 4, w - 44);
      cy += 28;
    } else if (blk.type === 'code') {
      ctx.fillStyle = isDark ? '#09090b' : '#18181b';
      roundRect(ctx, x + 14, cy, w - 28, 24, 5);
      ctx.fill();
      ctx.fillStyle = '#e4e4e7';
      ctx.font = `400 11px ${MONO_STACK}`;
      clipText(ctx, (blk.code || '').split('\n')[0] || '// code', x + 22, cy + 6, w - 44);
      cy += 30;
    } else if (blk.type === 'table') {
      ctx.fillStyle = textMuted;
      ctx.font = `500 11px ${MONO_STACK}`;
      const rows = (blk.rows || []).length;
      const cols = (blk.rows?.[0] || []).length;
      clipText(ctx, `Table (${rows}×${cols})`, x + 14, cy, w - 28);
      cy += 18;
    } else if (blk.type === 'link') {
      ctx.fillStyle = '#2563eb';
      ctx.font = `500 12px ${SANS_STACK}`;
      clipText(ctx, blk.label || blk.url || 'Link', x + 14, cy, w - 28);
      cy += 18;
    } else if (blk.type === 'section') {
      ctx.fillStyle = textMain;
      ctx.font = `600 12px ${SANS_STACK}`;
      const arrow = blk.collapsed ? '▸' : '▾';
      clipText(ctx, `${arrow} ${blk.title || 'Section'}`, x + 14, cy, w - 28);
      cy += 18;
    }
  }
  ctx.restore();
}

function drawSmartObject(ctx, el, { x, y, w, h, isDark, allElements }) {
  const surface = el.bgColor || (isDark ? '#141417' : '#ffffff');
  const headerBg = isDark ? '#1c1c21' : '#f8f8f9';
  const border = isDark ? '#2e2e35' : '#e4e4e7';
  const textMain = isDark ? '#f4f4f5' : '#171717';
  const textMuted = isDark ? '#a1a1aa' : '#666666';
  const accent = el.accentColor || '#171717';
  const data = el.data || {};
  const st = el.smartType || 'checklist';

  ctx.save();
  ctx.fillStyle = surface;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.25;
  ctx.stroke();

  roundRect(ctx, x, y, w, h, 10);
  ctx.clip();

  // Header strip
  const headH = 36;
  ctx.fillStyle = headerBg;
  ctx.fillRect(x, y, w, headH);
  if (el.accentColor && el.accentColor !== '#171717') {
    ctx.fillStyle = el.accentColor;
    ctx.fillRect(x, y, w, 3);
  }
  ctx.strokeStyle = border;
  ctx.beginPath();
  ctx.moveTo(x, y + headH);
  ctx.lineTo(x + w, y + headH);
  ctx.stroke();

  ctx.fillStyle = textMain;
  ctx.font = `600 13px ${SANS_STACK}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  clipText(ctx, el.title || st, x + 12, y + headH / 2, w - 96);

  ctx.fillStyle = textMuted;
  ctx.font = `500 9.5px ${MONO_STACK}`;
  ctx.textAlign = 'right';
  const badgeTxt = data.sourceLabel ? 'LINKED' : st.replace(/-/g, ' ').toUpperCase();
  ctx.fillText(badgeTxt.slice(0, 14), x + w - 10, y + headH / 2);

  const bx = x + 12;
  const by = y + headH + 10;
  const bw = w - 24;
  const bh = h - headH - 18;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  if (st === 'checklist') {
    const items = Array.isArray(data.items) ? data.items : [];
    const done = items.filter((i) => i.done).length;
    const pct = items.length ? Math.round((done / items.length) * 100) : 0;

    // Progress bar
    ctx.fillStyle = isDark ? '#27272a' : '#e4e4e7';
    roundRect(ctx, bx, by, bw, 6, 3);
    ctx.fill();
    ctx.fillStyle = '#059669';
    roundRect(ctx, bx, by, (bw * pct) / 100, 6, 3);
    ctx.fill();

    ctx.fillStyle = textMuted;
    ctx.font = `500 10.5px ${MONO_STACK}`;
    ctx.fillText(`${done}/${items.length} · ${pct}%`, bx, by + 11);

    let ry = by + 30;
    for (const item of items) {
      if (ry > y + h - 18) break;
      ctx.strokeStyle = item.done ? '#059669' : border;
      ctx.fillStyle = item.done ? '#059669' : 'transparent';
      ctx.lineWidth = 1.4;
      roundRect(ctx, bx, ry + 1, 13, 13, 3);
      if (item.done) ctx.fill();
      ctx.stroke();
      if (item.done) {
        ctx.strokeStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(bx + 3, ry + 7.5);
        ctx.lineTo(bx + 5.8, ry + 10.2);
        ctx.lineTo(bx + 10.2, ry + 4.5);
        ctx.stroke();
      }
      ctx.fillStyle = item.done ? textMuted : textMain;
      ctx.font = `400 12.5px ${SANS_STACK}`;
      clipText(ctx, item.text || '', bx + 20, ry, bw - 22);
      ry += 22;
    }
  } else if (st === 'kanban') {
    const cols = Array.isArray(data.columns) && data.columns.length ? data.columns : [];
    const gap = 8;
    const colW = cols.length ? Math.max(70, (bw - gap * (cols.length - 1)) / cols.length) : bw;
    cols.forEach((col, ci) => {
      const cx = bx + ci * (colW + gap);
      if (cx > x + w - 16) return;
      ctx.fillStyle = isDark ? '#1c1c21' : '#f4f4f5';
      roundRect(ctx, cx, by, colW, bh, 7);
      ctx.fill();

      ctx.fillStyle = textMain;
      ctx.font = `600 11.5px ${SANS_STACK}`;
      clipText(ctx, `${col.title || 'Column'} (${(col.cards || []).length})`, cx + 8, by + 8, colW - 16);

      let cardY = by + 28;
      for (const card of col.cards || []) {
        if (cardY > by + bh - 26) break;
        ctx.fillStyle = surface;
        roundRect(ctx, cx + 6, cardY, colW - 12, 26, 5);
        ctx.fill();
        ctx.strokeStyle = border;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = textMain;
        ctx.font = `500 11px ${SANS_STACK}`;
        clipText(ctx, card.title || 'Task', cx + 12, cardY + 7, colW - 24);
        cardY += 32;
      }
    });
  } else if (st === 'table') {
    const headers = Array.isArray(data.headers) ? data.headers : ['Col A', 'Col B'];
    const rows = Array.isArray(data.rows) ? data.rows : [];
    const colCount = Math.max(1, headers.length);
    const colW = bw / colCount;
    const rowH = 24;

    // Header row
    ctx.fillStyle = isDark ? '#222228' : '#f4f4f5';
    ctx.fillRect(bx, by, bw, rowH);
    ctx.strokeStyle = border;
    ctx.lineWidth = 1;
    ctx.strokeRect(bx, by, bw, Math.min(bh, rowH * (rows.length + 1)));

    headers.forEach((hdr, ci) => {
      const cx = bx + ci * colW;
      if (ci > 0) {
        ctx.beginPath();
        ctx.moveTo(cx, by);
        ctx.lineTo(cx, by + Math.min(bh, rowH * (rows.length + 1)));
        ctx.stroke();
      }
      ctx.fillStyle = textMain;
      ctx.font = `600 11.5px ${SANS_STACK}`;
      clipText(ctx, hdr, cx + 6, by + 6, colW - 12);
    });

    rows.forEach((row, ri) => {
      const ry = by + (ri + 1) * rowH;
      if (ry + rowH > by + bh + 4) return;
      ctx.strokeStyle = border;
      ctx.beginPath();
      ctx.moveTo(bx, ry);
      ctx.lineTo(bx + bw, ry);
      ctx.stroke();
      for (let ci = 0; ci < colCount; ci++) {
        ctx.fillStyle = textMuted;
        ctx.font = `400 11.5px ${SANS_STACK}`;
        clipText(ctx, row?.[ci] ?? '', bx + ci * colW + 6, ry + 6, colW - 12);
      }
    });
  } else if (st === 'calculator') {
    const expr = data.expression || '0';
    const evalRes = evaluateSafeArithmetic(expr);
    ctx.fillStyle = isDark ? '#09090b' : '#f4f4f5';
    roundRect(ctx, bx, by, bw, Math.min(72, bh), 8);
    ctx.fill();
    ctx.fillStyle = textMuted;
    ctx.font = `400 12px ${MONO_STACK}`;
    clipText(ctx, expr, bx + 10, by + 10, bw - 20);
    ctx.fillStyle = evalRes.ok ? textMain : '#dc2626';
    ctx.font = `700 22px ${MONO_STACK}`;
    clipText(ctx, evalRes.ok ? `= ${evalRes.formatted}` : evalRes.error, bx + 10, by + 32, bw - 20);

    if (Array.isArray(data.history) && data.history.length && bh > 88) {
      let hy = by + 82;
      ctx.fillStyle = textMuted;
      ctx.font = `400 11px ${MONO_STACK}`;
      for (const hItem of data.history.slice(0, 3)) {
        if (hy > y + h - 16) break;
        clipText(ctx, `${hItem.expr} = ${hItem.result}`, bx + 4, hy, bw - 8);
        hy += 16;
      }
    }
  } else if (st === 'progress' || st === 'project-progress') {
    const { pct, detail } = st === 'project-progress'
      ? { pct: Math.max(0, Math.min(100, Number(data.progress ?? 40))), detail: data.status || 'Active' }
      : computeSmartProgress(el, allElements);
    ctx.fillStyle = textMain;
    ctx.font = `700 26px ${MONO_STACK}`;
    ctx.fillText(`${pct}%`, bx, by + 2);
    ctx.fillStyle = textMuted;
    ctx.font = `400 11.5px ${SANS_STACK}`;
    clipText(ctx, data.label || data.projectName || detail, bx, by + 34, bw);

    const trackY = by + 56;
    ctx.fillStyle = isDark ? '#27272a' : '#e4e4e7';
    roundRect(ctx, bx, trackY, bw, 12, 6);
    ctx.fill();
    ctx.fillStyle = accent === '#171717' && isDark ? '#ededed' : accent;
    roundRect(ctx, bx, trackY, Math.max(pct > 0 ? 10 : 0, (bw * pct) / 100), 12, 6);
    ctx.fill();
  } else if (st === 'countdown' || st === 'countdown-timer') {
    const parts = computeCountdownParts(data.targetDate);
    ctx.fillStyle = parts.past ? '#dc2626' : textMain;
    ctx.font = `700 24px ${MONO_STACK}`;
    clipText(ctx, `${parts.days}d  ${String(parts.hours).padStart(2, '0')}h  ${String(parts.mins).padStart(2, '0')}m`, bx, by + 6, bw);
    ctx.fillStyle = textMuted;
    ctx.font = `500 12px ${SANS_STACK}`;
    clipText(ctx, data.eventLabel || 'Target Milestone', bx, by + 40, bw);
    ctx.font = `400 11px ${MONO_STACK}`;
    clipText(ctx, data.targetDate ? String(data.targetDate).slice(0, 16).replace('T', ' ') : 'No date set', bx, by + 58, bw);
  } else if (st === 'bookmark') {
    ctx.fillStyle = '#2563eb';
    ctx.font = `500 11px ${MONO_STACK}`;
    clipText(ctx, data.category || 'Reference', bx, by, bw);
    ctx.fillStyle = textMain;
    ctx.font = `600 14px ${SANS_STACK}`;
    clipText(ctx, data.bookmarkTitle || data.url || 'Website Reference', bx, by + 18, bw);
    ctx.fillStyle = '#2563eb';
    ctx.font = `400 11.5px ${MONO_STACK}`;
    clipText(ctx, data.url || 'https://example.com', bx, by + 38, bw);
    if (data.description) {
      ctx.fillStyle = textMuted;
      ctx.font = `400 12px ${SANS_STACK}`;
      clipText(ctx, data.description, bx, by + 60, bw);
    }
  } else if (st === 'code') {
    ctx.fillStyle = '#0f1115';
    roundRect(ctx, bx, by, bw, bh, 7);
    ctx.fill();
    const lines = String(data.code || '').split('\n');
    ctx.font = `400 11.5px ${MONO_STACK}`;
    let ly = by + 10;
    const kwRe = /\b(const|let|var|function|return|if|else|for|while|import|export|from|async|await|class|def|SELECT|FROM|WHERE|CREATE|TABLE)\b/;
    for (let li = 0; li < lines.length; li++) {
      if (ly > by + bh - 14) break;
      const line = lines[li];
      ctx.fillStyle = '#52525b';
      ctx.fillText(String(li + 1).padStart(2, ' '), bx + 8, ly);
      const trimmed = line.trim();
      if (trimmed.startsWith('//') || trimmed.startsWith('#') || trimmed.startsWith('--')) {
        ctx.fillStyle = '#6b7280';
      } else if (kwRe.test(line)) {
        ctx.fillStyle = '#93c5fd';
      } else {
        ctx.fillStyle = '#e4e4e7';
      }
      clipText(ctx, line, bx + 30, ly, bw - 38);
      ly += 16;
    }
  } else if (st === 'markdown') {
    const lines = String(data.markdown || '').split('\n');
    let ly = by;
    for (const raw of lines) {
      if (ly > y + h - 16) break;
      const line = raw.trim();
      if (!line) {
        ly += 8;
        continue;
      }
      if (line.startsWith('### ')) {
        ctx.fillStyle = textMain;
        ctx.font = `700 13px ${SANS_STACK}`;
        clipText(ctx, line.slice(4), bx, ly, bw);
        ly += 20;
      } else if (line.startsWith('## ')) {
        ctx.fillStyle = textMain;
        ctx.font = `700 14.5px ${SANS_STACK}`;
        clipText(ctx, line.slice(3), bx, ly, bw);
        ly += 22;
      } else if (line.startsWith('# ')) {
        ctx.fillStyle = textMain;
        ctx.font = `700 16px ${SANS_STACK}`;
        clipText(ctx, line.slice(2), bx, ly, bw);
        ly += 24;
      } else if (line.startsWith('- ') || line.startsWith('* ')) {
        ctx.fillStyle = textMuted;
        ctx.font = `400 12px ${SANS_STACK}`;
        clipText(ctx, `• ${line.slice(2)}`, bx + 6, ly, bw - 8);
        ly += 17;
      } else {
        ctx.fillStyle = textMuted;
        ctx.font = `400 12px ${SANS_STACK}`;
        clipText(ctx, line.replace(/\*\*|__/g, ''), bx, ly, bw);
        ly += 17;
      }
    }
  } else if (st === 'chart') {
    drawSmartChart(ctx, data, { bx, by, bw, bh, isDark, textMain, textMuted, border });
  } else if (st === 'timeline') {
    const items = Array.isArray(data.milestones) ? data.milestones : [];
    const midY = by + bh * 0.45;
    ctx.strokeStyle = border;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx + 10, midY);
    ctx.lineTo(bx + bw - 10, midY);
    ctx.stroke();

    const count = Math.max(1, items.length);
    items.forEach((m, idx) => {
      const mx = count === 1 ? bx + bw / 2 : bx + 20 + (idx * (bw - 40)) / (count - 1);
      ctx.fillStyle = m.done ? '#059669' : '#2563eb';
      ctx.beginPath();
      ctx.arc(mx, midY, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = textMuted;
      ctx.font = `500 10px ${MONO_STACK}`;
      ctx.textAlign = 'center';
      clipText(ctx, m.date || '', mx, midY - 22, 84);
      ctx.fillStyle = textMain;
      ctx.font = `600 11px ${SANS_STACK}`;
      clipText(ctx, m.label || '', mx, midY + 12, 88);
    });
    ctx.textAlign = 'left';
  } else if (st === 'calendar') {
    const events = Array.isArray(data.events) ? data.events : [];
    ctx.fillStyle = textMuted;
    ctx.font = `600 11px ${MONO_STACK}`;
    clipText(ctx, data.monthLabel || 'Planning Calendar', bx, by, bw);
    let ey = by + 20;
    for (const ev of events) {
      if (ey > y + h - 22) break;
      ctx.fillStyle = isDark ? '#1e1e24' : '#f4f4f5';
      roundRect(ctx, bx, ey, bw, 24, 5);
      ctx.fill();
      ctx.fillStyle = '#2563eb';
      ctx.font = `600 10.5px ${MONO_STACK}`;
      clipText(ctx, String(ev.date || '').slice(0, 10), bx + 8, ey + 6, 74);
      ctx.fillStyle = textMain;
      ctx.font = `500 11.5px ${SANS_STACK}`;
      clipText(ctx, ev.title || 'Event', bx + 86, ey + 6, bw - 94);
      ey += 29;
    }
  } else if (st === 'clock') {
    const now = new Date();
    const tStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: data.format === '12h' });
    ctx.fillStyle = textMain;
    ctx.font = `700 32px ${MONO_STACK}`;
    clipText(ctx, tStr, bx, by + 6, bw);
    ctx.fillStyle = textMuted;
    ctx.font = `500 12px ${SANS_STACK}`;
    clipText(ctx, now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }), bx, by + 46, bw);
  } else if (st === 'world-clock') {
    const zones = Array.isArray(data.zones) ? data.zones : [];
    let zy = by;
    for (const z of zones) {
      if (zy > y + h - 22) break;
      ctx.fillStyle = textMain;
      ctx.font = `600 12px ${SANS_STACK}`;
      clipText(ctx, z.label || z.tz || '', bx, zy, bw * 0.55);
      let timeText = '--:--';
      try {
        timeText = new Intl.DateTimeFormat([], { timeZone: z.tz, hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date());
      } catch {
        // ignore invalid tz
      }
      ctx.fillStyle = textMuted;
      ctx.font = `600 12px ${MONO_STACK}`;
      ctx.textAlign = 'right';
      ctx.fillText(timeText, bx + bw, zy);
      ctx.textAlign = 'left';
      zy += 24;
    }
  } else if (st === 'focus-timer' || st === 'stopwatch') {
    const secs = st === 'focus-timer' ? Math.max(0, Number(data.remainingSec ?? 1500)) : Math.floor((Number(data.elapsedMs) || 0) / 1000);
    const mm = String(Math.floor(secs / 60)).padStart(2, '0');
    const ss = String(secs % 60).padStart(2, '0');
    ctx.fillStyle = textMain;
    ctx.font = `700 30px ${MONO_STACK}`;
    clipText(ctx, `${mm}:${ss}`, bx, by + 8, bw);
    ctx.fillStyle = textMuted;
    ctx.font = `500 11.5px ${SANS_STACK}`;
    clipText(ctx, st === 'focus-timer' ? `Mode: ${data.mode || 'focus'} · Interactive` : `Laps: ${(data.laps || []).length}`, bx, by + 48, bw);
  } else if (st === 'quick-launch' || st === 'link-collection') {
    const links = Array.isArray(data.links) ? data.links : [];
    let ly = by;
    for (const lk of links) {
      if (ly > y + h - 24) break;
      ctx.fillStyle = isDark ? '#1e1e24' : '#f4f4f5';
      roundRect(ctx, bx, ly, bw, 24, 5);
      ctx.fill();
      ctx.fillStyle = '#2563eb';
      ctx.font = `500 11.5px ${SANS_STACK}`;
      clipText(ctx, `${lk.label || lk.url || 'Link'}${lk.category ? ` · ${lk.category}` : ''}`, bx + 8, ly + 6, bw - 16);
      ly += 29;
    }
  } else if (st === 'task-list' || st === 'daily-planner' || st === 'quick-capture') {
    const rows = Array.isArray(data.tasks) ? data.tasks : Array.isArray(data.blocks) ? data.blocks : Array.isArray(data.items) ? data.items : [];
    let ry = by;
    for (const item of rows) {
      if (ry > y + h - 20) break;
      ctx.fillStyle = item.done ? '#059669' : textMain;
      ctx.font = `400 12px ${SANS_STACK}`;
      const prefix = item.time ? `${item.time}  ` : item.done ? '[x] ' : '[ ] ';
      clipText(ctx, `${prefix}${item.text || ''}`, bx, ry, bw);
      ry += 21;
    }
  } else if (st === 'quick-notes' || st === 'scratchpad') {
    const lines = String(data.text || '').split('\n');
    let ly = by;
    ctx.fillStyle = textMain;
    ctx.font = `400 12px ${st === 'scratchpad' ? MONO_STACK : SANS_STACK}`;
    for (const ln of lines) {
      if (ly > y + h - 18) break;
      clipText(ctx, ln, bx, ly, bw);
      ly += 17;
    }
  } else if (st === 'goal-tracker') {
    const target = Math.max(1, Number(data.target) || 100);
    const cur = Math.max(0, Number(data.current) || 0);
    const pct = Math.min(100, Math.round((cur / target) * 100));
    ctx.fillStyle = textMain;
    ctx.font = `700 22px ${MONO_STACK}`;
    clipText(ctx, `${cur} / ${target} ${data.unit || ''}`, bx, by, bw);
    ctx.fillStyle = isDark ? '#27272a' : '#e4e4e7';
    roundRect(ctx, bx, by + 34, bw, 10, 5);
    ctx.fill();
    ctx.fillStyle = accent === '#171717' && isDark ? '#ededed' : accent;
    roundRect(ctx, bx, by + 34, (bw * pct) / 100, 10, 5);
    ctx.fill();
    ctx.fillStyle = textMuted;
    ctx.font = `500 11px ${SANS_STACK}`;
    clipText(ctx, `${pct}% · ${data.goalTitle || ''}`, bx, by + 50, bw);
  } else if (st === 'habit-tracker') {
    const habits = Array.isArray(data.habits) ? data.habits : [];
    let hy = by;
    for (const hb of habits) {
      if (hy > y + h - 22) break;
      ctx.fillStyle = textMain;
      ctx.font = `500 11.5px ${SANS_STACK}`;
      clipText(ctx, hb.name || 'Habit', bx, hy + 2, bw - 110);
      const days = Array.isArray(hb.days) ? hb.days : [];
      days.slice(0, 7).forEach((d, idx) => {
        ctx.fillStyle = d ? '#059669' : isDark ? '#27272a' : '#e4e4e7';
        roundRect(ctx, bx + bw - 104 + idx * 15, hy + 1, 12, 12, 3);
        ctx.fill();
      });
      hy += 24;
    }
  } else if (st === 'manual-stats') {
    const metrics = Array.isArray(data.metrics) ? data.metrics : [];
    const cols = Math.min(3, Math.max(1, metrics.length));
    const mw = (bw - (cols - 1) * 8) / cols;
    metrics.slice(0, 6).forEach((m, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const mx = bx + col * (mw + 8);
      const my = by + row * 56;
      if (my > y + h - 38) return;
      ctx.fillStyle = isDark ? '#1c1c21' : '#f8f8f9';
      roundRect(ctx, mx, my, mw, 48, 6);
      ctx.fill();
      ctx.fillStyle = textMuted;
      ctx.font = `500 10px ${SANS_STACK}`;
      clipText(ctx, m.label || '', mx + 8, my + 7, mw - 16);
      ctx.fillStyle = textMain;
      ctx.font = `700 16px ${MONO_STACK}`;
      clipText(ctx, String(m.value ?? '0'), mx + 8, my + 23, mw - 16);
    });
  } else if (st === 'income-expense') {
    const entries = Array.isArray(data.entries) ? data.entries : [];
    const inc = entries.filter((e) => e.type === 'income').reduce((s, e) => s + (Number(e.amount) || 0), 0);
    const exp = entries.filter((e) => e.type === 'expense').reduce((s, e) => s + (Number(e.amount) || 0), 0);
    const net = inc - exp;
    const cur = data.currency || 'USD';
    ctx.fillStyle = net >= 0 ? '#059669' : '#dc2626';
    ctx.font = `700 22px ${MONO_STACK}`;
    clipText(ctx, `${net >= 0 ? '+' : ''}${net.toLocaleString()} ${cur}`, bx, by, bw);
    ctx.fillStyle = textMuted;
    ctx.font = `500 11px ${MONO_STACK}`;
    clipText(ctx, `In: +${inc.toLocaleString()}   Out: -${exp.toLocaleString()}`, bx, by + 30, bw);
    let ey = by + 54;
    for (const en of entries.slice(0, 5)) {
      if (ey > y + h - 18) break;
      ctx.fillStyle = textMain;
      ctx.font = `400 11.5px ${SANS_STACK}`;
      clipText(ctx, `${en.label || ''} (${en.type === 'income' ? '+' : '-'}${en.amount})`, bx, ey, bw);
      ey += 18;
    }
  } else if (st === 'opportunity-score') {
    const criteria = Array.isArray(data.criteria) ? data.criteria : [];
    const totalW = criteria.reduce((s, c) => s + (Number(c.weight) || 0), 0) || 1;
    const weighted = criteria.reduce((s, c) => s + (Number(c.score) || 0) * (Number(c.weight) || 0), 0) / totalW;
    ctx.fillStyle = accent === '#171717' && isDark ? '#ededed' : accent;
    ctx.font = `700 26px ${MONO_STACK}`;
    clipText(ctx, `${weighted.toFixed(1)} / 10`, bx, by, bw);
    ctx.fillStyle = textMuted;
    ctx.font = `500 11.5px ${SANS_STACK}`;
    clipText(ctx, data.opportunity || 'Opportunity Evaluation', bx, by + 34, bw);
    let cy = by + 58;
    for (const c of criteria.slice(0, 5)) {
      if (cy > y + h - 18) break;
      ctx.fillStyle = textMain;
      ctx.font = `400 11.5px ${SANS_STACK}`;
      clipText(ctx, `${c.name}: ${c.score}/10 (w:${c.weight})`, bx, cy, bw);
      cy += 18;
    }
  } else if (st === 'idea-incubator') {
    ctx.fillStyle = '#7c3aed';
    ctx.font = `600 10.5px ${MONO_STACK}`;
    clipText(ctx, `STAGE: ${(data.stage || 'Spark').toUpperCase()}`, bx, by, bw);
    ctx.fillStyle = textMain;
    ctx.font = `600 13px ${SANS_STACK}`;
    clipText(ctx, data.hypothesis || 'Hypothesis', bx, by + 18, bw);
    ctx.fillStyle = textMuted;
    ctx.font = `400 11.5px ${SANS_STACK}`;
    clipText(ctx, `Next: ${data.nextStep || ''}`, bx, by + 42, bw);
  } else if (st === 'custom-widget') {
    const blocks = Array.isArray(data.blocks) ? data.blocks : [];
    let cy = by;
    for (const blk of blocks) {
      if (cy > y + h - 18) break;
      ctx.fillStyle = blk.type === 'heading' || blk.type === 'kpi' ? textMain : textMuted;
      ctx.font = blk.type === 'heading' ? `700 13px ${SANS_STACK}` : blk.type === 'kpi' ? `700 16px ${MONO_STACK}` : `400 11.5px ${SANS_STACK}`;
      const line = blk.type === 'kpi' ? `${blk.label || ''}: ${blk.value || ''}` : blk.text || blk.label || blk.type;
      clipText(ctx, line, bx, cy, bw);
      cy += blk.type === 'kpi' ? 24 : 18;
    }
  } else if (st === 'info-card' || st === 'image-card' || st === 'board-navigator' || st.startsWith('research-')) {
    const mainTxt = data.headline || data.name || data.summary || data.question || data.decision || data.caption || data.body || data.note || '';
    const subTxt = data.subtitle || data.url || data.pricing || data.source || data.rationale || data.impact || data.confidence || '';
    if (subTxt) {
      ctx.fillStyle = '#2563eb';
      ctx.font = `500 10.5px ${MONO_STACK}`;
      clipText(ctx, String(subTxt), bx, by, bw);
    }
    ctx.fillStyle = textMain;
    ctx.font = `500 12.5px ${SANS_STACK}`;
    clipText(ctx, String(mainTxt || el.title || ''), bx, by + (subTxt ? 18 : 2), bw);
    if (data.body && data.body !== mainTxt) {
      ctx.fillStyle = textMuted;
      ctx.font = `400 11.5px ${SANS_STACK}`;
      clipText(ctx, String(data.body), bx, by + 40, bw);
    }
    if (Array.isArray(data.items) && data.items.length) {
      let iy = by + 26;
      for (const it of data.items.slice(0, 5)) {
        if (iy > y + h - 18) break;
        ctx.fillStyle = textMuted;
        ctx.font = `400 11.5px ${SANS_STACK}`;
        clipText(ctx, `• ${it.text || it.title || ''}`, bx, iy, bw);
        iy += 18;
      }
    }
  }

  if (data.connectionWarning) {
    ctx.fillStyle = '#dc2626';
    ctx.font = `500 10px ${MONO_STACK}`;
    clipText(ctx, `! ${data.connectionWarning}`, bx, y + h - 16, bw);
  } else if (data.sourceLabel) {
    ctx.fillStyle = '#2563eb';
    ctx.font = `500 10px ${MONO_STACK}`;
    clipText(ctx, `← ${data.sourceLabel}`, bx, y + h - 16, bw);
  }

  ctx.restore();
}

function drawSmartChart(ctx, data, { bx, by, bw, bh, isDark, textMain, textMuted, border }) {
  const chartType = data.chartType || 'bar';
  const rows = Array.isArray(data.points) && data.points.length
    ? data.points
    : [{ label: 'Q1', value: 24 }, { label: 'Q2', value: 42 }, { label: 'Q3', value: 36 }, { label: 'Q4', value: 58 }];
  const maxVal = Math.max(1, ...rows.map((r) => Math.max(0, Number(r.value) || 0)));

  if (chartType === 'pie' || chartType === 'donut') {
    const total = rows.reduce((s, r) => s + Math.max(0, Number(r.value) || 0), 0) || 1;
    const radius = Math.max(20, Math.min(bw * 0.28, bh * 0.42));
    const cx = bx + radius + 12;
    const cy = by + bh / 2;
    let start = -Math.PI / 2;
    rows.forEach((r, idx) => {
      const val = Math.max(0, Number(r.value) || 0);
      const angle = (val / total) * Math.PI * 2;
      ctx.fillStyle = CHART_PALETTE[idx % CHART_PALETTE.length];
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, start, start + angle);
      ctx.closePath();
      ctx.fill();
      start += angle;
    });
    if (chartType === 'donut') {
      ctx.fillStyle = isDark ? '#141417' : '#ffffff';
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.52, 0, Math.PI * 2);
      ctx.fill();
    }
    // Legend
    const lx = cx + radius + 18;
    let ly = by + 8;
    rows.slice(0, 6).forEach((r, idx) => {
      if (ly > by + bh - 14) return;
      ctx.fillStyle = CHART_PALETTE[idx % CHART_PALETTE.length];
      ctx.fillRect(lx, ly + 2, 8, 8);
      ctx.fillStyle = textMain;
      ctx.font = `400 11px ${SANS_STACK}`;
      clipText(ctx, `${r.label}: ${r.value}`, lx + 14, ly, bx + bw - lx - 14);
      ly += 17;
    });
    return;
  }

  const plotH = Math.max(30, bh - 28);
  const plotY = by + 6;
  ctx.strokeStyle = border;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(bx, plotY + plotH);
  ctx.lineTo(bx + bw, plotY + plotH);
  ctx.stroke();

  if (chartType === 'line') {
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 2.25;
    ctx.beginPath();
    rows.forEach((r, idx) => {
      const px = rows.length === 1 ? bx + bw / 2 : bx + 14 + (idx * (bw - 28)) / (rows.length - 1);
      const py = plotY + plotH - ((Math.max(0, Number(r.value) || 0) / maxVal) * (plotH - 12));
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
    rows.forEach((r, idx) => {
      const px = rows.length === 1 ? bx + bw / 2 : bx + 14 + (idx * (bw - 28)) / (rows.length - 1);
      const py = plotY + plotH - ((Math.max(0, Number(r.value) || 0) / maxVal) * (plotH - 12));
      ctx.fillStyle = '#2563eb';
      ctx.beginPath();
      ctx.arc(px, py, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = textMuted;
      ctx.font = `400 10px ${MONO_STACK}`;
      ctx.textAlign = 'center';
      clipText(ctx, r.label, px, plotY + plotH + 6, 48);
    });
    ctx.textAlign = 'left';
    return;
  }

  // Bar chart
  const gap = 8;
  const barW = Math.max(10, (bw - gap * (rows.length + 1)) / rows.length);
  rows.forEach((r, idx) => {
    const val = Math.max(0, Number(r.value) || 0);
    const hPx = (val / maxVal) * (plotH - 14);
    const rx = bx + gap + idx * (barW + gap);
    const ry = plotY + plotH - hPx;
    ctx.fillStyle = CHART_PALETTE[idx % CHART_PALETTE.length];
    roundRect(ctx, rx, ry, barW, hPx, 4);
    ctx.fill();
    ctx.fillStyle = textMuted;
    ctx.font = `400 10px ${MONO_STACK}`;
    ctx.textAlign = 'center';
    clipText(ctx, r.label, rx + barW / 2, plotY + plotH + 6, barW + 6);
  });
  ctx.textAlign = 'left';
}

export function richElementToSvg(el, isDark = false) {
  const x = el.x || 0;
  const y = el.y || 0;
  const w = Math.max(40, el.width || 240);
  const h = Math.max(40, el.height || 160);
  const opacity = el.opacity ?? 1;
  const cx = x + w / 2;
  const cy = y + h / 2;
  const rot = el.rotation ? ` transform="rotate(${el.rotation} ${cx} ${cy})"` : '';

  if (el.type === 'icon') {
    const showLabel = el.showLabel !== false;
    const labelH = showLabel ? 22 : 0;
    const boxH = Math.max(24, h - labelH);
    const pad = Math.min(w, boxH) * 0.22;
    const avail = Math.max(12, Math.min(w - pad * 2, boxH - pad * 2));
    const scale = avail / 24;
    const ox = x + (w - avail) / 2;
    const oy = y + (boxH - avail) / 2;
    const bg = escapeXml(el.fillColor || el.fill || (isDark ? '#18181b' : '#ffffff'));
    const icColor = escapeXml(el.iconColor || el.stroke || (isDark ? '#f4f4f5' : '#171717'));
    const labelSvg = showLabel
      ? `<text x="${cx}" y="${y + boxH + 16}" text-anchor="middle" fill="${isDark ? '#e4e4e7' : '#27272a'}" font-family="${escapeXml(SANS_STACK)}" font-size="12" font-weight="600">${escapeXml(el.iconTitle || el.text || '')}</text>`
      : '';
    return `<g opacity="${opacity}"${rot}><rect x="${x}" y="${y}" width="${w}" height="${boxH}" rx="${el.cornerRadius ?? 14}" fill="${bg}" stroke="${isDark ? '#3f3f46' : '#e4e4e7'}" stroke-width="1.25" /><g transform="translate(${ox} ${oy}) scale(${scale})"><path d="${escapeXml(el.iconPath || '')}" fill="${icColor}" /></g>${labelSvg}</g>`;
  }

  const surface = escapeXml(el.bgColor || (isDark ? '#141417' : '#ffffff'));
  const border = isDark ? '#2e2e35' : '#e4e4e7';
  const textMain = isDark ? '#f4f4f5' : '#171717';
  const title = el.title || el.targetBoardName || el.smartType || el.type;
  const sub = el.type === 'board-link'
    ? 'Linked Whiteboard'
    : el.type === 'document'
      ? `Document (${(el.blocks || []).length} blocks)`
      : `Smart Object · ${el.smartType || ''}`;
  return `<g opacity="${opacity}"${rot}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${surface}" stroke="${border}" stroke-width="1.25" /><text x="${x + 14}" y="${y + 24}" fill="${textMain}" font-family="${escapeXml(SANS_STACK)}" font-size="13.5" font-weight="600">${escapeXml(title)}</text><text x="${x + 14}" y="${y + 44}" fill="${isDark ? '#a1a1aa' : '#666666'}" font-family="${escapeXml(MONO_STACK)}" font-size="11">${escapeXml(sub)}</text></g>`;
}
