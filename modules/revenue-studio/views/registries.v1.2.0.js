/**
 * Revenue Studio — Commercial Registries Views (v1.0.0)
 * Partner Programs, Products & Services, Offers & Deals, Link Manager, Collections.
 * Zero fabricated active partnerships, ratings, or discounts.
 */

import { deepClone, el, uid, formatDate, sanitizeUrl, buildLinkWithUtm, copyToClipboard } from '../core/utils.v1.2.0.js';
import { iconSvg } from '../core/icons.v1.2.0.js';
import { t, getLocale } from '../core/i18n.v1.2.0.js';
import { openModal, showToast } from '../components/dialogs.v1.2.0.js';

const COMMISSION_MODELS = ['CPA', 'CPL', 'CPC', 'Revenue share', 'Recurring commission', 'Fixed sponsorship', 'Hybrid', 'Custom'];
const APPROVAL_STATUSES = ['Not applied', 'Pending', 'Approved', 'Paused', 'Declined'];
const LINK_TYPES = ['Affiliate', 'Referral', 'Standard', 'Deep link', 'Product', 'Landing page', 'Campaign'];

function field(label, inputEl) {
  return el('label', { className: 'rs-field' }, [el('span', { text: label }), inputEl]);
}

function evaluatePartnerOpportunity(p) {
  const signals = [];
  if (p.commissionModel === 'Recurring commission') signals.push('Recurring model entered');
  if (Number(p.cookieDuration) >= 30) signals.push(`${p.cookieDuration}-day cookie window`);
  if (Number(p.commissionPercentage) > 0) signals.push(`${p.commissionPercentage}% rate`);
  if (Number(p.commissionAmount) > 0) signals.push(`${p.commissionAmount} ${p.currency || ''}`.trim());
  if (p.approvalStatus === 'Approved') signals.push('Approved');
  if (!signals.length) return 'Enter commission & cookie terms to evaluate';
  return signals.join(' · ');
}

