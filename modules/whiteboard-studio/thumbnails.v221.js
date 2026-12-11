/**
 * Whiteboard Studio 2.0 — Real Canvas Thumbnail Renderer & LRU Cache.
 * Renders crisp previews from actual board, template, or asset canvas objects.
 */

import { FONT_STACKS, getElementBounds, getSelectionBounds } from './engine.v221.js';
import { drawRichElement } from './rich-renderers.v221.js';

const thumbCache = new Map();
const MAX_CACHE = 400;

function setCached(key, val) {
  if (thumbCache.size >= MAX_CACHE) {
    const firstKey = thumbCache.keys().next().value;
    thumbCache.delete(firstKey);
  }
  thumbCache.set(key, val);
}

export function clearThumbnailCache(prefix = '') {
  if (!prefix) {
    thumbCache.clear();
    return;
  }
  for (const key of thumbCache.keys()) {
    if (key.startsWith(prefix)) thumbCache.delete(key);
  }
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

export function renderElementsToCanvas(canvas, elements, { theme = 'light', background = 'dots', padding = 28 } = {}) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  const isDark = theme === 'dark';

  ctx.save();
  ctx.fillStyle = isDark ? '#0f0f11' : '#fafafa';
  ctx.fillRect(0, 0, w, h);

  // Subtle dot grid hint
  if (background !== 'plain') {
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
    for (let gx = 12; gx < w; gx += 16) {
      for (let gy = 12; gy < h; gy += 16) {
        ctx.fillRect(gx, gy, 1.2, 1.2);
      }
    }
  }

  const visible = (elements || []).filter((el) => !el.hidden);
  if (!visible.length) {
    ctx.restore();
    return;
  }

  const bounds = getSelectionBounds(visible);
  const bw = Math.max(40, bounds.width);
  const bh = Math.max(40, bounds.height);
  const scale = Math.min((w - padding * 2) / bw, (h - padding * 2) / bh, 1.25);
  const offX = (w - bw * scale) / 2 - bounds.x * scale;
  const offY = (h - bh * scale) / 2 - bounds.y * scale;

  ctx.translate(offX, offY);
  ctx.scale(scale, scale);

  const ordered = [
    ...visible.filter((e) => e.type === 'frame'),
    ...visible.filter((e) => e.type !== 'frame'),
  ];

  for (const el of ordered) {
    ctx.save();
    ctx.globalAlpha = el.opacity ?? 1;

    if (el.type === 'line' || el.type === 'arrow') {
      ctx.strokeStyle = el.stroke || (isDark ? '#e4e4e7' : '#171717');
      ctx.lineWidth = Math.max(1.5, el.strokeWidth || 2);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(el.x, el.y);
      ctx.lineTo(el.x2, el.y2);
      ctx.stroke();
      if (el.arrowEnd) {
        const angle = Math.atan2(el.y2 - el.y, el.x2 - el.x);
        const hl = Math.max(9, (el.strokeWidth || 2) * 3.5);
        ctx.beginPath();
        ctx.moveTo(el.x2, el.y2);
        ctx.lineTo(el.x2 - hl * Math.cos(angle - Math.PI / 6), el.y2 - hl * Math.sin(angle - Math.PI / 6));
        ctx.moveTo(el.x2, el.y2);
        ctx.lineTo(el.x2 - hl * Math.cos(angle + Math.PI / 6), el.y2 - hl * Math.sin(angle + Math.PI / 6));
        ctx.stroke();
      }
      ctx.restore();
      continue;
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
      const pts = el.points || [];
      if (pts.length > 0) {
        ctx.strokeStyle = el.stroke || '#171717';
        ctx.lineWidth = el.strokeWidth || 2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(el.x + pts[0].x, el.y + pts[0].y);
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(el.x + pts[i].x, el.y + pts[i].y);
        }
        ctx.stroke();
      }
      ctx.restore();
      continue;
    }

    if (el.type === 'frame') {
      ctx.fillStyle = el.fill || (isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.025)');
      ctx.strokeStyle = el.stroke || (isDark ? '#3f3f46' : '#d4d4d8');
      ctx.lineWidth = Math.max(1.5, el.strokeWidth || 1.5);
      roundRect(ctx, b.x, b.y, b.width, b.height, 8);
      ctx.fill();
      ctx.stroke();
      if (el.title && scale > 0.14) {
        ctx.fillStyle = isDark ? '#a1a1aa' : '#52525b';
        ctx.font = `600 13px ${FONT_STACKS.sans}`;
        ctx.textBaseline = 'bottom';
        ctx.fillText(String(el.title).slice(0, 32), b.x + 2, b.y - 5);
      }
      ctx.restore();
      continue;
    }

    if (el.type === 'sticky') {
      ctx.fillStyle = el.fill || '#fef08a';
      ctx.strokeStyle = 'rgba(0,0,0,0.1)';
      ctx.lineWidth = 1;
      roundRect(ctx, b.x, b.y, b.width, b.height, 6);
      ctx.fill();
      ctx.stroke();
      if (el.text && scale > 0.14) {
        drawMiniText(ctx, el.text, el.textColor || '#27272a', el.fontSize || 14, b, 10, false);
      }
      ctx.restore();
      continue;
    }

    if (el.type === 'text') {
      if (el.text) {
        drawMiniText(ctx, el.text, el.textColor || (isDark ? '#ededed' : '#171717'), el.fontSize || 16, b, 2, false);
      }
      ctx.restore();
      continue;
    }

    if (el.type === 'image') {
      ctx.fillStyle = isDark ? '#27272a' : '#e4e4e7';
      ctx.strokeStyle = isDark ? '#3f3f46' : '#d4d4d8';
      ctx.lineWidth = 1.5;
      roundRect(ctx, b.x, b.y, b.width, b.height, el.cornerRadius || 6);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      continue;
    }

    if (el.type === 'icon' || el.type === 'smart' || el.type === 'document' || el.type === 'board-link') {
      drawRichElement(ctx, el, { isDark, allElements: visible });
      ctx.restore();
      continue;
    }

    // Shapes
    const hasFill = el.fill && el.fill !== 'transparent';
    if (hasFill) ctx.fillStyle = el.fill;
    ctx.strokeStyle = el.stroke || (isDark ? '#e4e4e7' : '#171717');
    ctx.lineWidth = Math.max(1.2, el.strokeWidth ?? 2);
    ctx.beginPath();
    if (el.type === 'rect') {
      roundRect(ctx, b.x, b.y, b.width, b.height, el.cornerRadius || 0);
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
    if (el.text && scale > 0.14) {
      drawMiniText(ctx, el.text, el.textColor || el.stroke || '#171717', el.fontSize || 14, b, 8, true);
    }
    ctx.restore();
  }

  ctx.restore();
}

