/**
 * Revenue Studio — Campaigns, Websites & Projects, and Placements Views (v1.0.0)
 * Tracks manual publication status and versions without pretending to auto-publish to external sites.
 */

import { deepClone, el, uid, formatDate } from '../core/utils.v1.2.0.js';
import { iconSvg } from '../core/icons.v1.2.0.js';
import { t, getLocale } from '../core/i18n.v1.2.0.js';
import { openModal, showToast } from '../components/dialogs.v1.2.0.js';

const PLACEMENT_SLOTS = [
  'Homepage', 'Sidebar', 'Article', 'Footer', 'Search results',
  'Product page', 'Category page', 'Directory listing', 'Newsletter', 'Social media', 'Custom placement',
];

function field(label, inputEl) {
  return el('label', { className: 'rs-field' }, [el('span', { text: label }), inputEl]);
}

export async function renderCampaignsView(container, app) {
  const { store } = app;
  let [campaigns, components, websites, offers] = await Promise.all([
    store.getAll('campaigns'), store.getAll('components'), store.getAll('websites'), store.getAll('offers'),
  ]);

  container.innerHTML = '';
  const page = el('div', { className: 'rs-page' });

  const openEditor = (existing = null) => {
    const draft = existing ? deepClone(existing) : {
      id: uid('cmpg'), name: '', goal: '', status: 'Planning', startDate: '', endDate: '',
      componentIds: [], websiteIds: [], offerIds: [], notes: '',
    };

    const multiCheck = (items, selectedIds, labelFn) => el('div', { className: 'rs-check-list' }, items.length
      ? items.map((it) => el('label', { className: 'rs-checkbox' }, [
          el('input', {
            type: 'checkbox',
            checked: selectedIds.includes(it.id),
            onChange: (e) => {
              if (e.target.checked && !selectedIds.includes(it.id)) selectedIds.push(it.id);
              if (!e.target.checked) {
                const idx = selectedIds.indexOf(it.id);
                if (idx >= 0) selectedIds.splice(idx, 1);
              }
            },
          }),
          el('span', { text: labelFn(it) }),
        ]))
      : [el('span', { className: 'rs-hint-text', text: 'No records available yet.' })]);

    openModal({
      title: existing ? 'Edit Campaign' : 'Create Campaign',
      body: el('div', { className: 'rs-field-stack' }, [
        el('div', { className: 'rs-form-grid-2' }, [
          field('Campaign Name *', el('input', { className: 'rs-input', value: draft.name, onInput: (e) => { draft.name = e.target.value; } })),
          field('Status', el('select', { className: 'rs-select', onChange: (e) => { draft.status = e.target.value; } }, ['Planning', 'Active', 'Paused', 'Completed'].map((s) => el('option', { value: s, text: s, selected: draft.status === s })))),
          field('Start Date', el('input', { className: 'rs-input', type: 'date', value: draft.startDate, onInput: (e) => { draft.startDate = e.target.value; } })),
          field('End Date', el('input', { className: 'rs-input', type: 'date', value: draft.endDate, onInput: (e) => { draft.endDate = e.target.value; } })),
        ]),
        field('Objective / Notes', el('textarea', { className: 'rs-textarea', rows: 2, value: draft.notes, onInput: (e) => { draft.notes = e.target.value; } })),
        el('div', { className: 'rs-form-grid-3' }, [
          el('div', { className: 'rs-field' }, [el('span', { text: 'Components' }), multiCheck(components, draft.componentIds, (x) => x.name)]),
          el('div', { className: 'rs-field' }, [el('span', { text: 'Websites' }), multiCheck(websites, draft.websiteIds, (x) => x.name)]),
          el('div', { className: 'rs-field' }, [el('span', { text: 'Offers' }), multiCheck(offers, draft.offerIds, (x) => x.title)]),
        ]),
      ]),
      wide: true,
      onSave: async () => {
        if (!draft.name.trim()) throw new Error('Campaign name is required.');
        await store.put('campaigns', draft);
        showToast('Campaign saved', 'success');
        campaigns = await store.getAll('campaigns');
        renderList();
      },
    });
  };

  page.appendChild(el('div', { className: 'rs-page-header' }, [
    el('div', {}, [
      el('h1', { className: 'rs-page-title', text: t('nav.campaigns') }),
      el('p', { className: 'rs-page-subtitle', text: 'Group commercial components, offers, and websites into coordinated monetization campaigns.' }),
    ]),
    el('div', { className: 'rs-page-actions' }, [
      el('button', { type: 'button', className: 'rs-btn rs-btn-primary', html: `${iconSvg('plus', 15)}<span>New Campaign</span>`, onClick: () => openEditor() }),
    ]),
  ]));

  const host = el('div');
  function renderList() {
    host.innerHTML = '';
    if (!campaigns.length) {
      host.appendChild(el('div', { className: 'rs-empty-box' }, [
        el('p', { text: 'No campaigns created yet. Organize seasonal promotions or partner rollouts here.' }),
        el('button', { type: 'button', className: 'rs-btn rs-btn-primary rs-btn-sm', text: 'New Campaign', onClick: () => openEditor() }),
      ]));
      return;
    }
    const tbl = el('table', { className: 'rs-table' }, [
      el('thead', {}, [el('tr', {}, [
        el('th', { text: 'Campaign' }), el('th', { text: 'Status' }), el('th', { text: 'Window' }), el('th', { text: 'Scope' }), el('th', { text: t('common.actions') }),
      ])]),
      el('tbody', {}, campaigns.map((c) => el('tr', {}, [
        el('td', {}, [el('div', { className: 'rs-cell-main', text: c.name }), el('div', { className: 'rs-cell-sub', text: c.notes || '—' })]),
        el('td', { text: c.status }),
        el('td', { className: 'rs-num', text: [c.startDate, c.endDate].filter(Boolean).join(' → ') || 'Ongoing' }),
        el('td', { className: 'rs-cell-sub', text: `${(c.componentIds || []).length} components · ${(c.websiteIds || []).length} sites · ${(c.offerIds || []).length} offers` }),
        el('td', {}, [el('div', { className: 'rs-row-actions' }, [
          el('button', { type: 'button', className: 'rs-btn rs-btn-secondary rs-btn-xs', text: t('common.edit'), onClick: () => openEditor(c) }),
          el('button', { type: 'button', className: 'rs-btn rs-btn-ghost rs-btn-xs', text: t('common.archive'), onClick: async () => { await store.archiveRecord('campaigns', c.id); campaigns = await store.getAll('campaigns'); renderList(); } }),
        ])]),
      ]))),
    ]);
    host.appendChild(el('div', { className: 'rs-table-wrap' }, [tbl]));
  }

  renderList();
  page.appendChild(host);
  container.appendChild(page);
}

