/**
 * Revenue Studio — Commercial Content Quick-Selector & Inline Record Creator (v1.2.0)
 * Makes attaching Partners, Products/Services, Offers, Commercial Links, Collections,
 * and Brand Presets a 1-click visual workflow — plus allows creating new commercial records
 * directly from Component Studio without leaving the active component.
 */

import { el, uid, sanitizeUrl } from '../core/utils.v1.2.0.js';
import { iconSvg } from '../core/icons.v1.2.0.js';
import { openModal, showToast } from '../components/dialogs.v1.2.0.js';

/**
 * Compact visual Commercial Link selector used inside Buttons, Links, and Cards.
 * Lets users either pick a saved commercial link (Linked or Independent Copy),
 * enter any URL, or create a brand-new commercial link inline.
 */
export function buildCommercialLinkSelector({
  links = [],
  store,
  currentUrl = '',
  linkBinding = null,
  onChange,
}) {
  const wrap = el('div', { className: 'rs-field-stack' });
  const isLinked = Boolean(linkBinding?.linkId && linkBinding?.mode === 'linked');

  const urlInp = el('input', {
    className: 'rs-input',
    type: 'url',
    value: currentUrl || '',
    placeholder: 'https://example.com/offer',
    onInput: (e) => {
      onChange({
        url: e.target.value,
        linkBinding: linkBinding ? { ...linkBinding, mode: 'independent' } : null,
      });
    },
  });

  const sel = el('select', {
    className: 'rs-select',
    onChange: (e) => {
      const id = e.target.value;
      if (!id) {
        onChange({ url: urlInp.value, linkBinding: null });
        return;
      }
      const rec = links.find((l) => l.id === id);
      if (rec) {
        urlInp.value = rec.finalUrl || rec.destinationUrl || '';
        onChange({
          url: urlInp.value,
          linkBinding: { linkId: rec.id, mode: 'linked', name: rec.name },
        });
      }
    },
  }, [
    el('option', { value: '', text: 'Custom destination URL (no linked record)' }),
    ...links.map((l) => el('option', {
      value: l.id,
      text: `${l.name} (${l.finalUrl || l.destinationUrl || ''})`,
      selected: linkBinding?.linkId === l.id,
    })),
  ]);

  const topRow = el('div', { className: 'rs-row-actions', style: { justifyContent: 'space-between' } }, [
    el('span', { style: { fontSize: '12px', fontWeight: '500', color: 'var(--rs-muted)' }, text: 'Destination & Commercial Link' }),
    store
      ? el('button', {
          type: 'button',
          className: 'rs-btn rs-btn-ghost rs-btn-xs',
          html: `${iconSvg('plus', 12)}<span>New Link</span>`,
          onClick: () => openInlineCreateRecordModal({
            store,
            type: 'link',
            onCreated: (rec) => {
              links.unshift(rec);
              urlInp.value = rec.finalUrl || rec.destinationUrl || '';
              onChange({
                url: urlInp.value,
                linkBinding: { linkId: rec.id, mode: 'linked', name: rec.name },
              });
            },
          }),
        })
      : null,
  ]);

  wrap.append(topRow, sel, urlInp);
  if (isLinked) {
    wrap.appendChild(el('div', {
      className: 'rs-linked-hint',
      text: `Linked to "${linkBinding.name || 'Commercial Link'}" — URL updates automatically if you edit that link in Link Manager.`,
    }));
  }
  return wrap;
}

/**
 * Opens an inline creation dialog so users can create a Partner, Product/Service,
 * Offer, or Commercial Link right inside Component Studio without losing their work.
 */
