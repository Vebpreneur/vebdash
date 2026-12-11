/**
 * Revenue Studio — Media Library (IndexedDB) & Brand Presets Views (v1.0.0)
 */

import { deepClone, el, uid, formatBytes, formatDate } from '../core/utils.v1.2.0.js';
import { iconSvg } from '../core/icons.v1.2.0.js';
import { t, getLocale } from '../core/i18n.v1.2.0.js';
import { openModal, confirmDialog, showToast } from '../components/dialogs.v1.2.0.js';

function field(label, inputEl) {
  return el('label', { className: 'rs-field' }, [el('span', { text: label }), inputEl]);
}

export async function renderMediaView(container, app) {
  const { store } = app;
  let items = await store.getAll('media');
  let query = '';
  let folderFilter = 'all';
  let favOnly = false;

  container.innerHTML = '';
  const page = el('div', { className: 'rs-page' });

  const fileInput = el('input', {
    type: 'file',
    accept: 'image/*',
    multiple: true,
    style: { display: 'none' },
    onChange: async (e) => {
      const files = Array.from(e.target.files || []);
      if (!files.length) return;
      let added = 0;
      for (const file of files) {
        if (file.size > 4 * 1024 * 1024) {
          showToast(`Skipped "${file.name}" (max 4 MB per local image).`, 'error');
          continue;
        }
        const dataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ''));
          reader.onerror = () => reject(reader.error);
          reader.readAsDataURL(file);
        });
        await store.put('media', {
          id: uid('med'),
          name: file.name.replace(/\.[^.]+$/, ''),
          fileName: file.name,
          mimeType: file.type,
          size: file.size,
          folder: folderFilter === 'all' ? 'General' : folderFilter,
          kind: 'Image',
          tags: [],
          attribution: '',
          license: '',
          favorite: false,
          dataUrl,
        });
        added++;
      }
      if (added) {
        showToast(`Uploaded ${added} asset(s) to IndexedDB`, 'success');
        items = await store.getAll('media');
        renderGrid();
      }
      fileInput.value = '';
    },
  });

  const openEditMeta = (item) => {
    const draft = deepClone(item);
    openModal({
      title: 'Edit Media Metadata',
      body: el('div', { className: 'rs-field-stack' }, [
        field('Asset Name *', el('input', { className: 'rs-input', value: draft.name, onInput: (e) => { draft.name = e.target.value; } })),
        el('div', { className: 'rs-form-grid-2' }, [
          field('Folder', el('input', { className: 'rs-input', placeholder: 'General, Logos, Products...', value: draft.folder || 'General', onInput: (e) => { draft.folder = e.target.value; } })),
          field('Asset Kind', el('select', { className: 'rs-select', onChange: (e) => { draft.kind = e.target.value; } }, ['Image', 'Logo', 'Icon', 'Promotional Asset'].map((k) => el('option', { value: k, text: k, selected: draft.kind === k })))),
        ]),
        field('Tags (comma-separated)', el('input', { className: 'rs-input', value: (draft.tags || []).join(', '), onInput: (e) => { draft.tags = e.target.value.split(',').map((x) => x.trim()).filter(Boolean); } })),
        field('Attribution / Author', el('input', { className: 'rs-input', value: draft.attribution || '', onInput: (e) => { draft.attribution = e.target.value; } })),
        field('License Information', el('input', { className: 'rs-input', placeholder: 'Owned, CC-BY-4.0, Partner Approved...', value: draft.license || '', onInput: (e) => { draft.license = e.target.value; } })),
      ]),
      onSave: async () => {
        if (!draft.name.trim()) throw new Error('Name is required.');
        await store.put('media', draft);
        showToast('Media details updated', 'success');
        items = await store.getAll('media');
        renderGrid();
      },
    });
  };

  page.appendChild(el('div', { className: 'rs-page-header' }, [
    el('div', {}, [
      el('h1', { className: 'rs-page-title', text: t('nav.media') }),
      el('p', { className: 'rs-page-subtitle', text: 'Upload logos, product images, and promotional graphics stored locally in IndexedDB with zero external image dependencies.' }),
    ]),
    el('div', { className: 'rs-page-actions' }, [
      fileInput,
      el('button', { type: 'button', className: 'rs-btn rs-btn-primary', html: `${iconSvg('upload', 15)}<span>Upload Assets</span>`, onClick: () => fileInput.click() }),
    ]),
  ]));

  const filterBar = el('div', { className: 'rs-filter-toolbar' });
  const gridHost = el('div');

  function renderGrid() {
    filterBar.innerHTML = '';
    const folders = Array.from(new Set(items.map((i) => i.folder || 'General')));
    filterBar.append(
      el('input', { className: 'rs-input rs-search-input', type: 'search', placeholder: 'Search name, tags, license...', value: query, onInput: (e) => { query = e.target.value; renderCards(); } }),
      el('select', { className: 'rs-select', style: { maxWidth: '180px' }, onChange: (e) => { folderFilter = e.target.value; renderCards(); } }, [
        el('option', { value: 'all', text: 'All Folders', selected: folderFilter === 'all' }),
        ...folders.map((f) => el('option', { value: f, text: f, selected: folderFilter === f })),
      ]),
      el('label', { className: 'rs-checkbox' }, [
        el('input', { type: 'checkbox', checked: favOnly, onChange: (e) => { favOnly = e.target.checked; renderCards(); } }),
        el('span', { text: t('common.favoritesOnly') }),
      ]),
    );
    renderCards();
  }

  function renderCards() {
    gridHost.innerHTML = '';
    const q = query.trim().toLowerCase();
    const list = items.filter((it) => {
      if (favOnly && !it.favorite) return false;
      if (folderFilter !== 'all' && (it.folder || 'General') !== folderFilter) return false;
      if (!q) return true;
      return `${it.name} ${it.folder} ${(it.tags || []).join(' ')} ${it.license} ${it.attribution}`.toLowerCase().includes(q);
    });

    if (!list.length) {
      gridHost.appendChild(el('div', { className: 'rs-empty-box' }, [
        el('p', { text: items.length ? t('common.noResults') : 'No media assets uploaded yet. Upload local PNG, JPG, SVG, or WebP files to reuse across components.' }),
        !items.length ? el('button', { type: 'button', className: 'rs-btn rs-btn-primary rs-btn-sm', text: 'Upload First Asset', onClick: () => fileInput.click() }) : null,
      ]));
      return;
    }

    const grid = el('div', { className: 'rs-media-grid' });
    list.forEach((it) => {
      grid.appendChild(el('div', { className: 'rs-media-card' }, [
        el('div', { className: 'rs-media-thumb' }, [
          el('img', { src: it.dataUrl, alt: it.name, referrerPolicy: 'no-referrer' }),
        ]),
        el('div', { className: 'rs-media-body' }, [
          el('div', { className: 'rs-card-title', text: it.name }),
          el('div', { className: 'rs-card-meta', text: `${it.folder || 'General'} · ${it.kind || 'Image'} · ${formatBytes(it.size)}` }),
          it.license ? el('div', { className: 'rs-cell-sub', text: `License: ${it.license}` }) : null,
          el('div', { className: 'rs-card-btns', style: { marginTop: '8px' } }, [
            el('button', {
              type: 'button',
              className: `rs-btn-icon${it.favorite ? ' is-fav' : ''}`,
              html: iconSvg('star', 13),
              onClick: async () => { it.favorite = !it.favorite; await store.put('media', it); renderCards(); },
            }),
            el('button', { type: 'button', className: 'rs-btn rs-btn-secondary rs-btn-xs', text: t('common.edit'), onClick: () => openEditMeta(it) }),
            el('button', {
              type: 'button',
              className: 'rs-btn rs-btn-ghost rs-btn-xs',
              text: t('common.delete'),
              onClick: async () => {
                const ok = await confirmDialog({ title: 'Delete Media Asset', message: `Permanently delete "${it.name}" from local IndexedDB?`, confirmLabel: 'Delete', danger: true });
                if (!ok) return;
                await store.remove('media', it.id);
                items = await store.getAll('media');
                renderGrid();
              },
            }),
          ]),
        ]),
      ]));
    });
    gridHost.appendChild(grid);
  }

  renderGrid();
  page.append(filterBar, gridHost);
  container.appendChild(page);
}

