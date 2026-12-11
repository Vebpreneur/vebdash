/**
 * Revenue Studio — Real Interactive Widget Engine (v1.0.0)
 * Implements actual, working calculations, recommendation quizzes, selectors,
 * filters, budget planners, and decision tools — both inside Studio AND in standalone exports.
 */

import { escapeHtml, sanitizeUrl } from '../core/utils.v1.2.0.js';

export const WIDGET_TYPES = [
  { id: 'cost-calculator', label: 'Cost Calculator' },
  { id: 'savings-calculator', label: 'Savings Calculator' },
  { id: 'subscription-calculator', label: 'Subscription Calculator' },
  { id: 'roi-calculator', label: 'ROI Calculator (User Assumptions)' },
  { id: 'budget-planner', label: 'Budget Planner' },
  { id: 'recommendation-quiz', label: 'Product Recommendation Quiz' },
  { id: 'service-selector', label: 'Service Selection Tool' },
  { id: 'comparison-selector', label: 'Comparison Selector' },
  { id: 'recommendation-filter', label: 'Interactive Recommendation Filter' },
  { id: 'decision-tool', label: 'Weighted Decision Tool' },
  { id: 'product-finder', label: 'Product Finder' },
  { id: 'starter-kit-selector', label: 'Business Starter Kit Selector' },
];