export async function renderPartnersView(container, app) {
  const { store } = app;
  let records = await store.getAll('partners');
  let query = '';
  let favOnly = false;
  let statusFilter = 'all';

  container.innerHTML = '';
  const page = el('div', { className: 'rs-page' });

  const openEditor = (existing = null) => {
    const draft = existing ? deepClone(existing) : {
      id: uid('prt'),
      name: '', website: '', logoUrl: '', programUrl: '', network: '',
      applicationUrl: '', dashboardUrl: '', contactInfo: '', categories: '',
      regions: '', languages: '', approvalStatus: 'Not applied', affiliateLinks: '',
      trackingId: '', commissionModel: 'Revenue share', commissionAmount: '',
      commissionPercentage: '', currency: 'USD', recurringTerms: '', cookieDuration: '',
      paymentThreshold: '', paymentSchedule: '', restrictions: '', trafficSources: '',
      lastVerified: '', termsUrl: '', notes: '', favorite: false,
    };

    const form = el('div', { className: 'rs-form-grid-2' }, [
      field('Partner Name *', el('input', { className: 'rs-input', value: draft.name, onInput: (e) => { draft.name = e.target.value; } })),
      field('Affiliate Network', el('input', { className: 'rs-input', placeholder: 'Direct, Impact, PartnerStack...', value: draft.network, onInput: (e) => { draft.network = e.target.value; } })),
      field('Partner Website', el('input', { className: 'rs-input', type: 'url', value: draft.website, onInput: (e) => { draft.website = e.target.value; } })),
      field('Program Info URL', el('input', { className: 'rs-input', type: 'url', value: draft.programUrl, onInput: (e) => { draft.programUrl = e.target.value; } })),
      field('Application URL', el('input', { className: 'rs-input', type: 'url', value: draft.applicationUrl, onInput: (e) => { draft.applicationUrl = e.target.value; } })),
      field('Account Dashboard URL', el('input', { className: 'rs-input', type: 'url', value: draft.dashboardUrl, onInput: (e) => { draft.dashboardUrl = e.target.value; } })),
      field('Approval Status', el('select', { className: 'rs-select', onChange: (e) => { draft.approvalStatus = e.target.value; } }, APPROVAL_STATUSES.map((s) => el('option', { value: s, text: s, selected: draft.approvalStatus === s })))),
      field('Commission Model', el('select', { className: 'rs-select', onChange: (e) => { draft.commissionModel = e.target.value; } }, COMMISSION_MODELS.map((m) => el('option', { value: m, text: m, selected: draft.commissionModel === m })))),
      field('Commission Amount', el('input', { className: 'rs-input', type: 'number', step: '0.01', value: draft.commissionAmount, onInput: (e) => { draft.commissionAmount = e.target.value; } })),
      field('Commission Percentage (%)', el('input', { className: 'rs-input', type: 'number', step: '0.1', value: draft.commissionPercentage, onInput: (e) => { draft.commissionPercentage = e.target.value; } })),
      field('Currency', el('input', { className: 'rs-input', value: draft.currency, onInput: (e) => { draft.currency = e.target.value.toUpperCase(); } })),
      field('Cookie Duration (days)', el('input', { className: 'rs-input', type: 'number', value: draft.cookieDuration, onInput: (e) => { draft.cookieDuration = e.target.value; } })),
      field('Recurring Commission Terms', el('input', { className: 'rs-input', value: draft.recurringTerms, onInput: (e) => { draft.recurringTerms = e.target.value; } })),
      field('Tracking Identifier', el('input', { className: 'rs-input', value: draft.trackingId, onInput: (e) => { draft.trackingId = e.target.value; } })),
      field('Payment Threshold', el('input', { className: 'rs-input', value: draft.paymentThreshold, onInput: (e) => { draft.paymentThreshold = e.target.value; } })),
      field('Payment Schedule', el('input', { className: 'rs-input', placeholder: 'Net-30, Monthly...', value: draft.paymentSchedule, onInput: (e) => { draft.paymentSchedule = e.target.value; } })),
      field('Categories', el('input', { className: 'rs-input', value: draft.categories, onInput: (e) => { draft.categories = e.target.value; } })),
      field('Countries / Regions', el('input', { className: 'rs-input', value: draft.regions, onInput: (e) => { draft.regions = e.target.value; } })),
      field('Supported Languages', el('input', { className: 'rs-input', value: draft.languages, onInput: (e) => { draft.languages = e.target.value; } })),
      field('Contact Information', el('input', { className: 'rs-input', value: draft.contactInfo, onInput: (e) => { draft.contactInfo = e.target.value; } })),
      field('Permitted Traffic Sources', el('input', { className: 'rs-input', placeholder: 'Content, Newsletter, Social...', value: draft.trafficSources, onInput: (e) => { draft.trafficSources = e.target.value; } })),
      field('Promotional Restrictions', el('input', { className: 'rs-input', placeholder: 'No brand bidding, etc.', value: draft.restrictions, onInput: (e) => { draft.restrictions = e.target.value; } })),
      field('Program Terms URL', el('input', { className: 'rs-input', type: 'url', value: draft.termsUrl, onInput: (e) => { draft.termsUrl = e.target.value; } })),
      field('Last Manual Verification Date', el('input', { className: 'rs-input', type: 'date', value: draft.lastVerified, onInput: (e) => { draft.lastVerified = e.target.value; } })),
      field('Logo URL (optional)', el('input', { className: 'rs-input', type: 'url', value: draft.logoUrl, onInput: (e) => { draft.logoUrl = e.target.value; } })),
      field('Notes', el('textarea', { className: 'rs-textarea', rows: 2, value: draft.notes, onInput: (e) => { draft.notes = e.target.value; } })),
    ]);

    openModal({
      title: existing ? 'Edit Partner Program' : 'Add Partner Program',
      subtitle: 'Record verified terms manually. Revenue Studio never fabricates commission rates or approval status.',
      body: form,
      wide: true,
      onSave: async () => {
        if (!draft.name.trim()) throw new Error('Partner name is required.');
        await store.put('partners', draft);
        showToast('Partner program saved', 'success');
        records = await store.getAll('partners');
        renderTable();
      },
    });
  };

  page.appendChild(el('div', { className: 'rs-page-header' }, [
    el('div', {}, [
      el('h1', { className: 'rs-page-title', text: t('nav.partners') }),
      el('p', { className: 'rs-page-subtitle', text: 'Track partner networks, commission models, restrictions, and approval status based solely on your verified records.' }),
    ]),
    el('div', { className: 'rs-page-actions' }, [
      el('button', { type: 'button', className: 'rs-btn rs-btn-primary', html: `${iconSvg('plus', 15)}<span>Add Partner Program</span>`, onClick: () => openEditor() }),
    ]),
  ]));

  const filterBar = el('div', { className: 'rs-filter-toolbar' }, [
    el('input', { className: 'rs-input rs-search-input', type: 'search', placeholder: 'Search partner, network, category, region...', onInput: (e) => { query = e.target.value; renderTable(); } }),
    el('select', { className: 'rs-select', style: { maxWidth: '180px' }, onChange: (e) => { statusFilter = e.target.value; renderTable(); } }, [
      el('option', { value: 'all', text: 'All Statuses' }),
      ...APPROVAL_STATUSES.map((s) => el('option', { value: s, text: s })),
    ]),
    el('label', { className: 'rs-checkbox' }, [
      el('input', { type: 'checkbox', onChange: (e) => { favOnly = e.target.checked; renderTable(); } }),
      el('span', { text: t('common.favoritesOnly') }),
    ]),
  ]);

  const tableHost = el('div');

  function renderTable() {
    tableHost.innerHTML = '';
    const q = query.trim().toLowerCase();
    const list = records.filter((r) => {
      if (favOnly && !r.favorite) return false;
      if (statusFilter !== 'all' && r.approvalStatus !== statusFilter) return false;
      if (!q) return true;
      return `${r.name} ${r.network} ${r.categories} ${r.regions} ${r.commissionModel}`.toLowerCase().includes(q);
    });

    if (!list.length) {
      tableHost.appendChild(el('div', { className: 'rs-empty-box' }, [
        el('p', { text: records.length ? t('common.noResults') : 'No partner programs recorded yet. Add your first verified partner program to manage terms and restrictions.' }),
        !records.length ? el('button', { type: 'button', className: 'rs-btn rs-btn-primary rs-btn-sm', text: 'Add Partner Program', onClick: () => openEditor() }) : null,
      ]));
      return;
    }

    const tbl = el('table', { className: 'rs-table' }, [
      el('thead', {}, [el('tr', {}, [
        el('th', { text: 'Partner' }),
        el('th', { text: 'Network & Model' }),
        el('th', { text: 'Approval' }),
        el('th', { text: 'Opportunity Summary (Entered Data)' }),
        el('th', { text: 'Verified' }),
        el('th', { text: t('common.actions') }),
      ])]),
      el('tbody', {}, list.map((r) => el('tr', {}, [
        el('td', {}, [
          el('div', { className: 'rs-cell-main', text: r.name }),
          el('div', { className: 'rs-cell-sub', text: [r.categories, r.regions].filter(Boolean).join(' · ') || '—' }),
        ]),
        el('td', {}, [
          el('div', { text: r.network || 'Direct' }),
          el('div', { className: 'rs-cell-sub', text: r.commissionModel || '—' }),
        ]),
        el('td', { text: r.approvalStatus || 'Not applied' }),
        el('td', { className: 'rs-cell-sub', text: evaluatePartnerOpportunity(r) }),
        el('td', { className: 'rs-num', text: r.lastVerified || '—' }),
        el('td', {}, [el('div', { className: 'rs-row-actions' }, [
          el('button', {
            type: 'button',
            className: `rs-btn-icon${r.favorite ? ' is-fav' : ''}`,
            title: t('common.favorite'),
            html: iconSvg('star', 14),
            onClick: async () => {
              r.favorite = !r.favorite;
              await store.put('partners', r);
              renderTable();
            },
          }),
          el('button', { type: 'button', className: 'rs-btn rs-btn-secondary rs-btn-xs', text: t('common.edit'), onClick: () => openEditor(r) }),
          el('button', {
            type: 'button',
            className: 'rs-btn rs-btn-ghost rs-btn-xs',
            text: t('common.archive'),
            onClick: async () => {
              await store.archiveRecord('partners', r.id);
              showToast('Partner archived', 'info');
              records = await store.getAll('partners');
              renderTable();
            },
          }),
        ])]),
      ]))),
    ]);
    tableHost.appendChild(el('div', { className: 'rs-table-wrap' }, [tbl]));
  }

  renderTable();
  page.append(filterBar, tableHost);
  container.appendChild(page);
}