export async function renderWebsitesView(container, app) {
  const { store } = app;
  let [websites, brands, components] = await Promise.all([
    store.getAll('websites'), store.getAll('brandPresets'), store.getAll('components'),
  ]);

  container.innerHTML = '';
  const page = el('div', { className: 'rs-page' });

  const openEditor = (existing = null) => {
    const draft = existing ? deepClone(existing) : {
      id: uid('web'), name: '', url: '', category: '', audience: '', language: 'en', brandPresetId: '', componentIds: [], notes: '',
    };

    const compChecks = el('div', { className: 'rs-check-list' }, components.length
      ? components.map((c) => el('label', { className: 'rs-checkbox' }, [
          el('input', {
            type: 'checkbox',
            checked: (draft.componentIds || []).includes(c.id),
            onChange: (e) => {
              draft.componentIds = draft.componentIds || [];
              if (e.target.checked && !draft.componentIds.includes(c.id)) draft.componentIds.push(c.id);
              if (!e.target.checked) draft.componentIds = draft.componentIds.filter((x) => x !== c.id);
            },
          }),
          el('span', { text: c.name }),
        ]))
      : [el('span', { className: 'rs-hint-text', text: 'No saved components yet.' })]);

    openModal({
      title: existing ? 'Edit Website / Project' : 'Add Website or Project',
      body: el('div', { className: 'rs-field-stack' }, [
        el('div', { className: 'rs-form-grid-2' }, [
          field('Website / Project Name *', el('input', { className: 'rs-input', value: draft.name, onInput: (e) => { draft.name = e.target.value; } })),
          field('URL', el('input', { className: 'rs-input', type: 'url', placeholder: 'https://...', value: draft.url, onInput: (e) => { draft.url = e.target.value; } })),
          field('Category / Industry', el('input', { className: 'rs-input', value: draft.category, onInput: (e) => { draft.category = e.target.value; } })),
          field('Target Audience', el('input', { className: 'rs-input', value: draft.audience, onInput: (e) => { draft.audience = e.target.value; } })),
          field('Primary Language', el('input', { className: 'rs-input', value: draft.language, onInput: (e) => { draft.language = e.target.value; } })),
          field('Default Brand Preset', el('select', { className: 'rs-select', onChange: (e) => { draft.brandPresetId = e.target.value; } }, [el('option', { value: '', text: 'None' }), ...brands.map((b) => el('option', { value: b.id, text: b.name, selected: draft.brandPresetId === b.id }))])),
        ]),
        field('Notes', el('textarea', { className: 'rs-textarea', rows: 2, value: draft.notes, onInput: (e) => { draft.notes = e.target.value; } })),
        el('div', { className: 'rs-field' }, [el('span', { text: 'Assigned Components' }), compChecks]),
      ]),
      wide: true,
      onSave: async () => {
        if (!draft.name.trim()) throw new Error('Website name is required.');
        await store.put('websites', draft);
        showToast('Website record saved', 'success');
        websites = await store.getAll('websites');
        renderList();
      },
    });
  };

  page.appendChild(el('div', { className: 'rs-page-header' }, [
    el('div', {}, [
      el('h1', { className: 'rs-page-title', text: t('nav.websites') }),
      el('p', { className: 'rs-page-subtitle', text: 'Register unlimited websites, newsletters, apps, or directories where your components are deployed.' }),
    ]),
    el('div', { className: 'rs-page-actions' }, [
      el('button', { type: 'button', className: 'rs-btn rs-btn-primary', html: `${iconSvg('plus', 15)}<span>Add Website / Project</span>`, onClick: () => openEditor() }),
    ]),
  ]));

  const host = el('div');
  function renderList() {
    host.innerHTML = '';
    if (!websites.length) {
      host.appendChild(el('div', { className: 'rs-empty-box' }, [
        el('p', { text: 'No websites or projects recorded yet.' }),
        el('button', { type: 'button', className: 'rs-btn rs-btn-primary rs-btn-sm', text: 'Add Website / Project', onClick: () => openEditor() }),
      ]));
      return;
    }
    const tbl = el('table', { className: 'rs-table' }, [
      el('thead', {}, [el('tr', {}, [
        el('th', { text: 'Website / Project' }), el('th', { text: 'Category & Audience' }), el('th', { text: 'Brand Preset' }), el('th', { text: 'Assigned' }), el('th', { text: t('common.actions') }),
      ])]),
      el('tbody', {}, websites.map((w) => {
        const bp = brands.find((b) => b.id === w.brandPresetId);
        return el('tr', {}, [
          el('td', {}, [el('div', { className: 'rs-cell-main', text: w.name }), el('div', { className: 'rs-cell-sub rs-mono', text: w.url || '—' })]),
          el('td', { className: 'rs-cell-sub', text: [w.category, w.audience, w.language].filter(Boolean).join(' · ') || '—' }),
          el('td', { text: bp ? bp.name : '—' }),
          el('td', { className: 'rs-num', text: `${(w.componentIds || []).length} components` }),
          el('td', {}, [el('div', { className: 'rs-row-actions' }, [
            el('button', { type: 'button', className: 'rs-btn rs-btn-secondary rs-btn-xs', text: t('common.edit'), onClick: () => openEditor(w) }),
            el('button', { type: 'button', className: 'rs-btn rs-btn-ghost rs-btn-xs', text: t('common.archive'), onClick: async () => { await store.archiveRecord('websites', w.id); websites = await store.getAll('websites'); renderList(); } }),
          ])]),
        ]);
      })),
    ]);
    host.appendChild(el('div', { className: 'rs-table-wrap' }, [tbl]));
  }

  renderList();
  page.appendChild(host);
  container.appendChild(page);
}