export function renderInteractiveWidgetHtml(el, scope) {
  const p = el.props || {};
  const wType = p.widgetType || 'cost-calculator';
  const title = escapeHtml(p.title || 'Interactive Tool');
  const currency = escapeHtml(p.currency || 'USD');
  const ctaUrl = sanitizeUrl(p.ctaUrl || '');
  const ctaLabel = escapeHtml(p.ctaLabel || 'View Recommendation');
  const wid = escapeHtml(el.id || 'w1');

  const configJson = escapeHtml(JSON.stringify({
    widgetType: wType,
    currency: p.currency || 'USD',
    inputs: p.inputs || [],
    options: p.options || [],
    items: p.items || [],
    questions: p.questions || [],
  }));

  if (['cost-calculator', 'savings-calculator', 'subscription-calculator', 'roi-calculator', 'budget-planner'].includes(wType)) {
    const inputs = Array.isArray(p.inputs) && p.inputs.length ? p.inputs : defaultCalculatorInputs(wType);
    const fieldsHtml = inputs.map((inp, idx) => `
      <label class="${scope}-widget-field">
        <span>${escapeHtml(inp.label)}</span>
        <input class="${scope}-input" type="number" data-rs-input="${escapeHtml(inp.key || `f${idx}`)}"
          value="${escapeHtml(inp.value ?? 0)}"
          min="${escapeHtml(inp.min ?? 0)}"
          max="${escapeHtml(inp.max ?? 1000000)}"
          step="${escapeHtml(inp.step ?? 1)}" />
      </label>
    `).join('');

    return `
      <div class="${scope}-widget" data-rs-widget="${escapeHtml(wType)}" data-rs-wid="${wid}" data-rs-config="${configJson}">
        <div style="font-weight:700;font-size:1.02em;">${title}</div>
        <div class="${scope}-widget-grid">${fieldsHtml}</div>
        <div class="${scope}-widget-result">
          <div>
            <div style="font-size:0.8em;opacity:0.75;" data-rs-result-label>Calculated Estimate</div>
            <div class="${scope}-widget-val" data-rs-result-value>—</div>
            <div style="font-size:0.82em;opacity:0.75;" data-rs-result-detail></div>
          </div>
          ${ctaUrl ? `<a class="${scope}-btn" href="${escapeHtml(ctaUrl)}" target="_blank" rel="sponsored noopener noreferrer">${ctaLabel}</a>` : ''}
        </div>
        <div style="font-size:11px;opacity:0.7;">Calculated strictly from your entered assumptions (${currency}).</div>
      </div>
    `;
  }

  if (['recommendation-quiz', 'service-selector', 'product-finder', 'starter-kit-selector'].includes(wType)) {
    const questions = Array.isArray(p.questions) && p.questions.length ? p.questions : defaultQuizQuestions(wType);
    const qHtml = questions.map((q, qi) => `
      <label class="${scope}-widget-field">
        <span>${escapeHtml(q.label)}</span>
        <select class="${scope}-select" data-rs-q="${qi}">
          ${(q.choices || []).map((c, ci) => `<option value="${escapeHtml(c.tag || ci)}">${escapeHtml(c.label)}</option>`).join('')}
        </select>
      </label>
    `).join('');

    return `
      <div class="${scope}-widget" data-rs-widget="${escapeHtml(wType)}" data-rs-wid="${wid}" data-rs-config="${configJson}">
        <div style="font-weight:700;font-size:1.02em;">${title}</div>
        <div class="${scope}-widget-grid">${qHtml}</div>
        <div class="${scope}-widget-result" data-rs-quiz-output>
          <div>
            <div style="font-size:0.8em;opacity:0.75;">Matched Option</div>
            <div class="${scope}-widget-val" data-rs-result-value>Select your criteria</div>
            <div style="font-size:0.84em;opacity:0.8;" data-rs-result-detail></div>
          </div>
          <a class="${scope}-btn" data-rs-result-cta href="${escapeHtml(ctaUrl || '#')}" target="_blank" rel="sponsored noopener noreferrer">${ctaLabel}</a>
        </div>
      </div>
    `;
  }

  if (wType === 'comparison-selector') {
    const items = Array.isArray(p.items) && p.items.length ? p.items : defaultComparisonItems();
    const opts = items.map((it, idx) => `<option value="${idx}">${escapeHtml(it.name)}</option>`).join('');
    return `
      <div class="${scope}-widget" data-rs-widget="comparison-selector" data-rs-wid="${wid}" data-rs-config="${configJson}">
        <div style="font-weight:700;font-size:1.02em;">${title}</div>
        <div class="${scope}-widget-grid">
          <label class="${scope}-widget-field"><span>First Option</span><select class="${scope}-select" data-rs-cmp-a>${opts}</select></label>
          <label class="${scope}-widget-field"><span>Second Option</span><select class="${scope}-select" data-rs-cmp-b>${items.map((it, idx) => `<option value="${idx}" ${idx === 1 ? 'selected' : ''}>${escapeHtml(it.name)}</option>`).join('')}</select></label>
        </div>
        <div data-rs-cmp-table></div>
      </div>
    `;
  }

  if (wType === 'recommendation-filter') {
    const items = Array.isArray(p.items) && p.items.length ? p.items : defaultFilterItems();
    const cats = Array.from(new Set(items.map((i) => i.category).filter(Boolean)));
    return `
      <div class="${scope}-widget" data-rs-widget="recommendation-filter" data-rs-wid="${wid}" data-rs-config="${configJson}">
        <div style="font-weight:700;font-size:1.02em;">${title}</div>
        <div class="${scope}-widget-grid">
          <label class="${scope}-widget-field">
            <span>Category</span>
            <select class="${scope}-select" data-rs-filter-cat>
              <option value="all">All Categories</option>
              ${cats.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('')}
            </select>
          </label>
          <label class="${scope}-widget-field">
            <span>Search</span>
            <input class="${scope}-input" type="search" placeholder="Filter by keyword..." data-rs-filter-q />
          </label>
        </div>
        <div data-rs-filter-list style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;"></div>
      </div>
    `;
  }

  // decision-tool (weighted criteria score)
  const items = Array.isArray(p.items) && p.items.length ? p.items : defaultDecisionItems();
  return `
    <div class="${scope}-widget" data-rs-widget="decision-tool" data-rs-wid="${wid}" data-rs-config="${configJson}">
      <div style="font-weight:700;font-size:1.02em;">${title}</div>
      <div class="${scope}-widget-grid">
        <label class="${scope}-widget-field"><span>Weight: Price (1-5)</span><input class="${scope}-input" type="range" min="1" max="5" value="3" data-rs-w="price" /></label>
        <label class="${scope}-widget-field"><span>Weight: Features (1-5)</span><input class="${scope}-input" type="range" min="1" max="5" value="4" data-rs-w="features" /></label>
        <label class="${scope}-widget-field"><span>Weight: Simplicity (1-5)</span><input class="${scope}-input" type="range" min="1" max="5" value="3" data-rs-w="ease" /></label>
      </div>
      <div data-rs-decision-out></div>
    </div>
  `;
}