function drawMiniText(ctx, text, color, fontSize, box, pad, centerV) {
  ctx.fillStyle = color;
  ctx.font = `600 ${Math.max(11, fontSize)}px ${FONT_STACKS.sans}`;
  ctx.textBaseline = 'top';
  ctx.textAlign = centerV ? 'center' : 'left';
  const lines = String(text).split('\n').slice(0, 3);
  const lh = Math.max(14, fontSize * 1.3);
  const startY = centerV ? box.y + (box.height - lines.length * lh) / 2 : box.y + pad;
  const x = centerV ? box.x + box.width / 2 : box.x + pad;
  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i].slice(0, 32), x, startY + i * lh, Math.max(20, box.width - pad * 2));
  }
}

export function generateThumbnailDataUrl(cacheKey, elements, options = {}) {
  if (cacheKey && thumbCache.has(cacheKey)) {
    return thumbCache.get(cacheKey);
  }
  const width = options.width || 440;
  const height = options.height || 260;
  const off = document.createElement('canvas');
  off.width = width;
  off.height = height;
  renderElementsToCanvas(off, elements, options);
  const url = off.toDataURL('image/png');
  if (cacheKey) setCached(cacheKey, url);
  return url;
}

/**
 * Observe thumbnail canvases lazily so 250+ templates never block the main thread.
 */
export function createLazyThumbnailObserver(renderFn) {
  if (typeof IntersectionObserver === 'undefined') {
    return {
      observe(el, data) {
        renderFn(el, data);
      },
      disconnect() {},
    };
  }
  const map = new WeakMap();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const data = map.get(entry.target);
          if (data) {
            renderFn(entry.target, data);
            map.delete(entry.target);
          }
          observer.unobserve(entry.target);
        }
      }
    },
    { rootMargin: '120px' }
  );

  return {
    observe(el, data) {
      map.set(el, data);
      observer.observe(el);
    },
    disconnect() {
      observer.disconnect();
    },
  };
}
