/**
 * Revenue Studio — Visual Card & Structured Content Editors (v1.2.0)
 * Replaces ALL technical pipe-delimited textareas, raw CSV inputs, and JSON fields
 * with intuitive, clickable visual item cards featuring Add, Edit, Duplicate, Reorder,
 * Remove, Visual Logo/Image Pickers, and Commercial Link Pickers.
 */

import { deepClone, el } from '../core/utils.v1.2.0.js';
import { iconSvg } from '../core/icons.v1.2.0.js';
import { openVisualMediaPicker } from './media-picker.v1.2.0.js';
import { buildCommercialLinkSelector } from './commercial-picker.v1.2.0.js';
import { renderBrandIconSvg, getBrandLogoSvg, renderArtworkSvg } from '../resources/library.v1.2.0.js';

const DECK_SWATCHES = [
  ['#DCFF55', '#111111', 'Lime'],
  ['#C6C1FF', '#111111', 'Periwinkle'],
  ['#FFB6A3', '#111111', 'Coral'],
  ['#111114', '#FFFFFF', 'Obsidian'],
  ['#FFFFFF', '#111114', 'White'],
  ['#F4F3EF', '#111114', 'Stone'],
  ['#FDE047', '#09090B', 'Yellow'],
];

function cardHeaderBar(title, index, total, { expanded, onToggle, onMoveUp, onMoveDown, onDuplicate, onDelete }) {
  return el('div', { className: 'rs-vcard-head' }, [
    el('button', {
      type: 'button',
      className: 'rs-vcard-toggle',
      onClick: onToggle,
    }, [
      el('span', { className: 'rs-vcard-num', text: String(index + 1).padStart(2, '0') }),
      el('span', { className: 'rs-vcard-title', text: title || `Item ${index + 1}` }),
    ]),
    el('div', { className: 'rs-vcard-actions' }, [
      el('button', { type: 'button', className: 'rs-mini-icon', title: 'Move up', disabled: index === 0, html: iconSvg('arrow-up', 12), onClick: onMoveUp }),
      el('button', { type: 'button', className: 'rs-mini-icon', title: 'Move down', disabled: index === total - 1, html: iconSvg('arrow-down', 12), onClick: onMoveDown }),
      el('button', { type: 'button', className: 'rs-mini-icon', title: 'Duplicate', html: iconSvg('copy', 12), onClick: onDuplicate }),
      el('button', { type: 'button', className: 'rs-mini-icon is-danger', title: 'Remove', html: iconSvg('trash', 12), onClick: onDelete }),
    ]),
  ]);
}

function arrayMutators(arr, idx, commit) {
  return {
    onMoveUp: () => {
      if (idx <= 0) return;
      const [m] = arr.splice(idx, 1);
      arr.splice(idx - 1, 0, m);
      commit(idx - 1);
    },
    onMoveDown: () => {
      if (idx >= arr.length - 1) return;
      const [m] = arr.splice(idx, 1);
      arr.splice(idx + 1, 0, m);
      commit(idx + 1);
    },
    onDuplicate: () => {
      arr.splice(idx + 1, 0, deepClone(arr[idx]));
      commit(idx + 1);
    },
    onDelete: () => {
      arr.splice(idx, 1);
      commit(Math.max(0, idx - 1));
    },
  };
}

function renderMiniLogoThumb(item) {
  if (item.logoSrc || item.imageUrl) {
    return el('img', { src: item.logoSrc || item.imageUrl, className: 'rs-vcard-thumb-img', alt: '' });
  }
  if (item.brandIconSlug) {
    return el('div', { className: 'rs-vcard-thumb-svg', html: renderBrandIconSvg(item.brandIconSlug, { size: 28, boxed: true }) });
  }
  if (item.artworkKey) {
    return el('div', { className: 'rs-vcard-thumb-svg', html: renderArtworkSvg(item.artworkKey) });
  }
  return el('div', { className: 'rs-vcard-thumb-svg', html: getBrandLogoSvg(item.logoKey || 'forma', 28) });
}

/**
 * 1. Resource Directory Visual Card Editor (replaces pipe-delimited textarea!)
 */