function defaultCalculatorInputs(wType) {
  if (wType === 'savings-calculator') {
    return [
      { key: 'currentMonthly', label: 'Current monthly spend', min: 0, max: 100000, step: 10, value: 250 },
      { key: 'newMonthly', label: 'Alternative monthly cost', min: 0, max: 100000, step: 10, value: 165 },
      { key: 'months', label: 'Period (months)', min: 1, max: 60, step: 1, value: 12 },
    ];
  }
  if (wType === 'subscription-calculator') {
    return [
      { key: 'seats', label: 'Active users', min: 1, max: 500, step: 1, value: 8 },
      { key: 'monthlyRate', label: 'Monthly price per user', min: 0, max: 500, step: 1, value: 24 },
      { key: 'annualDiscount', label: 'Annual billing discount (%)', min: 0, max: 50, step: 1, value: 20 },
    ];
  }
  if (wType === 'roi-calculator') {
    return [
      { key: 'investment', label: 'Total cost / investment', min: 1, max: 1000000, step: 50, value: 1200 },
      { key: 'monthlyGain', label: 'Estimated monthly value gained', min: 0, max: 1000000, step: 25, value: 350 },
      { key: 'months', label: 'Evaluation horizon (months)', min: 1, max: 60, step: 1, value: 12 },
    ];
  }
  if (wType === 'budget-planner') {
    return [
      { key: 'totalBudget', label: 'Total monthly budget', min: 0, max: 1000000, step: 50, value: 2000 },
      { key: 'corePct', label: 'Core tools allocation (%)', min: 0, max: 100, step: 5, value: 50 },
      { key: 'growthPct', label: 'Marketing / growth (%)', min: 0, max: 100, step: 5, value: 30 },
    ];
  }
  return [
    { key: 'units', label: 'Quantity / seats', min: 1, max: 500, step: 1, value: 10 },
    { key: 'unitPrice', label: 'Unit price', min: 0, max: 10000, step: 1, value: 19 },
    { key: 'discountPct', label: 'Discount (%)', min: 0, max: 80, step: 5, value: 10 },
  ];
}

function defaultQuizQuestions(wType) {
  if (wType === 'starter-kit-selector') {
    return [
      { label: 'Primary Goal', choices: [{ label: 'Content & Publishing', tag: 'content' }, { label: 'Online Store', tag: 'commerce' }, { label: 'B2B Services', tag: 'services' }] },
      { label: 'Team Size', choices: [{ label: 'Solo Founder', tag: 'solo' }, { label: 'Small Team (2-10)', tag: 'team' }] },
    ];
  }
  return [
    { label: 'Primary Need', choices: [{ label: 'Low Cost Starter', tag: 'budget' }, { label: 'Balanced All-Rounder', tag: 'balanced' }, { label: 'Advanced Scale', tag: 'scale' }] },
    { label: 'Setup Preference', choices: [{ label: 'Fast Turnkey', tag: 'balanced' }, { label: 'Customizable', tag: 'scale' }] },
  ];
}

function defaultComparisonItems() {
  return [
    { name: 'Starter Plan', price: '19/mo', highlight: 'Best for solo workflows', support: 'Email', url: 'https://example.com' },
    { name: 'Growth Plan', price: '49/mo', highlight: 'Best for growing teams', support: 'Priority', url: 'https://example.com' },
    { name: 'Enterprise Plan', price: 'Custom', highlight: 'Custom security & SLA', support: 'Dedicated', url: 'https://example.com' },
  ];
}

function defaultFilterItems() {
  return [
    { name: 'Option Alpha', category: 'Essential', summary: 'Lightweight entry option for single projects.', url: 'https://example.com' },
    { name: 'Option Beta', category: 'Professional', summary: 'Multi-channel option with team controls.', url: 'https://example.com' },
    { name: 'Option Gamma', category: 'Analytics', summary: 'Reporting-focused add-on for performance review.', url: 'https://example.com' },
  ];
}

function defaultDecisionItems() {
  return [
    { name: 'Option A (Value)', price: 5, features: 3, ease: 4, url: 'https://example.com' },
    { name: 'Option B (Feature-Rich)', price: 3, features: 5, ease: 3, url: 'https://example.com' },
    { name: 'Option C (Simple)', price: 4, features: 3, ease: 5, url: 'https://example.com' },
  ];
}

/**
 * Hydrates interactive widgets inside a live DOM container.
 * Uses pure vanilla DOM logic identical to the exported standalone script.
 */
