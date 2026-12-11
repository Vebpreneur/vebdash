/**
 * Revenue Studio — Overview, Framer Marketplace Template Library & My Components Views (v1.1.0)
 */

import { deepClone, el, uid, formatDate, downloadText } from '../core/utils.v1.2.0.js';
import { iconSvg } from '../core/icons.v1.2.0.js';
import { t, getLocale } from '../core/i18n.v1.2.0.js';
import { createBlankComponent } from '../components/elements.v1.2.0.js';
import { DESIGN_COLLECTIONS } from '../components/styles.v1.2.0.js';
import { mountComponentPreview } from '../components/renderer.v1.2.0.js';
import {
  BUILTIN_TEMPLATES,
  FLAGSHIP_TEMPLATES,
  DESIGN_COLLECTION_LIST,
  TEMPLATE_CATEGORIES,
  instantiateTemplate,
  getTemplateCounts,
  searchTemplates,
} from '../templates/catalog.v1.2.0.js';
import { openModal, confirmDialog, showToast } from '../components/dialogs.v1.2.0.js';

/**
 * Estimates whether a hex background color is dark so the gallery preview stage
 * can provide crisp visual separation for both light/editorial and dark-luxury designs.
 */
function isDarkHex(color) {
  const raw = String(color || '').trim();
  const hex = raw.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!hex) return /dark|black|#0|#1|#2/i.test(raw);
  let v = hex[1];
  if (v.length === 3) v = v.split('').map((c) => c + c).join('');
  const r = parseInt(v.slice(0, 2), 16);
  const g = parseInt(v.slice(2, 4), 16);
  const b = parseInt(v.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum < 0.42;
}

/**
 * Computes proportional gallery stage framing from component maxWidth & category
 * so narrow sidebar/ticket cards, wide banners, and 3-column decks all display accurately.
 */
function buildAdaptiveThumbStage(inst, scopeId) {
  const maxW = Number(inst?.design?.maxWidth) || 680;
  let targetWidth = Math.max(360, Math.min(1040, maxW));
  let scale = 0.5;

  if (maxW >= 920) {
    targetWidth = 980;
    scale = 0.36;
  } else if (maxW >= 740) {
    targetWidth = 800;
    scale = 0.43;
  } else if (maxW >= 540) {
    targetWidth = 620;
    scale = 0.54;
  } else if (maxW >= 400) {
    targetWidth = 440;
    scale = 0.64;
  } else {
    targetWidth = 360;
    scale = 0.68;
  }

  const darkCard = isDarkHex(inst?.design?.background);
  const viewport = el('div', {
    className: `rs-thumb-viewport rs-marketplace-stage ${darkCard ? 'is-stage-light-contrast' : 'is-stage-stone'}`,
  });

  const stage = el('div', {
    className: 'rs-thumb-stage-adaptive',
    style: {
      width: `${targetWidth}px`,
      transform: `scale(${scale})`,
    },
  });

  mountComponentPreview(stage, inst, { scope: scopeId });
  viewport.appendChild(stage);
  return viewport;
}

/**
 * Opens an XL live interactive preview dialog with Desktop / Tablet / Mobile viewport
 * switching and canvas backdrop toggle so users can test expanding decks, tickets,
 * searchable directories, carousels, accordions, and calculators before editing.
 */