export async function renderProductsView(container, app) {
  const { store } = app;
  let [records, links] = await Promise.all([store.getAll('products'), store.getAll('links')]);
  let query = '';
  let typeFilter = 'all';

  container.innerHTML = '';
  const page = el('div', { className: 'rs-page' });

  const openEditor = (existing = null) => {
    const draft = existing ? deepClone(existing) : {
      id: uid('prd'),
      name: '', kind: 'Software / SaaS', description: '', imageUrl: '', logoUrl: '',
      provider: '', category: '', tags: [], price: '', currency: 'USD', billingInterval: '',
      previousPrice: '', discount: '', features: [], specifications: '', rating: '',
      ratingSource: '', availability: '', destinationUrl: '', linkId: '', ctaLabel: 'Explore',
      offerExpiration: '', disclosureRequirement: '', customFields: [],
    };

    const customWrap = el('div', { className: 'rs-field-stack' });
    const renderCustomFields = () => {
      customWrap.innerHTML = '';
      (draft.customFields || []).forEach((cf, idx) => {
        customWrap.appendChild(el('div', { className: 'rs-custom-field-row' }, [
          el('input', { className: 'rs-input', placeholder: 'Field name', value: cf.key, onInput: (e) => { cf.key = e.target.value; } }),
          el('input', { className: 'rs-input', placeholder: 'Value', value: cf.value, onInput: (e) => { cf.value = e.target.value; } }),
          el('button', { type: 'button', className: 'rs-btn-icon', html: iconSvg('x', 14), onClick: () => { draft.customFields.splice(idx, 1); renderCustomFields(); } }),
        ]));
      });
    };
    renderCustomFields();

    const body = el('div', { className: 'rs-field-stack' }, [
      el('div', { className: 'rs-form-grid-2' }, [
        field('Name *', el('input', { className: 'rs-input', value: draft.name, onInput: (e) => { draft.name = e.target.value; } })),
        field('Type', el('select', { className: 'rs-select', onChange: (e) => { draft.kind = e.target.value; } }, ['Physical Product', 'Digital Product', 'Software / SaaS', 'Subscription', 'Service', 'Membership', 'Other Offer'].map((k) => el('option', { value: k, text: k, selected: draft.kind === k })))),
        field('Provider / Brand', el('input', { className: 'rs-input', value: draft.provider, onInput: (e) => { draft.provider = e.target.value; } })),
        field('Category', el('input', { className: 'rs-input', value: draft.category, onInput: (e) => { draft.category = e.target.value; } })),
        field('Price (optional)', el('input', { className: 'rs-input', value: draft.price, onInput: (e) => { draft.price = e.target.value; } })),
        field('Currency', el('input', { className: 'rs-input', value: draft.currency, onInput: (e) => { draft.currency = e.target.value.toUpperCase(); } })),
        field('Billing Interval', el('input', { className: 'rs-input', placeholder: '/month, /year, one-time', value: draft.billingInterval, onInput: (e) => { draft.billingInterval = e.target.value; } })),
        field('Previous Price (optional)', el('input', { className: 'rs-input', value: draft.previousPrice, onInput: (e) => { draft.previousPrice = e.target.value; } })),
        field('Verified Discount Note', el('input', { className: 'rs-input', value: draft.discount, onInput: (e) => { draft.discount = e.target.value; } })),
        field('Availability', el('input', { className: 'rs-input', placeholder: 'In stock, Global, EU only...', value: draft.availability, onInput: (e) => { draft.availability = e.target.value; } })),
        field('Verified Rating (optional)', el('input', { className: 'rs-input', value: draft.rating, onInput: (e) => { draft.rating = e.target.value; } })),
        field('Rating Source', el('input', { className: 'rs-input', placeholder: 'Editorial test, Trustpilot...', value: draft.ratingSource, onInput: (e) => { draft.ratingSource = e.target.value; } })),
        field('Destination / Affiliate URL', el('input', { className: 'rs-input', type: 'url', value: draft.destinationUrl, onInput: (e) => { draft.destinationUrl = e.target.value; } })),
        field('Or Link Manager Record', el('select', {
          className: 'rs-select',
          onChange: (e) => {
            draft.linkId = e.target.value;
            const l = links.find((x) => x.id === e.target.value);
            if (l) draft.destinationUrl = l.finalUrl || l.url;
          },
        }, [el('option', { value: '', text: 'None (manual URL)' }), ...links.map((l) => el('option', { value: l.id, text: l.label || l.url, selected: draft.linkId === l.id }))])),
        field('CTA Label', el('input', { className: 'rs-input', value: draft.ctaLabel, onInput: (e) => { draft.ctaLabel = e.target.value; } })),
        field('Offer Expiration Date', el('input', { className: 'rs-input', type: 'date', value: draft.offerExpiration, onInput: (e) => { draft.offerExpiration = e.target.value; } })),
        field('Image URL (optional)', el('input', { className: 'rs-input', type: 'url', value: draft.imageUrl, onInput: (e) => { draft.imageUrl = e.target.value; } })),
        field('Disclosure Requirement', el('input', { className: 'rs-input', value: draft.disclosureRequirement, onInput: (e) => { draft.disclosureRequirement = e.target.value; } })),
      ]),
      field('Description', el('textarea', { className: 'rs-textarea', rows: 2, value: draft.description, onInput: (e) => { draft.description = e.target.value; } })),
      field('Features (one per line)', el('textarea', { className: 'rs-textarea', rows: 3, value: (draft.features || []).join('\n'), onInput: (e) => { draft.features = e.target.value.split('\n').filter(Boolean); } })),
      el('div', { className: 'rs-section-head' }, [
        el('strong', { text: 'Custom Fields' }),
        el('button', {
          type: 'button',
          className: 'rs-btn rs-btn-secondary rs-btn-xs',
          text: '+ Add Custom Field',
          onClick: () => { draft.customFields = draft.customFields || []; draft.customFields.push({ key: '', value: '' }); renderCustomFields(); },
        }),
      ]),
      customWrap,
    ]);

    openModal({
      title: existing ? 'Edit Product / Service' : 'Add Product or Service',
      subtitle: 'Reusable across unlimited components. Leave pricing or rating blank unless verified.',
      body,
      wide: true,
      onSave: async () => {
        if (!draft.name.trim()) throw new Error('Name is required.');
        draft.customFields = (draft.customFields || []).filter((c) => c.key.trim());
        await store.put('products', draft);
        showToast('Product saved', 'success');
        records = await store.getAll('products');
        renderTable();
      },
    });
  };

  page.appendChild(el('div', { className: 'rs-page-header' }, [
    el('div', {}, [
      el('h1', { className: 'rs-page-title', text: t('nav.products') }),
      el('p', { className: 'rs-page-subtitle', text: 'Universal catalog for physical products, digital goods, SaaS, services, and memberships with custom fields.' }),
    ]),
    el('div', { className: 'rs-page-actions' }, [
      el('button', { type: 'button', className: 'rs-btn rs-btn-primary', html: `${iconSvg('plus', 15)}<span>Add Product / Service</span>`, onClick: () => openEditor() }),
    ]),
  ]));

  const filterBar = el('div', { className: 'rs-filter-toolbar' }, [
    el('input', { className: 'rs-input rs-search-input', type: 'search', placeholder: 'Search products, providers, categories...', onInput: (e) => { query = e.target.value; renderTable(); } }),
    el('select', { className: 'rs-select', style: { maxWidth: '200px' }, onChange: (e) => { typeFilter = e.target.value; renderTable(); } }, [
      el('option', { value: 'all', text: 'All Types' }),
      ...['Physical Product', 'Digital Product', 'Software / SaaS', 'Subscription', 'Service', 'Membership', 'Other Offer'].map((k) => el('option', { value: k, text: k })),
    ]),
  ]);

  const tableHost = el('div');

  function renderTable() {
    tableHost.innerHTML = '';
    const q = query.trim().toLowerCase();
    const list = records.filter((r) => {
      if (typeFilter !== 'all' && r.kind !== typeFilter) return false;
      if (!q) return true;
      return `${r.name} ${r.provider} ${r.category} ${r.description}`.toLowerCase().includes(q);
    });

    if (!list.length) {
      tableHost.appendChild(el('div', { className: 'rs-empty-box' }, [
        el('p', { text: records.length ? t('common.noResults') : 'No products or services cataloged yet. Add an item once to reuse it across any component layout.' }),
        !records.length ? el('button', { type: 'button', className: 'rs-btn rs-btn-primary rs-btn-sm', text: 'Add Product / Service', onClick: () => openEditor() }) : null,
      ]));
      return;
    }

    const tbl = el('table', { className: 'rs-table' }, [
      el('thead', {}, [el('tr', {}, [
        el('th', { text: 'Item' }),
        el('th', { text: 'Type & Category' }),
        el('th', { text: 'Price' }),
        el('th', { text: 'Custom Fields' }),
        el('th', { text: t('common.actions') }),
      ])]),
      el('tbody', {}, list.map((r) => el('tr', {}, [
        el('td', {}, [
          el('div', { className: 'rs-cell-main', text: r.name }),
          el('div', { className: 'rs-cell-sub', text: r.provider || '—' }),
        ]),
        el('td', {}, [
          el('div', { text: r.kind || '—' }),
          el('div', { className: 'rs-cell-sub', text: r.category || '—' }),
        ]),
        el('td', { className: 'rs-num', text: r.price ? `${r.price} ${r.currency || ''} ${r.billingInterval || ''}`.trim() : '—' }),
        el('td', { className: 'rs-cell-sub', text: (r.customFields || []).length ? `${r.customFields.length} custom` : '—' }),
        el('td', {}, [el('div', { className: 'rs-row-actions' }, [
          el('button', { type: 'button', className: 'rs-btn rs-btn-secondary rs-btn-xs', text: t('common.edit'), onClick: () => openEditor(r) }),
          el('button', {
            type: 'button',
            className: 'rs-btn rs-btn-ghost rs-btn-xs',
            text: t('common.archive'),
            onClick: async () => {
              await store.archiveRecord('products', r.id);
              records = await store.getAll('products');
              renderTable();
            },
          }),
        ])]),
      ]))),
    ]);
    tableHost.appendChild(el('div', { className: 'rs-table-wrap' }, [tbl]));
  }

  renderTable();
  page.append(filterBar, tableHost);
  container.appendChild(page);
}

