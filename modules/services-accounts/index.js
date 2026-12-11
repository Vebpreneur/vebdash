import {
  CURRENCIES,
  PROVIDER_CATALOG,
  addCustomCategory,
  computeMonthlyEquivalent,
  createIcon,
  daysUntilDate,
  deleteAccount,
  deleteBenefit,
  deleteCustomCategory,
  deleteService,
  el,
  exportStatePayload,
  formatCurrencyAmount,
  formatDaysRemaining,
  formatShortDate,
  getCategoryLabel,
  getCategoryMap,
  getOverviewStats,
  getProviderMonogram,
  getServiceCostsByCurrency,
  importStatePayload,
  isValidOptionalUrl,
  loadState,
  setAccountArchived,
  setBenefitArchived,
  setServiceArchived,
  subscribeStore,
  toggleAccountFavorite,
  toggleServiceFavorite,
  tr,
  upsertAccount,
  upsertBenefit,
  upsertService,
} from './store.js';

function createExternalLinkButton(url, label, compact = false) {
  if (!url) return null;
  return el(
    'a',
    {
      className: compact ? 'sa-btn sa-btn--sm' : 'sa-btn',
      href: url,
      target: '_blank',
      rel: 'noopener noreferrer',
      title: url,
    },
    createIcon('external', compact ? 12 : 14),
    label
  );
}

function createStarButton(isFav, onClick, ariaLabel) {
  const btn = el(
    'button',
    {
      type: 'button',
      className: `sa-star-btn${isFav ? ' is-fav' : ''}`,
      'aria-label': ariaLabel,
      'aria-pressed': String(Boolean(isFav)),
      title: ariaLabel,
    },
    createIcon('star', 15, Boolean(isFav))
  );
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    onClick();
  });
  return btn;
}

function getDateStatusClass(days, windowDays) {
  if (days === null || days === undefined) return 'sa-status-muted';
  if (days < 0) return 'sa-status-overdue';
  if (days <= windowDays) return 'sa-status-soon';
  return 'sa-status-muted';
}

function formatServiceCostSummary(costs) {
  if (!costs.length) return tr('billingCycle.free', 'Free');
  return costs
    .map((c) => formatCurrencyAmount(c.monthlyTotal, c.currency))
    .join(' · ');
}