function openInteractiveTemplatePreview(tpl, app) {
  const inst = instantiateTemplate(tpl);
  const collection = DESIGN_COLLECTIONS[tpl.styleId] || DESIGN_COLLECTIONS['framer-inspired'];
  let viewportMode = 'desktop';
  let stageTone = isDarkHex(inst?.design?.background) ? 'dark' : 'light';

  const wrap = el('div', { className: 'rs-preview-modal-wrap' });
  const bar = el('div', { className: 'rs-preview-modal-bar' });
  const stageShell = el('div', { className: `rs-preview-modal-stage is-tone-${stageTone}` });
  const frame = el('div', { className: 'rs-preview-modal-frame' });
  const previewHost = el('div');

  mountComponentPreview(previewHost, inst, { scope: `rsx-modal-${tpl.id.replace(/[^a-z0-9]/gi, '')}` });
  frame.appendChild(previewHost);
  stageShell.appendChild(frame);

  const vpButtons = [
    { id: 'desktop', label: 'Desktop', icon: 'monitor', maxW: '100%' },
    { id: 'tablet', label: 'Tablet', icon: 'tablet', maxW: '760px' },
    { id: 'mobile', label: 'Mobile', icon: 'smartphone', maxW: '390px' },
  ];

  const renderBar = () => {
    bar.innerHTML = '';
    const leftMeta = el('div', { className: 'rs-preview-modal-meta' }, [
      el('span', { className: 'rs-preview-dot', style: { background: collection?.accent || '#111111' } }),
      el('span', { text: `${collection?.label || tpl.styleId} · ${tpl.category}` }),
      tpl.featured ? el('span', { className: 'rs-flagship-note', text: '· Flagship Showcase' }) : null,
    ]);

    const vpGroup = el('div', { className: 'rs-segmented' }, vpButtons.map((vp) => el('button', {
      type: 'button',
      className: `rs-seg-btn${viewportMode === vp.id ? ' is-active' : ''}`,
      html: `${iconSvg(vp.icon, 13)}<span>${vp.label}</span>`,
      onClick: () => {
        viewportMode = vp.id;
        frame.style.maxWidth = vp.maxW;
        frame.classList.toggle('is-framed', vp.id !== 'desktop');
        renderBar();
      },
    })));

    const toneBtn = el('button', {
      type: 'button',
      className: 'rs-btn rs-btn-secondary rs-btn-xs',
      text: stageTone === 'light' ? 'Dark Backdrop' : 'Light Backdrop',
      onClick: () => {
        stageTone = stageTone === 'light' ? 'dark' : 'light';
        stageShell.className = `rs-preview-modal-stage is-tone-${stageTone}`;
        renderBar();
      },
    });

    bar.append(leftMeta, el('div', { className: 'rs-toolbar-group' }, [vpGroup, toneBtn]));
  };

  renderBar();
  wrap.append(
    bar,
    stageShell,
    el('p', {
      className: 'rs-preview-disclaimer',
      text: 'Interactive demonstration layout with editable sample content. Click cards, filters, tabs, or inputs above to test live behavior.',
    })
  );

  openModal({
    title: tpl.name,
    subtitle: tpl.purpose || `${collection?.label || tpl.styleId} commercial component template`,
    body: wrap,
    saveLabel: 'Customize in Studio',
    cancelLabel: t('common.close'),
    xl: true,
    onSave: () => {
      app.activeComponent = instantiateTemplate(tpl);
      app.activeComponentIsUnsaved = true;
      app.navigate('studio');
    },
  });
}

