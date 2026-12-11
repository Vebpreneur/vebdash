import {
  CURRENCIES,
  addCustomCategory,
  clearState,
  createIcon,
  deleteCustomCategory,
  el,
  exportStatePayload,
  getCategoryLabel,
  getStorageDiagnostics,
  importStatePayload,
  loadState,
  subscribeStore,
  tr,
  updatePreferences,
} from './store.js';

function ensureSettingsStyles() {
  if (document.getElementById('sa-settings-self-styles')) return;
  const style = document.createElement('style');
  style.id = 'sa-settings-self-styles';
  style.textContent = `
.sa-set {
  --sa-bg: var(--color-bg, #000000);
  --sa-surface: var(--color-surface, #0A0A0A);
  --sa-raised: var(--color-surface-raised, #111111);
  --sa-hover: var(--color-surface-hover, rgba(255, 255, 255, 0.06));
  --sa-border: var(--color-border, #333333);
  --sa-border-subtle: var(--color-border-subtle, #222222);
  --sa-text: var(--color-text-primary, #EDEDED);
  --sa-muted: var(--color-text-secondary, #A1A1A1);
  --sa-accent: var(--color-accent, #60A5FA);
  --sa-primary-bg: var(--color-text-primary, #EDEDED);
  --sa-primary-fg: var(--color-bg, #000000);
  --sa-danger: #EF4444;
  font-family: inherit;
  color: var(--sa-text);
  display: flex;
  flex-direction: column;
  gap: 18px;
  min-width: 0;
  width: 100%;
  box-sizing: border-box;
}
.sa-set *, .sa-set *::before, .sa-set *::after { box-sizing: border-box; }
.sa-set-head { display: flex; flex-direction: column; gap: 4px; }
.sa-set-title { margin: 0; font-size: 16px; font-weight: 600; color: var(--sa-text); }
.sa-set-desc { margin: 0; font-size: 13px; color: var(--sa-muted); line-height: 1.5; }
.sa-set-card {
  border: 1px solid var(--sa-border-subtle);
  border-radius: 8px;
  background: var(--sa-surface);
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
}
.sa-set-card-title { margin: 0; font-size: 14px; font-weight: 600; color: var(--sa-text); }
.sa-set-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}
.sa-set-field { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
.sa-set-label { font-size: 12.5px; font-weight: 500; color: var(--sa-text); }
.sa-set-help { font-size: 12px; color: var(--sa-muted); line-height: 1.45; }
.sa-set-input, .sa-set-select {
  width: 100%;
  min-height: 34px;
  padding: 6px 10px;
  border-radius: 6px;
  border: 1px solid var(--sa-border);
  background: var(--sa-bg);
  color: var(--sa-text);
  font-family: inherit;
  font-size: 13px;
}
.sa-set-input:focus, .sa-set-select:focus { outline: none; border-color: var(--sa-accent); }
.sa-set-check {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--sa-text);
  cursor: pointer;
}
.sa-set-check input { accent-color: var(--sa-accent); width: 15px; height: 15px; margin: 0; }
.sa-set-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; min-width: 0; }
.sa-set-btn {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 7px 14px;
  min-height: 34px;
  border-radius: 6px;
  border: 1px solid var(--sa-border);
  background: var(--sa-raised);
  color: var(--sa-text);
  font-family: inherit;
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
}
.sa-set-btn:hover { background: var(--sa-hover); }
.sa-set-btn:focus-visible { outline: 2px solid var(--sa-accent); outline-offset: 2px; }
.sa-set-btn--primary {
  background: var(--sa-primary-bg);
  color: var(--sa-primary-fg);
  border-color: var(--sa-primary-bg);
}
.sa-set-btn--primary:hover { opacity: 0.88; background: var(--sa-primary-bg); }
.sa-set-btn--danger { color: var(--sa-danger); border-color: var(--sa-border); background: transparent; }
.sa-set-btn--danger:hover { border-color: var(--sa-danger); background: rgba(239, 68, 68, 0.08); }
.sa-set-cat-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 0;
  border-bottom: 1px solid var(--sa-border-subtle);
  font-size: 13px;
}
.sa-set-cat-row:last-child { border-bottom: none; }
.sa-set-kv {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  font-size: 12.5px;
  padding: 6px 0;
  border-bottom: 1px solid var(--sa-border-subtle);
}
.sa-set-kv:last-child { border-bottom: none; }
.sa-set-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
  color: var(--sa-text);
  word-break: break-all;
  text-align: right;
}
.sa-set-notice {
  padding: 12px 14px;
  border-radius: 8px;
  border: 1px solid var(--sa-border-subtle);
  background: var(--sa-raised);
  font-size: 12.5px;
  color: var(--sa-muted);
  line-height: 1.5;
}
.sa-set-status { font-size: 12.5px; color: var(--sa-accent); }
.sa-set-error { font-size: 12.5px; color: var(--sa-danger); }
.sa-set-grow { flex: 1; min-width: 180px; }
@media (max-width: 720px) {
  .sa-set-grid { grid-template-columns: 1fr; }
}
`;
  document.head.appendChild(style);
}

