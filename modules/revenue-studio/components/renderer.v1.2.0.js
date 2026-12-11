/**
 * Revenue Studio — Universal Component Renderer (v1.2.0)
 * Renders component JSON models into isolated semantic HTML and live interactive DOM nodes.
 * Supports uploaded images (with fit, focal position, zoom/crop, masks), 560+ Brand Icons,
 * 1,200+ General Icons, 22 Vector Illustrations, 18 Decorative Shapes, direct inline text editing,
 * per-card click selection, and clean dependency-free exports.
 */

import { escapeHtml, sanitizeUrl } from '../core/utils.v1.2.0.js';
import { iconSvg } from '../core/icons.v1.2.0.js';
import { buildComponentCss } from './styles.v1.2.0.js';
import { renderArtworkSvg, getBrandLogoSvg } from './artwork.v1.2.0.js';
import {
  renderBrandIconSvg,
  renderGeneralIconSvg,
  renderShapeSvg,
} from '../resources/library.v1.2.0.js';
import { renderInteractiveWidgetHtml, hydrateInteractiveWidgets } from '../widgets/interactive.v1.2.0.js';

function arrowGlyphSvg(type = 'up-right', size = 14) {
  if (type === 'right') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>`;
  }
  if (type === 'up') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 13V3M4 7l4-4 4 4"/></svg>`;
  }
  return `<svg width="${size}" height="${size}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 11.5L11.5 4.5M6 4.5h5.5V10"/></svg>`;
}

/**
 * Renders any logo/mark source: uploaded image URL/DataURI, bundled Brand Icon slug,
 * bundled General Icon name, or original Studio Brand Logo key.
 */
function renderFlexibleLogo(item, size = 34) {
  const src = sanitizeUrl(item?.logoSrc || item?.src, { allowDataImage: true });
  if (src) {
    return `<img src="${escapeHtml(src)}" alt="${escapeHtml(item?.name || item?.title || 'Logo')}" style="width:${size}px;height:${size}px;object-fit:contain;border-radius:7px;" referrerpolicy="no-referrer" />`;
  }
  if (item?.brandIconSlug) {
    const svg = renderBrandIconSvg(item.brandIconSlug, { size, color: item.brandIconColor || '', boxed: true });
    if (svg) return svg;
  }
  if (item?.generalIconName) {
    const svg = renderGeneralIconSvg(item.generalIconName, { size: Math.round(size * 0.72), color: item.iconColor || 'currentColor' });
    if (svg) return `<span style="width:${size}px;height:${size}px;border-radius:8px;background:rgba(128,128,140,0.12);display:inline-flex;align-items:center;justify-content:center;">${svg}</span>`;
  }
  return getBrandLogoSvg(item?.logoKey || 'forma', size);
}

/**
 * Renders any image/illustration/shape block with fit, focal position, and zoom/crop transforms.
 */
function renderFlexibleVisual(p, component, scope, defaultArtwork = 'studio-laptop-analytics') {
  const src = sanitizeUrl(p?.src || p?.imageUrl, { allowDataImage: true });
  const ratio = escapeHtml(p?.aspectRatio || '16/10');
  const alt = escapeHtml(p?.alt || p?.title || 'Component visual');
  const maskCls = p?.mask && p.mask !== 'rounded' ? ` mask-${escapeHtml(p.mask)}` : '';
  const heightStyle = Number(p?.maxHeight) > 40 ? `max-height:${Number(p.maxHeight)}px;` : '';
  const wrapStyle = `aspect-ratio:${ratio};${heightStyle}`;

  if (src) {
    const fit = p?.fit === 'contain' ? 'contain' : 'cover';
    const pos = escapeHtml(p?.position || '50% 50%');
    const zoom = Number(p?.zoom) > 1 ? `transform:scale(${Math.min(2.2, Number(p.zoom)).toFixed(2)});transform-origin:${pos};` : '';
    return `<div class="${scope}-img-wrap${maskCls}" style="${wrapStyle}"><img class="${scope}-img" src="${escapeHtml(src)}" alt="${alt}" style="object-fit:${fit};object-position:${pos};${zoom}" loading="lazy" referrerpolicy="no-referrer" /></div>`;
  }
  if (p?.shapeKey) {
    const svg = renderShapeSvg(p.shapeKey, { primary: p.primaryColor || '', secondary: p.secondaryColor || '' });
    return `<div class="${scope}-artwork${maskCls}" style="${wrapStyle}display:flex;align-items:center;justify-content:center;padding:12px;background:${escapeHtml(p.bgColor || 'transparent')};">${svg}</div>`;
  }
  if (p?.brandIconSlug) {
    const svg = renderBrandIconSvg(p.brandIconSlug, { size: 72, color: p.primaryColor || '', boxed: true });
    return `<div class="${scope}-artwork${maskCls}" style="${wrapStyle}display:flex;align-items:center;justify-content:center;background:${escapeHtml(p.bgColor || 'rgba(128,128,140,0.08)')};">${svg}</div>`;
  }
  const art = renderArtworkSvg(p?.artworkKey || defaultArtwork, {
    primary: p?.primaryColor || component?.design?.accentSecondary || '',
    secondary: p?.secondaryColor || '',
    bg: p?.bgColor || '',
  });
  return `<div class="${scope}-img-wrap${maskCls}" style="${wrapStyle}" role="img" aria-label="${alt}">${art}</div>`;
}

function editAttr(selectable, field, cardIdx = null) {
  if (!selectable) return '';
  const idxPart = cardIdx !== null && cardIdx !== undefined ? ` data-rs-card-idx="${cardIdx}"` : '';
  return ` data-rs-inline-field="${escapeHtml(field)}"${idxPart}`;
}