export async function renderOverviewView(container, app) {
  const { store } = app;
  const [components, partners, products, links, campaigns, websites, personalTemplates] = await Promise.all([
    store.getAll('components'),
    store.getAll('partners'),
    store.getAll('products'),
    store.getAll('links'),
    store.getAll('campaigns'),
    store.getAll('websites'),
    store.getAll('personalTemplates'),
  ]);

  container.innerHTML = '';
  const page = el('div', { className: 'rs-page' });

  page.appendChild(el('div', { className: 'rs-page-header' }, [
    el('div', {}, [
      el('h1', { className: 'rs-page-title', text: t('overview.title') }),
      el('p', { className: 'rs-page-subtitle', text: t('overview.subtitle') }),
    ]),
    el('div', { className: 'rs-page-actions' }, [
      el('button', {
        type: 'button',
        className: 'rs-btn rs-btn-secondary',
        html: `${iconSvg('grid', 15)}<span>${t('overview.browseTemplates')}</span>`,
        onClick: () => app.navigate('templates'),
      }),
      el('button', {
        type: 'button',
        className: 'rs-btn rs-btn-primary',
        html: `${iconSvg('plus', 15)}<span>${t('overview.createBlank')}</span>`,
        onClick: () => {
          app.activeComponent = createBlankComponent();
          app.activeComponentIsUnsaved = true;
          app.navigate('studio');
        },
      }),
    ]),
  ]));

  // Clean tabular workspace KPI summary strip (factual counts only — zero fake analytics)
  const stats = [
    { label: 'Saved Components', value: components.length, nav: 'components' },
    { label: 'Template Library', value: BUILTIN_TEMPLATES.length + personalTemplates.length, nav: 'templates' },
    { label: 'Design Collections', value: DESIGN_COLLECTION_LIST.length, nav: 'templates' },
    { label: 'Partner Programs', value: partners.length, nav: 'partners' },
    { label: 'Products & Services', value: products.length, nav: 'products' },
    { label: 'Campaigns & Sites', value: `${campaigns.length} / ${websites.length}`, nav: 'campaigns' },
  ];

  const kpiGrid = el('div', { className: 'rs-kpi-strip' }, stats.map((st) => el('button', {
    type: 'button',
    className: 'rs-kpi-cell',
    onClick: () => app.navigate(st.nav),
  }, [
    el('span', { className: 'rs-kpi-label', text: st.label }),
    el('span', { className: 'rs-kpi-value', text: String(st.value) }),
  ])));
  page.appendChild(kpiGrid);

  // Quick workflows section
  const workflows = el('div', { className: 'rs-section' }, [
    el('h2', { className: 'rs-section-title', text: t('overview.quickActions') }),
    el('div', { className: 'rs-action-grid' }, [
      {
        title: 'Build From Scratch',
        desc: 'Assemble any combination of elements, vector artwork, pricing, disclosures, and interactive widgets.',
        cta: 'Open Component Studio',
        onClick: () => {
          app.activeComponent = createBlankComponent();
          app.activeComponentIsUnsaved = true;
          app.navigate('studio');
        },
      },
      {
        title: `Explore ${BUILTIN_TEMPLATES.length} Creative Templates`,
        desc: `${FLAGSHIP_TEMPLATES.length} Flagship Showcase designs across ${DESIGN_COLLECTION_LIST.length} distinct Framer-inspired collections and 10 categories.`,
        cta: 'Open Template Marketplace',
        onClick: () => app.navigate('templates'),
      },
      {
        title: 'Export Standalone Deliverables',
        desc: 'Generate isolated HTML/CSS/JS, React JSX, Web Components, Email HTML, SVG, PNG, or ZIP packs.',
        cta: 'Open Export Center',
        onClick: () => app.navigate('export'),
      },
    ].map((wf) => el('div', { className: 'rs-action-tile' }, [
      el('h3', { className: 'rs-tile-title', text: wf.title }),
      el('p', { className: 'rs-tile-desc', text: wf.desc }),
      el('button', { type: 'button', className: 'rs-btn rs-btn-secondary rs-btn-sm', text: wf.cta, onClick: wf.onClick }),
    ]))),
  ]);
  page.appendChild(workflows);

  // Flagship Showcase Highlights Strip
  const highlightIds = ['flag-expand-metrics', 'flag-ticket-trio', 'flag-resource-directory'];
  const highlights = highlightIds
    .map((id) => FLAGSHIP_TEMPLATES.find((tpl) => tpl.id === id))
    .filter(Boolean);

  if (highlights.length) {
    const flagSec = el('div', { className: 'rs-section' }, [
      el('div', { className: 'rs-section-head' }, [
        el('div', {}, [
          el('h2', { className: 'rs-section-title', text: 'Flagship Showcase Highlights' }),
          el('p', { className: 'rs-hint-text', style: { margin: '2px 0 0 0' }, text: 'Interactive commercial component designs — click any preview to test live behavior or customize in Studio.' }),
        ]),
        el('button', {
          type: 'button',
          className: 'rs-btn rs-btn-ghost rs-btn-sm',
          text: `View All ${FLAGSHIP_TEMPLATES.length} Flagship`,
          onClick: () => {
            app.templateInitialCategory = 'featured';
            app.navigate('templates');
          },
        }),
      ]),
    ]);

    const flagGrid = el('div', { className: 'rs-marketplace-grid' });
    highlights.forEach((tpl) => {
      const inst = instantiateTemplate(tpl);
      const collection = DESIGN_COLLECTIONS[tpl.styleId];
      const stageViewport = buildAdaptiveThumbStage(inst, `rsx-hi-${tpl.id.replace(/[^a-z0-9]/gi, '')}`);
      stageViewport.style.cursor = 'pointer';
      stageViewport.title = 'Click for interactive preview';
      stageViewport.addEventListener('click', () => openInteractiveTemplatePreview(tpl, app));

      flagGrid.appendChild(el('div', { className: 'rs-gallery-card rs-marketplace-card' }, [
        stageViewport,
        el('div', { className: 'rs-gallery-card-foot' }, [
          el('div', { className: 'rs-card-info' }, [
            el('div', { className: 'rs-card-title', text: tpl.name }),
            el('div', { className: 'rs-card-meta', text: `${collection?.label || tpl.styleId} · ${tpl.category}` }),
            el('div', { className: 'rs-card-purpose', text: tpl.purpose || '' }),
          ]),
          el('div', { className: 'rs-card-btns' }, [
            el('button', {
              type: 'button',
              className: 'rs-btn rs-btn-secondary rs-btn-xs',
              text: 'Live Preview',
              onClick: () => openInteractiveTemplatePreview(tpl, app),
            }),
            el('button', {
              type: 'button',
              className: 'rs-btn rs-btn-primary rs-btn-xs',
              text: 'Customize',
              onClick: () => {
                app.activeComponent = instantiateTemplate(tpl);
                app.activeComponentIsUnsaved = true;
                app.navigate('studio');
              },
            }),
          ]),
        ]),
      ]));
    });
    flagSec.appendChild(flagGrid);
    page.appendChild(flagSec);
  }

  // Recent Components
  const recentSec = el('div', { className: 'rs-section' }, [
    el('div', { className: 'rs-section-head' }, [
      el('h2', { className: 'rs-section-title', text: t('overview.recentComponents') }),
      components.length ? el('button', { type: 'button', className: 'rs-btn rs-btn-ghost rs-btn-sm', text: 'View All', onClick: () => app.navigate('components') }) : null,
    ]),
  ]);

  if (!components.length) {
    recentSec.appendChild(el('div', { className: 'rs-empty-box' }, [
      el('p', { text: t('overview.emptyComponents') }),
      el('div', { className: 'rs-empty-actions' }, [
        el('button', {
          type: 'button',
          className: 'rs-btn rs-btn-primary rs-btn-sm',
          text: t('overview.createBlank'),
          onClick: () => {
            app.activeComponent = createBlankComponent();
            app.activeComponentIsUnsaved = true;
            app.navigate('studio');
          },
        }),
        el('button', {
          type: 'button',
          className: 'rs-btn rs-btn-secondary rs-btn-sm',
          text: t('overview.browseTemplates'),
          onClick: () => app.navigate('templates'),
        }),
      ]),
    ]));
  } else {
    const grid = el('div', { className: 'rs-marketplace-grid' });
    components.slice(0, 6).forEach((cmp) => {
      const stageViewport = buildAdaptiveThumbStage(cmp, `rsx-ov-${cmp.id.slice(-5)}`);
      grid.appendChild(el('div', { className: 'rs-gallery-card rs-marketplace-card' }, [
        stageViewport,
        el('div', { className: 'rs-gallery-card-foot' }, [
          el('div', { className: 'rs-card-info' }, [
            el('div', { className: 'rs-card-title', text: cmp.name }),
            el('div', { className: 'rs-card-meta', text: `${cmp.category} · v${cmp.version || 1} · ${formatDate(cmp.updatedAt, getLocale())}` }),
          ]),
          el('div', { className: 'rs-card-btns' }, [
            el('button', {
              type: 'button',
              className: 'rs-btn rs-btn-secondary rs-btn-xs',
              text: t('common.edit'),
              onClick: () => {
                app.activeComponent = deepClone(cmp);
                app.activeComponentIsUnsaved = false;
                app.navigate('studio');
              },
            }),
            el('button', {
              type: 'button',
              className: 'rs-btn rs-btn-ghost rs-btn-xs',
              text: t('common.export'),
              onClick: () => {
                app.exportComponentId = cmp.id;
                app.navigate('export');
              },
            }),
          ]),
        ]),
      ]));
    });
    recentSec.appendChild(grid);
  }
  page.appendChild(recentSec);

  // Honest Local Storage Notice
  page.appendChild(el('div', { className: 'rs-notice-bar' }, [
    el('strong', { text: `${t('overview.storageNoticeTitle')}: ` }),
    el('span', { text: t('common.localOnlyNotice') }),
  ]));

  container.appendChild(page);
}

