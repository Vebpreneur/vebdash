/**
 * Revenue Studio — Universal Visual Image Upload, Media & Resource Picker (v1.2.0)
 * Gives every image, logo, background, icon, and card visual field:
 * 1) Computer file upload, 2) Drag-and-drop upload, 3) Clipboard paste (Ctrl/Cmd+V),
 * 4) IndexedDB Media Library, 5) Built-in Resources (560+ Brand Logos, 1,200+ Icons,
 *    22 Illustrations, 18 Shapes), and 6) Optional Image URL.
 * Also provides visual crop/fit/focal-position/mask controls.
 */

import { el, uid, sanitizeUrl, formatBytes } from '../core/utils.v1.2.0.js';
import { iconSvg } from '../core/icons.v1.2.0.js';
import { openModal, showToast } from '../components/dialogs.v1.2.0.js';
import {
  ARTWORK_CATALOG,
  BRAND_LOGOS,
  SHAPE_CATALOG,
  IMAGE_MASK_PRESETS,
  BRAND_ICON_CATEGORIES,
  GENERAL_ICON_CATEGORIES,
  searchBrandIcons,
  searchGeneralIcons,
  renderBrandIconSvg,
  renderGeneralIconSvg,
  renderArtworkSvg,
  getBrandLogoSvg,
  renderShapeSvg,
  recordRecentResource,
} from '../resources/library.v1.2.0.js';

/**
 * Reads a File/Blob image as a Data URL and persists it into IndexedDB `media` store
 * so uploaded images survive reloads and are embedded reliably in exports.
 */
export async function saveUploadedFileToMedia(store, file) {
  if (!file || !file.type?.startsWith('image/')) {
    throw new Error('Please choose a valid image file (PNG, JPG, WebP, SVG, or GIF).');
  }
  if (file.size > 4 * 1024 * 1024) {
    throw new Error('Image exceeds 4 MB limit. Please choose a smaller file.');
  }
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

  const mediaRecord = await store.put('media', {
    id: uid('med'),
    name: file.name || `Pasted Image ${new Date().toLocaleTimeString()}`,
    mimeType: file.type,
    size: file.size,
    dataUrl,
    tags: ['uploaded'],
  });
  return mediaRecord;
}