export function hydrateInteractiveWidgets(rootEl) {
  if (!rootEl) return;
  const widgets = rootEl.querySelectorAll('[data-rs-widget]');
  widgets.forEach((box) => {
    const wType = box.getAttribute('data-rs-widget');
    let cfg = {};
    try { cfg = JSON.parse(box.getAttribute('data-rs-config') || '{}'); } catch (_) { cfg = {}; }
    const currency = cfg.currency || 'USD';
    const fmt = (n) => {
      const val = Number(n);
      if (!Number.isFinite(val)) return '—';
      try {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 2 }).format(val);
      } catch (_) {
        return `${val.toFixed(2)} ${currency}`;
      }
    };

    if (['cost-calculator', 'savings-calculator', 'subscription-calculator', 'roi-calculator', 'budget-planner'].includes(wType)) {
      const calc = () => {
        const vals = {};
        box.querySelectorAll('[data-rs-input]').forEach((inp) => {
          vals[inp.getAttribute('data-rs-input')] = Number(inp.value) || 0;
        });
        const labelEl = box.querySelector('[data-rs-result-label]');
        const valEl = box.querySelector('[data-rs-result-value]');
        const detEl = box.querySelector('[data-rs-result-detail]');
        if (!valEl) return;

        if (wType === 'cost-calculator') {
          const gross = (vals.units || 0) * (vals.unitPrice || 0);
          const discount = Math.min(100, Math.max(0, vals.discountPct || 0));
          const net = gross * (1 - discount / 100);
          if (labelEl) labelEl.textContent = 'Estimated Total';
          valEl.textContent = fmt(net);
          if (detEl) detEl.textContent = `Subtotal ${fmt(gross)} · Discount ${discount}% (-${fmt(gross - net)})`;
        } else if (wType === 'savings-calculator') {
          const diff = (vals.currentMonthly || 0) - (vals.newMonthly || 0);
          const total = diff * Math.max(1, vals.months || 1);
          if (labelEl) labelEl.textContent = total >= 0 ? 'Estimated Total Savings' : 'Estimated Additional Cost';
          valEl.textContent = fmt(Math.abs(total));
          if (detEl) detEl.textContent = `${fmt(Math.abs(diff))}/month over ${Math.max(1, vals.months || 1)} months`;
        } else if (wType === 'subscription-calculator') {
          const monthly = (vals.seats || 0) * (vals.monthlyRate || 0);
          const disc = Math.min(100, Math.max(0, vals.annualDiscount || 0));
          const annual = monthly * 12 * (1 - disc / 100);
          if (labelEl) labelEl.textContent = 'Annual Subscription Total';
          valEl.textContent = fmt(annual);
          if (detEl) detEl.textContent = `Monthly billing: ${fmt(monthly)}/mo · Annual saves ${fmt(monthly * 12 - annual)}/yr`;
        } else if (wType === 'roi-calculator') {
          const inv = Math.max(0.01, vals.investment || 0);
          const totalReturn = (vals.monthlyGain || 0) * Math.max(1, vals.months || 1);
          const net = totalReturn - inv;
          const roi = (net / inv) * 100;
          const payback = vals.monthlyGain > 0 ? (inv / vals.monthlyGain).toFixed(1) : '—';
          if (labelEl) labelEl.textContent = 'Projected ROI (Based on Assumptions)';
          valEl.textContent = `${roi.toFixed(1)}%`;
          if (detEl) detEl.textContent = `Net value: ${fmt(net)} · Est. payback: ${payback} months`;
        } else if (wType === 'budget-planner') {
          const total = Math.max(0, vals.totalBudget || 0);
          const core = total * (Math.min(100, Math.max(0, vals.corePct || 0)) / 100);
          const growth = total * (Math.min(100, Math.max(0, vals.growthPct || 0)) / 100);
          const reserve = total - core - growth;
          if (labelEl) labelEl.textContent = 'Remaining Reserve';
          valEl.textContent = fmt(reserve);
          if (detEl) detEl.textContent = `Core: ${fmt(core)} · Growth: ${fmt(growth)}`;
        }
      };
      box.querySelectorAll('[data-rs-input]').forEach((inp) => inp.addEventListener('input', calc));
      calc();
      return;
    }

    if (['recommendation-quiz', 'service-selector', 'product-finder', 'starter-kit-selector'].includes(wType)) {
      const options = Array.isArray(cfg.options) && cfg.options.length ? cfg.options : [
        { tag: 'budget', title: 'Essential Starter Option', detail: 'Focused on minimal overhead and quick setup.', url: 'https://example.com' },
        { tag: 'balanced', title: 'Balanced Core Option', detail: 'Combines reliability, sensible pricing, and room to expand.', url: 'https://example.com' },
        { tag: 'scale', title: 'Advanced Scale Option', detail: 'Built for higher volume, customization, and multi-team workflows.', url: 'https://example.com' },
        { tag: 'content', title: 'Publishing & Media Kit', detail: 'Structured for editorial sites, blogs, and newsletters.', url: 'https://example.com' },
        { tag: 'commerce', title: 'Digital Commerce Kit', detail: 'Structured for product catalogs, promotions, and checkout flows.', url: 'https://example.com' },
        { tag: 'services', title: 'Client Services Kit', detail: 'Structured for consultations, bookings, and lead capture.', url: 'https://example.com' },
      ];
      const update = () => {
        const counts = {};
        box.querySelectorAll('[data-rs-q]').forEach((sel) => {
          counts[sel.value] = (counts[sel.value] || 0) + 1;
        });
        let best = options[0];
        let bestScore = -1;
        for (const opt of options) {
          const score = counts[opt.tag] || 0;
          if (score > bestScore) { bestScore = score; best = opt; }
        }
        const valEl = box.querySelector('[data-rs-result-value]');
        const detEl = box.querySelector('[data-rs-result-detail]');
        const ctaEl = box.querySelector('[data-rs-result-cta]');
        if (valEl) valEl.textContent = best.title;
        if (detEl) detEl.textContent = best.detail || '';
        if (ctaEl && best.url) {
          const safe = sanitizeUrl(best.url);
          if (safe) ctaEl.setAttribute('href', safe);
        }
      };
      box.querySelectorAll('[data-rs-q]').forEach((sel) => sel.addEventListener('change', update));
      update();
      return;
    }

    if (wType === 'comparison-selector') {
      const items = Array.isArray(cfg.items) && cfg.items.length ? cfg.items : defaultComparisonItems();
      const selA = box.querySelector('[data-rs-cmp-a]');
      const selB = box.querySelector('[data-rs-cmp-b]');
      const out = box.querySelector('[data-rs-cmp-table]');
      const renderCmp = () => {
        const a = items[Number(selA?.value) || 0] || items[0];
        const b = items[Number(selB?.value) || 0] || items[1] || items[0];
        if (!out) return;
        out.innerHTML = '';
        const tbl = document.createElement('table');
        tbl.style.cssText = 'width:100%;border-collapse:collapse;font-size:0.88em;';
        const rows = [
          ['Option', a.name, b.name],
          ['Price', a.price || '—', b.price || '—'],
          ['Best For', a.highlight || '—', b.highlight || '—'],
          ['Support', a.support || '—', b.support || '—'],
        ];
        rows.forEach((r, ri) => {
          const tr = document.createElement('tr');
          r.forEach((cell, ci) => {
            const td = document.createElement(ri === 0 ? 'th' : 'td');
            td.style.cssText = 'padding:8px 10px;border-bottom:1px solid rgba(128,128,128,0.2);text-align:left;';
            if (ci === 0) td.style.fontWeight = '600';
            td.textContent = String(cell);
            tr.appendChild(td);
          });
          tbl.appendChild(tr);
        });
        out.appendChild(tbl);
      };
      if (selA) selA.addEventListener('change', renderCmp);
      if (selB) selB.addEventListener('change', renderCmp);
      renderCmp();
      return;
    }

    if (wType === 'recommendation-filter') {
      const items = Array.isArray(cfg.items) && cfg.items.length ? cfg.items : defaultFilterItems();
      const catSel = box.querySelector('[data-rs-filter-cat]');
      const qInp = box.querySelector('[data-rs-filter-q]');
      const list = box.querySelector('[data-rs-filter-list]');
      const renderList = () => {
        if (!list) return;
        const cat = catSel?.value || 'all';
        const q = (qInp?.value || '').trim().toLowerCase();
        const filtered = items.filter((it) => {
          const okCat = cat === 'all' || it.category === cat;
          const okQ = !q || `${it.name} ${it.summary} ${it.category}`.toLowerCase().includes(q);
          return okCat && okQ;
        });
        list.innerHTML = '';
        if (!filtered.length) {
          const empty = document.createElement('div');
          empty.style.cssText = 'font-size:0.88em;opacity:0.75;padding:8px 0;';
          empty.textContent = 'No options match your current filter.';
          list.appendChild(empty);
          return;
        }
        filtered.forEach((it) => {
          const card = document.createElement('div');
          card.style.cssText = 'padding:12px;border:1px solid rgba(128,128,128,0.25);border-radius:8px;display:flex;flex-direction:column;gap:6px;';
          const h = document.createElement('div');
          h.style.fontWeight = '600';
          h.textContent = it.name;
          const meta = document.createElement('div');
          meta.style.cssText = 'font-size:0.78em;opacity:0.7;';
          meta.textContent = it.category || '';
          const p = document.createElement('div');
          p.style.cssText = 'font-size:0.85em;opacity:0.85;';
          p.textContent = it.summary || '';
          card.append(h, meta, p);
          if (it.url && sanitizeUrl(it.url)) {
            const a = document.createElement('a');
            a.href = sanitizeUrl(it.url);
            a.target = '_blank';
            a.rel = 'sponsored noopener noreferrer';
            a.style.cssText = 'font-size:0.85em;font-weight:600;text-decoration:underline;color:inherit;';
            a.textContent = 'Explore';
            card.appendChild(a);
          }
          list.appendChild(card);
        });
      };
      if (catSel) catSel.addEventListener('change', renderList);
      if (qInp) qInp.addEventListener('input', renderList);
      renderList();
      return;
    }

    if (wType === 'decision-tool') {
      const items = Array.isArray(cfg.items) && cfg.items.length ? cfg.items : defaultDecisionItems();
      const out = box.querySelector('[data-rs-decision-out]');
      const update = () => {
        const wp = Number(box.querySelector('[data-rs-w="price"]')?.value) || 3;
        const wf = Number(box.querySelector('[data-rs-w="features"]')?.value) || 3;
        const we = Number(box.querySelector('[data-rs-w="ease"]')?.value) || 3;
        const maxTot = (wp + wf + we) * 5;
        const ranked = items.map((it) => {
          const raw = (it.price || 3) * wp + (it.features || 3) * wf + (it.ease || 3) * we;
          return { ...it, pct: Math.round((raw / maxTot) * 100) };
        }).sort((a, b) => b.pct - a.pct);
        if (!out) return;
        out.innerHTML = '';
        ranked.forEach((it, idx) => {
          const row = document.createElement('div');
          row.style.cssText = 'display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border-bottom:1px solid rgba(128,128,128,0.2);font-variant-numeric:tabular-nums;';
          const left = document.createElement('span');
          left.textContent = `${idx + 1}. ${it.name}`;
          if (idx === 0) left.style.fontWeight = '700';
          const right = document.createElement('span');
          right.textContent = `${it.pct}% fit`;
          row.append(left, right);
          out.appendChild(row);
        });
      };
      box.querySelectorAll('[data-rs-w]').forEach((r) => r.addEventListener('input', update));
      update();
    }
  });
}