export async function renderPlacementsView(container, app) {
  const { store } = app;
  let [placements, websites, components] = await Promise.all([
    store.getAll('placements'), store.getAll('websites'), store.getAll('components'),
  ]);

  container.innerHTML = '';
  const page = el('div', { className: 'rs-page' });

  const openEditor = (existing = null) => {
    const draft = existing ? deepClone(existing) : {
      id: uid('plc'), name: '', websiteId: '', componentId: '', slot: 'Article',
      pagePath: '', publishedVersion: '', publicationStatus: 'Planned', lastExportedDate: '', notes: '',
    };

    openModal({
      title: existing ? 'Edit Placement' : 'Record Component Placement',
      subtitle: 'Manually track where exported components are placed and which version is currently live. Revenue Studio does not automatically publish to external websites.',
      body: el('div', { className: 'rs-form-grid-2' }, [
        field('Placement Label *', el('input', { className: 'rs-input', placeholder: 'e.g. Blog Sidebar Top', value: draft.name, onInput: (e) => { draft.name = e.target.value; } })),
        field('Slot Type', el('select', { className: 'rs-select', onChange: (e) => { draft.slot = e.target.value; } }, PLACEMENT_SLOTS.map((s) => el('option', { value: s, text: s, selected: draft.slot === s })))),
        field('Website / Channel', el('select', { className: 'rs-select', onChange: (e) => { draft.websiteId = e.target.value; } }, [el('option', { value: '', text: 'Select website...' }), ...websites.map((w) => el('option', { value: w.id, text: w.name, selected: draft.websiteId === w.id }))])),
        field('Component', el('select', {
          className: 'rs-select',
          onChange: (e) => {
            draft.componentId = e.target.value;
            const c = components.find((x) => x.id === e.target.value);
            if (c && !draft.publishedVersion) draft.publishedVersion = String(c.version || 1);
          },
        }, [el('option', { value: '', text: 'Select component...' }), ...components.map((c) => el('option', { value: c.id, text: `${c.name} (v${c.version || 1})`, selected: draft.componentId === c.id }))])),
        field('Manual Publication Status', el('select', { className: 'rs-select', onChange: (e) => { draft.publicationStatus = e.target.value; } }, ['Planned', 'Exported — Pending Deploy', 'Manually Published', 'Needs Re-export', 'Removed'].map((s) => el('option', { value: s, text: s, selected: draft.publicationStatus === s })))),
        field('Deployed Component Version', el('input', { className: 'rs-input', placeholder: 'e.g. 1', value: draft.publishedVersion, onInput: (e) => { draft.publishedVersion = e.target.value; } })),
        field('Page URL / Location Note', el('input', { className: 'rs-input', placeholder: '/guides/best-tools', value: draft.pagePath, onInput: (e) => { draft.pagePath = e.target.value; } })),
        field('Date Exported / Updated', el('input', { className: 'rs-input', type: 'date', value: draft.lastExportedDate, onInput: (e) => { draft.lastExportedDate = e.target.value; } })),
      ]),
      wide: true,
      onSave: async () => {
        if (!draft.name.trim()) throw new Error('Placement label is required.');
        await store.put('placements', draft);
        showToast('Placement saved', 'success');
        placements = await store.getAll('placements');
        renderList();
      },
    });
  };

  page.appendChild(el('div', { className: 'rs-page-header' }, [
    el('div', {}, [
      el('h1', { className: 'rs-page-title', text: t('nav.placements') }),
      el('p', { className: 'rs-page-subtitle', text: 'Track where each exported component appears and spot when a newer Studio version requires manual re-export.' }),
    ]),
    el('div', { className: 'rs-page-actions' }, [
      el('button', { type: 'button', className: 'rs-btn rs-btn-primary', html: `${iconSvg('plus', 15)}<span>Record Placement</span>`, onClick: () => openEditor() }),
    ]),
  ]));

  const host = el('div');
  function renderList() {
    host.innerHTML = '';
    if (!placements.length) {
      host.appendChild(el('div', { className: 'rs-empty-box' }, [
        el('p', { text: 'No placements logged yet. Record where exported components are published so you always know which sites need re-exporting.' }),
        el('button', { type: 'button', className: 'rs-btn rs-btn-primary rs-btn-sm', text: 'Record Placement', onClick: () => openEditor() }),
      ]));
      return;
    }
    const tbl = el('table', { className: 'rs-table' }, [
      el('thead', {}, [el('tr', {}, [
        el('th', { text: 'Placement' }), el('th', { text: 'Website & Slot' }), el('th', { text: 'Component Version' }), el('th', { text: 'Manual Status' }), el('th', { text: t('common.actions') }),
      ])]),
      el('tbody', {}, placements.map((p) => {
        const site = websites.find((w) => w.id === p.websiteId);
        const cmp = components.find((c) => c.id === p.componentId);
        const isOutdated = cmp && p.publishedVersion && Number(p.publishedVersion) < Number(cmp.version || 1);
        return el('tr', {}, [
          el('td', {}, [el('div', { className: 'rs-cell-main', text: p.name }), el('div', { className: 'rs-cell-sub rs-mono', text: p.pagePath || '—' })]),
          el('td', {}, [el('div', { text: site ? site.name : 'Unassigned' }), el('div', { className: 'rs-cell-sub', text: p.slot })]),
          el('td', {}, [
            el('div', { text: cmp ? cmp.name : '—' }),
            el('div', { className: `rs-cell-sub${isOutdated ? ' is-warn' : ''}`, text: isOutdated ? `Live v${p.publishedVersion} · Studio v${cmp.version} (re-export needed)` : `v${p.publishedVersion || '—'}` }),
          ]),
          el('td', { text: p.publicationStatus }),
          el('td', {}, [el('div', { className: 'rs-row-actions' }, [
            el('button', { type: 'button', className: 'rs-btn rs-btn-secondary rs-btn-xs', text: t('common.edit'), onClick: () => openEditor(p) }),
            el('button', { type: 'button', className: 'rs-btn rs-btn-ghost rs-btn-xs', text: t('common.archive'), onClick: async () => { await store.archiveRecord('placements', p.id); placements = await store.getAll('placements'); renderList(); } }),
          ])]),
        ]);
      })),
    ]);
    host.appendChild(el('div', { className: 'rs-table-wrap' }, [tbl]));
  }

  renderList();
  page.appendChild(host);
  container.appendChild(page);
}