export async function openVisualMediaPicker({
  store,
  mode = 'image', // 'image' | 'logo' | 'icon' | 'background'
  title = 'Choose or Upload Visual',
  current = {},
  onSelect,
}) {
  const mediaList = await store.getAll('media');
  const defaultTab = mode === 'logo'
    ? 'brands'
    : mode === 'icon'
      ? 'icons'
      : 'upload';

  const state = {
    tab: defaultTab,
    query: '',
    brandCat: 'All',
    iconCat: 'All',
    urlDraft: current?.src || current?.imageUrl || '',
    media: mediaList,
  };

  const wrap = el('div', { className: 'rs-picker-wrap' });
  const tabBar = el('div', { className: 'rs-picker-tabs' });
  const body = el('div', { className: 'rs-picker-body' });
  wrap.append(tabBar, body);

  let modalHandle = null;

  const pickAndClose = async (result, recentMeta = null) => {
    if (recentMeta && store) {
      try { await recordRecentResource(store, recentMeta); } catch (_) { /* ignore */ }
    }
    if (typeof onSelect === 'function') onSelect(result);
    if (modalHandle) modalHandle.close();
  };

  const tabs = [
    { id: 'upload', label: 'Upload / Paste', icon: 'upload' },
    { id: 'media', label: `My Library (${state.media.length})`, icon: 'image' },
    { id: 'brands', label: 'Brand Logos (560+)', icon: 'sparkles' },
    { id: 'illustrations', label: 'Illustrations & Shapes', icon: 'palette' },
    { id: 'icons', label: 'Icons (1,200+)', icon: 'grid' },
    { id: 'url', label: 'Image URL', icon: 'link' },
  ];

  // Clipboard paste handler active while dialog is open
  const onPaste = async (e) => {
    const items = Array.from(e.clipboardData?.items || []);
    const imgItem = items.find((it) => it.type && it.type.startsWith('image/'));
    if (!imgItem) return;
    e.preventDefault();
    const file = imgItem.getAsFile();
    if (!file) return;
    try {
      const saved = await saveUploadedFileToMedia(store, file);
      showToast('Pasted image saved to Media Library', 'success');
      await pickAndClose({ kind: 'upload', src: saved.dataUrl, mediaId: saved.id, alt: saved.name });
    } catch (err) {
      showToast(err.message || 'Paste failed', 'error');
    }
  };
  document.addEventListener('paste', onPaste);

  const cleanup = () => document.removeEventListener('paste', onPaste);

  function renderTabs() {
    tabBar.innerHTML = '';
    tabs.forEach((tb) => {
      const lbl = tb.id === 'media' ? `My Library (${state.media.length})` : tb.label;
      tabBar.appendChild(el('button', {
        type: 'button',
        className: `rs-picker-tab${state.tab === tb.id ? ' is-active' : ''}`,
        html: `${iconSvg(tb.icon, 14)}<span>${lbl}</span>`,
        onClick: () => {
          state.tab = tb.id;
          state.query = '';
          renderTabs();
          renderBody();
        },
      }));
    });
  }

  function renderBody() {
    body.innerHTML = '';

    if (state.tab === 'upload') {
      const fileInp = el('input', {
        type: 'file',
        accept: 'image/*',
        style: { display: 'none' },
        onChange: async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          try {
            const saved = await saveUploadedFileToMedia(store, f);
            showToast(`Uploaded "${saved.name}"`, 'success');
            await pickAndClose({ kind: 'upload', src: saved.dataUrl, mediaId: saved.id, alt: saved.name });
          } catch (err) {
            showToast(err.message || 'Upload failed', 'error');
          }
        },
      });

      const dropzone = el('div', { className: 'rs-dropzone' }, [
        fileInp,
        el('div', { className: 'rs-dropzone-icon', html: iconSvg('upload', 26) }),
        el('div', { className: 'rs-dropzone-title', text: 'Drop an image here, upload from your computer, or paste (Ctrl+V / ⌘V)' }),
        el('div', { className: 'rs-dropzone-sub', text: 'PNG, JPG, WebP, SVG or GIF up to 4 MB. Automatically saved to your local Media Library and embedded in exports.' }),
        el('div', { className: 'rs-dropzone-actions' }, [
          el('button', {
            type: 'button',
            className: 'rs-btn rs-btn-primary',
            text: 'Choose File from Computer',
            onClick: () => fileInp.click(),
          }),
          current?.src || current?.imageUrl || current?.artworkKey || current?.brandIconSlug
            ? el('button', {
                type: 'button',
                className: 'rs-btn rs-btn-secondary',
                text: 'Remove Current Image',
                onClick: () => pickAndClose({ kind: 'clear', src: '', mediaId: '', brandIconSlug: '', shapeKey: '' }),
              })
            : null,
        ]),
      ]);

      dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.classList.add('is-drag-over');
      });
      dropzone.addEventListener('dragleave', () => dropzone.classList.remove('is-drag-over'));
      dropzone.addEventListener('drop', async (e) => {
        e.preventDefault();
        dropzone.classList.remove('is-drag-over');
        const f = e.dataTransfer?.files?.[0];
        if (!f) return;
        try {
          const saved = await saveUploadedFileToMedia(store, f);
          showToast(`Uploaded "${saved.name}"`, 'success');
          await pickAndClose({ kind: 'upload', src: saved.dataUrl, mediaId: saved.id, alt: saved.name });
        } catch (err) {
          showToast(err.message || 'Upload failed', 'error');
        }
      });

      body.appendChild(dropzone);

      // Quick recent uploads strip if user has any
      if (state.media.length) {
        body.appendChild(el('div', { className: 'rs-picker-subhead', text: 'Recent Uploads in Media Library' }));
        const strip = el('div', { className: 'rs-picker-media-grid' });
        state.media.slice(0, 6).forEach((m) => {
          strip.appendChild(el('button', {
            type: 'button',
            className: 'rs-picker-media-tile',
            onClick: () => pickAndClose({ kind: 'upload', src: m.dataUrl, mediaId: m.id, alt: m.name }),
          }, [
            el('img', { src: m.dataUrl, alt: m.name }),
            el('span', { text: m.name }),
          ]));
        });
        body.appendChild(strip);
      }
      return;
    }

    if (state.tab === 'media') {
      if (!state.media.length) {
        body.appendChild(el('div', { className: 'rs-empty-box' }, [
          el('p', { text: 'No uploaded images in your Media Library yet. Switch to Upload / Paste to add your first image.' }),
          el('button', {
            type: 'button',
            className: 'rs-btn rs-btn-primary rs-btn-sm',
            text: 'Upload Image',
            onClick: () => { state.tab = 'upload'; renderTabs(); renderBody(); },
          }),
        ]));
        return;
      }
      const grid = el('div', { className: 'rs-picker-media-grid' });
      state.media.forEach((m) => {
        grid.appendChild(el('button', {
          type: 'button',
          className: 'rs-picker-media-tile',
          title: `${m.name} (${formatBytes(m.size || 0)})`,
          onClick: () => pickAndClose({ kind: 'upload', src: m.dataUrl, mediaId: m.id, alt: m.name }),
        }, [
          el('img', { src: m.dataUrl, alt: m.name }),
          el('span', { text: m.name }),
        ]));
      });
      body.appendChild(grid);
      return;
    }

    if (state.tab === 'brands') {
      const bar = el('div', { className: 'rs-picker-search-row' }, [
        el('input', {
          className: 'rs-input',
          type: 'search',
          value: state.query,
          placeholder: 'Search 560+ brand logos (Figma, Stripe, OpenAI, Notion, Shopify...)',
          onInput: (e) => { state.query = e.target.value; renderBrandGrid(); },
        }),
        el('select', {
          className: 'rs-select',
          style: { maxWidth: '185px' },
          onChange: (e) => { state.brandCat = e.target.value; renderBrandGrid(); },
        }, BRAND_ICON_CATEGORIES.map((c) => el('option', { value: c, text: c, selected: state.brandCat === c }))),
      ]);
      const grid = el('div', { className: 'rs-picker-icon-grid' });
      const renderBrandGrid = () => {
        grid.innerHTML = '';
        // Also show original studio logos when no search or matching
        if (state.brandCat === 'All' && !state.query.trim()) {
          Object.entries(BRAND_LOGOS).slice(0, 8).forEach(([k, v]) => {
            grid.appendChild(el('button', {
              type: 'button',
              className: 'rs-picker-icon-tile',
              title: `${v.name} (Original Studio Mark)`,
              onClick: () => pickAndClose(
                { kind: 'studio-logo', logoKey: k, name: v.name, src: '', brandIconSlug: '' },
                { key: `slogo:${k}`, kind: 'studio-logo', label: v.name, logoKey: k }
              ),
            }, [
              el('div', { html: getBrandLogoSvg(k, 28) }),
              el('span', { text: v.name }),
            ]));
          });
        }
        const results = searchBrandIcons(state.query, state.brandCat, 96);
        results.forEach((b) => {
          grid.appendChild(el('button', {
            type: 'button',
            className: 'rs-picker-icon-tile',
            title: `${b.title} (${b.category})`,
            onClick: () => pickAndClose(
              { kind: 'brand-icon', brandIconSlug: b.slug, name: b.title, brandIconColor: `#${b.hex}`, src: '' },
              { key: `brand:${b.slug}`, kind: 'brand-icon', label: b.title, slug: b.slug, hex: b.hex }
            ),
          }, [
            el('div', { html: renderBrandIconSvg(b.slug, { size: 26, boxed: true }) }),
            el('span', { text: b.title }),
          ]));
        });
        if (!grid.children.length) {
          grid.appendChild(el('div', { className: 'rs-hint-text', style: { gridColumn: '1 / -1' }, text: 'No matching brand logos.' }));
        }
      };
      renderBrandGrid();
      body.append(bar, grid);
      return;
    }

    if (state.tab === 'illustrations') {
      body.appendChild(el('div', { className: 'rs-picker-subhead', text: 'Original Vector Illustrations & Studio Scenes (22)' }));
      const artGrid = el('div', { className: 'rs-picker-art-grid' });
      Object.entries(ARTWORK_CATALOG).forEach(([key, meta]) => {
        artGrid.appendChild(el('button', {
          type: 'button',
          className: 'rs-picker-art-tile',
          onClick: () => pickAndClose(
            { kind: 'artwork', artworkKey: key, src: '', shapeKey: '', brandIconSlug: '' },
            { key: `art:${key}`, kind: 'artwork', label: meta.label, artworkKey: key }
          ),
        }, [
          el('div', { className: 'rs-picker-art-thumb', html: renderArtworkSvg(key) }),
          el('span', { text: meta.label }),
        ]));
      });
      body.appendChild(artGrid);

      body.appendChild(el('div', { className: 'rs-picker-subhead', style: { marginTop: '16px' }, text: 'Abstract, Geometric & Organic Shapes (18)' }));
      const shapeGrid = el('div', { className: 'rs-picker-art-grid' });
      SHAPE_CATALOG.forEach((sh) => {
        shapeGrid.appendChild(el('button', {
          type: 'button',
          className: 'rs-picker-art-tile',
          onClick: () => pickAndClose(
            { kind: 'shape', shapeKey: sh.id, src: '', artworkKey: '', brandIconSlug: '' },
            { key: `shape:${sh.id}`, kind: 'shape', label: sh.label, shapeKey: sh.id }
          ),
        }, [
          el('div', { className: 'rs-picker-art-thumb', html: renderShapeSvg(sh.id) }),
          el('span', { text: sh.label }),
        ]));
      });
      body.appendChild(shapeGrid);
      return;
    }

    if (state.tab === 'icons') {
      const bar = el('div', { className: 'rs-picker-search-row' }, [
        el('input', {
          className: 'rs-input',
          type: 'search',
          value: state.query,
          placeholder: 'Search 1,200+ icons (arrow, star, rocket, shield, cart, chart...)',
          onInput: (e) => { state.query = e.target.value; renderIconGrid(); },
        }),
        el('select', {
          className: 'rs-select',
          style: { maxWidth: '185px' },
          onChange: (e) => { state.iconCat = e.target.value; renderIconGrid(); },
        }, GENERAL_ICON_CATEGORIES.map((c) => el('option', { value: c, text: c, selected: state.iconCat === c }))),
      ]);
      const grid = el('div', { className: 'rs-picker-icon-grid' });
      const renderIconGrid = () => {
        grid.innerHTML = '';
        const list = searchGeneralIcons(state.query, state.iconCat, 108);
        list.forEach((ic) => {
          grid.appendChild(el('button', {
            type: 'button',
            className: 'rs-picker-icon-tile',
            title: `${ic.name} (${ic.category})`,
            onClick: () => pickAndClose(
              { kind: 'general-icon', generalIconName: ic.name, src: '', brandIconSlug: '' },
              { key: `icon:${ic.name}`, kind: 'general-icon', label: ic.name, name: ic.name }
            ),
          }, [
            el('div', { html: renderGeneralIconSvg(ic.name, { size: 22 }) }),
            el('span', { text: ic.name }),
          ]));
        });
      };
      renderIconGrid();
      body.append(bar, grid);
      return;
    }

    if (state.tab === 'url') {
      const urlInp = el('input', {
        className: 'rs-input',
        type: 'url',
        value: state.urlDraft,
        placeholder: 'https://example.com/your-image.jpg',
        onInput: (e) => { state.urlDraft = e.target.value; },
      });
      body.appendChild(el('div', { className: 'rs-field-stack' }, [
        el('p', { className: 'rs-hint-text', text: 'Optional advanced method: link to an externally hosted HTTPS image. For offline reliability and guaranteed exports, prefer Upload / Paste.' }),
        el('label', { className: 'rs-field' }, [
          el('span', { text: 'Image URL' }),
          urlInp,
        ]),
        el('div', { className: 'rs-row-actions' }, [
          el('button', {
            type: 'button',
            className: 'rs-btn rs-btn-primary',
            text: 'Use Image URL',
            onClick: () => {
              const safe = sanitizeUrl(state.urlDraft, { allowDataImage: true });
              if (!safe) {
                showToast('Please enter a valid http(s) image URL.', 'error');
                return;
              }
              pickAndClose({ kind: 'url', src: safe, mediaId: '' });
            },
          }),
        ]),
      ]));
    }
  }

  renderTabs();
  renderBody();

  modalHandle = openModal({
    title,
    subtitle: 'Upload from computer, drag & drop, paste from clipboard (Ctrl+V / ⌘V), or choose from built-in visual libraries.',
    body: wrap,
    showSave: false,
    cancelLabel: 'Close',
    wide: true,
    onCancel: cleanup,
  });

  // Also ensure cleanup when closed programmatically
  const origClose = modalHandle.close;
  modalHandle.close = () => {
    cleanup();
    origClose();
  };
}