function renderElementHtml(el, component, scope, { selectable = false, selectedId = null, selectedCardIdx = null } = {}) {
  if (!el || el.visible === false) return '';
  const p = el.props || {};
  const relAttr = component?.disclosure?.relSponsored !== false ? 'sponsored noopener noreferrer' : 'noopener noreferrer';
  const spanStyle = Number(p.span) > 1 && component?.design?.layout === 'bento'
    ? ` style="grid-column:span ${Math.min(12, Number(p.span))};"`
    : '';
  const selAttrs = selectable
    ? ` data-rs-el-id="${escapeHtml(el.id)}" data-rs-el-type="${escapeHtml(el.type)}" draggable="true" class="${scope}-el rs-canvas-el${selectedId === el.id ? ' is-selected' : ''}"${spanStyle}`
    : ` class="${scope}-el"${spanStyle}`;

  let inner = '';

  switch (el.type) {
    case 'badge': {
      const styleCls = p.style === 'mono' ? ' is-mono' : p.style === 'editorial' ? ' is-editorial' : '';
      inner = `<div class="${scope}-kicker-row">
        <span class="${scope}-badge${styleCls}"${editAttr(selectable, 'text')}>${escapeHtml(p.text || '')}</span>
        ${p.showArrow ? `<span class="${scope}-arrow-glyph">${arrowGlyphSvg(p.arrowType || 'up-right', 14)}</span>` : ''}
      </div>`;
      break;
    }

    case 'heading': {
      const tag = ['h1', 'h2', 'h3', 'h4'].includes(p.level) ? p.level : 'h3';
      const size = Number(p.size) > 0 ? `font-size:${Number(p.size)}px;` : '';
      const transform = p.uppercase ? 'text-transform:uppercase;' : '';
      inner = `<${tag} class="${scope}-heading" style="${size}${transform}"${editAttr(selectable, 'text')}>${escapeHtml(p.text || '')}</${tag}>`;
      break;
    }

    case 'description':
      inner = `<p class="${scope}-desc"${editAttr(selectable, 'text')}>${escapeHtml(p.text || '')}</p>`;
      break;

    case 'richtext': {
      const paras = Array.isArray(p.paragraphs)
        ? p.paragraphs
        : String(p.text || '').split('\n').filter(Boolean);
      inner = `<div class="${scope}-richtext"${editAttr(selectable, 'paragraphs')}>${paras.map((line) => `<p>${escapeHtml(line)}</p>`).join('')}</div>`;
      break;
    }

    case 'statDisplay': {
      const size = Number(p.size) || 54;
      const unitHtml = p.unit
        ? (p.verticalUnit
          ? `<span class="${scope}-stat-unit-vert"${editAttr(selectable, 'unit')}>${escapeHtml(p.unit)}</span>`
          : `<span class="${scope}-stat-unit-inline"${editAttr(selectable, 'unit')}>${escapeHtml(p.unit)}</span>`)
        : '';
      inner = `<div class="${scope}-stat">
        <div class="${scope}-stat-figure-row">
          <span class="${scope}-stat-val" style="font-size:${size}px;"${editAttr(selectable, 'value')}>${escapeHtml(p.value || '')}</span>
          ${unitHtml}
        </div>
        ${p.label ? `<div class="${scope}-stat-label"${editAttr(selectable, 'label')}>${escapeHtml(p.label)}</div>` : ''}
        ${p.caption ? `<div class="${scope}-stat-caption"${editAttr(selectable, 'caption')}>${escapeHtml(p.caption)}</div>` : ''}
      </div>`;
      break;
    }

    case 'artwork': {
      inner = `<div${selectable ? ' data-rs-visual-click="true"' : ''}>${renderFlexibleVisual(p, component, scope, 'organic-cobalt-star')}</div>`;
      if (p.caption) {
        inner += `<div style="font-size:12px;opacity:0.72;margin-top:6px;"${editAttr(selectable, 'caption')}>${escapeHtml(p.caption)}</div>`;
      }
      break;
    }

    case 'image': {
      inner = `<div${selectable ? ' data-rs-visual-click="true"' : ''}>${renderFlexibleVisual(p, component, scope, 'studio-laptop-analytics')}</div>`;
      if (p.caption) {
        inner += `<div style="font-size:12px;opacity:0.7;margin-top:6px;"${editAttr(selectable, 'caption')}>${escapeHtml(p.caption)}</div>`;
      }
      break;
    }

    case 'logo': {
      const name = escapeHtml(p.name || 'Brand');
      const mark = renderFlexibleLogo(p, Number(p.size) || 34);
      inner = `<div class="${scope}-logo"><span${selectable ? ' data-rs-visual-click="true"' : ''} style="display:inline-flex;align-items:center;">${mark}</span><span${editAttr(selectable, 'name')}>${name}</span>${p.tagline ? `<span class="${scope}-logo-tag"${editAttr(selectable, 'tagline')}>· ${escapeHtml(p.tagline)}</span>` : ''}</div>`;
      break;
    }

    case 'icon': {
      const sz = Number(p.size) || 20;
      const color = p.color || 'currentColor';
      let glyph = '';
      if (p.brandIconSlug) {
        glyph = renderBrandIconSvg(p.brandIconSlug, { size: sz, color: p.color || '' });
      } else if (p.generalIconName) {
        glyph = renderGeneralIconSvg(p.generalIconName, { size: sz, color });
      }
      if (!glyph) glyph = iconSvg(p.iconName || 'star', sz);
      inner = `<div style="display:inline-flex;align-items:center;gap:8px;font-weight:600;color:${escapeHtml(color)};"><span${selectable ? ' data-rs-visual-click="true"' : ''} style="display:inline-flex;">${glyph}</span><span${editAttr(selectable, 'label')}>${escapeHtml(p.label || '')}</span></div>`;
      break;
    }

    case 'videoThumb': {
      const url = sanitizeUrl(p.url) || '#';
      const thumb = sanitizeUrl(p.thumbnailUrl, { allowDataImage: true });
      const bgCss = thumb
        ? `background:linear-gradient(rgba(10,10,14,0.45),rgba(10,10,14,0.62)),url('${escapeHtml(thumb)}') center/cover no-repeat;color:#FFFFFF;`
        : '';
      inner = `<a class="${scope}-video" href="${escapeHtml(url)}" target="_blank" rel="${relAttr}" style="${bgCss}">
        <div>
          <div style="font-weight:700;"${editAttr(selectable, 'title')}>${escapeHtml(p.title || 'Watch Video')}</div>
          ${p.duration ? `<div style="font-size:0.82em;opacity:0.78;margin-top:3px;">Walkthrough · ${escapeHtml(p.duration)}</div>` : ''}
        </div>
        <span class="${scope}-btn ${scope}-btn-dark-pill">Play ${arrowGlyphSvg('right', 13)}</span>
      </a>`;
      break;
    }

    case 'price': {
      const hasAmount = p.amount !== undefined && p.amount !== null && String(p.amount).trim() !== '';
      const curr = escapeHtml(p.currency || '');
      inner = `<div class="${scope}-price-row">
        <span class="${scope}-price-current"${editAttr(selectable, 'amount')}>${hasAmount ? `${escapeHtml(p.amount)} ${curr}`.trim() : 'Custom / Enter price'}</span>
        ${p.previousAmount ? `<span class="${scope}-price-prev">${escapeHtml(p.previousAmount)} ${curr}</span>` : ''}
        ${p.interval ? `<span class="${scope}-price-interval">${escapeHtml(p.interval)}</span>` : ''}
        ${p.discountLabel ? `<span class="${scope}-price-discount">${escapeHtml(p.discountLabel)}</span>` : ''}
      </div>`;
      break;
    }

    case 'rating': {
      const score = p.score !== undefined && String(p.score).trim() !== '' ? `${escapeHtml(p.score)} / ${escapeHtml(p.maxScore || '5')}` : 'Sourced rating slot';
      inner = `<div class="${scope}-rating">
        ${iconSvg('star', 15)}
        <strong>${score}</strong>
        ${p.source ? `<span class="${scope}-rating-source"${editAttr(selectable, 'source')}>· ${escapeHtml(p.source)}</span>` : ''}
      </div>`;
      break;
    }

    case 'button': {
      const url = sanitizeUrl(p.url) || '#';
      const target = p.openNewTab !== false ? ' target="_blank"' : '';
      const rel = p.relSponsored !== false ? ` rel="${relAttr}"` : ' rel="noopener noreferrer"';
      let cls = `${scope}-btn`;
      if (p.variant === 'secondary') cls += ` ${scope}-btn-secondary`;
      else if (p.variant === 'dark-pill') cls += ` ${scope}-btn-dark-pill`;
      else if (p.variant === 'circle') cls += ` ${scope}-btn-circle`;
      if (p.fullWidth) cls += ' is-full';
      const arrowHtml = p.variant === 'circle'
        ? arrowGlyphSvg(p.arrow === 'right' ? 'right' : 'up-right', 16)
        : (p.arrow && p.arrow !== 'none' ? arrowGlyphSvg(p.arrow, 14) : '');
      const labelHtml = p.variant === 'circle' ? '' : `<span${editAttr(selectable, 'label')}>${escapeHtml(p.label || 'Explore Offer')}</span>`;
      const aria = p.variant === 'circle' ? ` aria-label="${escapeHtml(p.label || 'Open offer')}"` : '';
      inner = `<a class="${cls}" href="${escapeHtml(url)}"${target}${rel}${aria}>${labelHtml}${arrowHtml}</a>`;
      break;
    }

    case 'link': {
      const url = sanitizeUrl(p.url) || '#';
      const target = p.openNewTab !== false ? ' target="_blank"' : '';
      const rel = p.relSponsored !== false ? ` rel="${relAttr}"` : ' rel="noopener noreferrer"';
      inner = `<a class="${scope}-link" href="${escapeHtml(url)}"${target}${rel}><span${editAttr(selectable, 'label')}>${escapeHtml(p.label || 'Open link')}</span>${arrowGlyphSvg('up-right', 13)}</a>`;
      break;
    }

    case 'perforation':
      inner = `<div class="${scope}-perforation" aria-hidden="true"><div class="${scope}-perforation-line"></div></div>`;
      break;

    case 'expandDeck': {
      const cards = Array.isArray(p.cards) ? p.cards : [];
      const variant = p.variant || 'metric-accordion';
      const expandable = p.expandable !== false;
      const activeIdx = Number(p.activeIndex) || 0;
      const isTicket = variant === 'ticket-pass';
      const isArt = variant === 'illustrated-trio';

      inner = `<div class="${scope}-deck${expandable ? ' is-expandable' : ''}" data-rs-deck="${escapeHtml(el.id)}">
        ${cards.map((c, idx) => {
          const isExp = expandable && idx === activeIdx;
          const isCardSel = selectable && selectedId === el.id && selectedCardIdx === idx;
          const cardBg = escapeHtml(c.bg || '#DCFF55');
          const cardTxt = escapeHtml(c.text || '#111111');
          const ctaUrl = sanitizeUrl(c.url) || '#';
          const topRight = isArt
            ? `<span class="${scope}-deck-dot" style="background:${escapeHtml(c.dotColor || '#3A4CFF')};"></span>`
            : `<span class="${scope}-arrow-glyph">${arrowGlyphSvg(isTicket && isExp ? 'up' : (isExp ? 'up-right' : 'right'), 14)}</span>`;

          const imgSrc = sanitizeUrl(c.imageUrl, { allowDataImage: true });
          const artBlock = imgSrc
            ? `<div class="${scope}-deck-art" style="overflow:hidden;border-radius:12px;"><img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(c.title || '')}" style="width:100%;height:100%;object-fit:cover;" /></div>`
            : (c.shapeKey
              ? `<div class="${scope}-deck-art">${renderShapeSvg(c.shapeKey, { primary: c.artPrimary || '', secondary: c.artSecondary || '' })}</div>`
              : (isArt && c.artworkKey
                ? `<div class="${scope}-deck-art">${renderArtworkSvg(c.artworkKey, { primary: c.artPrimary || '', secondary: c.artSecondary || '' })}</div>`
                : ''));

          const statBlock = c.stat
            ? `<div class="${scope}-deck-stat-row">
                <span class="${scope}-deck-stat"${editAttr(selectable, 'stat', idx)}>${escapeHtml(c.stat)}</span>
                ${c.unit ? `<span class="${scope}-deck-month"${editAttr(selectable, 'unit', idx)}>${escapeHtml(c.unit)}</span>` : ''}
              </div>`
            : '';

          const perfBlock = isTicket
            ? `<div class="${scope}-deck-perf" aria-hidden="true"><div class="${scope}-deck-perf-line"></div></div>`
            : '';

          const ticketFoot = isTicket
            ? `<div class="${scope}-deck-ticket-meta"><span>${escapeHtml(c.footerLeft || 'OFFER PASS')}</span><span>${escapeHtml(c.footerRight || `0${idx + 1} / 0${cards.length}`)}</span></div>`
            : '';

          return `<div class="${scope}-deck-card${isExp ? ' is-expanded' : ''}${isTicket ? ' is-ticket' : ''}${isCardSel ? ' rs-card-selected' : ''}" data-rs-deck-card="${idx}" data-rs-select-card="${idx}" style="background:${cardBg};color:${cardTxt};">
            <div class="${scope}-deck-top">
              <span${editAttr(selectable, 'kicker', idx)}>${escapeHtml(c.kicker || `0${idx + 1}`)}</span>
              ${topRight}
            </div>
            ${artBlock}
            <div>
              ${statBlock}
              ${c.title ? `<h4 class="${scope}-deck-title"${editAttr(selectable, 'title', idx)}>${escapeHtml(c.title)}</h4>` : ''}
              ${c.subtitle ? `<p class="${scope}-deck-sub"${editAttr(selectable, 'subtitle', idx)}>${escapeHtml(c.subtitle)}</p>` : ''}
            </div>
            ${perfBlock}
            ${isTicket ? `
              ${c.detail ? `<div class="${scope}-deck-detail ${scope}-deck-only-expanded"${editAttr(selectable, 'detail', idx)}>${escapeHtml(c.detail)}</div>` : ''}
              ${c.ctaLabel ? `<a class="${scope}-btn ${scope}-btn-dark-pill is-full" href="${escapeHtml(ctaUrl)}" target="_blank" rel="${relAttr}" style="border-radius:10px;padding:10px 14px;font-size:12.5px;"><span${editAttr(selectable, 'ctaLabel', idx)}>${escapeHtml(c.ctaLabel)}</span>${arrowGlyphSvg('right', 14)}</a>` : ''}
              ${ticketFoot}
            ` : (isArt ? `
              ${c.detail ? `<div class="${scope}-deck-detail"${editAttr(selectable, 'detail', idx)}>${escapeHtml(c.detail)}</div>` : ''}
              ${c.ctaLabel ? `<div style="margin-top:4px;"><a class="${scope}-btn ${scope}-btn-dark-pill" href="${escapeHtml(ctaUrl)}" target="_blank" rel="${relAttr}" style="padding:8px 14px;font-size:12.5px;"><span${editAttr(selectable, 'ctaLabel', idx)}>${escapeHtml(c.ctaLabel)}</span>${arrowGlyphSvg('up-right', 13)}</a></div>` : ''}
            ` : `
              <div class="${scope}-deck-foot ${scope}-deck-only-expanded">
                ${c.detail ? `<div class="${scope}-deck-detail" style="max-width:26ch;"${editAttr(selectable, 'detail', idx)}>${escapeHtml(c.detail)}</div>` : ''}
                ${c.ctaLabel ? `<a class="${scope}-btn ${scope}-btn-dark-pill" href="${escapeHtml(ctaUrl)}" target="_blank" rel="${relAttr}" style="padding:9px 16px;font-size:12.5px;"><span${editAttr(selectable, 'ctaLabel', idx)}>${escapeHtml(c.ctaLabel)}</span>${arrowGlyphSvg('up-right', 13)}</a>` : ''}
              </div>
            `)}
          </div>`;
        }).join('')}
      </div>`;
      break;
    }

    case 'resourceGrid': {
      const items = Array.isArray(p.items) ? p.items : [];
      const cats = Array.from(new Set(items.map((it) => it.category).filter(Boolean)));
      const showFilter = Boolean(p.showFilter);
      const toolbar = showFilter
        ? `<div class="${scope}-res-toolbar" data-rs-res-toolbar>
            <input class="${scope}-input" type="search" placeholder="Search directory..." data-rs-res-search style="flex:1;min-width:180px;" />
            <select class="${scope}-select" data-rs-res-cat style="width:auto;min-width:150px;">
              <option value="all">All Categories</option>
              ${cats.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('')}
            </select>
          </div>`
        : '';

      inner = `<div data-rs-res-wrap="${escapeHtml(el.id)}">
        ${toolbar}
        <div class="${scope}-res-grid">
          ${items.map((it, idx) => {
            const u = sanitizeUrl(it.url) || '#';
            const tags = Array.isArray(it.tags) ? it.tags : [];
            const isCardSel = selectable && selectedId === el.id && selectedCardIdx === idx;
            return `<div class="${scope}-res-card${isCardSel ? ' rs-card-selected' : ''}" data-rs-res-item data-rs-select-card="${idx}" data-cat="${escapeHtml(it.category || '')}" data-hay="${escapeHtml(`${it.title || ''} ${it.description || ''} ${it.category || ''} ${tags.join(' ')}`.toLowerCase())}">
              ${it.category ? `<div class="${scope}-res-cat"${editAttr(selectable, 'category', idx)}>${escapeHtml(it.category)}</div>` : ''}
              <div>${renderFlexibleLogo(it, 36)}</div>
              <h4 class="${scope}-res-title"${editAttr(selectable, 'title', idx)}>${escapeHtml(it.title || 'Resource')}</h4>
              ${it.description ? `<p class="${scope}-res-desc"${editAttr(selectable, 'description', idx)}>${escapeHtml(it.description)}</p>` : ''}
              <div class="${scope}-res-foot">
                <div class="${scope}-res-tags">${tags.map((tg) => `<span class="${scope}-res-tag">${escapeHtml(tg)}</span>`).join('')}</div>
                <a class="${scope}-btn ${scope}-btn-circle" href="${escapeHtml(u)}" target="_blank" rel="${relAttr}" aria-label="${escapeHtml(it.ctaLabel || it.title || 'Open')}">${arrowGlyphSvg('up-right', 15)}</a>
              </div>
            </div>`;
          }).join('')}
        </div>
      </div>`;
      break;
    }

    case 'bentoGrid': {
      const tiles = Array.isArray(p.tiles) ? p.tiles : [];
      inner = `<div class="${scope}-bento">
        ${tiles.map((t, idx) => {
          const span = Math.max(1, Math.min(6, Number(t.span) || 3));
          const bg = escapeHtml(t.bg || component?.design?.surface || '#FFFFFF');
          const txt = escapeHtml(t.text || component?.design?.text || '#111114');
          const u = sanitizeUrl(t.url);
          const img = sanitizeUrl(t.imageUrl, { allowDataImage: true });
          const isCardSel = selectable && selectedId === el.id && selectedCardIdx === idx;
          const visualHtml = img
            ? `<div style="border-radius:12px;overflow:hidden;aspect-ratio:16/9;margin-top:4px;"><img src="${escapeHtml(img)}" alt="${escapeHtml(t.title || '')}" style="width:100%;height:100%;object-fit:cover;" /></div>`
            : (t.artworkKey ? `<div style="border-radius:12px;overflow:hidden;aspect-ratio:16/9;margin-top:4px;">${renderArtworkSvg(t.artworkKey)}</div>` : '');
          return `<div class="${scope}-bento-tile${isCardSel ? ' rs-card-selected' : ''}" data-rs-select-card="${idx}" style="grid-column:span ${span};background:${bg};color:${txt};">
            ${t.kicker ? `<div style="font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;opacity:0.68;"${editAttr(selectable, 'kicker', idx)}>${escapeHtml(t.kicker)}</div>` : ''}
            ${t.stat ? `<div style="font-size:40px;font-weight:800;letter-spacing:-0.04em;line-height:1;"${editAttr(selectable, 'stat', idx)}>${escapeHtml(t.stat)}</div>` : ''}
            ${t.title ? `<div style="font-size:18px;font-weight:700;line-height:1.2;letter-spacing:-0.02em;"${editAttr(selectable, 'title', idx)}>${escapeHtml(t.title)}</div>` : ''}
            ${t.description ? `<p style="margin:0;font-size:13.5px;opacity:0.78;line-height:1.5;"${editAttr(selectable, 'description', idx)}>${escapeHtml(t.description)}</p>` : ''}
            ${visualHtml}
            ${t.ctaLabel && u ? `<div style="margin-top:auto;padding-top:6px;"><a class="${scope}-btn ${scope}-btn-dark-pill" href="${escapeHtml(u)}" target="_blank" rel="${relAttr}" style="padding:8px 15px;font-size:12.5px;"><span${editAttr(selectable, 'ctaLabel', idx)}>${escapeHtml(t.ctaLabel)}</span>${arrowGlyphSvg('up-right', 13)}</a></div>` : ''}
          </div>`;
        }).join('')}
      </div>`;
      break;
    }

    case 'carousel': {
      const items = Array.isArray(p.items) ? p.items : [];
      inner = `<div class="${scope}-carousel" data-rs-carousel="${escapeHtml(el.id)}">
        <div class="${scope}-carousel-head">
          <div style="font-weight:700;font-size:1.05em;"${editAttr(selectable, 'title')}>${escapeHtml(p.title || 'Featured Showcase')}</div>
          <div class="${scope}-carousel-nav">
            <button type="button" class="${scope}-carousel-btn" data-rs-car-prev aria-label="Previous">&#8592;</button>
            <button type="button" class="${scope}-carousel-btn" data-rs-car-next aria-label="Next">&#8594;</button>
          </div>
        </div>
        <div class="${scope}-carousel-track" data-rs-car-track>
          ${items.map((it, idx) => {
            const u = sanitizeUrl(it.url) || '#';
            const img = sanitizeUrl(it.imageUrl, { allowDataImage: true });
            const isCardSel = selectable && selectedId === el.id && selectedCardIdx === idx;
            const mediaHtml = img
              ? `<div class="${scope}-img-wrap" style="aspect-ratio:16/10;"><img class="${scope}-img" src="${escapeHtml(img)}" alt="${escapeHtml(it.title)}" referrerpolicy="no-referrer" /></div>`
              : `<div class="${scope}-artwork" style="aspect-ratio:16/10;">${renderArtworkSvg(it.artworkKey || 'studio-audio-hardware')}</div>`;
            return `<div class="${scope}-carousel-slide${isCardSel ? ' rs-card-selected' : ''}" data-rs-select-card="${idx}">
              ${mediaHtml}
              ${it.kicker ? `<div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;opacity:0.65;"${editAttr(selectable, 'kicker', idx)}>${escapeHtml(it.kicker)}</div>` : ''}
              <div class="${scope}-col-item-title"${editAttr(selectable, 'title', idx)}>${escapeHtml(it.title || 'Item')}</div>
              ${it.description ? `<p class="${scope}-col-item-desc"${editAttr(selectable, 'description', idx)}>${escapeHtml(it.description)}</p>` : ''}
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:auto;padding-top:6px;">
                ${it.price ? `<strong style="font-variant-numeric:tabular-nums;font-size:0.95em;"${editAttr(selectable, 'price', idx)}>${escapeHtml(it.price)}</strong>` : '<span></span>'}
                <a class="${scope}-btn ${scope}-btn-circle" href="${escapeHtml(u)}" target="_blank" rel="${relAttr}" aria-label="${escapeHtml(it.ctaLabel || 'Explore')}">${arrowGlyphSvg('up-right', 14)}</a>
              </div>
            </div>`;
          }).join('')}
        </div>
      </div>`;
      break;
    }

    case 'accordion': {
      const items = Array.isArray(p.items) ? p.items : [];
      inner = `<div class="${scope}-accordion" data-rs-accordion="${escapeHtml(el.id)}">
        ${items.map((it, idx) => {
          const isCardSel = selectable && selectedId === el.id && selectedCardIdx === idx;
          return `<div class="${scope}-acc-item${it.open ? ' is-open' : ''}${isCardSel ? ' rs-card-selected' : ''}" data-rs-acc-item data-rs-select-card="${idx}">
            <button type="button" class="${scope}-acc-trigger" data-rs-acc-btn aria-expanded="${it.open ? 'true' : 'false'}">
              <span${editAttr(selectable, 'title', idx)}>${escapeHtml(it.title || `Section ${idx + 1}`)}</span>
              <span data-rs-acc-sign>${it.open ? '−' : '+'}</span>
            </button>
            <div class="${scope}-acc-panel"${editAttr(selectable, 'body', idx)}>${escapeHtml(it.body || '')}</div>
          </div>`;
        }).join('')}
      </div>`;
      break;
    }

    case 'features': {
      const items = Array.isArray(p.items) ? p.items : [];
      inner = `<ul class="${scope}-list">${items.map((it, idx) => `<li>${iconSvg('check', 15)}<span${editAttr(selectable, 'item', idx)}>${escapeHtml(it)}</span></li>`).join('')}</ul>`;
      break;
    }

    case 'proscons': {
      const pros = Array.isArray(p.pros) ? p.pros : [];
      const cons = Array.isArray(p.cons) ? p.cons : [];
      inner = `<div class="${scope}-proscons">
        <div class="${scope}-pc-col">
          <div class="${scope}-pc-title"${editAttr(selectable, 'prosTitle')}>${escapeHtml(p.prosTitle || 'Strengths')}</div>
          <ul class="${scope}-list">${pros.map((x) => `<li>${iconSvg('check', 14)}<span>${escapeHtml(x)}</span></li>`).join('')}</ul>
        </div>
        <div class="${scope}-pc-col">
          <div class="${scope}-pc-title"${editAttr(selectable, 'consTitle')}>${escapeHtml(p.consTitle || 'Considerations')}</div>
          <ul class="${scope}-list">${cons.map((x) => `<li>${iconSvg('x', 14)}<span>${escapeHtml(x)}</span></li>`).join('')}</ul>
        </div>
      </div>`;
      break;
    }

    case 'list': {
      const items = Array.isArray(p.items) ? p.items : [];
      inner = `${p.title ? `<div style="font-weight:700;margin-bottom:8px;"${editAttr(selectable, 'title')}>${escapeHtml(p.title)}</div>` : ''}
        <ul class="${scope}-list">${items.map((it) => {
          const u = sanitizeUrl(it.url);
          const label = escapeHtml(it.label || '');
          const meta = it.meta ? `<span style="opacity:0.65;font-size:0.85em;">· ${escapeHtml(it.meta)}</span>` : '';
          return `<li>${u ? `<a class="${scope}-link" href="${escapeHtml(u)}" target="_blank" rel="${relAttr}">${label}</a>` : `<span>${label}</span>`} ${meta}</li>`;
        }).join('')}</ul>`;
      break;
    }

    case 'table': {
      const cols = Array.isArray(p.columns) ? p.columns : [];
      const rows = Array.isArray(p.rows) ? p.rows : [];
      const hl = Number(p.highlightCol);
      inner = `<div class="${scope}-table-wrap"><table class="${scope}-table">
        <thead><tr>${cols.map((c, idx) => `<th class="${idx === hl ? 'is-highlight' : ''}">${escapeHtml(c)}</th>`).join('')}</tr></thead>
        <tbody>${rows.map((r) => `<tr>${(Array.isArray(r) ? r : []).map((cell, idx) => `<td class="${idx === hl ? 'is-highlight' : ''}">${escapeHtml(cell)}</td>`).join('')}</tr>`).join('')}</tbody>
      </table></div>`;
      break;
    }

    case 'collection': {
      const items = Array.isArray(p.items) ? p.items : [];
      const cols = Math.max(1, Math.min(4, Number(p.columns) || 2));
      inner = `<div class="${scope}-collection" style="grid-template-columns:repeat(auto-fit,minmax(${cols >= 3 ? 185 : 220}px,1fr));">
        ${items.map((it, idx) => {
          const u = sanitizeUrl(it.url) || '#';
          const img = sanitizeUrl(it.imageUrl, { allowDataImage: true });
          const isCardSel = selectable && selectedId === el.id && selectedCardIdx === idx;
          const mediaHtml = img
            ? `<div class="${scope}-img-wrap" style="aspect-ratio:16/10;"><img class="${scope}-img" src="${escapeHtml(img)}" alt="${escapeHtml(it.title)}" referrerpolicy="no-referrer" /></div>`
            : (it.brandIconSlug
              ? `<div style="margin-bottom:4px;">${renderBrandIconSvg(it.brandIconSlug, { size: 36, boxed: true })}</div>`
              : (it.artworkKey ? `<div class="${scope}-artwork" style="aspect-ratio:16/10;">${renderArtworkSvg(it.artworkKey)}</div>` : ''));
          return `<div class="${scope}-col-item${isCardSel ? ' rs-card-selected' : ''}" data-rs-select-card="${idx}">
            ${mediaHtml}
            <div class="${scope}-col-item-title"${editAttr(selectable, 'title', idx)}>${escapeHtml(it.title || 'Item')}</div>
            ${it.description ? `<p class="${scope}-col-item-desc"${editAttr(selectable, 'description', idx)}>${escapeHtml(it.description)}</p>` : ''}
            ${it.price ? `<div style="font-weight:700;font-variant-numeric:tabular-nums;"${editAttr(selectable, 'price', idx)}>${escapeHtml(it.price)}</div>` : ''}
            <div style="margin-top:auto;padding-top:4px;"><a class="${scope}-btn ${scope}-btn-secondary" href="${escapeHtml(u)}" target="_blank" rel="${relAttr}"><span${editAttr(selectable, 'ctaLabel', idx)}>${escapeHtml(it.ctaLabel || 'Explore')}</span>${arrowGlyphSvg('up-right', 13)}</a></div>
          </div>`;
        }).join('')}
      </div>`;
      break;
    }

    case 'form': {
      const action = sanitizeUrl(p.actionUrl, { allowRelative: true }) || '#';
      const fields = Array.isArray(p.fields) ? p.fields : [{ name: 'email', label: 'Email', type: 'email', placeholder: 'you@example.com' }];
      inner = `<form class="${scope}-form" action="${escapeHtml(action)}" method="${action === '#' ? 'get' : 'post'}" data-rs-form>
        ${p.title ? `<div style="font-weight:700;"${editAttr(selectable, 'title')}>${escapeHtml(p.title)}</div>` : ''}
        ${fields.map((f) => `<label class="${scope}-widget-field"><span>${escapeHtml(f.label || f.name)}</span><input class="${scope}-input" type="${escapeHtml(f.type || 'text')}" name="${escapeHtml(f.name || 'field')}" placeholder="${escapeHtml(f.placeholder || '')}" ${f.required ? 'required' : ''} /></label>`).join('')}
        <div><button type="submit" class="${scope}-btn">${escapeHtml(p.submitLabel || 'Submit')}</button></div>
        ${p.privacyNote ? `<div style="font-size:11.5px;opacity:0.75;">${escapeHtml(p.privacyNote)}</div>` : ''}
      </form>`;
      break;
    }

    case 'interactive':
      inner = renderInteractiveWidgetHtml(el, scope);
      break;

    case 'group': {
      const dirCls = p.direction === 'row' ? ' is-row' : p.direction === 'between' ? ' is-between' : '';
      const boxStyles = [
        `gap:${Number(p.gap) || 12}px`,
        p.bg ? `background:${escapeHtml(p.bg)}` : '',
        p.padding ? `padding:${Number(p.padding)}px` : '',
        p.radius ? `border-radius:${Number(p.radius)}px` : '',
        p.textColor ? `color:${escapeHtml(p.textColor)}` : '',
      ].filter(Boolean).join(';');
      const childrenHtml = (el.children || []).map((c) => renderElementHtml(c, component, scope, { selectable, selectedId, selectedCardIdx })).join('');
      inner = `<div class="${scope}-group${dirCls}" style="${boxStyles}">${childrenHtml}</div>`;
      break;
    }

    case 'divider':
      inner = `<hr class="${scope}-divider" />`;
      break;

    case 'disclosure':
      inner = `<div class="${scope}-disclosure" style="border-top:0;padding-top:0;margin-top:0;"${editAttr(selectable, 'text')}>${escapeHtml(p.text || 'Commercial disclosure')}</div>`;
      break;

    default:
      inner = '';
  }

  return `<div${selAttrs}>${inner}</div>`;
}