export function renderResourceGridEditor(element, ctx) {
  const { store, links, selectedCardIdx, onSelectCard, onCommit, onCommitAndRefresh } = ctx;
  const p = element.props;
  if (!Array.isArray(p.items)) p.items = [];
  const activeIdx = selectedCardIdx !== null && selectedCardIdx < p.items.length ? selectedCardIdx : 0;

  const wrap = el('div', { className: 'rs-field-stack' });

  wrap.appendChild(el('label', { className: 'rs-checkbox' }, [
    el('input', {
      type: 'checkbox',
      checked: Boolean(p.showFilter),
      onChange: (e) => { p.showFilter = e.target.checked; onCommit(); },
    }),
    el('span', { text: 'Show live Search & Category Filter bar' }),
  ]));

  const list = el('div', { className: 'rs-vcard-list' });
  p.items.forEach((item, idx) => {
    const isOpen = idx === activeIdx;
    const card = el('div', { className: `rs-vcard${isOpen ? ' is-open' : ''}` });
    card.appendChild(cardHeaderBar(
      item.title || `Resource ${idx + 1}`,
      idx,
      p.items.length,
      {
        expanded: isOpen,
        onToggle: () => onSelectCard(isOpen ? -1 : idx),
        ...arrayMutators(p.items, idx, (nextIdx) => { onSelectCard(nextIdx); onCommitAndRefresh(); }),
      }
    ));

    if (isOpen) {
      const body = el('div', { className: 'rs-vcard-body' });

      // Visual Logo Row
      body.appendChild(el('div', { className: 'rs-vcard-media-row' }, [
        renderMiniLogoThumb(item),
        el('button', {
          type: 'button',
          className: 'rs-btn rs-btn-secondary rs-btn-xs',
          text: 'Change Logo / Icon',
          onClick: () => openVisualMediaPicker({
            store,
            mode: 'logo',
            title: `Logo for ${item.title || 'Resource'}`,
            current: item,
            onSelect: (res) => {
              if (res.kind === 'upload' || res.kind === 'url') {
                item.logoSrc = res.src;
                item.brandIconSlug = '';
              } else if (res.kind === 'brand-icon') {
                item.brandIconSlug = res.brandIconSlug;
                item.brandIconColor = res.brandIconColor || '';
                item.logoSrc = '';
              } else if (res.kind === 'studio-logo') {
                item.logoKey = res.logoKey;
                item.brandIconSlug = '';
                item.logoSrc = '';
              } else if (res.kind === 'general-icon') {
                item.generalIconName = res.generalIconName;
                item.brandIconSlug = '';
                item.logoSrc = '';
              } else if (res.kind === 'clear') {
                item.logoSrc = '';
                item.brandIconSlug = '';
              }
              onCommitAndRefresh();
            },
          }),
        }),
      ]));

      body.appendChild(el('div', { className: 'rs-field-row-2' }, [
        el('label', { className: 'rs-field' }, [
          el('span', { text: 'Name' }),
          el('input', { className: 'rs-input', value: item.title || '', onInput: (e) => { item.title = e.target.value; onCommit(); } }),
        ]),
        el('label', { className: 'rs-field' }, [
          el('span', { text: 'Category' }),
          el('input', { className: 'rs-input', value: item.category || '', onInput: (e) => { item.category = e.target.value; onCommit(); } }),
        ]),
      ]));

      body.appendChild(el('label', { className: 'rs-field' }, [
        el('span', { text: 'Description' }),
        el('textarea', { className: 'rs-textarea', rows: 2, value: item.description || '', onInput: (e) => { item.description = e.target.value; onCommit(); } }),
      ]));

      body.appendChild(el('div', { className: 'rs-field-row-2' }, [
        el('label', { className: 'rs-field' }, [
          el('span', { text: 'Tags (comma separated)' }),
          el('input', {
            className: 'rs-input',
            value: (item.tags || []).join(', '),
            placeholder: 'Design, Free tier',
            onInput: (e) => { item.tags = e.target.value.split(',').map((s) => s.trim()).filter(Boolean); onCommit(); },
          }),
        ]),
        el('label', { className: 'rs-field' }, [
          el('span', { text: 'CTA Label' }),
          el('input', { className: 'rs-input', value: item.ctaLabel || 'Open', onInput: (e) => { item.ctaLabel = e.target.value; onCommit(); } }),
        ]),
      ]));

      body.appendChild(buildCommercialLinkSelector({
        links,
        store,
        currentUrl: item.url || '',
        linkBinding: item.linkBinding || null,
        onChange: ({ url, linkBinding }) => {
          item.url = url;
          item.linkBinding = linkBinding;
          onCommit();
        },
      }));

      card.appendChild(body);
    }
    list.appendChild(card);
  });

  wrap.appendChild(list);
  wrap.appendChild(el('button', {
    type: 'button',
    className: 'rs-btn rs-btn-secondary rs-btn-sm',
    html: `${iconSvg('plus', 14)}<span>Add Directory Card</span>`,
    onClick: () => {
      p.items.push({
        category: 'Software',
        brandIconSlug: 'figma',
        title: 'New Resource',
        description: 'Add a concise overview of why readers should explore this resource.',
        tags: ['Recommended'],
        ctaLabel: 'Explore',
        url: 'https://example.com',
      });
      onSelectCard(p.items.length - 1);
      onCommitAndRefresh();
    },
  }));
  return wrap;
}

/**
 * 2. Expandable Card Deck Visual Editor (Metric Accordion, Ticket Passes, Illustrated Trio)
 */