export function openInlineCreateRecordModal({ store, type = 'product', onCreated }) {
  const draft = {
    name: '',
    url: 'https://',
    description: '',
    price: '',
    previousPrice: '',
    currency: 'USD',
    discountLabel: '',
    category: '',
    ctaLabel: 'Explore Offer',
    disclosureText: 'Contains commercial links',
  };

  const titles = {
    partner: 'Create Partner Program',
    product: 'Create Product or Service',
    offer: 'Create Offer or Deal',
    link: 'Create Commercial Link',
  };

  const fields = el('div', { className: 'rs-field-stack' }, [
    el('label', { className: 'rs-field' }, [
      el('span', { text: 'Name *' }),
      el('input', {
        className: 'rs-input',
        placeholder: type === 'partner' ? 'e.g. Acme Partner Program' : type === 'link' ? 'e.g. Homepage Affiliate CTA' : 'e.g. Pro Workspace Plan',
        onInput: (e) => { draft.name = e.target.value; },
      }),
    ]),
    el('label', { className: 'rs-field' }, [
      el('span', { text: 'Destination URL' }),
      el('input', {
        className: 'rs-input',
        type: 'url',
        value: draft.url,
        placeholder: 'https://example.com',
        onInput: (e) => { draft.url = e.target.value; },
      }),
    ]),
    type !== 'link'
      ? el('label', { className: 'rs-field' }, [
          el('span', { text: 'Short Description' }),
          el('textarea', {
            className: 'rs-textarea',
            rows: 2,
            placeholder: 'Concise summary that will populate compatible component fields...',
            onInput: (e) => { draft.description = e.target.value; },
          }),
        ])
      : null,
    type === 'product' || type === 'offer'
      ? el('div', { className: 'rs-form-grid-3' }, [
          el('label', { className: 'rs-field' }, [
            el('span', { text: 'Price' }),
            el('input', { className: 'rs-input', placeholder: '49', onInput: (e) => { draft.price = e.target.value; } }),
          ]),
          el('label', { className: 'rs-field' }, [
            el('span', { text: 'Previous Price' }),
            el('input', { className: 'rs-input', placeholder: '79', onInput: (e) => { draft.previousPrice = e.target.value; } }),
          ]),
          el('label', { className: 'rs-field' }, [
            el('span', { text: 'Currency' }),
            el('input', { className: 'rs-input', value: draft.currency, onInput: (e) => { draft.currency = e.target.value; } }),
          ]),
        ])
      : null,
    type === 'offer'
      ? el('label', { className: 'rs-field' }, [
          el('span', { text: 'Offer / Discount Label' }),
          el('input', { className: 'rs-input', placeholder: 'e.g. Seasonal Offer or Coupon Code', onInput: (e) => { draft.discountLabel = e.target.value; } }),
        ])
      : null,
  ]);

  openModal({
    title: titles[type] || 'Create Commercial Record',
    subtitle: 'Saved directly to your local Revenue Studio registry and ready to apply immediately.',
    body: fields,
    saveLabel: 'Create & Use',
    cancelLabel: 'Cancel',
    onSave: async () => {
      if (!draft.name.trim()) throw new Error('Please enter a name.');
      const safeUrl = sanitizeUrl(draft.url) || 'https://example.com';
      let saved = null;
      if (type === 'partner') {
        saved = await store.put('partners', {
          id: uid('prt'),
          name: draft.name.trim(),
          websiteUrl: safeUrl,
          notes: draft.description,
          status: 'active',
        });
      } else if (type === 'product') {
        saved = await store.put('products', {
          id: uid('prd'),
          name: draft.name.trim(),
          shortDescription: draft.description,
          price: draft.price,
          previousPrice: draft.previousPrice,
          currency: draft.currency || 'USD',
          primaryUrl: safeUrl,
          ctaLabel: draft.ctaLabel,
        });
      } else if (type === 'offer') {
        saved = await store.put('offers', {
          id: uid('ofr'),
          name: draft.name.trim(),
          description: draft.description,
          offerPrice: draft.price,
          originalPrice: draft.previousPrice,
          currency: draft.currency || 'USD',
          discountLabel: draft.discountLabel,
          url: safeUrl,
          status: 'active',
        });
      } else {
        saved = await store.put('links', {
          id: uid('lnk'),
          name: draft.name.trim(),
          destinationUrl: safeUrl,
          finalUrl: safeUrl,
          type: 'affiliate',
          status: 'active',
        });
      }
      showToast(`Created "${saved.name}"`, 'success');
      if (typeof onCreated === 'function') onCreated(saved);
    },
  });
}

/**
 * Applies a Partner, Offer, or Commercial Link to compatible fields of any component,
 * clearly setting linked vs. independent contentSource metadata.
 */
export function applyCommercialRecordToComponent(component, { type, record, mode = 'linked' }) {
  if (!component || !record) return component;
  component.contentSource = {
    mode,
    recordType: type,
    recordId: mode === 'linked' ? record.id : null,
    recordName: record.name || '',
  };

  const walk = (list) => {
    for (const elem of list || []) {
      const p = elem.props || {};
      if (type === 'partner') {
        if (elem.type === 'logo') { p.name = record.name; if (record.logoUrl) p.src = record.logoUrl; }
        if ((elem.type === 'button' || elem.type === 'link') && record.websiteUrl) p.url = record.websiteUrl;
      } else if (type === 'offer') {
        if (elem.type === 'heading' && record.name) p.text = record.name;
        if (elem.type === 'description' && record.description) p.text = record.description;
        if (elem.type === 'price') {
          if (record.offerPrice) p.amount = record.offerPrice;
          if (record.originalPrice) p.previousAmount = record.originalPrice;
          if (record.currency) p.currency = record.currency;
          if (record.discountLabel) p.discountLabel = record.discountLabel;
        }
        if ((elem.type === 'button' || elem.type === 'link') && record.url) p.url = record.url;
      } else if (type === 'link') {
        if (elem.type === 'button' || elem.type === 'link') {
          p.url = record.finalUrl || record.destinationUrl || p.url;
          elem.linkBinding = { linkId: record.id, mode, name: record.name };
        }
      }
      if (Array.isArray(elem.children)) walk(elem.children);
    }
  };
  walk(component.elements);
  return component;
}