export async function renderTemplatesView(container, app) {
  const { store } = app;
  const personal = await store.getAll('personalTemplates');
  const allTemplates = [...personal.map((p) => ({ ...p, isPersonal: true })), ...BUILTIN_TEMPLATES];
  const counts = getTemplateCounts(personal);

  const initialCat = app.templateInitialCategory || 'all';
  app.templateInitialCategory = null;

  const state = {
    category: initialCat,
    styleId: 'all',
    query: '',
    limit: 24,
  };

  container.innerHTML = '';
  const page = el('div', { className: 'rs-page' });

  page.appendChild(el('div', { className: 'rs-page-header' }, [
    el('div', {}, [
      el('h1', { className: 'rs-page-title', text: t('templates.title') }),
      el('p', {
        className: 'rs-page-subtitle',
        text: `${allTemplates.length} commercial templates · ${FLAGSHIP_TEMPLATES.length} Flagship Showcase · ${DESIGN_COLLECTION_LIST.length} Design Collections across 10 categories`,
      }),
    ]),
    el('div', { className: 'rs-page-actions' }, [
      el('button', {
        type: 'button',
        className: 'rs-btn rs-btn-primary',
        html: `${iconSvg('plus', 15)}<span>${t('overview.createBlank')}</span>`,
        onClick: () => {
          app.activeComponent = createBlankComponent();
          app.activeComponentIsUnsaved = true;
          app.navigate('studio');
        },
      }),
    ]),
  ]));

  const filterBar = el('div', { className: 'rs-filter-toolbar' });
  const catBar = el('div', { className: 'rs-cat-tabs' });
  const collectionWrap = el('div', { className: 'rs-collection-section' });
  const collectionStrip = el('div', { className: 'rs-collection-strip' });
  const resultsRow = el('div', { className: 'rs-results-row' });
  const resultsMeta = el('div', { className: 'rs-results-meta' });
  const resetBtn = el('button', {
    type: 'button',
    className: 'rs-btn rs-btn-ghost rs-btn-xs',
    text: 'Reset Filters',
    style: { display: 'none' },
    onClick: () => {
      state.category = 'all';
      state.styleId = 'all';
      state.query = '';
      state.limit = 24;
      searchInp.value = '';
      renderCatTabs();
      renderCollectionStrip();
      renderGrid();
    },
  });
  resultsRow.append(resultsMeta, resetBtn);

  const gallery = el('div', { className: 'rs-marketplace-grid' });
  const loadMoreWrap = el('div', { className: 'rs-load-more-wrap' });

  const searchInp = el('input', {
    className: 'rs-input rs-search-input',
    type: 'search',
    placeholder: 'Search templates by name, design language, industry, or tag...',
    onInput: (e) => {
      state.query = e.target.value;
      state.limit = 24;
      renderGrid();
    },
  });

  const flagshipQuickBtn = el('button', {
    type: 'button',
    className: `rs-btn rs-btn-sm ${state.category === 'featured' ? 'rs-btn-primary' : 'rs-btn-secondary'}`,
    text: `Flagship 30 Spotlight`,
    onClick: () => {
      state.category = state.category === 'featured' ? 'all' : 'featured';
      state.limit = 30;
      renderCatTabs();
      renderGrid();
    },
  });

  filterBar.append(searchInp, flagshipQuickBtn);

  function renderCatTabs() {
    catBar.innerHTML = '';
    flagshipQuickBtn.className = `rs-btn rs-btn-sm ${state.category === 'featured' ? 'rs-btn-primary' : 'rs-btn-secondary'}`;
    const tabs = [
      { id: 'all', label: `${t('templates.allCategories')} (${counts.all})` },
      { id: 'featured', label: `Flagship Showcase (${counts.featured})` },
      ...TEMPLATE_CATEGORIES.map((c) => ({ id: c.id, label: `${t(c.labelKey)} (${counts[c.id] || 0})` })),
      { id: 'personal', label: `${t('templates.personalTemplates')} (${counts.personal})` },
    ];
    tabs.forEach((tab) => {
      catBar.appendChild(el('button', {
        type: 'button',
        className: `rs-cat-tab${state.category === tab.id ? ' is-active' : ''}`,
        text: tab.label,
        onClick: () => {
          state.category = tab.id;
          state.limit = tab.id === 'featured' ? 30 : 24;
          renderCatTabs();
          renderGrid();
        },
      }));
    });
  }

  function renderCollectionStrip() {
    collectionStrip.innerHTML = '';
    collectionStrip.appendChild(el('button', {
      type: 'button',
      className: `rs-collection-btn${state.styleId === 'all' ? ' is-active' : ''}`,
      onClick: () => {
        state.styleId = 'all';
        state.limit = 24;
        renderCollectionStrip();
        renderGrid();
      },
    }, [
      el('span', { text: `All 20 Collections` }),
    ]));

    DESIGN_COLLECTION_LIST.forEach((col) => {
      const cnt = counts[`style:${col.id}`] || 0;
      collectionStrip.appendChild(el('button', {
        type: 'button',
        className: `rs-collection-btn${state.styleId === col.id ? ' is-active' : ''}`,
        title: col.description || col.label,
        onClick: () => {
          state.styleId = state.styleId === col.id ? 'all' : col.id;
          state.limit = 24;
          renderCollectionStrip();
          renderGrid();
        },
      }, [
        el('span', {
          className: 'rs-collection-dot',
          style: {
            background: col.accent || col.background,
            borderColor: col.border || 'rgba(0,0,0,0.18)',
          },
        }),
        el('span', { text: `${col.label} (${cnt})` }),
      ]));
    });
  }

  collectionWrap.append(
    el('div', { className: 'rs-collection-label', text: 'Design Collections' }),
    collectionStrip
  );

  function renderGrid() {
    gallery.innerHTML = '';
    loadMoreWrap.innerHTML = '';
    const matches = searchTemplates(allTemplates, state);
    const hasFilter = state.category !== 'all' || state.styleId !== 'all' || state.query.trim() !== '';
    resetBtn.style.display = hasFilter ? 'inline-flex' : 'none';

    const activeCollection = state.styleId !== 'all' ? DESIGN_COLLECTIONS[state.styleId] : null;
    resultsMeta.textContent = activeCollection
      ? `Showing ${Math.min(state.limit, matches.length)} of ${matches.length} templates in ${activeCollection.label} — ${activeCollection.description}`
      : `Showing ${Math.min(state.limit, matches.length)} of ${matches.length} templates`;

    if (!matches.length) {
      gallery.appendChild(el('div', { className: 'rs-empty-box', style: { gridColumn: '1 / -1' } }, [
        el('p', { text: t('common.noResults') }),
      ]));
      return;
    }

    matches.slice(0, state.limit).forEach((tpl) => {
      const inst = instantiateTemplate(tpl);
      const collection = DESIGN_COLLECTIONS[tpl.styleId];
      const stageViewport = buildAdaptiveThumbStage(inst, `rsx-t-${tpl.id.replace(/[^a-z0-9]/gi, '')}`);
      stageViewport.style.cursor = 'pointer';
      stageViewport.title = 'Click for full interactive preview';
      stageViewport.addEventListener('click', () => openInteractiveTemplatePreview(tpl, app));

      const metaLine = `${collection?.label || tpl.styleId} · ${tpl.category}${tpl.featured ? ' · Flagship' : ''}`;

      gallery.appendChild(el('div', { className: `rs-gallery-card rs-marketplace-card${tpl.featured ? ' is-flagship' : ''}` }, [
        stageViewport,
        el('div', { className: 'rs-gallery-card-foot' }, [
          el('div', { className: 'rs-card-info' }, [
            el('div', { className: 'rs-card-title', text: tpl.name }),
            el('div', { className: 'rs-card-meta', text: metaLine }),
            el('div', { className: 'rs-card-purpose', text: tpl.purpose || '' }),
          ]),
          el('div', { className: 'rs-card-btns' }, [
            el('button', {
              type: 'button',
              className: 'rs-btn rs-btn-secondary rs-btn-xs',
              text: t('templates.previewTemplate'),
              onClick: () => openInteractiveTemplatePreview(tpl, app),
            }),
            el('button', {
              type: 'button',
              className: 'rs-btn rs-btn-primary rs-btn-xs',
              text: t('templates.useTemplate'),
              onClick: () => {
                app.activeComponent = instantiateTemplate(tpl);
                app.activeComponentIsUnsaved = true;
                app.navigate('studio');
              },
            }),
          ]),
        ]),
      ]));
    });

    if (matches.length > state.limit) {
      loadMoreWrap.appendChild(el('button', {
        type: 'button',
        className: 'rs-btn rs-btn-secondary',
        text: `Load More (${matches.length - state.limit} remaining)`,
        onClick: () => {
          state.limit += 24;
          renderGrid();
        },
      }));
    }
  }

  renderCatTabs();
  renderCollectionStrip();
  renderGrid();
  page.append(filterBar, catBar, collectionWrap, resultsRow, gallery, loadMoreWrap);
  container.appendChild(page);
}