export function renderExpandDeckEditor(element, ctx) {
  const { store, links, selectedCardIdx, onSelectCard, onCommit, onCommitAndRefresh } = ctx;
  const p = element.props;
  if (!Array.isArray(p.cards)) p.cards = [];
  const activeIdx = selectedCardIdx !== null && selectedCardIdx < p.cards.length ? selectedCardIdx : 0;

  const wrap = el('div', { className: 'rs-field-stack' });
  wrap.appendChild(el('div', { className: 'rs-field' }, [
    el('span', { text: 'Deck Style' }),
    el('div', { className: 'rs-visual-chip-row' }, [
      ['metric-accordion', 'Metric Deck'],
      ['ticket-pass', 'Perforated Tickets'],
      ['illustrated-trio', 'Illustrated Cards'],
    ].map(([val, lbl]) => el('button', {
      type: 'button',
      className: `rs-visual-chip${(p.variant || 'metric-accordion') === val ? ' is-active' : ''}`,
      text: lbl,
      onClick: () => { p.variant = val; onCommitAndRefresh(); },
    }))),
  ]));

  const list = el('div', { className: 'rs-vcard-list' });
  p.cards.forEach((c, idx) => {
    const isOpen = idx === activeIdx;
    const card = el('div', { className: `rs-vcard${isOpen ? ' is-open' : ''}` });
    card.appendChild(cardHeaderBar(
      c.title || c.kicker || `Card ${idx + 1}`,
      idx,
      p.cards.length,
      {
        expanded: isOpen,
        onToggle: () => onSelectCard(isOpen ? -1 : idx),
        ...arrayMutators(p.cards, idx, (nextIdx) => { onSelectCard(nextIdx); onCommitAndRefresh(); }),
      }
    ));

    if (isOpen) {
      const body = el('div', { className: 'rs-vcard-body' });
      // Color Swatches
      body.appendChild(el('div', { className: 'rs-field' }, [
        el('span', { text: 'Card Surface Color' }),
        el('div', { className: 'rs-swatch-picker' }, [
          ...DECK_SWATCHES.map(([bg, txt, name]) => el('button', {
            type: 'button',
            className: `rs-swatch-btn${c.bg === bg ? ' is-active' : ''}`,
            title: name,
            style: { background: bg },
            onClick: () => { c.bg = bg; c.text = txt; onCommitAndRefresh(); },
          })),
          el('input', {
            type: 'color',
            value: c.bg || '#DCFF55',
            className: 'rs-swatch-custom',
            onInput: (e) => { c.bg = e.target.value; onCommit(); },
          }),
        ]),
      ]));

      body.appendChild(el('div', { className: 'rs-field-row-2' }, [
        el('label', { className: 'rs-field' }, [
          el('span', { text: 'Top Label / Kicker' }),
          el('input', { className: 'rs-input', value: c.kicker || '', onInput: (e) => { c.kicker = e.target.value; onCommit(); } }),
        ]),
        el('label', { className: 'rs-field' }, [
          el('span', { text: 'Hero Figure / Date' }),
          el('input', { className: 'rs-input', value: c.stat || '', placeholder: '+42% or 18', onInput: (e) => { c.stat = e.target.value; onCommit(); } }),
        ]),
      ]));

      body.appendChild(el('div', { className: 'rs-field-row-2' }, [
        el('label', { className: 'rs-field' }, [
          el('span', { text: 'Title' }),
          el('input', { className: 'rs-input', value: c.title || '', onInput: (e) => { c.title = e.target.value; onCommit(); } }),
        ]),
        el('label', { className: 'rs-field' }, [
          el('span', { text: 'Unit / Month (Optional)' }),
          el('input', { className: 'rs-input', value: c.unit || '', placeholder: 'JUN', onInput: (e) => { c.unit = e.target.value; onCommit(); } }),
        ]),
      ]));

      body.appendChild(el('label', { className: 'rs-field' }, [
        el('span', { text: 'Subtitle / Venue' }),
        el('input', { className: 'rs-input', value: c.subtitle || '', onInput: (e) => { c.subtitle = e.target.value; onCommit(); } }),
      ]));

      body.appendChild(el('label', { className: 'rs-field' }, [
        el('span', { text: 'Expanded Description' }),
        el('textarea', { className: 'rs-textarea', rows: 2, value: c.detail || '', onInput: (e) => { c.detail = e.target.value; onCommit(); } }),
      ]));

      body.appendChild(el('div', { className: 'rs-vcard-media-row' }, [
        el('button', {
          type: 'button',
          className: 'rs-btn rs-btn-secondary rs-btn-xs',
          html: `${iconSvg('image', 13)}<span>Card Image / Illustration</span>`,
          onClick: () => openVisualMediaPicker({
            store,
            mode: 'image',
            title: `Visual for ${c.title || 'Card'}`,
            current: c,
            onSelect: (res) => {
              if (res.kind === 'upload' || res.kind === 'url') { c.imageUrl = res.src; c.artworkKey = ''; c.shapeKey = ''; }
              else if (res.kind === 'artwork') { c.artworkKey = res.artworkKey; c.imageUrl = ''; c.shapeKey = ''; }
              else if (res.kind === 'shape') { c.shapeKey = res.shapeKey; c.imageUrl = ''; c.artworkKey = ''; }
              else if (res.kind === 'clear') { c.imageUrl = ''; c.artworkKey = ''; c.shapeKey = ''; }
              onCommitAndRefresh();
            },
          }),
        }),
        el('label', { className: 'rs-field', style: { flex: '1' } }, [
          el('span', { text: 'Button Label' }),
          el('input', { className: 'rs-input', value: c.ctaLabel || '', onInput: (e) => { c.ctaLabel = e.target.value; onCommit(); } }),
        ]),
      ]));

      body.appendChild(buildCommercialLinkSelector({
        links,
        store,
        currentUrl: c.url || '',
        linkBinding: c.linkBinding || null,
        onChange: ({ url, linkBinding }) => {
          c.url = url;
          c.linkBinding = linkBinding;
          onCommit();
        },
      }));

      card.appendChild(body);
    }
    list.appendChild(card);
  });

  wrap.appendChild(list);
  wrap.appendChild(el('button', {
    type: 'button',
    className: 'rs-btn rs-btn-secondary rs-btn-sm',
    html: `${iconSvg('plus', 14)}<span>Add Deck Card</span>`,
    onClick: () => {
      const n = p.cards.length + 1;
      const [bg, txt] = DECK_SWATCHES[(n - 1) % 3];
      p.cards.push({
        kicker: `0${n} / HIGHLIGHT`,
        stat: 'New',
        unit: '',
        title: 'Editable Showcase Card',
        subtitle: 'Click to expand details',
        detail: 'Customize this card title, metric, color, and destination link.',
        bg,
        text: txt,
        ctaLabel: 'Explore Offer',
        url: 'https://example.com',
      });
      onSelectCard(p.cards.length - 1);
      onCommitAndRefresh();
    },
  }));
  return wrap;
}