export function renderComponentHtml(component, scope = 'rsx-c', options = {}) {
  const disc = component?.disclosure || {};
  const discHtml = disc.enabled && disc.placement !== 'none' && disc.text
    ? `<div class="${scope}-disclosure${disc.placement === 'top' ? ' is-top' : ''}">${escapeHtml(disc.text)}</div>`
    : '';

  const bodyItems = (component?.elements || [])
    .map((el) => renderElementHtml(el, component, scope, options))
    .join('');

  return `<aside class="${scope}" aria-label="${escapeHtml(component?.name || 'Commercial component')}">
  ${disc.placement === 'top' ? discHtml : ''}
  <div class="${scope}-body">${bodyItems}</div>
  ${disc.placement !== 'top' ? discHtml : ''}
</aside>`;
}

export function componentHasInteractive(component) {
  let found = false;
  const walk = (list) => {
    for (const el of list || []) {
      if (el.visible !== false && (
        el.type === 'interactive'
        || el.type === 'form'
        || el.type === 'expandDeck'
        || el.type === 'carousel'
        || el.type === 'accordion'
        || (el.type === 'resourceGrid' && el.props?.showFilter)
      )) {
        found = true;
      }
      if (Array.isArray(el.children)) walk(el.children);
    }
  };
  walk(component?.elements);
  return found;
}