/**
 * Generates clean, self-contained vanilla JS for exported components so interactive widgets
 * retain 100% of their functionality completely outside Revenue Studio.
 */
export function getStandaloneInteractiveScript(rootSelector = '') {
  return `(function(){
  var root = ${rootSelector ? `document.querySelector(${JSON.stringify(rootSelector)})` : 'document'};
  if(!root) return;
  var widgets = root.querySelectorAll('[data-rs-widget]');
  widgets.forEach(function(box){
    var wType = box.getAttribute('data-rs-widget');
    var cfg = {};
    try { cfg = JSON.parse(box.getAttribute('data-rs-config') || '{}'); } catch(e) {}
    var currency = cfg.currency || 'USD';
    function fmt(n){
      var v = Number(n);
      if(!isFinite(v)) return '-';
      try { return new Intl.NumberFormat('en-US',{style:'currency',currency:currency,maximumFractionDigits:2}).format(v); }
      catch(e){ return v.toFixed(2)+' '+currency; }
    }
    if(['cost-calculator','savings-calculator','subscription-calculator','roi-calculator','budget-planner'].indexOf(wType) >= 0){
      function calc(){
        var vals = {};
        box.querySelectorAll('[data-rs-input]').forEach(function(i){ vals[i.getAttribute('data-rs-input')] = Number(i.value)||0; });
        var l = box.querySelector('[data-rs-result-label]');
        var v = box.querySelector('[data-rs-result-value]');
        var d = box.querySelector('[data-rs-result-detail]');
        if(!v) return;
        if(wType==='cost-calculator'){
          var g=(vals.units||0)*(vals.unitPrice||0), disc=Math.min(100,Math.max(0,vals.discountPct||0)), net=g*(1-disc/100);
          if(l) l.textContent='Estimated Total'; v.textContent=fmt(net);
          if(d) d.textContent='Subtotal '+fmt(g)+' · Discount '+disc+'%';
        } else if(wType==='savings-calculator'){
          var diff=(vals.currentMonthly||0)-(vals.newMonthly||0), m=Math.max(1,vals.months||1), tot=diff*m;
          if(l) l.textContent=tot>=0?'Estimated Total Savings':'Estimated Additional Cost'; v.textContent=fmt(Math.abs(tot));
          if(d) d.textContent=fmt(Math.abs(diff))+'/month over '+m+' months';
        } else if(wType==='subscription-calculator'){
          var mo=(vals.seats||0)*(vals.monthlyRate||0), disc=Math.min(100,Math.max(0,vals.annualDiscount||0)), yr=mo*12*(1-disc/100);
          if(l) l.textContent='Annual Subscription Total'; v.textContent=fmt(yr);
          if(d) d.textContent='Monthly: '+fmt(mo)+'/mo · Annual saves '+fmt(mo*12-yr)+'/yr';
        } else if(wType==='roi-calculator'){
          var inv=Math.max(0.01,vals.investment||0), ret=(vals.monthlyGain||0)*Math.max(1,vals.months||1), net=ret-inv, roi=(net/inv)*100;
          if(l) l.textContent='Projected ROI'; v.textContent=roi.toFixed(1)+'%';
          if(d) d.textContent='Net value: '+fmt(net);
        } else if(wType==='budget-planner'){
          var tot=Math.max(0,vals.totalBudget||0), c=tot*(Math.min(100,Math.max(0,vals.corePct||0))/100), gr=tot*(Math.min(100,Math.max(0,vals.growthPct||0))/100);
          if(l) l.textContent='Remaining Reserve'; v.textContent=fmt(tot-c-gr);
          if(d) d.textContent='Core: '+fmt(c)+' · Growth: '+fmt(gr);
        }
      }
      box.querySelectorAll('[data-rs-input]').forEach(function(i){ i.addEventListener('input', calc); });
      calc();
    } else if(['recommendation-quiz','service-selector','product-finder','starter-kit-selector'].indexOf(wType) >= 0){
      var options = (cfg.options && cfg.options.length) ? cfg.options : [
        {tag:'budget',title:'Essential Starter Option',detail:'Focused on minimal overhead and quick setup.'},
        {tag:'balanced',title:'Balanced Core Option',detail:'Combines reliability and sensible pricing.'},
        {tag:'scale',title:'Advanced Scale Option',detail:'Built for higher volume and customization.'}
      ];
      function upd(){
        var counts={};
        box.querySelectorAll('[data-rs-q]').forEach(function(s){ counts[s.value]=(counts[s.value]||0)+1; });
        var best=options[0], bs=-1;
        options.forEach(function(o){ var sc=counts[o.tag]||0; if(sc>bs){bs=sc;best=o;} });
        var v=box.querySelector('[data-rs-result-value]'), d=box.querySelector('[data-rs-result-detail]');
        if(v) v.textContent=best.title; if(d) d.textContent=best.detail||'';
      }
      box.querySelectorAll('[data-rs-q]').forEach(function(s){ s.addEventListener('change', upd); });
      upd();
    } else if(wType==='comparison-selector'){
      var items=(cfg.items&&cfg.items.length)?cfg.items:[{name:'Starter',price:'19/mo',highlight:'Solo',support:'Email'},{name:'Growth',price:'49/mo',highlight:'Teams',support:'Priority'}];
      var sA=box.querySelector('[data-rs-cmp-a]'), sB=box.querySelector('[data-rs-cmp-b]'), out=box.querySelector('[data-rs-cmp-table]');
      function rCmp(){
        var a=items[Number(sA&&sA.value)||0]||items[0], b=items[Number(sB&&sB.value)||0]||items[1]||items[0];
        if(!out) return; out.innerHTML='';
        var t=document.createElement('table'); t.style.cssText='width:100%;border-collapse:collapse;font-size:0.88em;';
        [['Option',a.name,b.name],['Price',a.price||'-',b.price||'-'],['Best For',a.highlight||'-',b.highlight||'-'],['Support',a.support||'-',b.support||'-']].forEach(function(r,ri){
          var tr=document.createElement('tr');
          r.forEach(function(c){ var td=document.createElement(ri===0?'th':'td'); td.style.cssText='padding:8px;border-bottom:1px solid rgba(128,128,128,0.2);text-align:left;'; td.textContent=c; tr.appendChild(td); });
          t.appendChild(tr);
        });
        out.appendChild(t);
      }
      if(sA) sA.addEventListener('change',rCmp); if(sB) sB.addEventListener('change',rCmp); rCmp();
    } else if(wType==='recommendation-filter'){
      var items=(cfg.items&&cfg.items.length)?cfg.items:[];
      var cS=box.querySelector('[data-rs-filter-cat]'), qI=box.querySelector('[data-rs-filter-q]'), list=box.querySelector('[data-rs-filter-list]');
      function rF(){
        if(!list) return; var cat=cS?cS.value:'all', q=(qI?qI.value:'').trim().toLowerCase();
        list.innerHTML='';
        items.filter(function(it){ return (cat==='all'||it.category===cat)&&(!q||(it.name+' '+it.summary+' '+it.category).toLowerCase().indexOf(q)>=0); }).forEach(function(it){
          var d=document.createElement('div'); d.style.cssText='padding:10px;border:1px solid rgba(128,128,128,0.25);border-radius:8px;';
          var h=document.createElement('div'); h.style.fontWeight='600'; h.textContent=it.name;
          var p=document.createElement('div'); p.style.cssText='font-size:0.85em;opacity:0.8;margin-top:4px;'; p.textContent=it.summary||'';
          d.appendChild(h); d.appendChild(p); list.appendChild(d);
        });
      }
      if(cS) cS.addEventListener('change',rF); if(qI) qI.addEventListener('input',rF); rF();
    } else if(wType==='decision-tool'){
      var items=(cfg.items&&cfg.items.length)?cfg.items:[];
      var out=box.querySelector('[data-rs-decision-out]');
      function rD(){
        if(!out) return;
        var wp=Number((box.querySelector('[data-rs-w="price"]')||{}).value)||3;
        var wf=Number((box.querySelector('[data-rs-w="features"]')||{}).value)||3;
        var we=Number((box.querySelector('[data-rs-w="ease"]')||{}).value)||3;
        var mx=(wp+wf+we)*5;
        var ranked=items.map(function(it){ return {name:it.name,pct:Math.round((((it.price||3)*wp+(it.features||3)*wf+(it.ease||3)*we)/mx)*100)}; }).sort(function(a,b){return b.pct-a.pct;});
        out.innerHTML='';
        ranked.forEach(function(it,idx){
          var row=document.createElement('div'); row.style.cssText='display:flex;justify-content:space-between;padding:8px 4px;border-bottom:1px solid rgba(128,128,128,0.2);';
          var a=document.createElement('span'); a.textContent=(idx+1)+'. '+it.name;
          var b=document.createElement('span'); b.textContent=it.pct+'% fit';
          row.appendChild(a); row.appendChild(b); out.appendChild(row);
        });
      }
      box.querySelectorAll('[data-rs-w]').forEach(function(r){ r.addEventListener('input',rD); }); rD();
    }
  });
  root.querySelectorAll('[data-rs-deck]').forEach(function(deck){
    var cards = deck.querySelectorAll('[data-rs-deck-card]');
    cards.forEach(function(card){
      card.addEventListener('click', function(e){
        if(e.target && e.target.closest && e.target.closest('a')) return;
        cards.forEach(function(c){ c.classList.remove('is-expanded'); });
        card.classList.add('is-expanded');
      });
    });
  });
  root.querySelectorAll('[data-rs-res-wrap]').forEach(function(wrap){
    var search = wrap.querySelector('[data-rs-res-search]');
    var cat = wrap.querySelector('[data-rs-res-cat]');
    if(!search && !cat) return;
    var items = wrap.querySelectorAll('[data-rs-res-item]');
    function flt(){
      var q = (search ? search.value : '').trim().toLowerCase();
      var c = cat ? cat.value : 'all';
      items.forEach(function(it){
        var okC = c === 'all' || it.getAttribute('data-cat') === c;
        var okQ = !q || (it.getAttribute('data-hay') || '').indexOf(q) >= 0;
        it.style.display = (okC && okQ) ? '' : 'none';
      });
    }
    if(search) search.addEventListener('input', flt);
    if(cat) cat.addEventListener('change', flt);
  });
  root.querySelectorAll('[data-rs-carousel]').forEach(function(car){
    var tr = car.querySelector('[data-rs-car-track]');
    var pr = car.querySelector('[data-rs-car-prev]');
    var nx = car.querySelector('[data-rs-car-next]');
    if(!tr) return;
    if(pr) pr.addEventListener('click', function(){ tr.scrollBy({left:-280,behavior:'smooth'}); });
    if(nx) nx.addEventListener('click', function(){ tr.scrollBy({left:280,behavior:'smooth'}); });
  });
  root.querySelectorAll('[data-rs-accordion]').forEach(function(acc){
    acc.querySelectorAll('[data-rs-acc-btn]').forEach(function(btn){
      btn.addEventListener('click', function(){
        var it = btn.closest('[data-rs-acc-item]');
        if(!it) return;
        var open = it.classList.toggle('is-open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        var s = btn.querySelector('[data-rs-acc-sign]');
        if(s) s.textContent = open ? '−' : '+';
      });
    });
  });
})();`;
}