/**
 * 3. Product Collection & Product Carousel Visual Card Editor
 */
export function renderProductCardsEditor(element, ctx) {
  const { store, links, products = [], selectedCardIdx, onSelectCard, onCommit, onCommitAndRefresh } = ctx;
  const p = element.props;
  const isCarousel = element.type === 'carousel';
  if (!Array.isArray(p.items)) p.items = [];
  const activeIdx = selectedCardIdx !== null && selectedCardIdx < p.items.length ? selectedCardIdx : 0;

  const wrap = el('div', { className: 'rs-field-stack' });
  if (isCarousel) {
    wrap.appendChild(el('label', { className: 'rs-field' }, [
      el('span', { text: 'Carousel Heading' }),
      el('input', { className: 'rs-input', value: p.title || '', onInput: (e) => { p.title = e.target.value; onCommit(); } }),
    ]));
  } else {
    wrap.appendChild(el('div', { className: 'rs-field' }, [
      el('span', { text: 'Columns' }),
      el('div', { className: 'rs-visual-chip-row' }, [1, 2, 3, 4].map((n) => el('button', {
        type: 'button',
        className: `rs-visual-chip${(Number(p.columns) || 2) === n ? ' is-active' : ''}`,
        text: `${n} Col`,
        onClick: () => { p.columns = n; onCommitAndRefresh(); },
      }))),
    ]));
  }

  const list = el('div', { className: 'rs-vcard-list' });
  p.items.forEach((item, idx) => {
    const isOpen = idx === activeIdx;
    const card = el('div', { className: `rs-vcard${isOpen ? ' is-open' : ''}` });
    card.appendChild(cardHeaderBar(
      item.title || `Product ${idx + 1}`,
      idx,
      p.items.length,
      {
        expanded: isOpen,
        onToggle: () => onSelectCard(isOpen ? -1 : idx),
        ...arrayMutators(p.items, idx, (nextIdx) => { onSelectCard(nextIdx); onCommitAndRefresh(); }),
      }
    ));

    if (isOpen) {
      const body = el('div', { className: 'rs-vcard-body' });

      // Quick import from saved Product record
      if (products.length) {
        body.appendChild(el('label', { className: 'rs-field' }, [
          el('span', { text: 'Populate from Saved Product / Service' }),
          el('select', {
            className: 'rs-select',
            onChange: (e) => {
              const prod = products.find((x) => x.id === e.target.value);
              if (!prod) return;
              item.title = prod.name || item.title;
              item.description = prod.shortDescription || prod.description || item.description;
              item.price = prod.price ? `${prod.price} ${prod.currency || ''}`.trim() : item.price;
              item.url = prod.primaryUrl || item.url;
              if (prod.imageUrl) item.imageUrl = prod.imageUrl;
              onCommitAndRefresh();
            },
          }, [
            el('option', { value: '', text: 'Choose a saved product...' }),
            ...products.map((pr) => el('option', { value: pr.id, text: pr.name })),
          ]),
        ]));
      }

      body.appendChild(el('div', { className: 'rs-vcard-media-row' }, [
        renderMiniLogoThumb(item),
        el('button', {
          type: 'button',
          className: 'rs-btn rs-btn-secondary rs-btn-xs',
          text: 'Upload / Pick Visual',
          onClick: () => openVisualMediaPicker({
            store,
            mode: 'image',
            title: `Visual for ${item.title || 'Product'}`,
            current: item,
            onSelect: (res) => {
              if (res.kind === 'upload' || res.kind === 'url') { item.imageUrl = res.src; item.artworkKey = ''; item.brandIconSlug = ''; }
              else if (res.kind === 'artwork') { item.artworkKey = res.artworkKey; item.imageUrl = ''; item.brandIconSlug = ''; }
              else if (res.kind === 'brand-icon') { item.brandIconSlug = res.brandIconSlug; item.imageUrl = ''; item.artworkKey = ''; }
              else if (res.kind === 'clear') { item.imageUrl = ''; item.artworkKey = ''; item.brandIconSlug = ''; }
              onCommitAndRefresh();
            },
          }),
        }),
      ]));

      body.appendChild(el('div', { className: 'rs-field-row-2' }, [
        el('label', { className: 'rs-field' }, [
          el('span', { text: 'Product Name' }),
          el('input', { className: 'rs-input', value: item.title || '', onInput: (e) => { item.title = e.target.value; onCommit(); } }),
        ]),
        el('label', { className: 'rs-field' }, [
          el('span', { text: 'Price Label' }),
          el('input', { className: 'rs-input', value: item.price || '', placeholder: '$49/mo', onInput: (e) => { item.price = e.target.value; onCommit(); } }),
        ]),
      ]));

      if (isCarousel) {
        body.appendChild(el('label', { className: 'rs-field' }, [
          el('span', { text: 'Top Tag / Kicker' }),
          el('input', { className: 'rs-input', value: item.kicker || '', onInput: (e) => { item.kicker = e.target.value; onCommit(); } }),
        ]));
      }

      body.appendChild(el('label', { className: 'rs-field' }, [
        el('span', { text: 'Description' }),
        el('textarea', { className: 'rs-textarea', rows: 2, value: item.description || '', onInput: (e) => { item.description = e.target.value; onCommit(); } }),
      ]));

      body.appendChild(el('label', { className: 'rs-field' }, [
        el('span', { text: 'Button Label' }),
        el('input', { className: 'rs-input', value: item.ctaLabel || 'Explore', onInput: (e) => { item.ctaLabel = e.target.value; onCommit(); } }),
      ]));

      body.appendChild(buildCommercialLinkSelector({
        links,
        store,
        currentUrl: item.url || '',
        linkBinding: item.linkBinding || null,
        onChange: ({ url, linkBinding }) => {
          item.url = url;
          item.linkBinding = linkBinding;
          onCommit();
        },
      }));

      card.appendChild(body);
    }
    list.appendChild(card);
  });

  wrap.appendChild(list);
  wrap.appendChild(el('button', {
    type: 'button',
    className: 'rs-btn rs-btn-secondary rs-btn-sm',
    html: `${iconSvg('plus', 14)}<span>${isCarousel ? 'Add Slide' : 'Add Product Card'}</span>`,
    onClick: () => {
      p.items.push({
        kicker: 'FEATURED',
        title: 'New Product',
        description: 'Short benefit summary for this item.',
        price: '$29/mo',
        artworkKey: 'studio-laptop-analytics',
        ctaLabel: 'Explore',
        url: 'https://example.com',
      });
      onSelectCard(p.items.length - 1);
      onCommitAndRefresh();
    },
  }));
  return wrap;
}

