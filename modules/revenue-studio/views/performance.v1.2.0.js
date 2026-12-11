/**
 * Revenue Studio — Performance & Commercial Analysis View (v1.0.0)
 * Manual entry + CSV import/export, strict currency grouping, calculated CTR/Conv/EPC/RPM/ROI.
 * Zero simulated analytics or fake live tracking.
 */

import { deepClone, el, uid, formatMoney, formatNumber, formatPercent, parseCsv, toCsv, downloadText } from '../core/utils.v1.2.0.js';
import { iconSvg } from '../core/icons.v1.2.0.js';
import { t, getLocale } from '../core/i18n.v1.2.0.js';
import { openModal, confirmDialog, showToast } from '../components/dialogs.v1.2.0.js';

function field(label, inputEl) {
  return el('label', { className: 'rs-field' }, [el('span', { text: label }), inputEl]);
}

function computeRatios(sum) {
  const impressions = Number(sum.impressions) || 0;
  const clicks = Number(sum.clicks) || 0;
  const conversions = Number(sum.conversions) || 0;
  const revenue = Number(sum.revenue) || 0;
  const commission = Number(sum.commission) || 0;
  const adCost = Number(sum.adCost) || 0;
  const earnings = revenue + commission;
  return {
    ctr: impressions > 0 ? (clicks / impressions) * 100 : null,
    convRate: clicks > 0 ? (conversions / clicks) * 100 : null,
    epc: clicks > 0 ? earnings / clicks : null,
    rpm: impressions > 0 ? (earnings / impressions) * 1000 : null,
    roi: adCost > 0 ? ((earnings - adCost) / adCost) * 100 : null,
  };
}