function downloadJson(payload, filename) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = el('a', { href: url, download: filename });
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function render(container, { section, user, query, signal } = {}) {
  if (signal?.aborted) return;
  ensureSettingsStyles();

  let statusText = '';
  let statusIsError = false;
  let confirmReset = false;

  function setStatus(text, isError = false) {
    statusText = text;
    statusIsError = isError;
    draw();
  }

  function draw() {
    if (signal?.aborted) return;
    const state = loadState(user);
    const diag = getStorageDiagnostics(user);

    const root = el('div', { className: 'sa-set', dataset: { section: section || 'mine' } });

    root.appendChild(
      el(
        'div',
        { className: 'sa-set-head' },
        el('h2', { className: 'sa-set-title', textContent: tr('settings.title', 'Services & Accounts') }),
        el('p', {
          className: 'sa-set-desc',
          textContent: tr('settings.description', 'Configure module preferences and browser-local storage.'),
        })
      )
    );

    if (statusText) {
      root.appendChild(
        el('div', {
          className: statusIsError ? 'sa-set-error' : 'sa-set-status',
          role: 'status',
          textContent: statusText,
        })
      );
    }

    // General preferences
    const curSelect = el('select', { className: 'sa-set-select', id: 'sa-set-cur' });
    const curSet = new Set(CURRENCIES);
    curSet.add(state.preferences.defaultCurrency);
    for (const c of curSet) {
      curSelect.appendChild(el('option', { value: c, textContent: c }));
    }
    curSelect.value = state.preferences.defaultCurrency;

    const windowInput = el('input', {
      className: 'sa-set-input',
      id: 'sa-set-window',
      type: 'number',
      min: '1',
      max: '365',
      value: String(state.preferences.renewalWindowDays),
    });

    const viewSelect = el('select', { className: 'sa-set-select', id: 'sa-set-view' });
    viewSelect.append(
      el('option', { value: 'table', textContent: tr('filters.viewTable', 'Table') }),
      el('option', { value: 'cards', textContent: tr('filters.viewCards', 'Cards') })
    );
    viewSelect.value = state.preferences.defaultView;

    const showArchCheck = el('input', {
      type: 'checkbox',
      checked: Boolean(state.preferences.showArchived),
    });

    const savePrefsBtn = el('button', {
      type: 'button',
      className: 'sa-set-btn sa-set-btn--primary',
      textContent: tr('actions.save', 'Save'),
    });
    savePrefsBtn.addEventListener('click', () => {
      const days = Math.max(1, Math.min(365, Number(windowInput.value) || 30));
      updatePreferences(user, {
        defaultCurrency: curSelect.value,
        renewalWindowDays: days,
        defaultView: viewSelect.value === 'cards' ? 'cards' : 'table',
        showArchived: showArchCheck.checked,
      });
      setStatus(tr('settings.savedNotice', 'Settings saved.'));
    });

    root.appendChild(
      el(
        'section',
        { className: 'sa-set-card' },
        el('h3', { className: 'sa-set-card-title', textContent: tr('settings.generalSection', 'General preferences') }),
        el(
          'div',
          { className: 'sa-set-grid' },
          el(
            'div',
            { className: 'sa-set-field' },
            el('label', { className: 'sa-set-label', for: 'sa-set-cur', textContent: tr('settings.defaultCurrency', 'Default currency') }),
            curSelect,
            el('span', { className: 'sa-set-help', textContent: tr('settings.defaultCurrencyHelp', 'Default currency for new entries.') })
          ),
          el(
            'div',
            { className: 'sa-set-field' },
            el('label', { className: 'sa-set-label', for: 'sa-set-window', textContent: tr('settings.renewalWindow', 'Renewal warning window (days)') }),
            windowInput,
            el('span', { className: 'sa-set-help', textContent: tr('settings.renewalWindowHelp', 'Days before renewal to flag as upcoming.') })
          ),
          el(
            'div',
            { className: 'sa-set-field' },
            el('label', { className: 'sa-set-label', for: 'sa-set-view', textContent: tr('settings.defaultView', 'Default registry view') }),
            viewSelect
          )
        ),
        el('label', { className: 'sa-set-check' }, showArchCheck, tr('settings.showArchived', 'Show archived items by default')),
        el('div', { className: 'sa-set-row' }, savePrefsBtn)
      )
    );

    // Custom Categories
    const catInput = el('input', {
      className: 'sa-set-input',
      type: 'text',
      placeholder: tr('categories.newPlaceholder', 'New category name...'),
    });
    const addCatBtn = el('button', {
      type: 'button',
      className: 'sa-set-btn',
      textContent: tr('actions.add', 'Add'),
    });
    function handleAddCategory() {
      if (!catInput.value.trim()) return;
      addCustomCategory(user, catInput.value);
      catInput.value = '';
      setStatus(tr('settings.savedNotice', 'Settings saved.'));
    }
    addCatBtn.addEventListener('click', handleAddCategory);
    catInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleAddCategory();
      }
    });

    const catList = el('div');
    for (const cat of state.categories) {
      const right = el('div', { className: 'sa-set-row' });
      const count = state.services.filter((s) => s.categoryId === cat.id).length;
      right.appendChild(
        el('span', {
          className: 'sa-set-help',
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
            className: 'sa-set-btn sa-set-btn--danger',
            'aria-label': tr('actions.delete', 'Delete'),
          },
          createIcon('trash', 13)
        );
        delBtn.addEventListener('click', () => {
          deleteCustomCategory(user, cat.id);
          draw();
        });
        right.appendChild(delBtn);
      }
      catList.appendChild(
        el('div', { className: 'sa-set-cat-row' }, el('span', { textContent: getCategoryLabel(cat) }), right)
      );
    }

    root.appendChild(
      el(
        'section',
        { className: 'sa-set-card' },
        el('h3', { className: 'sa-set-card-title', textContent: tr('settings.categoriesSection', 'Custom categories') }),
        el('div', { className: 'sa-set-row' }, el('div', { className: 'sa-set-grow' }, catInput), addCatBtn),
        catList
      )
    );

    // Backup & Reset
    const exportBtn = el(
      'button',
      { type: 'button', className: 'sa-set-btn' },
      createIcon('download', 14),
      tr('actions.exportJson', 'Export JSON')
    );
    exportBtn.addEventListener('click', () => {
      const payload = exportStatePayload(user);
      const dateSlug = new Date().toISOString().slice(0, 10);
      downloadJson(payload, `vebdash-services-accounts-${dateSlug}.json`);
      setStatus(tr('io.exportSuccess', 'Export completed.'));
    });

    const importMode = el('select', { className: 'sa-set-select' });
    importMode.append(
      el('option', { value: 'merge', textContent: tr('io.modeMerge', 'Merge with existing data') }),
      el('option', { value: 'replace', textContent: tr('io.modeReplace', 'Replace all existing data') })
    );

    const fileInput = el('input', {
      type: 'file',
      accept: 'application/json,.json',
      className: 'sa-set-input',
    });
    fileInput.addEventListener('change', async () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const res = importStatePayload(user, text, importMode.value);
        if (!res.ok) {
          setStatus(tr('io.importError', `Import failed: ${res.error}`, { reason: res.error }), true);
          return;
        }
        let msg = tr(
          'io.importSuccess',
          `Imported ${res.summary.services} services, ${res.summary.accounts} accounts, and ${res.summary.benefits} benefits.`,
          res.summary
        );
        if (res.summary.strippedSecrets > 0) {
          msg += ` ${tr('io.importStripped', `${res.summary.strippedSecrets} sensitive fields stripped.`, {
            count: res.summary.strippedSecrets,
          })}`;
        }
        setStatus(msg, false);
      } catch {
        setStatus(tr('io.importError', 'Could not read file.', { reason: 'Unreadable file' }), true);
      }
    });

    const resetBtn = el(
      'button',
      { type: 'button', className: 'sa-set-btn sa-set-btn--danger' },
      createIcon('trash', 14),
      confirmReset
        ? tr('settings.resetConfirm', 'Click again to confirm deletion')
        : tr('settings.resetButton', 'Clear all data')
    );
    resetBtn.addEventListener('click', () => {
      if (!confirmReset) {
        confirmReset = true;
        draw();
        return;
      }
      confirmReset = false;
      clearState(user);
      setStatus(tr('settings.resetDone', 'All local module data has been cleared.'));
    });

    root.appendChild(
      el(
        'section',
        { className: 'sa-set-card' },
        el('h3', { className: 'sa-set-card-title', textContent: tr('settings.dataSection', 'Backup & reset') }),
        el('div', { className: 'sa-set-row' }, exportBtn),
        el(
          'div',
          { className: 'sa-set-grid' },
          el(
            'div',
            { className: 'sa-set-field' },
            el('label', { className: 'sa-set-label', textContent: tr('io.modeLabel', 'Import mode') }),
            importMode
          ),
          el(
            'div',
            { className: 'sa-set-field' },
            el('label', { className: 'sa-set-label', textContent: tr('io.selectFile', 'Choose JSON file') }),
            fileInput
          )
        ),
        el('div', { className: 'sa-set-help', textContent: tr('settings.resetDesc', 'Permanently removes local module data.') }),
        el('div', { className: 'sa-set-row' }, resetBtn)
      )
    );

    // Storage Diagnostics & Limitations
    const kb = (diag.bytes / 1024).toFixed(1);
    root.appendChild(
      el(
        'section',
        { className: 'sa-set-card' },
        el('h3', { className: 'sa-set-card-title', textContent: tr('settings.storageSection', 'Storage info & limitations') }),
        el(
          'div',
          null,
          el(
            'div',
            { className: 'sa-set-kv' },
            el('span', { className: 'sa-set-help', textContent: tr('settings.storageKeyLabel', 'Storage key') }),
            el('span', { className: 'sa-set-code', textContent: diag.storageKey })
          ),
          el(
            'div',
            { className: 'sa-set-kv' },
            el('span', { className: 'sa-set-help', textContent: tr('settings.recordsLabel', 'Stored records') }),
            el('span', {
              className: 'sa-set-code',
              textContent: tr('settings.recordsSummary', `${diag.servicesCount} services · ${diag.accountsCount} accounts · ${diag.benefitsCount} benefits`, {
                services: diag.servicesCount,
                accounts: diag.accountsCount,
                benefits: diag.benefitsCount,
              }),
            })
          ),
          el(
            'div',
            { className: 'sa-set-kv' },
            el('span', { className: 'sa-set-help', textContent: tr('settings.storageUsageLabel', 'Approximate size') }),
            el('span', { className: 'sa-set-code', textContent: `${kb} KB` })
          )
        ),
        el('div', {
          className: 'sa-set-notice',
          textContent: tr(
            'storageNotice.body',
            'Data is stored locally in this browser scoped to your user ID. Storage is not encrypted, not server-authorized, and not synchronized across devices. Never store passwords, API keys, or access tokens here.'
          ),
        })
      )
    );

    container.replaceChildren(root);
  }

  subscribeStore(user, () => draw(), signal);
  draw();
}