/**
 * Compact visual Crop, Fit, Focal Position, Zoom, Aspect Ratio & Mask control panel
 * for any image or artwork element.
 */
export function buildImageAdjustControls(props, { onUpdate, onOpenPicker, onClear }) {
  const wrap = el('div', { className: 'rs-field-stack' });

  // Quick Replace / Remove bar
  wrap.appendChild(el('div', { className: 'rs-row-actions' }, [
    el('button', {
      type: 'button',
      className: 'rs-btn rs-btn-primary rs-btn-sm',
      style: { flex: '1' },
      html: `${iconSvg('upload', 14)}<span>Upload / Change Visual</span>`,
      onClick: onOpenPicker,
    }),
    props.src
      ? el('button', {
          type: 'button',
          className: 'rs-btn rs-btn-secondary rs-btn-sm',
          text: 'Remove',
          onClick: onClear,
        })
      : null,
  ]));

  // Aspect Ratio visual pills
  const ratios = ['16/9', '16/10', '4/3', '1/1', '4/5'];
  wrap.appendChild(el('div', { className: 'rs-field' }, [
    el('span', { text: 'Frame Proportion' }),
    el('div', { className: 'rs-visual-chip-row' }, ratios.map((r) => el('button', {
      type: 'button',
      className: `rs-visual-chip${(props.aspectRatio || '16/10') === r ? ' is-active' : ''}`,
      text: r,
      onClick: () => onUpdate({ aspectRatio: r }),
    }))),
  ]));

  // Image Mask visual selector
  wrap.appendChild(el('div', { className: 'rs-field' }, [
    el('span', { text: 'Frame Mask' }),
    el('div', { className: 'rs-visual-chip-row' }, IMAGE_MASK_PRESETS.map((m) => el('button', {
      type: 'button',
      className: `rs-visual-chip${(props.mask || 'rounded') === m.id ? ' is-active' : ''}`,
      text: m.label,
      onClick: () => onUpdate({ mask: m.id }),
    }))),
  ]));

  // Uploaded image crop/fit/focal-position controls
  if (props.src) {
    wrap.appendChild(el('div', { className: 'rs-field' }, [
      el('span', { text: 'Image Fit' }),
      el('div', { className: 'rs-visual-chip-row' }, [
        ['cover', 'Fill & Crop (Cover)'],
        ['contain', 'Fit Whole Image'],
      ].map(([val, lbl]) => el('button', {
        type: 'button',
        className: `rs-visual-chip${(props.fit || 'cover') === val ? ' is-active' : ''}`,
        text: lbl,
        onClick: () => onUpdate({ fit: val }),
      }))),
    ]));

    // 3x3 Focal Point picker
    const focalPoints = [
      ['0% 0%', 'TL'], ['50% 0%', 'T'], ['100% 0%', 'TR'],
      ['0% 50%', 'L'], ['50% 50%', 'C'], ['100% 50%', 'R'],
      ['0% 100%', 'BL'], ['50% 100%', 'B'], ['100% 100%', 'BR'],
    ];
    wrap.appendChild(el('div', { className: 'rs-field-row-2' }, [
      el('div', { className: 'rs-field' }, [
        el('span', { text: 'Focal Position' }),
        el('div', { className: 'rs-focal-grid' }, focalPoints.map(([pos, label]) => el('button', {
          type: 'button',
          className: `rs-focal-dot${(props.position || '50% 50%') === pos ? ' is-active' : ''}`,
          title: `Position ${label}`,
          onClick: () => onUpdate({ position: pos }),
        }))),
      ]),
      el('label', { className: 'rs-field' }, [
        el('span', { text: `Crop Zoom (${Math.round((Number(props.zoom) || 1) * 100)}%)` }),
        el('input', {
          type: 'range',
          min: '1',
          max: '2',
          step: '0.05',
          value: String(props.zoom || 1),
          onInput: (e) => onUpdate({ zoom: Number(e.target.value) }),
        }),
      ]),
    ]));
  }

  return wrap;
}