/**
 * 4. Bento Grid Visual Tile Editor
 */
export function renderBentoGridEditor(element, ctx) {
  const { store, links, selectedCardIdx, onSelectCard, onCommit, onCommitAndRefresh } = ctx;
  const p = element.props;
  if (!Array.isArray(p.tiles)) p.tiles = [];
  const activeIdx = selectedCardIdx !== null && selectedCardIdx < p.tiles.length ? selectedCardIdx : 0;

  const wrap = el('div', { className: 'rs-field-stack' });
  const list = el('div', { className: 'rs-vcard-list' });

  p.tiles.forEach((tile, idx) => {
    const isOpen = idx === activeIdx;
    const card = el('div', { className: `rs-vcard${isOpen ? ' is-open' : ''}` });
    card.appendChild(cardHeaderBar(
      tile.title || tile.kicker || `Tile ${idx + 1}`,
      idx,
      p.tiles.length,
      {
        expanded: isOpen,
        onToggle: () => onSelectCard(isOpen ? -1 : idx),
        ...arrayMutators(p.tiles, idx, (nextIdx) => { onSelectCard(nextIdx); onCommitAndRefresh(); }),
      }
    ));

    if (isOpen) {
      const body = el('div', { className: 'rs-vcard-body' });
      body.appendChild(el('div', { className: 'rs-field' }, [
        el('span', { text: 'Tile Width (6-column grid)' }),
        el('div', { className: 'rs-visual-chip-row' }, [2, 3, 4, 6].map((sp) => el('button', {
          type: 'button',
          className: `rs-visual-chip${(Number(tile.span) || 3) === sp ? ' is-active' : ''}`,
          text: sp === 6 ? 'Full (6)' : sp === 4 ? 'Wide (4)' : sp === 3 ? 'Half (3)' : 'Compact (2)',
          onClick: () => { tile.span = sp; onCommitAndRefresh(); },
        }))),
      ]));

      body.appendChild(el('div', { className: 'rs-swatch-picker' }, DECK_SWATCHES.map(([bg, txt, name]) => el('button', {
        type: 'button',
        className: `rs-swatch-btn${tile.bg === bg ? ' is-active' : ''}`,
        title: name,
        style: { background: bg },
        onClick: () => { tile.bg = bg; tile.text = txt; onCommitAndRefresh(); },
      }))));

      body.appendChild(el('div', { className: 'rs-field-row-2' }, [
        el('label', { className: 'rs-field' }, [
          el('span', { text: 'Kicker' }),
          el('input', { className: 'rs-input', value: tile.kicker || '', onInput: (e) => { tile.kicker = e.target.value; onCommit(); } }),
        ]),
        el('label', { className: 'rs-field' }, [
          el('span', { text: 'Hero Metric (Optional)' }),
          el('input', { className: 'rs-input', value: tile.stat || '', onInput: (e) => { tile.stat = e.target.value; onCommit(); } }),
        ]),
      ]));

      body.appendChild(el('label', { className: 'rs-field' }, [
        el('span', { text: 'Heading' }),
        el('input', { className: 'rs-input', value: tile.title || '', onInput: (e) => { tile.title = e.target.value; onCommit(); } }),
      ]));

      body.appendChild(el('label', { className: 'rs-field' }, [
        el('span', { text: 'Description' }),
        el('textarea', { className: 'rs-textarea', rows: 2, value: tile.description || '', onInput: (e) => { tile.description = e.target.value; onCommit(); } }),
      ]));

      body.appendChild(el('div', { className: 'rs-vcard-media-row' }, [
        el('button', {
          type: 'button',
          className: 'rs-btn rs-btn-secondary rs-btn-xs',
          text: 'Set Visual / Artwork',
          onClick: () => openVisualMediaPicker({
            store,
            mode: 'image',
            title: 'Bento Tile Visual',
            current: tile,
            onSelect: (res) => {
              if (res.kind === 'upload' || res.kind === 'url') { tile.imageUrl = res.src; tile.artworkKey = ''; }
              else if (res.kind === 'artwork') { tile.artworkKey = res.artworkKey; tile.imageUrl = ''; }
              else if (res.kind === 'clear') { tile.imageUrl = ''; tile.artworkKey = ''; }
              onCommitAndRefresh();
            },
          }),
        }),
        el('label', { className: 'rs-field', style: { flex: '1' } }, [
          el('span', { text: 'CTA Label' }),
          el('input', { className: 'rs-input', value: tile.ctaLabel || '', onInput: (e) => { tile.ctaLabel = e.target.value; onCommit(); } }),
        ]),
      ]));

      body.appendChild(buildCommercialLinkSelector({
        links,
        store,
        currentUrl: tile.url || '',
        linkBinding: tile.linkBinding || null,
        onChange: ({ url, linkBinding }) => {
          tile.url = url;
          tile.linkBinding = linkBinding;
          onCommit();
        },
      }));

      card.appendChild(body);
    }
    list.appendChild(card);
  });

  wrap.appendChild(list);
  wrap.appendChild(el('button', {
    type: 'button',
    className: 'rs-btn rs-btn-secondary rs-btn-sm',
    html: `${iconSvg('plus', 14)}<span>Add Bento Tile</span>`,
    onClick: () => {
      p.tiles.push({ span: 3, bg: '#FFFFFF', text: '#111114', kicker: 'FEATURED', title: 'New Bento Tile', description: 'Editable tile highlight.', ctaLabel: 'Explore', url: 'https://example.com' });
      onSelectCard(p.tiles.length - 1);
      onCommitAndRefresh();
    },
  }));
  return wrap;
}