export async function renderOffersView(container, app) {
  const { store } = app;
  let [offers, partners, products] = await Promise.all([
    store.getAll('offers'), store.getAll('partners'), store.getAll('products'),
  ]);
  let query = '';

  container.innerHTML = '';
  const page = el('div', { className: 'rs-page' });

  const openEditor = (existing = null) => {
    const draft = existing ? deepClone(existing) : {
      id: uid('ofr'),
      title: '', partnerId: '', productId: '', couponCode: '', discountSummary: '',
      validFrom: '', validUntil: '', landingUrl: '', terms: '', status: 'Active',
    };

    const form = el('div', { className: 'rs-form-grid-2' }, [
      field('Offer Title *', el('input', { className: 'rs-input', value: draft.title, onInput: (e) => { draft.title = e.target.value; } })),
      field('Status', el('select', { className: 'rs-select', onChange: (e) => { draft.status = e.target.value; } }, ['Active', 'Scheduled', 'Expired', 'Draft'].map((s) => el('option', { value: s, text: s, selected: draft.status === s })))),
      field('Partner', el('select', { className: 'rs-select', onChange: (e) => { draft.partnerId = e.target.value; } }, [el('option', { value: '', text: 'None' }), ...partners.map((p) => el('option', { value: p.id, text: p.name, selected: draft.partnerId === p.id }))])),
      field('Product / Service', el('select', { className: 'rs-select', onChange: (e) => { draft.productId = e.target.value; } }, [el('option', { value: '', text: 'None' }), ...products.map((p) => el('option', { value: p.id, text: p.name, selected: draft.productId === p.id }))])),
      field('Coupon / Promo Code', el('input', { className: 'rs-input', value: draft.couponCode, onInput: (e) => { draft.couponCode = e.target.value; } })),
      field('Verified Discount Summary', el('input', { className: 'rs-input', value: draft.discountSummary, onInput: (e) => { draft.discountSummary = e.target.value; } })),
      field('Valid From', el('input', { className: 'rs-input', type: 'date', value: draft.validFrom, onInput: (e) => { draft.validFrom = e.target.value; } })),
      field('Valid Until', el('input', { className: 'rs-input', type: 'date', value: draft.validUntil, onInput: (e) => { draft.validUntil = e.target.value; } })),
      field('Offer Destination URL', el('input', { className: 'rs-input', type: 'url', value: draft.landingUrl, onInput: (e) => { draft.landingUrl = e.target.value; } })),
      field('Conditions & Restrictions', el('textarea', { className: 'rs-textarea', rows: 2, value: draft.terms, onInput: (e) => { draft.terms = e.target.value; } })),
    ]);

    openModal({
      title: existing ? 'Edit Offer / Deal' : 'Add Verified Offer',
      body: form,
      wide: true,
      onSave: async () => {
        if (!draft.title.trim()) throw new Error('Offer title is required.');
        await store.put('offers', draft);
        showToast('Offer saved', 'success');
        offers = await store.getAll('offers');
        renderTable();
      },
    });
  };

  page.appendChild(el('div', { className: 'rs-page-header' }, [
    el('div', {}, [
      el('h1', { className: 'rs-page-title', text: t('nav.offers') }),
      el('p', { className: 'rs-page-subtitle', text: 'Track verified discounts, coupon codes, validity windows, and promotional terms.' }),
    ]),
    el('div', { className: 'rs-page-actions' }, [
      el('button', { type: 'button', className: 'rs-btn rs-btn-primary', html: `${iconSvg('plus', 15)}<span>Add Offer</span>`, onClick: () => openEditor() }),
    ]),
  ]));

  const filterBar = el('div', { className: 'rs-filter-toolbar' }, [
    el('input', { className: 'rs-input rs-search-input', type: 'search', placeholder: 'Search offers or coupon codes...', onInput: (e) => { query = e.target.value; renderTable(); } }),
  ]);

  const tableHost = el('div');
  function renderTable() {
    tableHost.innerHTML = '';
    const q = query.trim().toLowerCase();
    const list = offers.filter((o) => !q || `${o.title} ${o.couponCode} ${o.discountSummary}`.toLowerCase().includes(q));
    if (!list.length) {
      tableHost.appendChild(el('div', { className: 'rs-empty-box' }, [
        el('p', { text: offers.length ? t('common.noResults') : 'No promotional offers recorded yet.' }),
        !offers.length ? el('button', { type: 'button', className: 'rs-btn rs-btn-primary rs-btn-sm', text: 'Add Offer', onClick: () => openEditor() }) : null,
      ]));
      return;
    }
    const tbl = el('table', { className: 'rs-table' }, [
      el('thead', {}, [el('tr', {}, [
        el('th', { text: 'Offer' }), el('th', { text: 'Code' }), el('th', { text: 'Validity' }), el('th', { text: 'Status' }), el('th', { text: t('common.actions') }),
      ])]),
      el('tbody', {}, list.map((o) => el('tr', {}, [
        el('td', {}, [el('div', { className: 'rs-cell-main', text: o.title }), el('div', { className: 'rs-cell-sub', text: o.discountSummary || '—' })]),
        el('td', { className: 'rs-mono', text: o.couponCode || '—' }),
        el('td', { className: 'rs-num', text: [o.validFrom, o.validUntil].filter(Boolean).join(' → ') || 'No expiry set' }),
        el('td', { text: o.status || 'Active' }),
        el('td', {}, [el('div', { className: 'rs-row-actions' }, [
          el('button', { type: 'button', className: 'rs-btn rs-btn-secondary rs-btn-xs', text: t('common.edit'), onClick: () => openEditor(o) }),
          el('button', { type: 'button', className: 'rs-btn rs-btn-ghost rs-btn-xs', text: t('common.archive'), onClick: async () => { await store.archiveRecord('offers', o.id); offers = await store.getAll('offers'); renderTable(); } }),
        ])]),
      ]))),
    ]);
    tableHost.appendChild(el('div', { className: 'rs-table-wrap' }, [tbl]));
  }

  renderTable();
  page.append(filterBar, tableHost);
  container.appendChild(page);
}