export function hydrateRichInteractions(root) {
  if (!root) return;

  root.querySelectorAll('[data-rs-deck]').forEach((deck) => {
    const cards = Array.from(deck.querySelectorAll('[data-rs-deck-card]'));
    cards.forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('a') || e.target.closest('[contenteditable="true"]')) return;
        cards.forEach((c) => c.classList.remove('is-expanded'));
        card.classList.add('is-expanded');
      });
    });
  });

  root.querySelectorAll('[data-rs-res-wrap]').forEach((wrap) => {
    const search = wrap.querySelector('[data-rs-res-search]');
    const cat = wrap.querySelector('[data-rs-res-cat]');
    if (!search && !cat) return;
    const items = Array.from(wrap.querySelectorAll('[data-rs-res-item]'));
    const filter = () => {
      const q = (search?.value || '').trim().toLowerCase();
      const c = cat?.value || 'all';
      items.forEach((item) => {
        const matchCat = c === 'all' || item.getAttribute('data-cat') === c;
        const matchQ = !q || (item.getAttribute('data-hay') || '').includes(q);
        item.style.display = matchCat && matchQ ? '' : 'none';
      });
    };
    if (search) search.addEventListener('input', filter);
    if (cat) cat.addEventListener('change', filter);
  });

  root.querySelectorAll('[data-rs-carousel]').forEach((car) => {
    const track = car.querySelector('[data-rs-car-track]');
    const prev = car.querySelector('[data-rs-car-prev]');
    const next = car.querySelector('[data-rs-car-next]');
    if (!track) return;
    if (prev) prev.addEventListener('click', () => track.scrollBy({ left: -280, behavior: 'smooth' }));
    if (next) next.addEventListener('click', () => track.scrollBy({ left: 280, behavior: 'smooth' }));
  });

  root.querySelectorAll('[data-rs-accordion]').forEach((acc) => {
    acc.querySelectorAll('[data-rs-acc-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = btn.closest('[data-rs-acc-item]');
        if (!item) return;
        const open = item.classList.toggle('is-open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        const sign = btn.querySelector('[data-rs-acc-sign]');
        if (sign) sign.textContent = open ? '−' : '+';
      });
    });
  });
}