/**
 * 5. Visual Comparison Table Grid Editor (zero pipe delimiters!)
 */
export function renderTableEditor(element, ctx) {
  const { onCommit, onCommitAndRefresh } = ctx;
  const p = element.props;
  if (!Array.isArray(p.columns)) p.columns = ['Feature', 'Starter', 'Pro'];
  if (!Array.isArray(p.rows)) p.rows = [['Seats', '1', 'Unlimited']];

  const wrap = el('div', { className: 'rs-field-stack' });

  // Column headers editor
  wrap.appendChild(el('div', { className: 'rs-field' }, [
    el('span', { text: 'Columns (click ★ to highlight recommended plan)' }),
    el('div', { className: 'rs-vlist' }, p.columns.map((col, ci) => el('div', { className: 'rs-vlist-row' }, [
      el('input', {
        className: 'rs-input',
        value: col,
        onInput: (e) => { p.columns[ci] = e.target.value; onCommit(); },
      }),
      el('button', {
        type: 'button',
        className: `rs-mini-icon${Number(p.highlightCol) === ci ? ' is-fav' : ''}`,
        title: 'Highlight column',
        html: iconSvg('star', 13),
        onClick: () => { p.highlightCol = Number(p.highlightCol) === ci ? -1 : ci; onCommitAndRefresh(); },
      }),
      p.columns.length > 2
        ? el('button', {
            type: 'button',
            className: 'rs-mini-icon is-danger',
            title: 'Remove column',
            html: iconSvg('trash', 12),
            onClick: () => {
              p.columns.splice(ci, 1);
              p.rows.forEach((r) => r.splice(ci, 1));
              onCommitAndRefresh();
            },
          })
        : null,
    ]))),
    el('button', {
      type: 'button',
      className: 'rs-btn rs-btn-ghost rs-btn-xs',
      html: `${iconSvg('plus', 12)}<span>Add Column</span>`,
      onClick: () => {
        p.columns.push(`Plan ${p.columns.length}`);
        p.rows.forEach((r) => r.push('—'));
        onCommitAndRefresh();
      },
    }),
  ]));

  // Row cards
  wrap.appendChild(el('div', { className: 'rs-field' }, [
    el('span', { text: `Comparison Rows (${p.rows.length})` }),
    el('div', { className: 'rs-vcard-list' }, p.rows.map((row, ri) => {
      const box = el('div', { className: 'rs-vcard is-open' });
      box.appendChild(cardHeaderBar(row[0] || `Row ${ri + 1}`, ri, p.rows.length, {
        expanded: true,
        onToggle: () => {},
        ...arrayMutators(p.rows, ri, () => onCommitAndRefresh()),
      }));
      const grid = el('div', { className: 'rs-vcard-body' });
      p.columns.forEach((colName, ci) => {
        grid.appendChild(el('label', { className: 'rs-field' }, [
          el('span', { text: colName }),
          el('input', {
            className: 'rs-input',
            value: row[ci] || '',
            onInput: (e) => { row[ci] = e.target.value; onCommit(); },
          }),
        ]));
      });
      box.appendChild(grid);
      return box;
    })),
    el('button', {
      type: 'button',
      className: 'rs-btn rs-btn-secondary rs-btn-sm',
      html: `${iconSvg('plus', 14)}<span>Add Comparison Row</span>`,
      onClick: () => {
        p.rows.push(p.columns.map((_, i) => (i === 0 ? 'New feature' : 'Included')));
        onCommitAndRefresh();
      },
    }),
  ]));
  return wrap;
}

/**
 * 6. FAQ / Accordion Visual Card Editor
 */