function downloadJsonFile(payload, filename) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = el('a', { href: url, download: filename });
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function render(container, context = {}) {
  const user = context?.user || null;
  const hostSignal = context?.signal;
  if (hostSignal?.aborted) return;

  const initialState = loadState(user);

  const ui = {
    tab: 'overview',
    selectedServiceId: null,
    search: '',
    category: 'all',
    statusFilter: initialState.preferences.showArchived ? 'all' : 'active',
    billingFilter: 'all',
    favoritesOnly: false,
    sortBy: 'name',
    viewMode: initialState.preferences.defaultView || 'table',
    renewalFilter: 'all',
    benefitStatusFilter: 'active',
    feedback: null,
  };

  let state = initialState;
  let activeDialog = null;

  const toolbar = el(
    'div',
    { className: 'page-toolbar page-toolbar--narrow' },
    el('h1', { className: 'page-toolbar__title', textContent: tr('title', 'Services & Accounts') })
  );

  const contentRoot = el('div', { className: 'sa-content' });
  const body = el(
    'div',
    { className: 'app-page__body' },
    el('section', { className: 'page-section page-measure' }, contentRoot)
  );

  container.replaceChildren(toolbar, body);

  function closeDialog() {
    if (activeDialog) {
      if (activeDialog.open) activeDialog.close();
      activeDialog.remove();
      activeDialog = null;
    }
  }

  function showFeedback(text, isError = false) {
    ui.feedback = { text, isError };
    renderContent();
  }

  function openDialog(title, buildBody, buildFooter) {
    closeDialog();
    const closeBtn = el(
      'button',
      {
        type: 'button',
        className: 'sa-btn sa-btn--ghost sa-btn--icon',
        'aria-label': tr('actions.close', 'Close'),
      },
      createIcon('close', 16)
    );
    closeBtn.addEventListener('click', closeDialog);

    const dialogBody = el('div', { className: 'sa-dialog__body' });
    const dialogFoot = el('div', { className: 'sa-dialog__foot' });

    const dialog = el(
      'dialog',
      { className: 'sa-dialog', 'aria-label': title },
      el(
        'div',
        { className: 'sa-dialog__inner' },
        el('div', { className: 'sa-dialog__head' }, el('h2', { className: 'sa-dialog__title', textContent: title }), closeBtn),
        dialogBody,
        dialogFoot
      )
    );

    buildBody(dialogBody, dialog);
    buildFooter(dialogFoot, dialog);

    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) closeDialog();
    });
    dialog.addEventListener('cancel', (e) => {
      e.preventDefault();
      closeDialog();
    });

    contentRoot.appendChild(dialog);
    activeDialog = dialog;
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', 'true');
    }
  }

  function openConfirmDeleteModal(itemLabel, onConfirm) {
    openDialog(
      tr('actions.confirmDelete', 'Confirm delete'),
      (bodyEl) => {
        bodyEl.appendChild(
          el('p', {
            className: 'sa-hint',
            textContent: `${tr('actions.delete', 'Delete')}: ${itemLabel}`,
          })
        );
      },
      (footEl) => {
        const cancelBtn = el('button', {
          type: 'button',
          className: 'sa-btn',
          textContent: tr('actions.cancel', 'Cancel'),
        });
        cancelBtn.addEventListener('click', closeDialog);

        const delBtn = el('button', {
          type: 'button',
          className: 'sa-btn sa-btn--danger',
          textContent: tr('actions.confirmDelete', 'Confirm delete'),
        });
        delBtn.addEventListener('click', () => {
          closeDialog();
          onConfirm();
        });

        footEl.append(cancelBtn, delBtn);
      }
    );
  }

  function openServiceModal(existing = null, presetKey = null) {
    const isEdit = Boolean(existing);
    const preset = presetKey ? PROVIDER_CATALOG.find((p) => p.key === presetKey) : null;

    const presetSelect = el('select', { className: 'sa-select', id: 'sa-svc-preset' });
    presetSelect.appendChild(
      el('option', { value: 'custom', textContent: tr('forms.customProvider', 'Custom provider') })
    );
    for (const p of PROVIDER_CATALOG) {
      presetSelect.appendChild(el('option', { value: p.key, textContent: p.name }));
    }
    presetSelect.value = existing?.providerKey || preset?.key || 'custom';

    const nameInput = el('input', {
      className: 'sa-input',
      id: 'sa-svc-name',
      type: 'text',
      required: true,
      placeholder: tr('forms.serviceNamePlaceholder', 'e.g. GitHub, Vercel'),
      value: existing?.name || preset?.name || '',
    });

    const catSelect = el('select', { className: 'sa-select', id: 'sa-svc-cat' });
    for (const c of state.categories) {
      catSelect.appendChild(el('option', { value: c.id, textContent: getCategoryLabel(c) }));
    }
    catSelect.value = existing?.categoryId || preset?.categoryId || 'other';

    const websiteInput = el('input', {
      className: 'sa-input',
      id: 'sa-svc-web',
      type: 'url',
      placeholder: 'https://...',
      value: existing?.websiteUrl || preset?.websiteUrl || '',
    });
    const dashboardInput = el('input', {
      className: 'sa-input',
      id: 'sa-svc-dash',
      type: 'url',
      placeholder: 'https://...',
      value: existing?.dashboardUrl || preset?.dashboardUrl || '',
    });
    const billingInput = el('input', {
      className: 'sa-input',
      id: 'sa-svc-bill',
      type: 'url',
      placeholder: 'https://...',
      value: existing?.billingUrl || preset?.billingUrl || '',
    });
    const favInput = el('input', {
      type: 'checkbox',
      checked: Boolean(existing?.favorite),
    });
    const notesInput = el('textarea', {
      className: 'sa-textarea',
      id: 'sa-svc-notes',
      placeholder: tr('forms.notesPlaceholder', 'Optional notes'),
    });
    notesInput.value = existing?.notes || '';

    const errBox = el('div', { className: 'sa-error' });

    presetSelect.addEventListener('change', () => {
      const selected = PROVIDER_CATALOG.find((p) => p.key === presetSelect.value);
      if (selected) {
        if (!nameInput.value.trim() || PROVIDER_CATALOG.some((p) => p.name === nameInput.value.trim())) {
          nameInput.value = selected.name;
        }
        catSelect.value = selected.categoryId;
        websiteInput.value = selected.websiteUrl;
        dashboardInput.value = selected.dashboardUrl;
        billingInput.value = selected.billingUrl;
      }
    });

    openDialog(
      isEdit
        ? tr('forms.editServiceTitle', 'Edit service')
        : tr('forms.newServiceTitle', 'Add service'),
      (bodyEl) => {
        bodyEl.append(
          el(
            'div',
            { className: 'sa-field' },
            el('label', { className: 'sa-label', for: 'sa-svc-preset', textContent: tr('forms.providerPreset', 'Provider preset') }),
            presetSelect
          ),
          el(
            'div',
            { className: 'sa-field-grid' },
            el(
              'div',
              { className: 'sa-field' },
              el('label', { className: 'sa-label', for: 'sa-svc-name', textContent: tr('forms.serviceName', 'Service name') }),
              nameInput
            ),
            el(
              'div',
              { className: 'sa-field' },
              el('label', { className: 'sa-label', for: 'sa-svc-cat', textContent: tr('forms.category', 'Category') }),
              catSelect
            )
          ),
          el(
            'div',
            { className: 'sa-field' },
            el('label', { className: 'sa-label', for: 'sa-svc-dash', textContent: tr('forms.dashboardUrl', 'Dashboard link') }),
            dashboardInput
          ),
          el(
            'div',
            { className: 'sa-field-grid' },
            el(
              'div',
              { className: 'sa-field' },
              el('label', { className: 'sa-label', for: 'sa-svc-web', textContent: tr('forms.websiteUrl', 'Website URL') }),
              websiteInput
            ),
            el(
              'div',
              { className: 'sa-field' },
              el('label', { className: 'sa-label', for: 'sa-svc-bill', textContent: tr('forms.billingUrl', 'Billing link') }),
              billingInput
            )
          ),
          el('div', { className: 'sa-hint', textContent: tr('forms.urlHint', 'Only http:// or https:// links.') }),
          el('label', { className: 'sa-check' }, favInput, tr('forms.favoriteLabel', 'Pin as favorite')),
          el(
            'div',
            { className: 'sa-field' },
            el('label', { className: 'sa-label', for: 'sa-svc-notes', textContent: tr('forms.notes', 'Notes') }),
            notesInput
          ),
          el('div', { className: 'sa-hint', textContent: tr('forms.securityReminder', 'Never store passwords or API keys.') }),
          errBox
        );
      },
      (footEl) => {
        const cancelBtn = el('button', {
          type: 'button',
          className: 'sa-btn',
          textContent: tr('actions.cancel', 'Cancel'),
        });
        cancelBtn.addEventListener('click', closeDialog);

        const saveBtn = el('button', {
          type: 'button',
          className: 'sa-btn sa-btn--primary',
          textContent: tr('actions.save', 'Save'),
        });
        saveBtn.addEventListener('click', () => {
          errBox.textContent = '';
          if (!nameInput.value.trim()) {
            errBox.textContent = tr('forms.requiredField', 'This field is required.');
            nameInput.focus();
            return;
          }
          if (
            !isValidOptionalUrl(websiteInput.value) ||
            !isValidOptionalUrl(dashboardInput.value) ||
            !isValidOptionalUrl(billingInput.value)
          ) {
            errBox.textContent = tr('forms.invalidUrl', 'Enter a valid http:// or https:// URL.');
            return;
          }
          const res = upsertService(user, {
            id: existing?.id,
            providerKey: presetSelect.value,
            name: nameInput.value,
            categoryId: catSelect.value,
            websiteUrl: websiteInput.value,
            dashboardUrl: dashboardInput.value,
            billingUrl: billingInput.value,
            favorite: favInput.checked,
            notes: notesInput.value,
          });
          state = res.state;
          closeDialog();
          renderContent();
        });

        footEl.append(cancelBtn, saveBtn);
      }
    );
  }

  function openAccountModal(existing = null, defaultServiceId = null) {
    const isEdit = Boolean(existing);
    const activeServices = state.services.filter((s) => !s.archived || s.id === existing?.serviceId);
    if (!activeServices.length) {
      openServiceModal();
      return;
    }

    const svcSelect = el('select', { className: 'sa-select', id: 'sa-acc-svc' });
    for (const s of activeServices) {
      svcSelect.appendChild(el('option', { value: s.id, textContent: s.name }));
    }
    svcSelect.value = existing?.serviceId || defaultServiceId || activeServices[0].id;

    const labelInput = el('input', {
      className: 'sa-input',
      id: 'sa-acc-label',
      type: 'text',
      required: true,
      placeholder: tr('forms.accountLabelPlaceholder', 'e.g. Personal, Work Org'),
      value: existing?.label || '',
    });

    const identInput = el('input', {
      className: 'sa-input',
      id: 'sa-acc-ident',
      type: 'text',
      placeholder: tr('forms.identifierPlaceholder', 'e.g. name@example.com or @org'),
      value: existing?.identifier || '',
    });

    const roleInput = el('input', {
      className: 'sa-input',
      id: 'sa-acc-role',
      type: 'text',
      placeholder: tr('forms.rolePlaceholder', 'e.g. Owner, Admin'),
      value: existing?.role || '',
    });

    const planInput = el('input', {
      className: 'sa-input',
      id: 'sa-acc-plan',
      type: 'text',
      placeholder: tr('forms.planNamePlaceholder', 'e.g. Free, Pro, Team'),
      value: existing?.planName || '',
    });

    const cycleSelect = el('select', { className: 'sa-select', id: 'sa-acc-cycle' });
    for (const cycle of ['free', 'monthly', 'quarterly', 'yearly', 'one_time', 'custom']) {
      cycleSelect.appendChild(
        el('option', { value: cycle, textContent: tr(`billingCycle.${cycle}`, cycle) })
      );
    }
    cycleSelect.value = existing?.billingCycle || 'free';

    const customMonthsInput = el('input', {
      className: 'sa-input',
      id: 'sa-acc-months',
      type: 'number',
      min: '1',
      max: '120',
      value: String(existing?.customIntervalMonths || 1),
    });
    const customMonthsWrap = el(
      'div',
      { className: 'sa-field' },
      el('label', { className: 'sa-label', for: 'sa-acc-months', textContent: tr('forms.customMonths', 'Interval (months)') }),
      customMonthsInput
    );

    const costInput = el('input', {
      className: 'sa-input',
      id: 'sa-acc-cost',
      type: 'number',
      min: '0',
      step: '0.01',
      value: existing ? String(existing.costAmount) : '0',
    });

    const curSelect = el('select', { className: 'sa-select', id: 'sa-acc-cur' });
    const currencySet = new Set(CURRENCIES);
    if (existing?.currency) currencySet.add(existing.currency);
    currencySet.add(state.preferences.defaultCurrency);
    for (const c of currencySet) {
      curSelect.appendChild(el('option', { value: c, textContent: c }));
    }
    curSelect.value = existing?.currency || state.preferences.defaultCurrency || 'SEK';

    const renewalInput = el('input', {
      className: 'sa-input',
      id: 'sa-acc-renewal',
      type: 'date',
      value: existing?.renewalDate || '',
    });

    const statusSelect = el('select', { className: 'sa-select', id: 'sa-acc-status' });
    for (const st of ['active', 'trial', 'paused', 'canceled']) {
      statusSelect.appendChild(
        el('option', { value: st, textContent: tr(`accountStatus.${st}`, st) })
      );
    }
    statusSelect.value = existing?.status || 'active';

    const dashInput = el('input', {
      className: 'sa-input',
      id: 'sa-acc-dash',
      type: 'url',
      placeholder: 'https://...',
      value: existing?.dashboardUrl || '',
    });

    const autoRenewInput = el('input', {
      type: 'checkbox',
      checked: existing ? Boolean(existing.autoRenew) : true,
    });
    const favInput = el('input', {
      type: 'checkbox',
      checked: Boolean(existing?.favorite),
    });

    const notesInput = el('textarea', {
      className: 'sa-textarea',
      id: 'sa-acc-notes',
      placeholder: tr('forms.notesPlaceholder', 'Optional notes'),
    });
    notesInput.value = existing?.notes || '';

    const errBox = el('div', { className: 'sa-error' });

    function syncCycleFields() {
      const isFree = cycleSelect.value === 'free';
      costInput.disabled = isFree;
      if (isFree) costInput.value = '0';
      customMonthsWrap.style.display = cycleSelect.value === 'custom' ? 'flex' : 'none';
    }
    cycleSelect.addEventListener('change', syncCycleFields);
    syncCycleFields();

    openDialog(
      isEdit
        ? tr('forms.editAccountTitle', 'Edit account')
        : tr('forms.newAccountTitle', 'Add account'),
      (bodyEl) => {
        bodyEl.append(
          el(
            'div',
            { className: 'sa-field-grid' },
            el(
              'div',
              { className: 'sa-field' },
              el('label', { className: 'sa-label', for: 'sa-acc-svc', textContent: tr('forms.selectService', 'Service') }),
              svcSelect
            ),
            el(
              'div',
              { className: 'sa-field' },
              el('label', { className: 'sa-label', for: 'sa-acc-label', textContent: tr('forms.accountLabel', 'Account label') }),
              labelInput
            )
          ),
          el(
            'div',
            { className: 'sa-field-grid' },
            el(
              'div',
              { className: 'sa-field' },
              el('label', { className: 'sa-label', for: 'sa-acc-ident', textContent: tr('forms.identifier', 'Handle / email') }),
              identInput
            ),
            el(
              'div',
              { className: 'sa-field' },
              el('label', { className: 'sa-label', for: 'sa-acc-role', textContent: tr('forms.role', 'Role') }),
              roleInput
            )
          ),
          el(
            'div',
            { className: 'sa-field-grid' },
            el(
              'div',
              { className: 'sa-field' },
              el('label', { className: 'sa-label', for: 'sa-acc-plan', textContent: tr('forms.planName', 'Plan') }),
              planInput
            ),
            el(
              'div',
              { className: 'sa-field' },
              el('label', { className: 'sa-label', for: 'sa-acc-status', textContent: tr('forms.status', 'Status') }),
              statusSelect
            )
          ),
          el(
            'div',
            { className: 'sa-field-grid' },
            el(
              'div',
              { className: 'sa-field' },
              el('label', { className: 'sa-label', for: 'sa-acc-cycle', textContent: tr('forms.billingCycle', 'Billing cycle') }),
              cycleSelect
            ),
            el(
              'div',
              { className: 'sa-field' },
              el('label', { className: 'sa-label', for: 'sa-acc-renewal', textContent: tr('forms.renewalDate', 'Renewal date') }),
              renewalInput
            )
          ),
          customMonthsWrap,
          el(
            'div',
            { className: 'sa-field-grid' },
            el(
              'div',
              { className: 'sa-field' },
              el('label', { className: 'sa-label', for: 'sa-acc-cost', textContent: tr('forms.costAmount', 'Cost') }),
              costInput
            ),
            el(
              'div',
              { className: 'sa-field' },
              el('label', { className: 'sa-label', for: 'sa-acc-cur', textContent: tr('forms.currency', 'Currency') }),
              curSelect
            )
          ),
          el(
            'div',
            { className: 'sa-field' },
            el('label', { className: 'sa-label', for: 'sa-acc-dash', textContent: tr('forms.accountDashboardUrl', 'Account dashboard URL') }),
            dashInput
          ),
          el(
            'div',
            { className: 'sa-field-grid' },
            el('label', { className: 'sa-check' }, autoRenewInput, tr('forms.autoRenew', 'Auto-renewal')),
            el('label', { className: 'sa-check' }, favInput, tr('forms.favoriteLabel', 'Pin as favorite'))
          ),
          el(
            'div',
            { className: 'sa-field' },
            el('label', { className: 'sa-label', for: 'sa-acc-notes', textContent: tr('forms.notes', 'Notes') }),
            notesInput
          ),
          el('div', { className: 'sa-hint', textContent: tr('forms.securityReminder', 'Never store passwords or API keys.') }),
          errBox
        );
      },
      (footEl) => {
        const cancelBtn = el('button', {
          type: 'button',
          className: 'sa-btn',
          textContent: tr('actions.cancel', 'Cancel'),
        });
        cancelBtn.addEventListener('click', closeDialog);

        const saveBtn = el('button', {
          type: 'button',
          className: 'sa-btn sa-btn--primary',
          textContent: tr('actions.save', 'Save'),
        });
        saveBtn.addEventListener('click', () => {
          errBox.textContent = '';
          if (!labelInput.value.trim()) {
            errBox.textContent = tr('forms.requiredField', 'This field is required.');
            labelInput.focus();
            return;
          }
          const costNum = Number(costInput.value);
          if (!Number.isFinite(costNum) || costNum < 0) {
            errBox.textContent = tr('forms.invalidNumber', 'Enter a valid non-negative number.');
            costInput.focus();
            return;
          }
          if (!isValidOptionalUrl(dashInput.value)) {
            errBox.textContent = tr('forms.invalidUrl', 'Enter a valid http:// or https:// URL.');
            dashInput.focus();
            return;
          }
          const res = upsertAccount(user, {
            id: existing?.id,
            serviceId: svcSelect.value,
            label: labelInput.value,
            identifier: identInput.value,
            role: roleInput.value,
            planName: planInput.value,
            billingCycle: cycleSelect.value,
            customIntervalMonths: Number(customMonthsInput.value) || 1,
            costAmount: cycleSelect.value === 'free' ? 0 : costNum,
            currency: curSelect.value,
            renewalDate: renewalInput.value,
            autoRenew: autoRenewInput.checked,
            status: statusSelect.value,
            dashboardUrl: dashInput.value,
            favorite: favInput.checked,
            notes: notesInput.value,
          });
          state = res.state;
          closeDialog();
          renderContent();
        });

        footEl.append(cancelBtn, saveBtn);
      }
    );
  }

  function openBenefitModal(existing = null, defaultServiceId = '') {
    const isEdit = Boolean(existing);

    const titleInput = el('input', {
      className: 'sa-input',
      id: 'sa-ben-title',
      type: 'text',
      required: true,
      placeholder: tr('forms.benefitTitlePlaceholder', 'e.g. GitHub Student Developer Pack'),
      value: existing?.title || '',
    });

    const svcSelect = el('select', { className: 'sa-select', id: 'sa-ben-svc' });
    svcSelect.appendChild(el('option', { value: '', textContent: tr('forms.noneOption', 'None') }));
    for (const s of state.services) {
      if (!s.archived || s.id === existing?.serviceId) {
        svcSelect.appendChild(el('option', { value: s.id, textContent: s.name }));
      }
    }
    svcSelect.value = existing?.serviceId || defaultServiceId || '';

    const accSelect = el('select', { className: 'sa-select', id: 'sa-ben-acc' });
    function populateAccountOptions(selectedAccId) {
      accSelect.replaceChildren(
        el('option', { value: '', textContent: tr('forms.noneOption', 'None') })
      );
      const svcId = svcSelect.value;
      const list = state.accounts.filter(
        (a) => (!a.archived || a.id === selectedAccId) && (!svcId || a.serviceId === svcId)
      );
      for (const a of list) {
        accSelect.appendChild(el('option', { value: a.id, textContent: a.label }));
      }
      accSelect.value = selectedAccId && list.some((a) => a.id === selectedAccId) ? selectedAccId : '';
    }
    populateAccountOptions(existing?.accountId || '');
    svcSelect.addEventListener('change', () => populateAccountOptions(''));

    const providerInput = el('input', {
      className: 'sa-input',
      id: 'sa-ben-prov',
      type: 'text',
      placeholder: tr('forms.benefitProvider', 'Provider name'),
      value: existing?.providerName || '',
    });

    const typeSelect = el('select', { className: 'sa-select', id: 'sa-ben-type' });
    for (const bt of ['student', 'promo_credit', 'startup_grant', 'trial', 'discount']) {
      typeSelect.appendChild(
        el('option', { value: bt, textContent: tr(`benefitType.${bt}`, bt) })
      );
    }
    typeSelect.value = existing?.type || 'student';

    const statusSelect = el('select', { className: 'sa-select', id: 'sa-ben-status' });
    for (const bs of ['active', 'upcoming', 'used', 'expired']) {
      statusSelect.appendChild(
        el('option', { value: bs, textContent: tr(`benefitStatus.${bs}`, bs) })
      );
    }
    statusSelect.value = existing?.status || 'active';

    const amountInput = el('input', {
      className: 'sa-input',
      id: 'sa-ben-amount',
      type: 'number',
      min: '0',
      step: '0.01',
      value: existing?.creditAmount != null ? String(existing.creditAmount) : '',
    });

    const curSelect = el('select', { className: 'sa-select', id: 'sa-ben-cur' });
    const currencySet = new Set(CURRENCIES);
    if (existing?.currency) currencySet.add(existing.currency);
    currencySet.add(state.preferences.defaultCurrency);
    for (const c of currencySet) {
      curSelect.appendChild(el('option', { value: c, textContent: c }));
    }
    curSelect.value = existing?.currency || state.preferences.defaultCurrency || 'SEK';

    const expiresInput = el('input', {
      className: 'sa-input',
      id: 'sa-ben-exp',
      type: 'date',
      value: existing?.expiresAt || '',
    });

    const urlInput = el('input', {
      className: 'sa-input',
      id: 'sa-ben-url',
      type: 'url',
      placeholder: 'https://...',
      value: existing?.url || '',
    });

    const verifyInput = el('input', {
      type: 'checkbox',
      checked: Boolean(existing?.verificationRequired),
    });

    const notesInput = el('textarea', {
      className: 'sa-textarea',
      id: 'sa-ben-notes',
      placeholder: tr('forms.notesPlaceholder', 'Optional notes'),
    });
    notesInput.value = existing?.notes || '';

    const errBox = el('div', { className: 'sa-error' });

    openDialog(
      isEdit
        ? tr('forms.editBenefitTitle', 'Edit benefit')
        : tr('forms.newBenefitTitle', 'Add benefit'),
      (bodyEl) => {
        bodyEl.append(
          el(
            'div',
            { className: 'sa-field' },
            el('label', { className: 'sa-label', for: 'sa-ben-title', textContent: tr('forms.benefitTitle', 'Title') }),
            titleInput
          ),
          el(
            'div',
            { className: 'sa-field-grid' },
            el(
              'div',
              { className: 'sa-field' },
              el('label', { className: 'sa-label', for: 'sa-ben-svc', textContent: tr('forms.linkedService', 'Linked service') }),
              svcSelect
            ),
            el(
              'div',
              { className: 'sa-field' },
              el('label', { className: 'sa-label', for: 'sa-ben-acc', textContent: tr('forms.linkedAccount', 'Linked account') }),
              accSelect
            )
          ),
          el(
            'div',
            { className: 'sa-field' },
            el('label', { className: 'sa-label', for: 'sa-ben-prov', textContent: tr('forms.benefitProvider', 'Provider') }),
            providerInput
          ),
          el(
            'div',
            { className: 'sa-field-grid' },
            el(
              'div',
              { className: 'sa-field' },
              el('label', { className: 'sa-label', for: 'sa-ben-type', textContent: tr('forms.benefitType', 'Type') }),
              typeSelect
            ),
            el(
              'div',
              { className: 'sa-field' },
              el('label', { className: 'sa-label', for: 'sa-ben-status', textContent: tr('forms.status', 'Status') }),
              statusSelect
            )
          ),
          el(
            'div',
            { className: 'sa-field-grid' },
            el(
              'div',
              { className: 'sa-field' },
              el('label', { className: 'sa-label', for: 'sa-ben-amount', textContent: tr('forms.creditAmount', 'Credit value') }),
              amountInput
            ),
            el(
              'div',
              { className: 'sa-field' },
              el('label', { className: 'sa-label', for: 'sa-ben-cur', textContent: tr('forms.currency', 'Currency') }),
              curSelect
            )
          ),
          el(
            'div',
            { className: 'sa-field-grid' },
            el(
              'div',
              { className: 'sa-field' },
              el('label', { className: 'sa-label', for: 'sa-ben-exp', textContent: tr('forms.expiresAt', 'Expiration date') }),
              expiresInput
            ),
            el(
              'div',
              { className: 'sa-field' },
              el('label', { className: 'sa-label', for: 'sa-ben-url', textContent: tr('forms.websiteUrl', 'Link') }),
              urlInput
            )
          ),
          el('label', { className: 'sa-check' }, verifyInput, tr('forms.verificationRequired', 'Requires re-verification')),
          el(
            'div',
            { className: 'sa-field' },
            el('label', { className: 'sa-label', for: 'sa-ben-notes', textContent: tr('forms.notes', 'Notes') }),
            notesInput
          ),
          errBox
        );
      },
      (footEl) => {
        const cancelBtn = el('button', {
          type: 'button',
          className: 'sa-btn',
          textContent: tr('actions.cancel', 'Cancel'),
        });
        cancelBtn.addEventListener('click', closeDialog);

        const saveBtn = el('button', {
          type: 'button',
          className: 'sa-btn sa-btn--primary',
          textContent: tr('actions.save', 'Save'),
        });
        saveBtn.addEventListener('click', () => {
          errBox.textContent = '';
          if (!titleInput.value.trim()) {
            errBox.textContent = tr('forms.requiredField', 'This field is required.');
            titleInput.focus();
            return;
          }
          if (amountInput.value !== '' && (!Number.isFinite(Number(amountInput.value)) || Number(amountInput.value) < 0)) {
            errBox.textContent = tr('forms.invalidNumber', 'Enter a valid non-negative number.');
            amountInput.focus();
            return;
          }
          if (!isValidOptionalUrl(urlInput.value)) {
            errBox.textContent = tr('forms.invalidUrl', 'Enter a valid http:// or https:// URL.');
            urlInput.focus();
            return;
          }
          const res = upsertBenefit(user, {
            id: existing?.id,
            title: titleInput.value,
            serviceId: svcSelect.value,
            accountId: accSelect.value,
            providerName: providerInput.value,
            type: typeSelect.value,
            status: statusSelect.value,
            creditAmount: amountInput.value === '' ? null : Number(amountInput.value),
            currency: curSelect.value,
            expiresAt: expiresInput.value,
            verificationRequired: verifyInput.checked,
            url: urlInput.value,
            notes: notesInput.value,
          });
          state = res.state;
          closeDialog();
          renderContent();
        });

        footEl.append(cancelBtn, saveBtn);
      }
    );
  }

  function openCategoriesModal() {
    openDialog(
      tr('categories.manageTitle', 'Manage categories'),
      (bodyEl) => {
        const input = el('input', {
          className: 'sa-input',
          type: 'text',
          placeholder: tr('categories.newPlaceholder', 'New category name...'),
        });
        const addBtn = el('button', {
          type: 'button',
          className: 'sa-btn sa-btn--primary',
          textContent: tr('actions.add', 'Add'),
        });
        const listWrap = el('div');

        function renderList() {
          listWrap.replaceChildren();
          for (const cat of state.categories) {
            const count = state.services.filter((s) => s.categoryId === cat.id).length;
            const right = el('div', { className: 'sa-row-inline' });
            right.appendChild(
              el('span', {
                className: 'sa-hint sa-mono-text',
                textContent: `${tr('categories.inUseCount', `${count} services`, { count })} · ${
                  cat.isCustom ? tr('categories.custom', 'Custom') : tr('categories.builtIn', 'Built-in')
                }`,
              })
            );
            if (cat.isCustom) {
              const delBtn = el(
                'button',
                {
                  type: 'button',
                  className: 'sa-btn sa-btn--ghost sa-btn--icon',
                  'aria-label': tr('actions.delete', 'Delete'),
                  title: tr('categories.deleteWarning', 'Services move to Other'),
                },
                createIcon('trash', 14)
              );
              delBtn.addEventListener('click', () => {
                state = deleteCustomCategory(user, cat.id);
                renderList();
                renderContent();
              });
              right.appendChild(delBtn);
            }
            listWrap.appendChild(
              el(
                'div',
                { className: 'sa-cat-row' },
                el('span', { textContent: getCategoryLabel(cat) }),
                right
              )
            );
          }
        }

        function handleAdd() {
          if (!input.value.trim()) return;
          state = addCustomCategory(user, input.value);
          input.value = '';
          renderList();
          renderContent();
        }

        addBtn.addEventListener('click', handleAdd);
        input.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            handleAdd();
          }
        });

        renderList();
        bodyEl.append(
          el('div', { className: 'sa-row-inline' }, input, addBtn),
          listWrap,
          el('div', { className: 'sa-hint', textContent: tr('categories.deleteWarning', 'Services move to Other.') })
        );
      },
      (footEl) => {
        const doneBtn = el('button', {
          type: 'button',
          className: 'sa-btn',
          textContent: tr('actions.close', 'Close'),
        });
        doneBtn.addEventListener('click', closeDialog);
        footEl.appendChild(doneBtn);
      }
    );
  }

  function openImportExportModal() {
    openDialog(
      tr('io.title', 'Import & export JSON'),
      (bodyEl) => {
        const exportBtn = el(
          'button',
          { type: 'button', className: 'sa-btn sa-btn--primary' },
          createIcon('download', 14),
          tr('actions.exportJson', 'Export JSON')
        );
        exportBtn.addEventListener('click', () => {
          const payload = exportStatePayload(user);
          const dateSlug = new Date().toISOString().slice(0, 10);
          downloadJsonFile(payload, `vebdash-services-accounts-${dateSlug}.json`);
          showFeedback(tr('io.exportSuccess', 'Export completed.'));
        });

        const modeMerge = el('input', {
          type: 'radio',
          name: 'sa-import-mode',
          value: 'merge',
          checked: true,
        });
        const modeReplace = el('input', {
          type: 'radio',
          name: 'sa-import-mode',
          value: 'replace',
        });

        const fileInput = el('input', {
          type: 'file',
          accept: 'application/json,.json',
          className: 'sa-input',
        });
        const statusMsg = el('div', { className: 'sa-hint' });

        fileInput.addEventListener('change', async () => {
          const file = fileInput.files?.[0];
          if (!file) return;
          try {
            const text = await file.text();
            const mode = modeReplace.checked ? 'replace' : 'merge';
            const res = importStatePayload(user, text, mode);
            if (!res.ok) {
              statusMsg.className = 'sa-error';
              statusMsg.textContent = tr('io.importError', `Import failed: ${res.error}`, {
                reason: res.error,
              });
              return;
            }
            state = res.state;
            let msg = tr(
              'io.importSuccess',
              `Imported ${res.summary.services} services, ${res.summary.accounts} accounts, ${res.summary.benefits} benefits.`,
              res.summary
            );
            if (res.summary.strippedSecrets > 0) {
              msg += ` ${tr(
                'io.importStripped',
                `${res.summary.strippedSecrets} sensitive fields were stripped.`,
                { count: res.summary.strippedSecrets }
              )}`;
            }
            closeDialog();
            showFeedback(msg);
          } catch {
            statusMsg.className = 'sa-error';
            statusMsg.textContent = tr('io.importError', 'Could not read file.', {
              reason: 'Unreadable file',
            });
          }
        });

        bodyEl.append(
          el(
            'div',
            { className: 'sa-field' },
            el('div', { className: 'sa-label', textContent: tr('actions.exportJson', 'Export JSON') }),
            el('div', { className: 'sa-hint', textContent: tr('io.exportDesc', 'Download a JSON backup.') }),
            el('div', { className: 'sa-row-inline' }, exportBtn)
          ),
          el('hr', { className: 'sa-divider' }),
          el(
            'div',
            { className: 'sa-field' },
            el('div', { className: 'sa-label', textContent: tr('actions.importJson', 'Import JSON') }),
            el('div', { className: 'sa-hint', textContent: tr('io.importDesc', 'Import a JSON backup.') }),
            el(
              'div',
              { className: 'sa-row-inline' },
              el('label', { className: 'sa-check' }, modeMerge, tr('io.modeMerge', 'Merge')),
              el('label', { className: 'sa-check' }, modeReplace, tr('io.modeReplace', 'Replace'))
            ),
            fileInput,
            statusMsg
          )
        );
      },
      (footEl) => {
        const closeBtn = el('button', {
          type: 'button',
          className: 'sa-btn',
          textContent: tr('actions.close', 'Close'),
        });
        closeBtn.addEventListener('click', closeDialog);
        footEl.appendChild(closeBtn);
      }
    );
  }

  /* ---------- Views ---------- */

  function renderTopBar() {
    const tabs = [
      { id: 'overview', label: tr('tabs.overview', 'Overview') },
      { id: 'services', label: tr('tabs.services', 'Services & Accounts') },
      { id: 'renewals', label: tr('tabs.renewals', 'Renewals') },
      { id: 'benefits', label: tr('tabs.benefits', 'Benefits & Credits') },
    ];

    const tabBar = el('div', { className: 'sa-tabs', role: 'tablist' });
    for (const item of tabs) {
      const active = ui.tab === item.id && !ui.selectedServiceId;
      const btn = el('button', {
        type: 'button',
        role: 'tab',
        className: `sa-tab${active ? ' is-active' : ''}`,
        'aria-selected': String(active),
        textContent: item.label,
      });
      btn.addEventListener('click', () => {
        ui.tab = item.id;
        ui.selectedServiceId = null;
        renderContent();
      });
      tabBar.appendChild(btn);
    }

    const catBtn = el(
      'button',
      { type: 'button', className: 'sa-btn' },
      createIcon('tag', 14),
      tr('actions.manageCategories', 'Categories')
    );
    catBtn.addEventListener('click', openCategoriesModal);

    const ioBtn = el(
      'button',
      { type: 'button', className: 'sa-btn' },
      createIcon('download', 14),
      tr('actions.importExport', 'Import / Export')
    );
    ioBtn.addEventListener('click', openImportExportModal);

    const primaryBtn = el(
      'button',
      { type: 'button', className: 'sa-btn sa-btn--primary' },
      createIcon('plus', 14),
      ui.tab === 'benefits'
        ? tr('actions.addBenefit', 'Add benefit')
        : tr('actions.addService', 'Add service')
    );
    primaryBtn.addEventListener('click', () => {
      if (ui.tab === 'benefits') {
        openBenefitModal();
      } else {
        openServiceModal();
      }
    });

    return el(
      'div',
      { className: 'sa-topbar' },
      tabBar,
      el('div', { className: 'sa-actions-row' }, catBtn, ioBtn, primaryBtn)
    );
  }

  function renderStorageNotice() {
    return el(
      'div',
      { className: 'sa-notice', role: 'note' },
      el('span', { className: 'sa-notice__icon' }, createIcon('shield', 15)),
      el(
        'div',
        { className: 'sa-notice__body' },
        el('span', {
          className: 'sa-notice__title',
          textContent: tr('storageNotice.title', 'Browser-local storage'),
        }),
        el('span', {
          textContent: tr(
            'storageNotice.body',
            'Stored locally in this browser per user ID. Not encrypted, server-authorized, or synced across devices. Never store passwords, API keys, or access tokens.'
          ),
        })
      )
    );
  }

  function renderOverview() {
    const stats = getOverviewStats(state);
    const frag = document.createDocumentFragment();

    const kpiGrid = el(
      'div',
      { className: 'sa-kpi-grid' },
      el(
        'div',
        { className: 'sa-kpi' },
        el('span', { className: 'sa-kpi__label', textContent: tr('stats.activeServices', 'Active services') }),
        el('span', { className: 'sa-kpi__value', textContent: String(stats.activeServicesCount) }),
        el('span', {
          className: 'sa-kpi__meta',
          textContent: `${tr('stats.favoritesCount', `${stats.favoritesCount} favorites`, { count: stats.favoritesCount })} · ${tr('stats.archivedCount', `${stats.archivedServicesCount} archived`, { count: stats.archivedServicesCount })}`,
        })
      ),
      el(
        'div',
        { className: 'sa-kpi' },
        el('span', { className: 'sa-kpi__label', textContent: tr('stats.totalAccounts', 'Active accounts') }),
        el('span', { className: 'sa-kpi__value', textContent: String(stats.activeAccountsCount) }),
        el('span', {
          className: 'sa-kpi__meta',
          textContent: tr('stats.paidAccounts', `${stats.paidAccountsCount} paid`, {
            count: stats.paidAccountsCount,
          }),
        })
      ),
      el(
        'div',
        { className: 'sa-kpi' },
        el('span', { className: 'sa-kpi__label', textContent: tr('stats.upcomingRenewals', 'Upcoming renewals') }),
        el('span', { className: 'sa-kpi__value', textContent: String(stats.upcomingCount) }),
        el('span', {
          className: `sa-kpi__meta${stats.overdueCount > 0 ? ' sa-status-overdue' : ''}`,
          textContent:
            stats.overdueCount > 0
              ? `${tr('stats.upcomingWindow', `Within ${stats.windowDays} days`, { days: stats.windowDays })} · ${tr('stats.overdueCount', `${stats.overdueCount} overdue`, { count: stats.overdueCount })}`
              : tr('stats.upcomingWindow', `Within ${stats.windowDays} days`, { days: stats.windowDays }),
        })
      ),
      el(
        'div',
        { className: 'sa-kpi' },
        el('span', { className: 'sa-kpi__label', textContent: tr('stats.activeBenefits', 'Benefits & credits') }),
        el('span', { className: 'sa-kpi__value', textContent: String(stats.activeBenefitsCount) }),
        el('span', {
          className: 'sa-kpi__meta',
          textContent: tr('tabs.benefits', 'Benefits & Credits'),
        })
      )
    );
    frag.appendChild(kpiGrid);

    // Costs grouped strictly by currency
    const costsBody = el('div', { className: 'sa-panel__body' });
    if (stats.costsByCurrency.length === 0) {
      costsBody.appendChild(
        el('div', {
          className: 'sa-hint',
          textContent: tr('stats.noRecurringCosts', 'No active paid accounts'),
        })
      );
    } else {
      const cGrid = el('div', { className: 'sa-currency-grid' });
      for (const group of stats.costsByCurrency) {
        cGrid.appendChild(
          el(
            'div',
            { className: 'sa-currency-item' },
            el(
              'div',
              { className: 'sa-currency-item__top' },
              el('span', { className: 'sa-currency-item__code', textContent: group.currency }),
              el('span', {
                className: 'sa-currency-item__meta',
                textContent:
                  group.accountCount === 1
                    ? tr('stats.accountSingular', '1 account')
                    : tr('stats.accountsCount', `${group.accountCount} accounts`, {
                        count: group.accountCount,
                      }),
              })
            ),
            el('div', {
              className: 'sa-currency-item__monthly',
              textContent: `${formatCurrencyAmount(group.monthlyTotal, group.currency)} ${tr('detail.perMonth', '/ mo')}`,
            }),
            el('div', {
              className: 'sa-currency-item__meta',
              textContent: `${tr('stats.yearlyCosts', 'Annualized')}: ${formatCurrencyAmount(group.yearlyTotal, group.currency)} ${tr('detail.perYear', '/ yr')}`,
            })
          )
        );
      }
      costsBody.appendChild(cGrid);
    }

    const addAccQuick = el(
      'button',
      { type: 'button', className: 'sa-btn sa-btn--sm' },
      createIcon('plus', 13),
      tr('actions.addAccount', 'Add account')
    );
    addAccQuick.addEventListener('click', () => openAccountModal());

    frag.appendChild(
      el(
        'div',
        { className: 'sa-panel' },
        el(
          'div',
          { className: 'sa-panel__head' },
          el(
            'div',
            null,
            el('h2', {
              className: 'sa-panel__title',
              textContent: tr('overview.costsByCurrencyTitle', 'Subscription costs by currency'),
            }),
            el('p', {
              className: 'sa-panel__sub',
              textContent: tr(
                'overview.costsByCurrencyHint',
                'Amounts are grouped strictly by currency without automatic conversion.'
              ),
            })
          ),
          addAccQuick
        ),
        costsBody
      )
    );

    // Two-column split: Favorites & Upcoming Renewals
    const favPanelBody = el('div', { className: 'sa-panel__body sa-panel__body--flush' });
    if (stats.favorites.length === 0) {
      favPanelBody.appendChild(
        el(
          'div',
          { className: 'sa-panel__body' },
          el('div', { className: 'sa-hint', textContent: tr('empty.favoritesBody', 'No favorites yet.') })
        )
      );
    } else {
      const list = el('ul', { className: 'sa-list' });
      for (const fav of stats.favorites.slice(0, 6)) {
        const titleBtn = el('button', {
          type: 'button',
          className: 'sa-link-title',
          textContent: fav.name,
        });
        titleBtn.addEventListener('click', () => {
          ui.selectedServiceId = fav.serviceId;
          renderContent();
        });
        list.appendChild(
          el(
            'li',
            { className: 'sa-list-row' },
            el(
              'div',
              { className: 'sa-identity' },
              el('span', { className: 'sa-monogram', textContent: fav.monogram }),
              el(
                'div',
                { className: 'sa-identity__text' },
                titleBtn,
                el('span', {
                  className: 'sa-meta-line',
                  textContent: fav.meta ? `${fav.subtitle} · ${fav.meta}` : fav.subtitle,
                })
              )
            ),
            createExternalLinkButton(fav.url, tr('actions.openDashboard', 'Open'), true)
          )
        );
      }
      favPanelBody.appendChild(list);
    }

    const viewAllServicesBtn = el('button', {
      type: 'button',
      className: 'sa-btn sa-btn--ghost sa-btn--sm',
      textContent: tr('overview.viewAll', 'View all'),
    });
    viewAllServicesBtn.addEventListener('click', () => {
      ui.tab = 'services';
      ui.favoritesOnly = true;
      renderContent();
    });

    const renPanelBody = el('div', { className: 'sa-panel__body sa-panel__body--flush' });
    if (stats.events.length === 0) {
      renPanelBody.appendChild(
        el(
          'div',
          { className: 'sa-panel__body' },
          el('div', { className: 'sa-hint', textContent: tr('empty.renewalsBody', 'No upcoming renewals.') })
        )
      );
    } else {
      const list = el('ul', { className: 'sa-list' });
      for (const ev of stats.events.slice(0, 6)) {
        const titleNode = ev.serviceId
          ? (() => {
              const btn = el('button', {
                type: 'button',
                className: 'sa-link-title',
                textContent: ev.title,
              });
              btn.addEventListener('click', () => {
                ui.selectedServiceId = ev.serviceId;
                renderContent();
              });
              return btn;
            })()
          : el('span', { className: 'sa-label', textContent: ev.title });

        list.appendChild(
          el(
            'li',
            { className: 'sa-list-row' },
            el(
              'div',
              { className: 'sa-identity__text' },
              titleNode,
              el('span', {
                className: 'sa-meta-line',
                textContent: `${ev.subtitle} · ${
                  ev.kind === 'benefit'
                    ? tr('dates.benefitEvent', 'Benefit expires')
                    : tr('dates.renewalEvent', 'Renewal')
                }`,
              })
            ),
            el(
              'div',
              { className: 'sa-col-num' },
              el('div', {
                className: getDateStatusClass(ev.days, stats.windowDays),
                textContent: formatDaysRemaining(ev.days),
              }),
              el('div', {
                className: 'sa-hint sa-mono-text',
                textContent:
                  ev.amount != null
                    ? `${formatShortDate(ev.date)} · ${formatCurrencyAmount(ev.amount, ev.currency)}`
                    : formatShortDate(ev.date),
              })
            )
          )
        );
      }
      renPanelBody.appendChild(list);
    }

    const viewAllRenewalsBtn = el('button', {
      type: 'button',
      className: 'sa-btn sa-btn--ghost sa-btn--sm',
      textContent: tr('overview.viewAll', 'View all'),
    });
    viewAllRenewalsBtn.addEventListener('click', () => {
      ui.tab = 'renewals';
      renderContent();
    });

    frag.appendChild(
      el(
        'div',
        { className: 'sa-two-col' },
        el(
          'div',
          { className: 'sa-panel' },
          el(
            'div',
            { className: 'sa-panel__head' },
            el('h2', {
              className: 'sa-panel__title',
              textContent: tr('overview.favoritesTitle', 'Favorite services'),
            }),
            viewAllServicesBtn
          ),
          favPanelBody
        ),
        el(
          'div',
          { className: 'sa-panel' },
          el(
            'div',
            { className: 'sa-panel__head' },
            el('h2', {
              className: 'sa-panel__title',
              textContent: tr('overview.renewalsTitle', 'Upcoming renewals'),
            }),
            viewAllRenewalsBtn
          ),
          renPanelBody
        )
      )
    );

    if (state.services.length === 0) {
      frag.appendChild(renderZeroServicesEmpty());
    }

    return frag;
  }

  function renderZeroServicesEmpty() {
    const addBtn = el(
      'button',
      { type: 'button', className: 'sa-btn sa-btn--primary' },
      createIcon('plus', 14),
      tr('actions.addService', 'Add service')
    );
    addBtn.addEventListener('click', () => openServiceModal());

    const presetRow = el('div', { className: 'sa-preset-grid' });
    for (const p of PROVIDER_CATALOG) {
      const btn = el('button', {
        type: 'button',
        className: 'sa-btn sa-btn--sm',
        textContent: p.name,
      });
      btn.addEventListener('click', () => openServiceModal(null, p.key));
      presetRow.appendChild(btn);
    }

    return el(
      'div',
      { className: 'sa-empty' },
      el('h3', { className: 'sa-empty__title', textContent: tr('empty.servicesTitle', 'No services yet') }),
      el('p', { className: 'sa-empty__body', textContent: tr('empty.servicesBody', 'Add your services to begin.') }),
      addBtn,
      presetRow
    );
  }

  function getFilteredServices() {
    const query = ui.search.trim().toLowerCase();
    const catMap = getCategoryMap(state);

    const enriched = state.services.map((service) => {
      const accounts = state.accounts.filter((a) => a.serviceId === service.id && !a.archived);
      const allAccounts = state.accounts.filter((a) => a.serviceId === service.id);
      const costs = getServiceCostsByCurrency(state, service.id);
      const isPaid = costs.length > 0;
      const primaryMonthly = costs.reduce((acc, c) => acc + c.monthlyTotal, 0);
      const renewalDaysList = accounts
        .filter((a) => a.status !== 'canceled' && a.renewalDate)
        .map((a) => ({ date: a.renewalDate, days: daysUntilDate(a.renewalDate) }))
        .filter((r) => r.days !== null)
        .sort((a, b) => a.days - b.days);
      const nextRenewal = renewalDaysList[0] || null;
      return {
        service,
        accounts,
        allAccounts,
        costs,
        isPaid,
        primaryMonthly,
        nextRenewal,
        categoryLabel: catMap.get(service.categoryId) || tr('categories.other', 'Other'),
      };
    });

    const filtered = enriched.filter((entry) => {
      const { service, allAccounts, isPaid, categoryLabel } = entry;
      if (ui.statusFilter === 'active' && service.archived) return false;
      if (ui.statusFilter === 'archived' && !service.archived) return false;
      if (ui.category !== 'all' && service.categoryId !== ui.category) return false;
      if (ui.billingFilter === 'paid' && !isPaid) return false;
      if (ui.billingFilter === 'free' && isPaid) return false;
      if (ui.favoritesOnly && !service.favorite && !allAccounts.some((a) => a.favorite && !a.archived)) {
        return false;
      }
      if (query) {
        const haystack = [
          service.name,
          categoryLabel,
          service.notes,
          ...allAccounts.flatMap((a) => [a.label, a.identifier, a.planName, a.role, a.notes]),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      switch (ui.sortBy) {
        case 'cost_desc':
          return b.primaryMonthly - a.primaryMonthly || a.service.name.localeCompare(b.service.name);
        case 'renewal_asc': {
          const da = a.nextRenewal ? a.nextRenewal.days : 999999;
          const db = b.nextRenewal ? b.nextRenewal.days : 999999;
          return da - db || a.service.name.localeCompare(b.service.name);
        }
        case 'accounts_desc':
          return b.accounts.length - a.accounts.length || a.service.name.localeCompare(b.service.name);
        case 'updated_desc':
          return b.service.updatedAt.localeCompare(a.service.updatedAt);
        case 'name':
        default:
          return a.service.name.localeCompare(b.service.name);
      }
    });

    return filtered;
  }

  function renderServicesTab() {
    const frag = document.createDocumentFragment();
    const windowDays = state.preferences.renewalWindowDays || 30;

    if (state.services.length === 0) {
      frag.appendChild(renderZeroServicesEmpty());
      return frag;
    }

    const searchInput = el('input', {
      type: 'search',
      className: 'sa-input sa-input--search',
      placeholder: tr('filters.searchPlaceholder', 'Search...'),
      value: ui.search,
      'aria-label': tr('filters.searchPlaceholder', 'Search'),
    });
    searchInput.addEventListener('input', () => {
      ui.search = searchInput.value;
      const pos = searchInput.selectionStart;
      renderContent();
      const nextInput = contentRoot.querySelector('.sa-input--search');
      if (nextInput) {
        nextInput.focus();
        if (pos != null) nextInput.setSelectionRange(pos, pos);
      }
    });

    const catSelect = el('select', {
      className: 'sa-select sa-select--inline',
      'aria-label': tr('forms.category', 'Category'),
    });
    catSelect.appendChild(el('option', { value: 'all', textContent: tr('filters.allCategories', 'All categories') }));
    for (const c of state.categories) {
      catSelect.appendChild(el('option', { value: c.id, textContent: getCategoryLabel(c) }));
    }
    catSelect.value = ui.category;
    catSelect.addEventListener('change', () => {
      ui.category = catSelect.value;
      renderContent();
    });

    const statusSelect = el('select', {
      className: 'sa-select sa-select--inline',
      'aria-label': tr('forms.status', 'Status'),
    });
    statusSelect.append(
      el('option', { value: 'active', textContent: tr('filters.statusActive', 'Active') }),
      el('option', { value: 'archived', textContent: tr('filters.statusArchived', 'Archived') }),
      el('option', { value: 'all', textContent: tr('filters.statusAll', 'All') })
    );
    statusSelect.value = ui.statusFilter;
    statusSelect.addEventListener('change', () => {
      ui.statusFilter = statusSelect.value;
      renderContent();
    });

    const billingSelect = el('select', {
      className: 'sa-select sa-select--inline',
      'aria-label': tr('table.billing', 'Billing'),
    });
    billingSelect.append(
      el('option', { value: 'all', textContent: tr('filters.billingAll', 'All plans') }),
      el('option', { value: 'paid', textContent: tr('filters.billingPaid', 'Paid') }),
      el('option', { value: 'free', textContent: tr('filters.billingFree', 'Free') })
    );
    billingSelect.value = ui.billingFilter;
    billingSelect.addEventListener('change', () => {
      ui.billingFilter = billingSelect.value;
      renderContent();
    });

    const favToggle = el(
      'button',
      {
        type: 'button',
        className: `sa-btn${ui.favoritesOnly ? ' sa-btn--active-filter' : ''}`,
        'aria-pressed': String(ui.favoritesOnly),
      },
      createIcon('star', 14, ui.favoritesOnly),
      tr('filters.favoritesOnly', 'Favorites')
    );
    favToggle.addEventListener('click', () => {
      ui.favoritesOnly = !ui.favoritesOnly;
      renderContent();
    });

    const sortSelect = el('select', {
      className: 'sa-select sa-select--inline',
      'aria-label': tr('filters.sortLabel', 'Sort'),
    });
    sortSelect.append(
      el('option', { value: 'name', textContent: tr('filters.sortName', 'Name') }),
      el('option', { value: 'cost_desc', textContent: tr('filters.sortCostDesc', 'Highest cost') }),
      el('option', { value: 'renewal_asc', textContent: tr('filters.sortRenewalAsc', 'Soonest renewal') }),
      el('option', { value: 'accounts_desc', textContent: tr('filters.sortAccountsDesc', 'Most accounts') }),
      el('option', { value: 'updated_desc', textContent: tr('filters.sortUpdatedDesc', 'Recently updated') })
    );
    sortSelect.value = ui.sortBy;
    sortSelect.addEventListener('change', () => {
      ui.sortBy = sortSelect.value;
      renderContent();
    });

    const tableViewBtn = el(
      'button',
      {
        type: 'button',
        className: `sa-segmented__btn${ui.viewMode === 'table' ? ' is-active' : ''}`,
        'aria-pressed': String(ui.viewMode === 'table'),
      },
      createIcon('table', 13),
      tr('filters.viewTable', 'Table')
    );
    tableViewBtn.addEventListener('click', () => {
      ui.viewMode = 'table';
      renderContent();
    });

    const cardViewBtn = el(
      'button',
      {
        type: 'button',
        className: `sa-segmented__btn${ui.viewMode === 'cards' ? ' is-active' : ''}`,
        'aria-pressed': String(ui.viewMode === 'cards'),
      },
      createIcon('grid', 13),
      tr('filters.viewCards', 'Cards')
    );
    cardViewBtn.addEventListener('click', () => {
      ui.viewMode = 'cards';
      renderContent();
    });

    frag.appendChild(
      el(
        'div',
        { className: 'sa-filterbar' },
        el(
          'div',
          { className: 'sa-search-wrap' },
          el('span', { className: 'sa-search-icon' }, createIcon('search', 14)),
          searchInput
        ),
        catSelect,
        statusSelect,
        billingSelect,
        favToggle,
        sortSelect,
        el('div', { className: 'sa-segmented' }, tableViewBtn, cardViewBtn)
      )
    );

    const rows = getFilteredServices();

    if (rows.length === 0) {
      const clearBtn = el('button', {
        type: 'button',
        className: 'sa-btn',
        textContent: tr('actions.clearFilters', 'Clear filters'),
      });
      clearBtn.addEventListener('click', () => {
        ui.search = '';
        ui.category = 'all';
        ui.statusFilter = 'active';
        ui.billingFilter = 'all';
        ui.favoritesOnly = false;
        renderContent();
      });
      frag.appendChild(
        el(
          'div',
          { className: 'sa-empty' },
          el('h3', { className: 'sa-empty__title', textContent: tr('empty.filteredTitle', 'No matching services') }),
          el('p', { className: 'sa-empty__body', textContent: tr('empty.filteredBody', 'Adjust your filters.') }),
          clearBtn
        )
      );
      return frag;
    }

    if (ui.viewMode === 'cards') {
      const grid = el('div', { className: 'sa-cards-grid' });
      for (const entry of rows) {
        const { service, accounts, costs, nextRenewal, categoryLabel } = entry;
        const titleBtn = el('button', {
          type: 'button',
          className: 'sa-link-title',
          textContent: service.name,
        });
        titleBtn.addEventListener('click', () => {
          ui.selectedServiceId = service.id;
          renderContent();
        });

        const favBtn = createStarButton(
          service.favorite,
          () => {
            state = toggleServiceFavorite(user, service.id);
            renderContent();
          },
          service.favorite ? tr('actions.unfavorite', 'Unfavorite') : tr('actions.favorite', 'Favorite')
        );

        const editBtn = el(
          'button',
          { type: 'button', className: 'sa-btn sa-btn--ghost sa-btn--sm', title: tr('actions.edit', 'Edit') },
          createIcon('edit', 13)
        );
        editBtn.addEventListener('click', () => openServiceModal(service));

        const archBtn = el(
          'button',
          {
            type: 'button',
            className: 'sa-btn sa-btn--ghost sa-btn--sm',
            title: service.archived ? tr('actions.restore', 'Restore') : tr('actions.archive', 'Archive'),
          },
          createIcon(service.archived ? 'restore' : 'archive', 13)
        );
        archBtn.addEventListener('click', () => {
          state = setServiceArchived(user, service.id, !service.archived);
          renderContent();
        });

        const openDetailBtn = el('button', {
          type: 'button',
          className: 'sa-btn sa-btn--sm',
          textContent: tr('actions.viewDetails', 'Details'),
        });
        openDetailBtn.addEventListener('click', () => {
          ui.selectedServiceId = service.id;
          renderContent();
        });

        grid.appendChild(
          el(
            'article',
            { className: 'sa-card' },
            el(
              'div',
              { className: 'sa-card__head' },
              el(
                'div',
                { className: 'sa-identity' },
                el('span', { className: 'sa-monogram', textContent: getProviderMonogram(service) }),
                el(
                  'div',
                  { className: 'sa-identity__text' },
                  titleBtn,
                  el('span', {
                    className: 'sa-meta-line',
                    textContent: service.archived
                      ? `${categoryLabel} · ${tr('filters.statusArchived', 'Archived')}`
                      : categoryLabel,
                  })
                )
              ),
              favBtn
            ),
            el(
              'div',
              { className: 'sa-card__metrics' },
              el(
                'div',
                null,
                el('div', { className: 'sa-card__metric-label', textContent: tr('table.accounts', 'Accounts') }),
                el('div', {
                  className: 'sa-card__metric-val',
                  textContent:
                    accounts.length === 1
                      ? tr('stats.accountSingular', '1 account')
                      : tr('stats.accountsCount', `${accounts.length} accounts`, { count: accounts.length }),
                })
              ),
              el(
                'div',
                null,
                el('div', { className: 'sa-card__metric-label', textContent: tr('table.recurringCost', 'Cost / mo') }),
                el('div', {
                  className: 'sa-card__metric-val',
                  textContent: formatServiceCostSummary(costs),
                })
              )
            ),
            el(
              'div',
              { className: 'sa-meta-line sa-mono-text' },
              el('span', { textContent: `${tr('table.nextRenewal', 'Next renewal')}:` }),
              el('span', {
                className: nextRenewal ? getDateStatusClass(nextRenewal.days, windowDays) : 'sa-status-muted',
                textContent: nextRenewal
                  ? `${formatShortDate(nextRenewal.date)} · ${formatDaysRemaining(nextRenewal.days)}`
                  : tr('dates.none', 'No date'),
              })
            ),
            el(
              'div',
              { className: 'sa-card__foot' },
              el(
                'div',
                { className: 'sa-row-inline' },
                openDetailBtn,
                createExternalLinkButton(
                  service.dashboardUrl || service.websiteUrl,
                  tr('actions.openDashboard', 'Open'),
                  true
                )
              ),
              el('div', { className: 'sa-row-inline' }, editBtn, archBtn)
            )
          )
        );
      }
      frag.appendChild(grid);
      return frag;
    }

    // Table View
    const tbody = el('tbody');
    for (const entry of rows) {
      const { service, accounts, costs, nextRenewal, categoryLabel } = entry;
      const titleBtn = el('button', {
        type: 'button',
        className: 'sa-link-title',
        textContent: service.name,
      });
      titleBtn.addEventListener('click', () => {
        ui.selectedServiceId = service.id;
        renderContent();
      });

      const favBtn = createStarButton(
        service.favorite,
        () => {
          state = toggleServiceFavorite(user, service.id);
          renderContent();
        },
        service.favorite ? tr('actions.unfavorite', 'Unfavorite') : tr('actions.favorite', 'Favorite')
      );

      const addAccBtn = el(
        'button',
        {
          type: 'button',
          className: 'sa-btn sa-btn--ghost sa-btn--icon',
          title: tr('actions.addAccount', 'Add account'),
          'aria-label': tr('actions.addAccount', 'Add account'),
        },
        createIcon('plus', 14)
      );
      addAccBtn.addEventListener('click', () => openAccountModal(null, service.id));

      const editBtn = el(
        'button',
        {
          type: 'button',
          className: 'sa-btn sa-btn--ghost sa-btn--icon',
          title: tr('actions.edit', 'Edit'),
          'aria-label': tr('actions.edit', 'Edit'),
        },
        createIcon('edit', 14)
      );
      editBtn.addEventListener('click', () => openServiceModal(service));

      const archBtn = el(
        'button',
        {
          type: 'button',
          className: 'sa-btn sa-btn--ghost sa-btn--icon',
          title: service.archived ? tr('actions.restore', 'Restore') : tr('actions.archive', 'Archive'),
          'aria-label': service.archived ? tr('actions.restore', 'Restore') : tr('actions.archive', 'Archive'),
        },
        createIcon(service.archived ? 'restore' : 'archive', 14)
      );
      archBtn.addEventListener('click', () => {
        state = setServiceArchived(user, service.id, !service.archived);
        renderContent();
      });

      const delBtn = el(
        'button',
        {
          type: 'button',
          className: 'sa-btn sa-btn--ghost sa-btn--icon',
          title: tr('actions.delete', 'Delete'),
          'aria-label': tr('actions.delete', 'Delete'),
        },
        createIcon('trash', 14)
      );
      delBtn.addEventListener('click', () =>
        openConfirmDeleteModal(service.name, () => {
          state = deleteService(user, service.id);
          renderContent();
        })
      );

      const acctSummary =
        accounts.length === 0
          ? tr('stats.accountsCount', '0 accounts', { count: 0 })
          : accounts.map((a) => a.label).slice(0, 2).join(', ') +
            (accounts.length > 2 ? ` +${accounts.length - 2}` : '');

      tbody.appendChild(
        el(
          'tr',
          null,
          el(
            'td',
            null,
            el(
              'div',
              { className: 'sa-identity' },
              favBtn,
              el('span', { className: 'sa-monogram', textContent: getProviderMonogram(service) }),
              el(
                'div',
                { className: 'sa-identity__text' },
                titleBtn,
                service.archived
                  ? el('span', { className: 'sa-hint', textContent: tr('filters.statusArchived', 'Archived') })
                  : null
              )
            )
          ),
          el('td', { textContent: categoryLabel }),
          el(
            'td',
            null,
            el('div', {
              className: 'sa-mono-text',
              textContent:
                accounts.length === 1
                  ? tr('stats.accountSingular', '1 account')
                  : tr('stats.accountsCount', `${accounts.length} accounts`, { count: accounts.length }),
            }),
            accounts.length > 0 ? el('div', { className: 'sa-hint', textContent: acctSummary }) : null
          ),
          el('td', {
            className: 'sa-col-num',
            textContent: formatServiceCostSummary(costs),
          }),
          el(
            'td',
            { className: 'sa-mono-text' },
            nextRenewal
              ? el(
                  'div',
                  null,
                  el('div', {
                    className: getDateStatusClass(nextRenewal.days, windowDays),
                    textContent: formatDaysRemaining(nextRenewal.days),
                  }),
                  el('div', { className: 'sa-hint', textContent: formatShortDate(nextRenewal.date) })
                )
              : el('span', { className: 'sa-status-muted', textContent: tr('dates.none', 'No date') })
          ),
          el(
            'td',
            { className: 'sa-col-actions' },
            el(
              'div',
              { className: 'sa-row-inline sa-row-inline--end' },
              createExternalLinkButton(
                service.dashboardUrl || service.websiteUrl,
                tr('actions.openDashboard', 'Open'),
                true
              ),
              addAccBtn,
              editBtn,
              archBtn,
              delBtn
            )
          )
        )
      );
    }

    frag.appendChild(
      el(
        'div',
        { className: 'sa-panel' },
        el(
          'div',
          { className: 'sa-table-wrap' },
          el(
            'table',
            { className: 'sa-table' },
            el(
              'thead',
              null,
              el(
                'tr',
                null,
                el('th', { textContent: tr('table.service', 'Service') }),
                el('th', { textContent: tr('table.category', 'Category') }),
                el('th', { textContent: tr('table.accounts', 'Accounts') }),
                el('th', { className: 'sa-col-num', textContent: tr('table.recurringCost', 'Cost / mo') }),
                el('th', { textContent: tr('table.nextRenewal', 'Next renewal') }),
                el('th', { className: 'sa-col-actions', textContent: tr('table.actions', 'Actions') })
              )
            ),
            tbody
          )
        )
      )
    );

    return frag;
  }

  function renderServiceDetail(serviceId) {
    const service = state.services.find((s) => s.id === serviceId);
    if (!service) {
      ui.selectedServiceId = null;
      return renderServicesTab();
    }

    const frag = document.createDocumentFragment();
    const catMap = getCategoryMap(state);
    const windowDays = state.preferences.renewalWindowDays || 30;
    const accounts = state.accounts.filter((a) => a.serviceId === service.id);
    const benefits = state.benefits.filter((b) => b.serviceId === service.id);
    const costs = getServiceCostsByCurrency(state, service.id);

    const backBtn = el(
      'button',
      { type: 'button', className: 'sa-btn sa-btn--ghost sa-btn--sm' },
      createIcon('arrowLeft', 14),
      tr('actions.back', 'Back')
    );
    backBtn.addEventListener('click', () => {
      ui.selectedServiceId = null;
      renderContent();
    });

    const favBtn = createStarButton(
      service.favorite,
      () => {
        state = toggleServiceFavorite(user, service.id);
        renderContent();
      },
      service.favorite ? tr('actions.unfavorite', 'Unfavorite') : tr('actions.favorite', 'Favorite')
    );

    const editSvcBtn = el(
      'button',
      { type: 'button', className: 'sa-btn sa-btn--sm' },
      createIcon('edit', 13),
      tr('actions.edit', 'Edit')
    );
    editSvcBtn.addEventListener('click', () => openServiceModal(service));

    const archSvcBtn = el(
      'button',
      { type: 'button', className: 'sa-btn sa-btn--sm' },
      createIcon(service.archived ? 'restore' : 'archive', 13),
      service.archived ? tr('actions.restore', 'Restore') : tr('actions.archive', 'Archive')
    );
    archSvcBtn.addEventListener('click', () => {
      state = setServiceArchived(user, service.id, !service.archived);
      renderContent();
    });

    const delSvcBtn = el(
      'button',
      { type: 'button', className: 'sa-btn sa-btn--danger sa-btn--sm' },
      createIcon('trash', 13),
      tr('actions.delete', 'Delete')
    );
    delSvcBtn.addEventListener('click', () =>
      openConfirmDeleteModal(service.name, () => {
        state = deleteService(user, service.id);
        ui.selectedServiceId = null;
        renderContent();
      })
    );

    frag.appendChild(el('div', null, backBtn));

    frag.appendChild(
      el(
        'div',
        { className: 'sa-detail-head' },
        el(
          'div',
          { className: 'sa-identity' },
          el('span', { className: 'sa-monogram', textContent: getProviderMonogram(service) }),
          el(
            'div',
            { className: 'sa-identity__text' },
            el(
              'div',
              { className: 'sa-row-inline' },
              el('h2', { className: 'sa-detail-title', textContent: service.name }),
              favBtn
            ),
            el('div', {
              className: 'sa-meta-line',
              textContent: `${catMap.get(service.categoryId) || tr('categories.other', 'Other')} · ${
                service.archived ? tr('detail.archivedBanner', 'Archived') : tr('accountStatus.active', 'Active')
              }`,
            }),
            service.notes ? el('p', { className: 'sa-panel__sub', textContent: service.notes }) : null
          )
        ),
        el(
          'div',
          { className: 'sa-actions-row' },
          createExternalLinkButton(service.dashboardUrl, tr('actions.openDashboard', 'Dashboard'), true),
          createExternalLinkButton(service.billingUrl, tr('actions.openBilling', 'Billing'), true),
          createExternalLinkButton(service.websiteUrl, tr('actions.openWebsite', 'Website'), true),
          editSvcBtn,
          archSvcBtn,
          delSvcBtn
        )
      )
    );

    // Service Cost Breakdown by currency
    if (costs.length > 0) {
      const cGrid = el('div', { className: 'sa-currency-grid' });
      for (const c of costs) {
        cGrid.appendChild(
          el(
            'div',
            { className: 'sa-currency-item' },
            el('span', { className: 'sa-currency-item__code', textContent: c.currency }),
            el('div', {
              className: 'sa-currency-item__monthly',
              textContent: `${formatCurrencyAmount(c.monthlyTotal, c.currency)} ${tr('detail.perMonth', '/ mo')}`,
            }),
            el('div', {
              className: 'sa-currency-item__meta',
              textContent: `${formatCurrencyAmount(c.yearlyTotal, c.currency)} ${tr('detail.perYear', '/ yr')}`,
            })
          )
        );
      }
      frag.appendChild(
        el(
          'div',
          { className: 'sa-panel' },
          el(
            'div',
            { className: 'sa-panel__head' },
            el('h3', { className: 'sa-panel__title', textContent: tr('detail.costBreakdown', 'Cost breakdown') })
          ),
          el('div', { className: 'sa-panel__body' }, cGrid)
        )
      );
    }

    // Accounts Table
    const addAccBtn = el(
      'button',
      { type: 'button', className: 'sa-btn sa-btn--primary sa-btn--sm' },
      createIcon('plus', 13),
      tr('actions.addAccount', 'Add account')
    );
    addAccBtn.addEventListener('click', () => openAccountModal(null, service.id));

    const accPanelBody = el('div', { className: 'sa-panel__body sa-panel__body--flush' });
    if (accounts.length === 0) {
      accPanelBody.appendChild(
        el(
          'div',
          { className: 'sa-panel__body' },
          el('div', { className: 'sa-hint', textContent: tr('detail.noAccounts', 'No accounts yet.') })
        )
      );
    } else {
      const tbody = el('tbody');
      for (const acc of accounts) {
        const monthly = computeMonthlyEquivalent(acc);
        const days = daysUntilDate(acc.renewalDate);

        const accFav = createStarButton(
          acc.favorite,
          () => {
            state = toggleAccountFavorite(user, acc.id);
            renderContent();
          },
          acc.favorite ? tr('actions.unfavorite', 'Unfavorite') : tr('actions.favorite', 'Favorite')
        );

        const editBtn = el(
          'button',
          { type: 'button', className: 'sa-btn sa-btn--ghost sa-btn--icon', title: tr('actions.edit', 'Edit') },
          createIcon('edit', 14)
        );
        editBtn.addEventListener('click', () => openAccountModal(acc));

        const archBtn = el(
          'button',
          {
            type: 'button',
            className: 'sa-btn sa-btn--ghost sa-btn--icon',
            title: acc.archived ? tr('actions.restore', 'Restore') : tr('actions.archive', 'Archive'),
          },
          createIcon(acc.archived ? 'restore' : 'archive', 14)
        );
        archBtn.addEventListener('click', () => {
          state = setAccountArchived(user, acc.id, !acc.archived);
          renderContent();
        });

        const delBtn = el(
          'button',
          { type: 'button', className: 'sa-btn sa-btn--ghost sa-btn--icon', title: tr('actions.delete', 'Delete') },
          createIcon('trash', 14)
        );
        delBtn.addEventListener('click', () =>
          openConfirmDeleteModal(`${service.name} — ${acc.label}`, () => {
            state = deleteAccount(user, acc.id);
            renderContent();
          })
        );

        tbody.appendChild(
          el(
            'tr',
            null,
            el(
              'td',
              null,
              el(
                'div',
                { className: 'sa-row-inline' },
                accFav,
                el(
                  'div',
                  { className: 'sa-identity__text' },
                  el('span', { className: 'sa-label', textContent: acc.label }),
                  el('span', {
                    className: 'sa-hint',
                    textContent: [acc.role, acc.archived ? tr('filters.statusArchived', 'Archived') : null]
                      .filter(Boolean)
                      .join(' · '),
                  })
                )
              )
            ),
            el('td', { textContent: acc.identifier || '—' }),
            el(
              'td',
              null,
              el('div', { textContent: acc.planName || tr(`billingCycle.${acc.billingCycle}`, acc.billingCycle) }),
              el('div', {
                className: 'sa-hint',
                textContent: tr(`accountStatus.${acc.status}`, acc.status),
              })
            ),
            el(
              'td',
              { className: 'sa-col-num' },
              el('div', {
                textContent:
                  acc.billingCycle === 'free' || acc.costAmount <= 0
                    ? tr('billingCycle.free', 'Free')
                    : `${formatCurrencyAmount(acc.costAmount, acc.currency)} · ${tr(`billingCycle.${acc.billingCycle}`, acc.billingCycle)}`,
              }),
              monthly > 0 && acc.billingCycle !== 'monthly'
                ? el('div', {
                    className: 'sa-hint',
                    textContent: `${formatCurrencyAmount(monthly, acc.currency)} ${tr('detail.perMonth', '/ mo')}`,
                  })
                : null
            ),
            el(
              'td',
              { className: 'sa-mono-text' },
              acc.renewalDate
                ? el(
                    'div',
                    null,
                    el('div', {
                      className: getDateStatusClass(days, windowDays),
                      textContent: formatShortDate(acc.renewalDate),
                    }),
                    el('div', {
                      className: 'sa-hint',
                      textContent: `${formatDaysRemaining(days)} · ${
                        acc.autoRenew
                          ? tr('dates.autoRenewOn', 'Auto-renew')
                          : tr('dates.autoRenewOff', 'Manual')
                      }`,
                    })
                  )
                : el('span', { className: 'sa-status-muted', textContent: tr('dates.none', 'No date') })
            ),
            el(
              'td',
              { className: 'sa-col-actions' },
              el(
                'div',
                { className: 'sa-row-inline sa-row-inline--end' },
                createExternalLinkButton(acc.dashboardUrl, tr('actions.openDashboard', 'Open'), true),
                editBtn,
                archBtn,
                delBtn
              )
            )
          )
        );
      }

      accPanelBody.appendChild(
        el(
          'div',
          { className: 'sa-table-wrap' },
          el(
            'table',
            { className: 'sa-table' },
            el(
              'thead',
              null,
              el(
                'tr',
                null,
                el('th', { textContent: tr('table.account', 'Account') }),
                el('th', { textContent: tr('table.identifier', 'Handle / email') }),
                el('th', { textContent: tr('table.plan', 'Plan') }),
                el('th', { className: 'sa-col-num', textContent: tr('table.billing', 'Billing') }),
                el('th', { textContent: tr('table.nextRenewal', 'Renewal') }),
                el('th', { className: 'sa-col-actions', textContent: tr('table.actions', 'Actions') })
              )
            ),
            tbody
          )
        )
      );
    }

    frag.appendChild(
      el(
        'div',
        { className: 'sa-panel' },
        el(
          'div',
          { className: 'sa-panel__head' },
          el('h3', { className: 'sa-panel__title', textContent: tr('detail.linkedAccounts', 'Accounts') }),
          addAccBtn
        ),
        accPanelBody
      )
    );

    // Linked Benefits
    const addBenBtn = el(
      'button',
      { type: 'button', className: 'sa-btn sa-btn--sm' },
      createIcon('plus', 13),
      tr('actions.addBenefit', 'Add benefit')
    );
    addBenBtn.addEventListener('click', () => openBenefitModal(null, service.id));

    const benBody = el('div', { className: 'sa-panel__body sa-panel__body--flush' });
    if (benefits.length === 0) {
      benBody.appendChild(
        el(
          'div',
          { className: 'sa-panel__body' },
          el('div', { className: 'sa-hint', textContent: tr('detail.noBenefits', 'No linked benefits.') })
        )
      );
    } else {
      const list = el('ul', { className: 'sa-list' });
      for (const b of benefits) {
        const editBenBtn = el(
          'button',
          { type: 'button', className: 'sa-btn sa-btn--ghost sa-btn--icon', title: tr('actions.edit', 'Edit') },
          createIcon('edit', 14)
        );
        editBenBtn.addEventListener('click', () => openBenefitModal(b));

        list.appendChild(
          el(
            'li',
            { className: 'sa-list-row' },
            el(
              'div',
              { className: 'sa-identity__text' },
              el('span', { className: 'sa-label', textContent: b.title }),
              el('span', {
                className: 'sa-meta-line',
                textContent: `${tr(`benefitType.${b.type}`, b.type)} · ${tr(`benefitStatus.${b.status}`, b.status)}${
                  b.creditAmount != null ? ` · ${formatCurrencyAmount(b.creditAmount, b.currency)}` : ''
                }`,
              })
            ),
            el(
              'div',
              { className: 'sa-row-inline' },
              el('span', {
                className: 'sa-hint sa-mono-text',
                textContent: b.expiresAt ? formatShortDate(b.expiresAt) : tr('dates.none', 'No date'),
              }),
              editBenBtn
            )
          )
        );
      }
      benBody.appendChild(list);
    }

    frag.appendChild(
      el(
        'div',
        { className: 'sa-panel' },
        el(
          'div',
          { className: 'sa-panel__head' },
          el('h3', { className: 'sa-panel__title', textContent: tr('detail.linkedBenefits', 'Linked benefits') }),
          addBenBtn
        ),
        benBody
      )
    );

    return frag;
  }

  function renderRenewalsTab() {
    const frag = document.createDocumentFragment();
    const stats = getOverviewStats(state);
    const windowDays = stats.windowDays;

    const filterSelect = el('select', { className: 'sa-select sa-select--inline' });
    filterSelect.append(
      el('option', { value: 'all', textContent: tr('filters.statusAll', 'All') }),
      el('option', { value: 'soon', textContent: tr('stats.upcomingWindow', `Within ${windowDays} days`, { days: windowDays }) }),
      el('option', { value: 'renewal', textContent: tr('dates.renewalEvent', 'Renewals') }),
      el('option', { value: 'benefit', textContent: tr('dates.benefitEvent', 'Benefits') })
    );
    filterSelect.value = ui.renewalFilter;
    filterSelect.addEventListener('change', () => {
      ui.renewalFilter = filterSelect.value;
      renderContent();
    });

    frag.appendChild(el('div', { className: 'sa-filterbar' }, filterSelect));

    const filtered = stats.events.filter((ev) => {
      if (ui.renewalFilter === 'soon') return ev.days <= windowDays;
      if (ui.renewalFilter === 'renewal') return ev.kind === 'renewal';
      if (ui.renewalFilter === 'benefit') return ev.kind === 'benefit';
      return true;
    });

    if (filtered.length === 0) {
      frag.appendChild(
        el(
          'div',
          { className: 'sa-empty' },
          el('h3', { className: 'sa-empty__title', textContent: tr('empty.renewalsTitle', 'No upcoming renewals') }),
          el('p', { className: 'sa-empty__body', textContent: tr('empty.renewalsBody', 'Add renewal dates to track them here.') })
        )
      );
      return frag;
    }

    const tbody = el('tbody');
    for (const ev of filtered) {
      const titleNode = ev.serviceId
        ? (() => {
            const btn = el('button', {
              type: 'button',
              className: 'sa-link-title',
              textContent: ev.title,
            });
            btn.addEventListener('click', () => {
              ui.selectedServiceId = ev.serviceId;
              renderContent();
            });
            return btn;
          })()
        : el('span', { className: 'sa-label', textContent: ev.title });

      tbody.appendChild(
        el(
          'tr',
          null,
          el(
            'td',
            null,
            el('div', { className: 'sa-identity__text' }, titleNode, el('span', { className: 'sa-hint', textContent: ev.subtitle }))
          ),
          el('td', {
            textContent:
              ev.kind === 'benefit'
                ? `${tr('dates.benefitEvent', 'Benefit')} · ${ev.detail}`
                : `${tr('dates.renewalEvent', 'Renewal')} · ${ev.detail}`,
          }),
          el('td', {
            className: 'sa-col-num',
            textContent: ev.amount != null ? formatCurrencyAmount(ev.amount, ev.currency) : '—',
          }),
          el(
            'td',
            { className: 'sa-mono-text' },
            el('div', {
              className: getDateStatusClass(ev.days, windowDays),
              textContent: formatDaysRemaining(ev.days),
            }),
            el('div', { className: 'sa-hint', textContent: formatShortDate(ev.date) })
          ),
          el(
            'td',
            { className: 'sa-col-actions' },
            createExternalLinkButton(ev.url, tr('actions.openDashboard', 'Open'), true) ||
              el('span', { className: 'sa-hint', textContent: '—' })
          )
        )
      );
    }

    frag.appendChild(
      el(
        'div',
        { className: 'sa-panel' },
        el(
          'div',
          { className: 'sa-table-wrap' },
          el(
            'table',
            { className: 'sa-table' },
            el(
              'thead',
              null,
              el(
                'tr',
                null,
                el('th', { textContent: tr('table.service', 'Service') }),
                el('th', { textContent: tr('table.type', 'Type') }),
                el('th', { className: 'sa-col-num', textContent: tr('table.value', 'Value') }),
                el('th', { textContent: tr('table.date', 'Date') }),
                el('th', { className: 'sa-col-actions', textContent: tr('table.actions', 'Actions') })
              )
            ),
            tbody
          )
        )
      )
    );

    return frag;
  }

  function renderBenefitsTab() {
    const frag = document.createDocumentFragment();
    const serviceMap = new Map(state.services.map((s) => [s.id, s]));
    const windowDays = state.preferences.renewalWindowDays || 30;

    const statusSelect = el('select', { className: 'sa-select sa-select--inline' });
    statusSelect.append(
      el('option', { value: 'active', textContent: tr('filters.statusActive', 'Active') }),
      el('option', { value: 'archived', textContent: tr('filters.statusArchived', 'Archived') }),
      el('option', { value: 'all', textContent: tr('filters.statusAll', 'All') })
    );
    statusSelect.value = ui.benefitStatusFilter;
    statusSelect.addEventListener('change', () => {
      ui.benefitStatusFilter = statusSelect.value;
      renderContent();
    });

    frag.appendChild(el('div', { className: 'sa-filterbar' }, statusSelect));

    const list = state.benefits.filter((b) => {
      if (ui.benefitStatusFilter === 'active') return !b.archived;
      if (ui.benefitStatusFilter === 'archived') return b.archived;
      return true;
    });

    if (list.length === 0) {
      const addBtn = el(
        'button',
        { type: 'button', className: 'sa-btn sa-btn--primary' },
        createIcon('plus', 14),
        tr('actions.addBenefit', 'Add benefit')
      );
      addBtn.addEventListener('click', () => openBenefitModal());
      frag.appendChild(
        el(
          'div',
          { className: 'sa-empty' },
          el('h3', { className: 'sa-empty__title', textContent: tr('empty.benefitsTitle', 'No benefits yet') }),
          el('p', { className: 'sa-empty__body', textContent: tr('empty.benefitsBody', 'Track student packs and credits.') }),
          addBtn
        )
      );
      return frag;
    }

    const tbody = el('tbody');
    for (const b of list) {
      const svc = b.serviceId ? serviceMap.get(b.serviceId) : null;
      const days = daysUntilDate(b.expiresAt);

      const editBtn = el(
        'button',
        { type: 'button', className: 'sa-btn sa-btn--ghost sa-btn--icon', title: tr('actions.edit', 'Edit') },
        createIcon('edit', 14)
      );
      editBtn.addEventListener('click', () => openBenefitModal(b));

      const archBtn = el(
        'button',
        {
          type: 'button',
          className: 'sa-btn sa-btn--ghost sa-btn--icon',
          title: b.archived ? tr('actions.restore', 'Restore') : tr('actions.archive', 'Archive'),
        },
        createIcon(b.archived ? 'restore' : 'archive', 14)
      );
      archBtn.addEventListener('click', () => {
        state = setBenefitArchived(user, b.id, !b.archived);
        renderContent();
      });

      const delBtn = el(
        'button',
        { type: 'button', className: 'sa-btn sa-btn--ghost sa-btn--icon', title: tr('actions.delete', 'Delete') },
        createIcon('trash', 14)
      );
      delBtn.addEventListener('click', () =>
        openConfirmDeleteModal(b.title, () => {
          state = deleteBenefit(user, b.id);
          renderContent();
        })
      );

      tbody.appendChild(
        el(
          'tr',
          null,
          el(
            'td',
            null,
            el(
              'div',
              { className: 'sa-identity__text' },
              el('span', { className: 'sa-label', textContent: b.title }),
              el('span', {
                className: 'sa-hint',
                textContent: svc ? svc.name : b.providerName || '—',
              })
            )
          ),
          el('td', { textContent: tr(`benefitType.${b.type}`, b.type) }),
          el('td', {
            textContent: tr(`benefitStatus.${b.status}`, b.status),
          }),
          el('td', {
            className: 'sa-col-num',
            textContent:
              b.creditAmount != null ? formatCurrencyAmount(b.creditAmount, b.currency) : '—',
          }),
          el(
            'td',
            { className: 'sa-mono-text' },
            b.expiresAt
              ? el(
                  'div',
                  null,
                  el('div', {
                    className: getDateStatusClass(days, windowDays),
                    textContent: formatDaysRemaining(days),
                  }),
                  el('div', { className: 'sa-hint', textContent: formatShortDate(b.expiresAt) })
                )
              : el('span', { className: 'sa-status-muted', textContent: tr('dates.none', 'No date') })
          ),
          el(
            'td',
            { className: 'sa-col-actions' },
            el(
              'div',
              { className: 'sa-row-inline sa-row-inline--end' },
              createExternalLinkButton(b.url, tr('actions.openWebsite', 'Open'), true),
              editBtn,
              archBtn,
              delBtn
            )
          )
        )
      );
    }

    frag.appendChild(
      el(
        'div',
        { className: 'sa-panel' },
        el(
          'div',
          { className: 'sa-table-wrap' },
          el(
            'table',
            { className: 'sa-table' },
            el(
              'thead',
              null,
              el(
                'tr',
                null,
                el('th', { textContent: tr('forms.benefitTitle', 'Title') }),
                el('th', { textContent: tr('table.type', 'Type') }),
                el('th', { textContent: tr('table.status', 'Status') }),
                el('th', { className: 'sa-col-num', textContent: tr('table.value', 'Value') }),
                el('th', { textContent: tr('forms.expiresAt', 'Expiration') }),
                el('th', { className: 'sa-col-actions', textContent: tr('table.actions', 'Actions') })
              )
            ),
            tbody
          )
        )
      )
    );

    return frag;
  }

  function renderContent() {
    if (hostSignal?.aborted) return;
    const nodes = [renderTopBar(), renderStorageNotice()];

    if (ui.feedback) {
      const dismissBtn = el(
        'button',
        { type: 'button', className: 'sa-btn sa-btn--ghost sa-btn--icon', 'aria-label': tr('actions.close', 'Close') },
        createIcon('close', 14)
      );
      dismissBtn.addEventListener('click', () => {
        ui.feedback = null;
        renderContent();
      });
      nodes.push(
        el(
          'div',
          { className: `sa-feedback${ui.feedback.isError ? ' sa-feedback--error' : ''}`, role: 'status' },
          el('span', { textContent: ui.feedback.text }),
          dismissBtn
        )
      );
    }

    if (ui.selectedServiceId) {
      nodes.push(renderServiceDetail(ui.selectedServiceId));
    } else if (ui.tab === 'overview') {
      nodes.push(renderOverview());
    } else if (ui.tab === 'services') {
      nodes.push(renderServicesTab());
    } else if (ui.tab === 'renewals') {
      nodes.push(renderRenewalsTab());
    } else if (ui.tab === 'benefits') {
      nodes.push(renderBenefitsTab());
    }

    contentRoot.replaceChildren(...nodes);
  }

  subscribeStore(
    user,
    (nextState) => {
      state = nextState;
      renderContent();
    },
    hostSignal
  );

  if (hostSignal) {
    hostSignal.addEventListener(
      'abort',
      () => {
        closeDialog();
      },
      { once: true }
    );
  }

  renderContent();
}