/**
 * Mounts a live preview of any component into a DOM container with its scoped CSS,
 * interactive hydration, direct visual editing (double-click text, click cards, click visuals),
 * and drag-and-drop reordering on canvas.
 */
export function mountComponentPreview(container, component, {
  scope = 'rsx-prev',
  selectable = false,
  selectedId = null,
  selectedCardIdx = null,
  onSelectElement = null,
  onSelectCard = null,
  onInlineEdit = null,
  onDoubleClickVisual = null,
  onReorderElements = null,
  onDropResource = null,
} = {}) {
  container.innerHTML = '';
  const styleEl = document.createElement('style');
  styleEl.textContent = buildComponentCss(component, scope);
  container.appendChild(styleEl);

  const wrapper = document.createElement('div');
  wrapper.className = 'rs-preview-mount';
  wrapper.innerHTML = renderComponentHtml(component, scope, { selectable, selectedId, selectedCardIdx });
  container.appendChild(wrapper);

  hydrateInteractiveWidgets(wrapper);
  hydrateRichInteractions(wrapper);

  wrapper.querySelectorAll('form[data-rs-form]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      if (form.getAttribute('action') === '#') {
        e.preventDefault();
        let note = form.querySelector('.rs-form-feedback');
        if (!note) {
          note = document.createElement('div');
          note.className = 'rs-form-feedback';
          note.style.cssText = 'font-size:12px;font-weight:600;margin-top:4px;';
          form.appendChild(note);
        }
        note.textContent = 'Form validated. Set an external Action URL in Properties to collect submissions.';
      }
    });
  });

  if (!selectable) return wrapper;

  // Click to select element (or individual card inside a deck/directory/collection/carousel/bento/accordion)
  wrapper.addEventListener('click', (e) => {
    if (e.target.closest('[contenteditable="true"]')) return;
    const elNode = e.target.closest('[data-rs-el-id]');
    if (!elNode) return;
    if (e.target.closest('a')) e.preventDefault();
    e.stopPropagation();

    const elId = elNode.getAttribute('data-rs-el-id');
    const cardNode = e.target.closest('[data-rs-select-card]');
    if (cardNode && typeof onSelectCard === 'function') {
      const idx = Number(cardNode.getAttribute('data-rs-select-card'));
      onSelectCard(elId, idx);
      return;
    }
    if (typeof onSelectElement === 'function') {
      onSelectElement(elId);
    }
  });

  // Double-click text to edit directly inline, OR double-click image/logo/artwork to replace visually
  wrapper.addEventListener('dblclick', (e) => {
    const elNode = e.target.closest('[data-rs-el-id]');
    if (!elNode) return;
    const elId = elNode.getAttribute('data-rs-el-id');

    const inlineTarget = e.target.closest('[data-rs-inline-field]');
    if (inlineTarget && typeof onInlineEdit === 'function') {
      e.preventDefault();
      e.stopPropagation();
      const field = inlineTarget.getAttribute('data-rs-inline-field');
      const cardAttr = inlineTarget.getAttribute('data-rs-card-idx');
      const cardIdx = cardAttr !== null ? Number(cardAttr) : null;
      const originalText = inlineTarget.innerText;

      inlineTarget.setAttribute('contenteditable', 'true');
      inlineTarget.classList.add('rs-inline-editing');
      inlineTarget.focus();

      // Select all text cleanly
      try {
        const range = document.createRange();
        range.selectNodeContents(inlineTarget);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      } catch (_) { /* ignore */ }

      const commit = (cancelled = false) => {
        inlineTarget.removeAttribute('contenteditable');
        inlineTarget.classList.remove('rs-inline-editing');
        inlineTarget.removeEventListener('blur', onBlur);
        inlineTarget.removeEventListener('keydown', onKey);
        if (cancelled) {
          inlineTarget.innerText = originalText;
          return;
        }
        const nextVal = inlineTarget.innerText.trim();
        if (nextVal !== originalText.trim()) {
          onInlineEdit(elId, field, nextVal, cardIdx);
        }
      };
      const onBlur = () => commit(false);
      const onKey = (ev) => {
        if (ev.key === 'Escape') {
          ev.preventDefault();
          commit(true);
        } else if (ev.key === 'Enter' && !ev.shiftKey && field !== 'paragraphs' && field !== 'description' && field !== 'detail' && field !== 'body') {
          ev.preventDefault();
          commit(false);
        }
      };
      inlineTarget.addEventListener('blur', onBlur);
      inlineTarget.addEventListener('keydown', onKey);
      return;
    }

    const visualTarget = e.target.closest('[data-rs-visual-click]');
    if (visualTarget && typeof onDoubleClickVisual === 'function') {
      e.preventDefault();
      e.stopPropagation();
      onDoubleClickVisual(elId);
    }
  });

  // Direct canvas drag-and-drop reordering & dropping Visual Library resources
  let draggedElId = null;
  wrapper.addEventListener('dragstart', (e) => {
    if (e.target.closest('[contenteditable="true"]')) {
      e.preventDefault();
      return;
    }
    const elNode = e.target.closest('[data-rs-el-id]');
    if (!elNode) return;
    draggedElId = elNode.getAttribute('data-rs-el-id');
    elNode.classList.add('is-dragging');
    e.dataTransfer.effectAllowed = 'move';
    try { e.dataTransfer.setData('text/rs-element-id', draggedElId); } catch (_) { /* ignore */ }
  });

  wrapper.addEventListener('dragend', () => {
    draggedElId = null;
    wrapper.querySelectorAll('.is-dragging, .is-drop-target').forEach((n) => n.classList.remove('is-dragging', 'is-drop-target'));
  });

  wrapper.addEventListener('dragover', (e) => {
    const types = Array.from(e.dataTransfer?.types || []);
    const isRes = types.includes('application/x-rs-resource');
    if (!draggedElId && !isRes) return;
    e.preventDefault();
    const targetEl = e.target.closest('[data-rs-el-id]');
    wrapper.querySelectorAll('.is-drop-target').forEach((n) => n.classList.remove('is-drop-target'));
    if (targetEl && targetEl.getAttribute('data-rs-el-id') !== draggedElId) {
      targetEl.classList.add('is-drop-target');
    }
  });

  wrapper.addEventListener('drop', (e) => {
    const rawRes = e.dataTransfer?.getData('application/x-rs-resource');
    const targetEl = e.target.closest('[data-rs-el-id]');
    const targetId = targetEl ? targetEl.getAttribute('data-rs-el-id') : null;
    wrapper.querySelectorAll('.is-drop-target').forEach((n) => n.classList.remove('is-drop-target'));

    if (rawRes && typeof onDropResource === 'function') {
      e.preventDefault();
      try {
        onDropResource(JSON.parse(rawRes), targetId);
      } catch (_) { /* ignore */ }
      return;
    }
    if (draggedElId && targetId && draggedElId !== targetId && typeof onReorderElements === 'function') {
      e.preventDefault();
      onReorderElements(draggedElId, targetId);
    }
  });

  return wrapper;
}