export function renderAccordionEditor(element, ctx) {
  const { selectedCardIdx, onSelectCard, onCommit, onCommitAndRefresh } = ctx;
  const p = element.props;
  if (!Array.isArray(p.items)) p.items = [];
  const activeIdx = selectedCardIdx !== null && selectedCardIdx < p.items.length ? selectedCardIdx : 0;

  const wrap = el('div', { className: 'rs-field-stack' });
  const list = el('div', { className: 'rs-vcard-list' });
  p.items.forEach((item, idx) => {
    const isOpen = idx === activeIdx;
    const card = el('div', { className: `rs-vcard${isOpen ? ' is-open' : ''}` });
    card.appendChild(cardHeaderBar(item.title || `Question ${idx + 1}`, idx, p.items.length, {
      expanded: isOpen,
      onToggle: () => onSelectCard(isOpen ? -1 : idx),
      ...arrayMutators(p.items, idx, (nextIdx) => { onSelectCard(nextIdx); onCommitAndRefresh(); }),
    }));
    if (isOpen) {
      card.appendChild(el('div', { className: 'rs-vcard-body' }, [
        el('label', { className: 'rs-field' }, [
          el('span', { text: 'Question / Title' }),
          el('input', { className: 'rs-input', value: item.title || '', onInput: (e) => { item.title = e.target.value; onCommit(); } }),
        ]),
        el('label', { className: 'rs-field' }, [
          el('span', { text: 'Answer / Details' }),
          el('textarea', { className: 'rs-textarea', rows: 3, value: item.body || '', onInput: (e) => { item.body = e.target.value; onCommit(); } }),
        ]),
        el('label', { className: 'rs-checkbox' }, [
          el('input', { type: 'checkbox', checked: Boolean(item.open), onChange: (e) => { item.open = e.target.checked; onCommit(); } }),
          el('span', { text: 'Expanded by default' }),
        ]),
      ]));
    }
    list.appendChild(card);
  });

  wrap.appendChild(list);
  wrap.appendChild(el('button', {
    type: 'button',
    className: 'rs-btn rs-btn-secondary rs-btn-sm',
    html: `${iconSvg('plus', 14)}<span>Add FAQ Item</span>`,
    onClick: () => {
      p.items.push({ title: 'New question', body: 'Add a clear, helpful answer here.', open: false });
      onSelectCard(p.items.length - 1);
      onCommitAndRefresh();
    },
  }));
  return wrap;
}

/**
 * 7. Feature List, Pros & Cons, and Resource List Visual Row Editors
 */
export function renderListRowsEditor(element, ctx) {
  const { onCommit, onCommitAndRefresh } = ctx;
  const p = element.props;
  const wrap = el('div', { className: 'rs-field-stack' });

  if (element.type === 'features') {
    if (!Array.isArray(p.items)) p.items = [];
    const rows = el('div', { className: 'rs-vlist' });
    p.items.forEach((val, idx) => {
      rows.appendChild(el('div', { className: 'rs-vlist-row' }, [
        el('input', { className: 'rs-input', value: val, onInput: (e) => { p.items[idx] = e.target.value; onCommit(); } }),
        el('button', { type: 'button', className: 'rs-mini-icon', disabled: idx === 0, html: iconSvg('arrow-up', 12), onClick: () => { const [m] = p.items.splice(idx, 1); p.items.splice(idx - 1, 0, m); onCommitAndRefresh(); } }),
        el('button', { type: 'button', className: 'rs-mini-icon is-danger', html: iconSvg('trash', 12), onClick: () => { p.items.splice(idx, 1); onCommitAndRefresh(); } }),
      ]));
    });
    wrap.append(rows, el('button', {
      type: 'button',
      className: 'rs-btn rs-btn-secondary rs-btn-sm',
      html: `${iconSvg('plus', 14)}<span>Add Feature Bullet</span>`,
      onClick: () => { p.items.push('New feature highlight'); onCommitAndRefresh(); },
    }));
    return wrap;
  }

  if (element.type === 'proscons') {
    if (!Array.isArray(p.pros)) p.pros = [];
    if (!Array.isArray(p.cons)) p.cons = [];
    const buildSub = (titleKey, arr, defaultTitle, addLabel) => {
      const sec = el('div', { className: 'rs-field-stack' });
      sec.appendChild(el('label', { className: 'rs-field' }, [
        el('span', { text: `${defaultTitle} Heading` }),
        el('input', { className: 'rs-input', value: p[titleKey] || defaultTitle, onInput: (e) => { p[titleKey] = e.target.value; onCommit(); } }),
      ]));
      const rows = el('div', { className: 'rs-vlist' });
      arr.forEach((val, idx) => {
        rows.appendChild(el('div', { className: 'rs-vlist-row' }, [
          el('input', { className: 'rs-input', value: val, onInput: (e) => { arr[idx] = e.target.value; onCommit(); } }),
          el('button', { type: 'button', className: 'rs-mini-icon is-danger', html: iconSvg('trash', 12), onClick: () => { arr.splice(idx, 1); onCommitAndRefresh(); } }),
        ]));
      });
      sec.append(rows, el('button', {
        type: 'button',
        className: 'rs-btn rs-btn-ghost rs-btn-xs',
        html: `${iconSvg('plus', 12)}<span>${addLabel}</span>`,
        onClick: () => { arr.push('New point'); onCommitAndRefresh(); },
      }));
      return sec;
    };
    wrap.append(
      buildSub('prosTitle', p.pros, 'Strengths', 'Add Strength'),
      buildSub('consTitle', p.cons, 'Considerations', 'Add Consideration')
    );
    return wrap;
  }

  // 'list'
  if (!Array.isArray(p.items)) p.items = [];
  wrap.appendChild(el('label', { className: 'rs-field' }, [
    el('span', { text: 'List Title' }),
    el('input', { className: 'rs-input', value: p.title || '', onInput: (e) => { p.title = e.target.value; onCommit(); } }),
  ]));
  const list = el('div', { className: 'rs-vcard-list' });
  p.items.forEach((it, idx) => {
    const box = el('div', { className: 'rs-vcard is-open' });
    box.appendChild(cardHeaderBar(it.label || `Item ${idx + 1}`, idx, p.items.length, {
      expanded: true,
      onToggle: () => {},
      ...arrayMutators(p.items, idx, () => onCommitAndRefresh()),
    }));
    box.appendChild(el('div', { className: 'rs-vcard-body' }, [
      el('div', { className: 'rs-field-row-2' }, [
        el('label', { className: 'rs-field' }, [
          el('span', { text: 'Label' }),
          el('input', { className: 'rs-input', value: it.label || '', onInput: (e) => { it.label = e.target.value; onCommit(); } }),
        ]),
        el('label', { className: 'rs-field' }, [
          el('span', { text: 'Short Note' }),
          el('input', { className: 'rs-input', value: it.meta || '', onInput: (e) => { it.meta = e.target.value; onCommit(); } }),
        ]),
      ]),
      el('label', { className: 'rs-field' }, [
        el('span', { text: 'Link URL' }),
        el('input', { className: 'rs-input', value: it.url || '', onInput: (e) => { it.url = e.target.value; onCommit(); } }),
      ]),
    ]));
    list.appendChild(box);
  });
  wrap.append(list, el('button', {
    type: 'button',
    className: 'rs-btn rs-btn-secondary rs-btn-sm',
    html: `${iconSvg('plus', 14)}<span>Add Link Item</span>`,
    onClick: () => { p.items.push({ label: 'New Resource', url: 'https://example.com', meta: 'Guide' }); onCommitAndRefresh(); },
  }));
  return wrap;
}