export async function renderMyComponentsView(container, app) {
  const { store } = app;
  let components = await store.getAll('components');
  let query = '';
  let catFilter = 'all';

  container.innerHTML = '';
  const page = el('div', { className: 'rs-page' });

  const importInput = el('input', {
    type: 'file',
    accept: '.json,application/json',
    style: { display: 'none' },
    onChange: async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const parsed = JSON.parse(await file.text());
        if (!parsed || !Array.isArray(parsed.elements)) throw new Error('Invalid component JSON');
        const existing = parsed.id ? await store.get('components', parsed.id) : null;
        if (existing) {
          const ok = await confirmDialog({
            title: 'Duplicate Component ID',
            message: `A component named "${existing.name}" already uses this ID. Import as a new independent copy?`,
            confirmLabel: 'Import as Copy',
          });
          if (!ok) return;
          parsed.id = uid('cmp');
          parsed.name = `${parsed.name || 'Imported Component'} (Copy)`;
        }
        await store.saveComponent(parsed, { createVersion: true, versionNote: 'Imported JSON' });
        showToast('Component imported', 'success');
        components = await store.getAll('components');
        renderList();
      } catch (err) {
        showToast(err.message || 'Import failed', 'error');
      }
      importInput.value = '';
    },
  });

  page.appendChild(el('div', { className: 'rs-page-header' }, [
    el('div', {}, [
      el('h1', { className: 'rs-page-title', text: t('nav.components') }),
      el('p', { className: 'rs-page-subtitle', text: 'Manage, duplicate, version, import, and export your reusable commercial components.' }),
    ]),
    el('div', { className: 'rs-page-actions' }, [
      importInput,
      el('button', {
        type: 'button',
        className: 'rs-btn rs-btn-secondary',
        html: `${iconSvg('upload', 15)}<span>Import JSON</span>`,
        onClick: () => importInput.click(),
      }),
      el('button', {
        type: 'button',
        className: 'rs-btn rs-btn-primary',
        html: `${iconSvg('plus', 15)}<span>${t('overview.createBlank')}</span>`,
        onClick: () => {
          app.activeComponent = createBlankComponent();
          app.activeComponentIsUnsaved = true;
          app.navigate('studio');
        },
      }),
    ]),
  ]));

  const filterBar = el('div', { className: 'rs-filter-toolbar' }, [
    el('input', {
      className: 'rs-input rs-search-input',
      type: 'search',
      placeholder: 'Search saved components...',
      onInput: (e) => { query = e.target.value; renderList(); },
    }),
    el('select', {
      className: 'rs-select',
      style: { maxWidth: '200px' },
      onChange: (e) => { catFilter = e.target.value; renderList(); },
    }, [
      el('option', { value: 'all', text: 'All Categories' }),
      ...TEMPLATE_CATEGORIES.map((c) => el('option', { value: c.id, text: t(c.labelKey) })),
    ]),
  ]);

  const listWrap = el('div');

  function renderList() {
    listWrap.innerHTML = '';
    const q = query.trim().toLowerCase();
    const filtered = components.filter((c) => {
      if (catFilter !== 'all' && c.category !== catFilter) return false;
      if (!q) return true;
      return `${c.name} ${c.category} ${(c.tags || []).join(' ')}`.toLowerCase().includes(q);
    });

    if (!filtered.length) {
      listWrap.appendChild(el('div', { className: 'rs-empty-box' }, [
        el('p', { text: components.length ? t('common.noResults') : t('overview.emptyComponents') }),
      ]));
      return;
    }

    const grid = el('div', { className: 'rs-marketplace-grid' });
    filtered.forEach((cmp) => {
      const stageViewport = buildAdaptiveThumbStage(cmp, `rsx-mc-${cmp.id.slice(-5)}`);
      grid.appendChild(el('div', { className: 'rs-gallery-card rs-marketplace-card' }, [
        stageViewport,
        el('div', { className: 'rs-gallery-card-foot' }, [
          el('div', { className: 'rs-card-info' }, [
            el('div', { className: 'rs-card-title', text: cmp.name }),
            el('div', { className: 'rs-card-meta', text: `${cmp.category} · v${cmp.version || 1} · ${cmp.elements?.length || 0} elements · ${formatDate(cmp.updatedAt, getLocale())}` }),
          ]),
          el('div', { className: 'rs-card-btns' }, [
            el('button', {
              type: 'button',
              className: 'rs-btn rs-btn-primary rs-btn-xs',
              text: t('common.edit'),
              onClick: () => {
                app.activeComponent = deepClone(cmp);
                app.activeComponentIsUnsaved = false;
                app.navigate('studio');
              },
            }),
            el('button', {
              type: 'button',
              className: 'rs-btn rs-btn-secondary rs-btn-xs',
              text: t('common.export'),
              onClick: () => {
                app.exportComponentId = cmp.id;
                app.navigate('export');
              },
            }),
            el('button', {
              type: 'button',
              className: 'rs-btn rs-btn-ghost rs-btn-xs',
              title: t('common.duplicate'),
              html: iconSvg('copy', 13),
              onClick: async () => {
                const dup = deepClone(cmp);
                dup.id = uid('cmp');
                dup.name = `${cmp.name} (Copy)`;
                dup.version = 1;
                await store.saveComponent(dup, { createVersion: true, versionNote: 'Duplicated' });
                showToast('Component duplicated', 'success');
                components = await store.getAll('components');
                renderList();
              },
            }),
            el('button', {
              type: 'button',
              className: 'rs-btn rs-btn-ghost rs-btn-xs',
              title: 'Export JSON',
              html: iconSvg('code', 13),
              onClick: () => downloadText(JSON.stringify(cmp, null, 2), `${cmp.id}.json`, 'application/json'),
            }),
            el('button', {
              type: 'button',
              className: 'rs-btn rs-btn-ghost rs-btn-xs',
              title: t('common.archive'),
              html: iconSvg('archive', 13),
              onClick: async () => {
                await store.archiveRecord('components', cmp.id);
                showToast('Moved to Archive', 'info');
                components = await store.getAll('components');
                renderList();
              },
            }),
          ]),
        ]),
      ]));
    });
    listWrap.appendChild(grid);
  }

  renderList();
  page.append(filterBar, listWrap);
  container.appendChild(page);
}