export async function renderLinksView(container, app) {
  const { store } = app;
  let [links, partners, websites] = await Promise.all([
    store.getAll('links'), store.getAll('partners'), store.getAll('websites'),
  ]);
  let query = '';
  let typeFilter = 'all';

  container.innerHTML = '';
  const page = el('div', { className: 'rs-page' });

  const openEditor = (existing = null) => {
    const draft = existing ? deepClone(existing) : {
      id: uid('lnk'),
      label: '', type: 'Affiliate', partnerId: '', websiteId: '',
      url: '', preserveSignedUrl: true,
      utm: { source: '', medium: '', campaign: '', content: '', term: '' },
      subId: '', status: 'Active', lastVerified: '', notes: '',
    };

    const previewUrlEl = el('div', { className: 'rs-code-inline' });
    const refreshPreview = () => {
      draft.finalUrl = buildLinkWithUtm(draft.url, draft.utm, draft.preserveSignedUrl);
      previewUrlEl.textContent = draft.finalUrl || 'Enter a valid http(s) URL';
    };
    refreshPreview();

    const body = el('div', { className: 'rs-field-stack' }, [
      el('div', { className: 'rs-form-grid-2' }, [
        field('Custom Label *', el('input', { className: 'rs-input', value: draft.label, onInput: (e) => { draft.label = e.target.value; } })),
        field('Link Type', el('select', { className: 'rs-select', onChange: (e) => { draft.type = e.target.value; } }, LINK_TYPES.map((lt) => el('option', { value: lt, text: lt, selected: draft.type === lt })))),
        field('Partner', el('select', { className: 'rs-select', onChange: (e) => { draft.partnerId = e.target.value; } }, [el('option', { value: '', text: 'None' }), ...partners.map((p) => el('option', { value: p.id, text: p.name, selected: draft.partnerId === p.id }))])),
        field('Website Assignment', el('select', { className: 'rs-select', onChange: (e) => { draft.websiteId = e.target.value; } }, [el('option', { value: '', text: 'All / Unassigned' }), ...websites.map((w) => el('option', { value: w.id, text: w.name, selected: draft.websiteId === w.id }))])),
        field('Status', el('select', { className: 'rs-select', onChange: (e) => { draft.status = e.target.value; } }, ['Active', 'Needs Review', 'Paused', 'Retired'].map((s) => el('option', { value: s, text: s, selected: draft.status === s })))),
        field('Network Sub-ID (reference)', el('input', { className: 'rs-input', value: draft.subId, onInput: (e) => { draft.subId = e.target.value; } })),
      ]),
      field('Destination / Tracking URL *', el('input', { className: 'rs-input', type: 'url', placeholder: 'https://...', value: draft.url, onInput: (e) => { draft.url = e.target.value; refreshPreview(); } })),
      el('label', { className: 'rs-checkbox' }, [
        el('input', { type: 'checkbox', checked: draft.preserveSignedUrl !== false, onChange: (e) => { draft.preserveSignedUrl = e.target.checked; refreshPreview(); } }),
        el('span', { text: 'Preserve exact URL (do not append UTM parameters that could invalidate signed affiliate/network tracking URLs)' }),
      ]),
      el('div', { className: 'rs-form-grid-3' }, [
        field('utm_source', el('input', { className: 'rs-input', value: draft.utm?.source || '', onInput: (e) => { draft.utm.source = e.target.value; refreshPreview(); } })),
        field('utm_medium', el('input', { className: 'rs-input', value: draft.utm?.medium || '', onInput: (e) => { draft.utm.medium = e.target.value; refreshPreview(); } })),
        field('utm_campaign', el('input', { className: 'rs-input', value: draft.utm?.campaign || '', onInput: (e) => { draft.utm.campaign = e.target.value; refreshPreview(); } })),
      ]),
      el('div', { className: 'rs-field' }, [el('span', { text: 'Resolved Output URL' }), previewUrlEl]),
      el('div', { className: 'rs-form-grid-2' }, [
        field('Last Manually Verified Date', el('input', { className: 'rs-input', type: 'date', value: draft.lastVerified, onInput: (e) => { draft.lastVerified = e.target.value; } })),
        field('Notes', el('input', { className: 'rs-input', value: draft.notes, onInput: (e) => { draft.notes = e.target.value; } })),
      ]),
    ]);

    openModal({
      title: existing ? 'Edit Commercial Link' : 'Add Commercial Link',
      subtitle: 'Updating a link automatically updates locally stored components bound in Linked Record mode. Previously exported static HTML/React files must be re-exported.',
      body,
      wide: true,
      onSave: async () => {
        if (!draft.label.trim()) throw new Error('Link label is required.');
        const clean = sanitizeUrl(draft.url, { allowRelative: false });
        if (!clean) throw new Error('Enter a valid http(s) URL.');
        draft.url = clean;
        draft.finalUrl = buildLinkWithUtm(draft.url, draft.utm, draft.preserveSignedUrl);
        const { updatedComponentCount } = await store.updateLinkAndPropagate(draft);
        showToast(updatedComponentCount ? `Link saved and synced to ${updatedComponentCount} local component(s).` : 'Link saved', 'success');
        links = await store.getAll('links');
        renderTable();
      },
    });
  };

  page.appendChild(el('div', { className: 'rs-page-header' }, [
    el('div', {}, [
      el('h1', { className: 'rs-page-title', text: t('nav.links') }),
      el('p', { className: 'rs-page-subtitle', text: 'Central commercial link registry with component usage tracking and safe signed-URL preservation.' }),
    ]),
    el('div', { className: 'rs-page-actions' }, [
      el('button', { type: 'button', className: 'rs-btn rs-btn-primary', html: `${iconSvg('plus', 15)}<span>Add Link</span>`, onClick: () => openEditor() }),
    ]),
  ]));

  const filterBar = el('div', { className: 'rs-filter-toolbar' }, [
    el('input', { className: 'rs-input rs-search-input', type: 'search', placeholder: 'Search labels, URLs, notes...', onInput: (e) => { query = e.target.value; renderTable(); } }),
    el('select', { className: 'rs-select', style: { maxWidth: '180px' }, onChange: (e) => { typeFilter = e.target.value; renderTable(); } }, [
      el('option', { value: 'all', text: 'All Link Types' }),
      ...LINK_TYPES.map((lt) => el('option', { value: lt, text: lt })),
    ]),
  ]);

  const tableHost = el('div');

  async function renderTable() {
    tableHost.innerHTML = '';
    const q = query.trim().toLowerCase();
    const list = links.filter((l) => {
      if (typeFilter !== 'all' && l.type !== typeFilter) return false;
      if (!q) return true;
      return `${l.label} ${l.finalUrl} ${l.notes}`.toLowerCase().includes(q);
    });

    if (!list.length) {
      tableHost.appendChild(el('div', { className: 'rs-empty-box' }, [
        el('p', { text: links.length ? t('common.noResults') : 'No commercial links saved yet. Add affiliate, referral, or product links to reuse them centrally.' }),
        !links.length ? el('button', { type: 'button', className: 'rs-btn rs-btn-primary rs-btn-sm', text: 'Add Link', onClick: () => openEditor() }) : null,
      ]));
      return;
    }

    const usageMap = new Map();
    for (const l of list) {
      const refs = await store.findComponentsReferencingLink(l.id);
      usageMap.set(l.id, refs);
    }

    const tbl = el('table', { className: 'rs-table' }, [
      el('thead', {}, [el('tr', {}, [
        el('th', { text: 'Label & URL' }),
        el('th', { text: 'Type' }),
        el('th', { text: 'Used in Components' }),
        el('th', { text: 'Status / Verified' }),
        el('th', { text: t('common.actions') }),
      ])]),
      el('tbody', {}, list.map((l) => {
        const refs = usageMap.get(l.id) || [];
        return el('tr', {}, [
          el('td', {}, [
            el('div', { className: 'rs-cell-main', text: l.label }),
            el('div', { className: 'rs-cell-sub rs-mono', text: (l.finalUrl || l.url || '').slice(0, 68) }),
          ]),
          el('td', { text: l.type || 'Affiliate' }),
          el('td', { className: 'rs-cell-sub', text: refs.length ? `${refs.length} (${refs.map((c) => c.name).slice(0, 2).join(', ')})` : '0 local references' }),
          el('td', {}, [
            el('div', { text: l.status || 'Active' }),
            el('div', { className: 'rs-cell-sub', text: l.lastVerified || 'Not verified' }),
          ]),
          el('td', {}, [el('div', { className: 'rs-row-actions' }, [
            el('button', {
              type: 'button',
              className: 'rs-btn rs-btn-ghost rs-btn-xs',
              text: t('common.copy'),
              onClick: async () => { await copyToClipboard(l.finalUrl || l.url); showToast('Link copied', 'success'); },
            }),
            el('button', { type: 'button', className: 'rs-btn rs-btn-secondary rs-btn-xs', text: t('common.edit'), onClick: () => openEditor(l) }),
            el('button', {
              type: 'button',
              className: 'rs-btn rs-btn-ghost rs-btn-xs',
              text: t('common.archive'),
              onClick: async () => { await store.archiveRecord('links', l.id); links = await store.getAll('links'); renderTable(); },
            }),
          ])]),
        ]);
      })),
    ]);
    tableHost.appendChild(el('div', { className: 'rs-table-wrap' }, [tbl]));
  }

  renderTable();
  page.append(filterBar, tableHost);
  container.appendChild(page);
}