/**
 * 8. Interactive Calculator / Quiz / Recommendation Visual Editor (replaces raw JSON config!)
 */
export function renderInteractiveWidgetEditor(element, ctx) {
  const { widgetTypes, onCommit, onCommitAndRefresh } = ctx;
  const p = element.props;
  if (!p.config) p.config = {};
  const wrap = el('div', { className: 'rs-field-stack' });

  wrap.appendChild(el('label', { className: 'rs-field' }, [
    el('span', { text: 'Widget Type' }),
    el('select', {
      className: 'rs-select',
      onChange: (e) => { p.widgetType = e.target.value; onCommitAndRefresh(); },
    }, widgetTypes.map((wt) => el('option', { value: wt.id, text: wt.label, selected: p.widgetType === wt.id }))),
  ]));

  wrap.appendChild(el('label', { className: 'rs-field' }, [
    el('span', { text: 'Widget Heading' }),
    el('input', { className: 'rs-input', value: p.title || '', onInput: (e) => { p.title = e.target.value; onCommit(); } }),
  ]));

  wrap.appendChild(el('label', { className: 'rs-field' }, [
    el('span', { text: 'Short Intro' }),
    el('textarea', { className: 'rs-textarea', rows: 2, value: p.description || '', onInput: (e) => { p.description = e.target.value; onCommit(); } }),
  ]));

  // Friendly currency / unit / CTA settings for calculators & estimators
  wrap.appendChild(el('div', { className: 'rs-field-row-2' }, [
    el('label', { className: 'rs-field' }, [
      el('span', { text: 'Currency Code' }),
      el('input', { className: 'rs-input', value: p.config.currency || 'USD', onInput: (e) => { p.config.currency = e.target.value; onCommit(); } }),
    ]),
    el('label', { className: 'rs-field' }, [
      el('span', { text: 'Result CTA Label' }),
      el('input', { className: 'rs-input', value: p.config.ctaLabel || 'Explore Plan', onInput: (e) => { p.config.ctaLabel = e.target.value; onCommit(); } }),
    ]),
  ]));

  // Visual Options Editor when widget uses recommendations/options/questions
  if (Array.isArray(p.config.options)) {
    const optList = el('div', { className: 'rs-vcard-list' });
    p.config.options.forEach((opt, idx) => {
      const card = el('div', { className: 'rs-vcard is-open' });
      card.appendChild(cardHeaderBar(opt.label || opt.name || `Option ${idx + 1}`, idx, p.config.options.length, {
        expanded: true,
        onToggle: () => {},
        ...arrayMutators(p.config.options, idx, () => onCommitAndRefresh()),
      }));
      card.appendChild(el('div', { className: 'rs-vcard-body' }, [
        el('div', { className: 'rs-field-row-2' }, [
          el('label', { className: 'rs-field' }, [
            el('span', { text: 'Option Name' }),
            el('input', { className: 'rs-input', value: opt.label || opt.name || '', onInput: (e) => { opt.label = e.target.value; opt.name = e.target.value; onCommit(); } }),
          ]),
          el('label', { className: 'rs-field' }, [
            el('span', { text: 'Price / Value' }),
            el('input', { className: 'rs-input', value: opt.price ?? opt.monthly ?? '', onInput: (e) => { opt.price = Number(e.target.value) || e.target.value; onCommit(); } }),
          ]),
        ]),
        el('label', { className: 'rs-field' }, [
          el('span', { text: 'Summary / Recommendation' }),
          el('input', { className: 'rs-input', value: opt.summary || opt.description || '', onInput: (e) => { opt.summary = e.target.value; opt.description = e.target.value; onCommit(); } }),
        ]),
      ]));
      optList.appendChild(card);
    });
    wrap.append(
      el('div', { className: 'rs-panel-section-title', text: 'Options & Recommendations' }),
      optList,
      el('button', {
        type: 'button',
        className: 'rs-btn rs-btn-secondary rs-btn-xs',
        html: `${iconSvg('plus', 12)}<span>Add Option</span>`,
        onClick: () => {
          p.config.options.push({ label: 'New Option', name: 'New Option', price: 29, summary: 'Editable recommendation', url: 'https://example.com' });
          onCommitAndRefresh();
        },
      })
    );
  }

  return wrap;
}