export async function renderPerformanceView(container, app) {
  const { store } = app;
  let [entries, partners, campaigns, components, websites] = await Promise.all([
    store.getAll('performance'),
    store.getAll('partners'),
    store.getAll('campaigns'),
    store.getAll('components'),
    store.getAll('websites'),
  ]);

  const filters = {
    partnerId: 'all',
    campaignId: 'all',
    componentId: 'all',
    websiteId: 'all',
    dateFrom: '',
    dateTo: '',
  };

  container.innerHTML = '';
  const page = el('div', { className: 'rs-page' });

  const csvInput = el('input', {
    type: 'file',
    accept: '.csv,text/csv',
    style: { display: 'none' },
    onChange: async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const rows = parseCsv(await file.text());
        if (!rows.length) throw new Error('No data rows found in CSV.');
        let count = 0;
        for (const r of rows) {
          await store.put('performance', {
            id: uid('perf'),
            date: r.date || new Date().toISOString().slice(0, 10),
            currency: (r.currency || 'USD').toUpperCase(),
            impressions: Number(r.impressions) || 0,
            clicks: Number(r.clicks) || 0,
            conversions: Number(r.conversions) || 0,
            leads: Number(r.leads) || 0,
            revenue: Number(r.revenue) || 0,
            commission: Number(r.commission) || 0,
            adCost: Number(r.adcost || r.ad_cost || r.cost) || 0,
            partnerName: r.partner || '',
            campaignName: r.campaign || '',
            componentName: r.component || '',
            websiteName: r.website || '',
            notes: r.notes || 'Imported via CSV',
          });
          count++;
        }
        showToast(`Imported ${count} performance record(s)`, 'success');
        entries = await store.getAll('performance');
        renderData();
      } catch (err) {
        showToast(err.message || 'CSV import failed', 'error');
      }
      csvInput.value = '';
    },
  });

  const openEditor = (existing = null) => {
    const draft = existing ? deepClone(existing) : {
      id: uid('perf'),
      date: new Date().toISOString().slice(0, 10),
      currency: 'USD',
      partnerId: '', campaignId: '', componentId: '', websiteId: '',
      impressions: 0, clicks: 0, conversions: 0, leads: 0,
      revenue: 0, commission: 0, adCost: 0, notes: '',
    };

    openModal({
      title: existing ? 'Edit Performance Entry' : t('performance.addRecord'),
      subtitle: 'Enter actual figures from your partner network, newsletter, or advertising reports.',
      body: el('div', { className: 'rs-form-grid-2' }, [
        field('Date *', el('input', { className: 'rs-input', type: 'date', value: draft.date, onInput: (e) => { draft.date = e.target.value; } })),
        field('Currency *', el('input', { className: 'rs-input', value: draft.currency, onInput: (e) => { draft.currency = e.target.value.toUpperCase(); } })),
        field('Partner', el('select', { className: 'rs-select', onChange: (e) => { draft.partnerId = e.target.value; } }, [el('option', { value: '', text: 'None' }), ...partners.map((p) => el('option', { value: p.id, text: p.name, selected: draft.partnerId === p.id }))])),
        field('Campaign', el('select', { className: 'rs-select', onChange: (e) => { draft.campaignId = e.target.value; } }, [el('option', { value: '', text: 'None' }), ...campaigns.map((c) => el('option', { value: c.id, text: c.name, selected: draft.campaignId === c.id }))])),
        field('Component', el('select', { className: 'rs-select', onChange: (e) => { draft.componentId = e.target.value; } }, [el('option', { value: '', text: 'None' }), ...components.map((c) => el('option', { value: c.id, text: c.name, selected: draft.componentId === c.id }))])),
        field('Website', el('select', { className: 'rs-select', onChange: (e) => { draft.websiteId = e.target.value; } }, [el('option', { value: '', text: 'None' }), ...websites.map((w) => el('option', { value: w.id, text: w.name, selected: draft.websiteId === w.id }))])),
        field('Impressions', el('input', { className: 'rs-input', type: 'number', min: 0, value: draft.impressions, onInput: (e) => { draft.impressions = Number(e.target.value) || 0; } })),
        field('Clicks', el('input', { className: 'rs-input', type: 'number', min: 0, value: draft.clicks, onInput: (e) => { draft.clicks = Number(e.target.value) || 0; } })),
        field('Conversions', el('input', { className: 'rs-input', type: 'number', min: 0, value: draft.conversions, onInput: (e) => { draft.conversions = Number(e.target.value) || 0; } })),
        field('Leads', el('input', { className: 'rs-input', type: 'number', min: 0, value: draft.leads, onInput: (e) => { draft.leads = Number(e.target.value) || 0; } })),
        field('Direct Revenue', el('input', { className: 'rs-input', type: 'number', step: '0.01', min: 0, value: draft.revenue, onInput: (e) => { draft.revenue = Number(e.target.value) || 0; } })),
        field('Commission Earned', el('input', { className: 'rs-input', type: 'number', step: '0.01', min: 0, value: draft.commission, onInput: (e) => { draft.commission = Number(e.target.value) || 0; } })),
        field('Advertising Cost', el('input', { className: 'rs-input', type: 'number', step: '0.01', min: 0, value: draft.adCost, onInput: (e) => { draft.adCost = Number(e.target.value) || 0; } })),
        field('Notes', el('input', { className: 'rs-input', value: draft.notes, onInput: (e) => { draft.notes = e.target.value; } })),
      ]),
      wide: true,
      onSave: async () => {
        if (!draft.date) throw new Error('Date is required.');
        await store.put('performance', draft);
        showToast('Performance entry saved', 'success');
        entries = await store.getAll('performance');
        renderData();
      },
    });
  };

  page.appendChild(el('div', { className: 'rs-page-header' }, [
    el('div', {}, [
      el('h1', { className: 'rs-page-title', text: t('performance.title') }),
      el('p', { className: 'rs-page-subtitle', text: t('performance.subtitle') }),
    ]),
    el('div', { className: 'rs-page-actions' }, [
      csvInput,
      el('button', { type: 'button', className: 'rs-btn rs-btn-secondary', html: `${iconSvg('upload', 15)}<span>${t('performance.importCsv')}</span>`, onClick: () => csvInput.click() }),
      el('button', {
        type: 'button',
        className: 'rs-btn rs-btn-secondary',
        html: `${iconSvg('download', 15)}<span>${t('performance.exportCsv')}</span>`,
        onClick: () => {
          const headers = ['date', 'currency', 'impressions', 'clicks', 'conversions', 'leads', 'revenue', 'commission', 'adCost', 'notes'];
          downloadText(toCsv(headers, entries), 'revenue-studio-performance.csv', 'text/csv;charset=utf-8');
        },
      }),
      el('button', { type: 'button', className: 'rs-btn rs-btn-primary', html: `${iconSvg('plus', 15)}<span>${t('performance.addRecord')}</span>`, onClick: () => openEditor() }),
    ]),
  ]));

  page.appendChild(el('div', { className: 'rs-notice-bar' }, [
    el('span', { text: t('performance.honestNotice') }),
  ]));

  const filterBar = el('div', { className: 'rs-filter-toolbar' }, [
    el('select', { className: 'rs-select', onChange: (e) => { filters.partnerId = e.target.value; renderData(); } }, [
      el('option', { value: 'all', text: 'All Partners' }), ...partners.map((p) => el('option', { value: p.id, text: p.name })),
    ]),
    el('select', { className: 'rs-select', onChange: (e) => { filters.campaignId = e.target.value; renderData(); } }, [
      el('option', { value: 'all', text: 'All Campaigns' }), ...campaigns.map((c) => el('option', { value: c.id, text: c.name })),
    ]),
    el('select', { className: 'rs-select', onChange: (e) => { filters.componentId = e.target.value; renderData(); } }, [
      el('option', { value: 'all', text: 'All Components' }), ...components.map((c) => el('option', { value: c.id, text: c.name })),
    ]),
    el('select', { className: 'rs-select', onChange: (e) => { filters.websiteId = e.target.value; renderData(); } }, [
      el('option', { value: 'all', text: 'All Websites' }), ...websites.map((w) => el('option', { value: w.id, text: w.name })),
    ]),
    el('input', { className: 'rs-input', type: 'date', title: 'From date', onChange: (e) => { filters.dateFrom = e.target.value; renderData(); } }),
    el('input', { className: 'rs-input', type: 'date', title: 'To date', onChange: (e) => { filters.dateTo = e.target.value; renderData(); } }),
  ]);

  const dataHost = el('div');

  function renderData() {
    dataHost.innerHTML = '';
    const filtered = entries.filter((e) => {
      if (filters.partnerId !== 'all' && e.partnerId !== filters.partnerId) return false;
      if (filters.campaignId !== 'all' && e.campaignId !== filters.campaignId) return false;
      if (filters.componentId !== 'all' && e.componentId !== filters.componentId) return false;
      if (filters.websiteId !== 'all' && e.websiteId !== filters.websiteId) return false;
      if (filters.dateFrom && e.date < filters.dateFrom) return false;
      if (filters.dateTo && e.date > filters.dateTo) return false;
      return true;
    });

    if (!filtered.length) {
      dataHost.appendChild(el('div', { className: 'rs-empty-box' }, [
        el('p', { text: entries.length ? t('common.noResults') : t('performance.emptyState') }),
        !entries.length ? el('button', { type: 'button', className: 'rs-btn rs-btn-primary rs-btn-sm', text: t('performance.addRecord'), onClick: () => openEditor() }) : null,
      ]));
      return;
    }

    // Group strictly by currency so different currencies are never erroneously summed together
    const byCurrency = new Map();
    for (const row of filtered) {
      const cur = (row.currency || 'USD').toUpperCase();
      if (!byCurrency.has(cur)) {
        byCurrency.set(cur, { currency: cur, impressions: 0, clicks: 0, conversions: 0, leads: 0, revenue: 0, commission: 0, adCost: 0 });
      }
      const acc = byCurrency.get(cur);
      acc.impressions += Number(row.impressions) || 0;
      acc.clicks += Number(row.clicks) || 0;
      acc.conversions += Number(row.conversions) || 0;
      acc.leads += Number(row.leads) || 0;
      acc.revenue += Number(row.revenue) || 0;
      acc.commission += Number(row.commission) || 0;
      acc.adCost += Number(row.adCost) || 0;
    }

    const loc = getLocale();
    for (const group of byCurrency.values()) {
      const r = computeRatios(group);
      dataHost.appendChild(el('div', { className: 'rs-currency-block' }, [
        el('div', { className: 'rs-section-title', text: `Summary — ${group.currency}` }),
        el('div', { className: 'rs-kpi-strip' }, [
          ['Impressions', formatNumber(group.impressions, loc)],
          ['Clicks / CTR', `${formatNumber(group.clicks, loc)} (${r.ctr !== null ? formatPercent(r.ctr) : '—'})`],
          ['Conversions / Rate', `${formatNumber(group.conversions, loc)} (${r.convRate !== null ? formatPercent(r.convRate) : '—'})`],
          ['Leads', formatNumber(group.leads, loc)],
          ['Revenue + Commission', formatMoney(group.revenue + group.commission, group.currency, loc)],
          ['Ad Cost / ROI', `${formatMoney(group.adCost, group.currency, loc)} (${r.roi !== null ? formatPercent(r.roi, 1) : '—'})`],
          ['EPC', r.epc !== null ? formatMoney(r.epc, group.currency, loc) : '—'],
          ['RPM', r.rpm !== null ? formatMoney(r.rpm, group.currency, loc) : '—'],
        ].map(([lbl, val]) => el('div', { className: 'rs-kpi-cell is-static' }, [
          el('span', { className: 'rs-kpi-label', text: lbl }),
          el('span', { className: 'rs-kpi-value rs-num', text: val }),
        ]))),
      ]));
    }

    const tbl = el('table', { className: 'rs-table' }, [
      el('thead', {}, [el('tr', {}, [
        el('th', { text: 'Date' }),
        el('th', { text: 'Scope' }),
        el('th', { text: 'Impr. / Clicks' }),
        el('th', { text: 'Conv. / Leads' }),
        el('th', { text: 'Rev. / Comm.' }),
        el('th', { text: 'Ad Cost' }),
        el('th', { text: 'CTR / ROI' }),
        el('th', { text: t('common.actions') }),
      ])]),
      el('tbody', {}, filtered.map((row) => {
        const r = computeRatios(row);
        const scopeBits = [
          partners.find((p) => p.id === row.partnerId)?.name || row.partnerName,
          campaigns.find((c) => c.id === row.campaignId)?.name || row.campaignName,
          components.find((c) => c.id === row.componentId)?.name || row.componentName,
          websites.find((w) => w.id === row.websiteId)?.name || row.websiteName,
        ].filter(Boolean);
        return el('tr', {}, [
          el('td', { className: 'rs-num', text: row.date }),
          el('td', { className: 'rs-cell-sub', text: scopeBits.join(' · ') || row.notes || 'General' }),
          el('td', { className: 'rs-num', text: `${formatNumber(row.impressions, loc)} / ${formatNumber(row.clicks, loc)}` }),
          el('td', { className: 'rs-num', text: `${formatNumber(row.conversions, loc)} / ${formatNumber(row.leads, loc)}` }),
          el('td', { className: 'rs-num', text: `${formatMoney(row.revenue, row.currency, loc)} + ${formatMoney(row.commission, row.currency, loc)}` }),
          el('td', { className: 'rs-num', text: formatMoney(row.adCost, row.currency, loc) }),
          el('td', { className: 'rs-num', text: `${r.ctr !== null ? formatPercent(r.ctr, 1) : '—'} · ${r.roi !== null ? formatPercent(r.roi, 0) : '—'}` }),
          el('td', {}, [el('div', { className: 'rs-row-actions' }, [
            el('button', { type: 'button', className: 'rs-btn rs-btn-secondary rs-btn-xs', text: t('common.edit'), onClick: () => openEditor(row) }),
            el('button', {
              type: 'button',
              className: 'rs-btn rs-btn-ghost rs-btn-xs',
              text: t('common.delete'),
              onClick: async () => {
                const ok = await confirmDialog({ title: 'Delete Performance Entry', message: 'Remove this performance row permanently?', confirmLabel: 'Delete', danger: true });
                if (!ok) return;
                await store.remove('performance', row.id);
                entries = await store.getAll('performance');
                renderData();
              },
            }),
          ])]),
        ]);
      })),
    ]);
    dataHost.appendChild(el('div', { className: 'rs-table-wrap', style: { marginTop: '16px' } }, [tbl]));
  }

  renderData();
  page.append(filterBar, dataHost);
  container.appendChild(page);
}