export async function renderCollectionsView(container, app) {
  const { store } = app;
  let [collections, products] = await Promise.all([store.getAll('collections'), store.getAll('products')]);

  container.innerHTML = '';
  const page = el('div', { className: 'rs-page' });

  const openEditor = (existing = null) => {
    const draft = existing ? deepClone(existing) : { id: uid('col'), name: '', description: '', itemIds: [] };
    const checks = el('div', { className: 'rs-check-list' }, products.length
      ? products.map((p) => el('label', { className: 'rs-checkbox' }, [
          el('input', {
            type: 'checkbox',
            checked: (draft.itemIds || []).includes(p.id),
            onChange: (e) => {
              draft.itemIds = draft.itemIds || [];
              if (e.target.checked && !draft.itemIds.includes(p.id)) draft.itemIds.push(p.id);
              if (!e.target.checked) draft.itemIds = draft.itemIds.filter((x) => x !== p.id);
            },
          }),
          el('span', { text: `${p.name}${p.category ? ` · ${p.category}` : ''}` }),
        ]))
      : [el('p', { className: 'rs-hint-text', text: 'Add items in Products & Services first to include them in a collection.' })]);

    openModal({
      title: existing ? 'Edit Collection' : 'Create Product Collection',
      subtitle: 'Reusable content sets can be swapped into any grid, list, or comparison component in Studio.',
      body: el('div', { className: 'rs-field-stack' }, [
        field('Collection Name *', el('input', { className: 'rs-input', value: draft.name, onInput: (e) => { draft.name = e.target.value; } })),
        field('Description', el('input', { className: 'rs-input', value: draft.description, onInput: (e) => { draft.description = e.target.value; } })),
        el('div', { className: 'rs-field' }, [el('span', { text: 'Included Products & Services' }), checks]),
      ]),
      onSave: async () => {
        if (!draft.name.trim()) throw new Error('Collection name is required.');
        await store.put('collections', draft);
        showToast('Collection saved', 'success');
        collections = await store.getAll('collections');
        renderList();
      },
    });
  };

  page.appendChild(el('div', { className: 'rs-page-header' }, [
    el('div', {}, [
      el('h1', { className: 'rs-page-title', text: t('nav.collections') }),
      el('p', { className: 'rs-page-subtitle', text: 'Group products and services into reusable content sets to swap into widgets and comparison tables.' }),
    ]),
    el('div', { className: 'rs-page-actions' }, [
      el('button', { type: 'button', className: 'rs-btn rs-btn-primary', html: `${iconSvg('plus', 15)}<span>New Collection</span>`, onClick: () => openEditor() }),
    ]),
  ]));

  const listHost = el('div');
  function renderList() {
    listHost.innerHTML = '';
    if (!collections.length) {
      listHost.appendChild(el('div', { className: 'rs-empty-box' }, [
        el('p', { text: 'No collections created yet. Bundle related products or services to reuse them across multiple widgets.' }),
        el('button', { type: 'button', className: 'rs-btn rs-btn-primary rs-btn-sm', text: 'New Collection', onClick: () => openEditor() }),
      ]));
      return;
    }
    const tbl = el('table', { className: 'rs-table' }, [
      el('thead', {}, [el('tr', {}, [el('th', { text: 'Collection' }), el('th', { text: 'Items' }), el('th', { text: 'Updated' }), el('th', { text: t('common.actions') })])]),
      el('tbody', {}, collections.map((c) => el('tr', {}, [
        el('td', {}, [el('div', { className: 'rs-cell-main', text: c.name }), el('div', { className: 'rs-cell-sub', text: c.description || '—' })]),
        el('td', { className: 'rs-num', text: `${(c.itemIds || []).length} items` }),
        el('td', { className: 'rs-num', text: formatDate(c.updatedAt, getLocale()) }),
        el('td', {}, [el('div', { className: 'rs-row-actions' }, [
          el('button', { type: 'button', className: 'rs-btn rs-btn-secondary rs-btn-xs', text: t('common.edit'), onClick: () => openEditor(c) }),
          el('button', { type: 'button', className: 'rs-btn rs-btn-ghost rs-btn-xs', text: t('common.archive'), onClick: async () => { await store.archiveRecord('collections', c.id); collections = await store.getAll('collections'); renderList(); } }),
        ])]),
      ]))),
    ]);
    listHost.appendChild(el('div', { className: 'rs-table-wrap' }, [tbl]));
  }

  renderList();
  page.appendChild(listHost);
  container.appendChild(page);
}