export async function renderBrandPresetsView(container, app) {
  const { store } = app;
  let presets = await store.getAll('brandPresets');

  container.innerHTML = '';
  const page = el('div', { className: 'rs-page' });

  const openEditor = (existing = null) => {
    const draft = existing ? deepClone(existing) : {
      id: uid('brd'),
      name: '',
      logoUrl: '',
      colors: { background: '#FFFFFF', surface: '#F8FAFC', text: '#0F172A', muted: '#64748B', accent: '#0F172A', accentText: '#FFFFFF', border: '#E2E8F0' },
      typography: { headingFont: 'Plus Jakarta Sans, system-ui, sans-serif', bodyFont: 'DM Sans, system-ui, sans-serif', baseSize: 15, headingWeight: 700 },
      buttonStyle: { radius: 8, variant: 'solid', paddingX: 18, paddingY: 10 },
      borderStyle: { width: 1, radius: 12 },
      spacing: { padding: 24, gap: 16 },
      imagePreferences: { aspectRatio: '16/9', radius: 8, fit: 'cover' },
      ctaPreferences: { defaultLabel: 'Learn more', openNewTab: true, relSponsored: true },
      disclosureText: 'Contains commercial links',
      defaultLanguage: 'en',
    };

    const body = el('div', { className: 'rs-field-stack' }, [
      el('div', { className: 'rs-form-grid-2' }, [
        field('Brand Preset Name *', el('input', { className: 'rs-input', value: draft.name, onInput: (e) => { draft.name = e.target.value; } })),
        field('Default Language', el('select', { className: 'rs-select', onChange: (e) => { draft.defaultLanguage = e.target.value; } }, [['en', 'English'], ['sv', 'Svenska']].map(([v, l]) => el('option', { value: v, text: l, selected: draft.defaultLanguage === v })))),
        field('Logo URL (optional)', el('input', { className: 'rs-input', type: 'url', value: draft.logoUrl || '', onInput: (e) => { draft.logoUrl = e.target.value; } })),
        field('Default CTA Label', el('input', { className: 'rs-input', value: draft.ctaPreferences?.defaultLabel || '', onInput: (e) => { draft.ctaPreferences.defaultLabel = e.target.value; } })),
      ]),
      el('div', { className: 'rs-color-grid' }, [
        ['background', 'Background'], ['surface', 'Surface'], ['text', 'Text'],
        ['muted', 'Muted'], ['accent', 'Accent'], ['accentText', 'Accent Text'], ['border', 'Border'],
      ].map(([k, lbl]) => el('label', { className: 'rs-color-field' }, [
        el('span', { text: lbl }),
        el('input', { type: 'color', value: draft.colors[k] || '#ffffff', onInput: (e) => { draft.colors[k] = e.target.value; } }),
      ]))),
      el('div', { className: 'rs-form-grid-3' }, [
        field('Heading Font', el('select', { className: 'rs-select', onChange: (e) => { draft.typography.headingFont = e.target.value; } }, [
          ['Plus Jakarta Sans, system-ui, sans-serif', 'Plus Jakarta Sans'],
          ['DM Sans, system-ui, sans-serif', 'DM Sans'],
          ['Georgia, Cambria, serif', 'Georgia Serif'],
          ['system-ui, -apple-system, sans-serif', 'System Sans'],
        ].map(([v, l]) => el('option', { value: v, text: l, selected: draft.typography.headingFont === v })))),
        field('Button Variant', el('select', { className: 'rs-select', onChange: (e) => { draft.buttonStyle.variant = e.target.value; } }, ['solid', 'outline', 'soft'].map((v) => el('option', { value: v, text: v, selected: draft.buttonStyle.variant === v })))),
        field('Corner Radius (px)', el('input', { className: 'rs-input', type: 'number', min: 0, max: 28, value: draft.borderStyle.radius, onInput: (e) => { draft.borderStyle.radius = Number(e.target.value) || 0; } })),
      ]),
      field('Default Commercial Disclosure Text', el('input', { className: 'rs-input', value: draft.disclosureText || '', onInput: (e) => { draft.disclosureText = e.target.value; } })),
    ]);

    openModal({
      title: existing ? 'Edit Brand Preset' : 'Create Brand Preset',
      subtitle: 'Apply any brand preset in Component Studio to instantly adapt a component to a website’s identity.',
      body,
      wide: true,
      onSave: async () => {
        if (!draft.name.trim()) throw new Error('Preset name is required.');
        await store.put('brandPresets', draft);
        showToast('Brand preset saved', 'success');
        presets = await store.getAll('brandPresets');
        renderCards();
      },
    });
  };

  page.appendChild(el('div', { className: 'rs-page-header' }, [
    el('div', {}, [
      el('h1', { className: 'rs-page-title', text: t('nav.brands') }),
      el('p', { className: 'rs-page-subtitle', text: 'Define reusable color palettes, typography, button styles, and commercial disclosure defaults per website or brand.' }),
    ]),
    el('div', { className: 'rs-page-actions' }, [
      el('button', { type: 'button', className: 'rs-btn rs-btn-primary', html: `${iconSvg('plus', 15)}<span>New Brand Preset</span>`, onClick: () => openEditor() }),
    ]),
  ]));

  const host = el('div');
  function renderCards() {
    host.innerHTML = '';
    const grid = el('div', { className: 'rs-brand-grid' });
    presets.forEach((p) => {
      grid.appendChild(el('div', { className: 'rs-brand-card' }, [
        el('div', {
          className: 'rs-brand-preview-bar',
          style: { background: p.colors?.background || '#fff', color: p.colors?.text || '#111', borderColor: p.colors?.border || '#e2e8f0' },
        }, [
          el('div', { style: { fontFamily: p.typography?.headingFont, fontWeight: '700', fontSize: '15px' }, text: p.name }),
          el('span', {
            style: {
              background: p.colors?.accent || '#111',
              color: p.colors?.accentText || '#fff',
              padding: '4px 10px',
              borderRadius: `${p.buttonStyle?.radius ?? 6}px`,
              fontSize: '12px',
              fontWeight: '600',
            },
            text: p.ctaPreferences?.defaultLabel || 'CTA',
          }),
        ]),
        el('div', { className: 'rs-brand-meta' }, [
          el('div', { className: 'rs-swatch-row' }, ['background', 'surface', 'accent', 'text', 'border'].map((k) => el('span', { className: 'rs-swatch', title: k, style: { background: p.colors?.[k] || '#ccc' } }))),
          el('div', { className: 'rs-cell-sub', text: `${p.defaultLanguage?.toUpperCase() || 'EN'} · Radius ${p.borderStyle?.radius ?? 8}px · ${formatDate(p.updatedAt, getLocale())}` }),
          el('div', { className: 'rs-cell-sub', text: p.disclosureText || 'No default disclosure' }),
          el('div', { className: 'rs-row-actions', style: { marginTop: '10px' } }, [
            el('button', { type: 'button', className: 'rs-btn rs-btn-secondary rs-btn-xs', text: t('common.edit'), onClick: () => openEditor(p) }),
            el('button', {
              type: 'button',
              className: 'rs-btn rs-btn-ghost rs-btn-xs',
              text: t('common.archive'),
              onClick: async () => { await store.archiveRecord('brandPresets', p.id); presets = await store.getAll('brandPresets'); renderCards(); },
            }),
          ]),
        ]),
      ]));
    });
    host.appendChild(grid);
  }

  renderCards();
  page.appendChild(host);
  container.appendChild(page);
}
