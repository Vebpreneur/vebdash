/**
 * Revenue Studio — Archive / Trash Recovery & Settings Views (v1.0.0)
 * Supports JSON Backup & Restore with duplicate detection, conflict resolution,
 * and confirmation before overwriting existing records.
 */

import { el, formatBytes, formatDateTime, downloadText } from '../core/utils.v1.2.0.js';
import { iconSvg } from '../core/icons.v1.2.0.js';
import { t, getLocale, loadLocale } from '../core/i18n.v1.2.0.js';
import { confirmDialog, showToast } from '../components/dialogs.v1.2.0.js';

export async function renderArchiveView(container, app) {
  const { store } = app;
  let archived = await store.getArchivedAll();

  container.innerHTML = '';
  const page = el('div', { className: 'rs-page' });
  page.appendChild(el('div', { className: 'rs-page-header' }, [
    el('div', {}, [
      el('h1', { className: 'rs-page-title', text: t('nav.archive') }),
      el('p', { className: 'rs-page-subtitle', text: 'Recover archived components, partner programs, products, links, and campaigns, or delete them permanently.' }),
    ]),
  ]));

  const host = el('div');
  function renderList() {
    host.innerHTML = '';
    if (!archived.length) {
      host.appendChild(el('div', { className: 'rs-empty-box' }, [
        el('p', { text: 'Archive is empty. Archived items appear here so you can restore them safely.' }),
      ]));
      return;
    }

    const tbl = el('table', { className: 'rs-table' }, [
      el('thead', {}, [el('tr', {}, [
        el('th', { text: 'Record' }),
        el('th', { text: 'Entity Type' }),
        el('th', { text: 'Archived At' }),
        el('th', { text: t('common.actions') }),
      ])]),
      el('tbody', {}, archived.map(({ storeName, record }) => el('tr', {}, [
        el('td', { className: 'rs-cell-main', text: record.name || record.title || record.label || record.id }),
        el('td', { text: storeName }),
        el('td', { className: 'rs-num', text: formatDateTime(record.archivedAt, getLocale()) }),
        el('td', {}, [el('div', { className: 'rs-row-actions' }, [
          el('button', {
            type: 'button',
            className: 'rs-btn rs-btn-secondary rs-btn-xs',
            text: t('common.restore'),
            onClick: async () => {
              await store.restoreRecord(storeName, record.id);
              showToast('Record restored', 'success');
              archived = await store.getArchivedAll();
              renderList();
            },
          }),
          el('button', {
            type: 'button',
            className: 'rs-btn rs-btn-danger rs-btn-xs',
            text: t('common.delete'),
            onClick: async () => {
              const ok = await confirmDialog({
                title: 'Delete Permanently',
                message: `Permanently delete "${record.name || record.title || record.id}"? This cannot be undone.`,
                confirmLabel: 'Delete Permanently',
                danger: true,
              });
              if (!ok) return;
              await store.remove(storeName, record.id);
              showToast('Record permanently deleted', 'info');
              archived = await store.getArchivedAll();
              renderList();
            },
          }),
        ])]),
      ]))),
    ]);
    host.appendChild(el('div', { className: 'rs-table-wrap' }, [tbl]));
  }

  renderList();
  page.appendChild(host);
  container.appendChild(page);
}

export async function renderSettingsView(container, app, { isNativeSettingsSheet = false } = {}) {
  const { store } = app;
  const settings = await store.getSettings();
  const stats = await store.getStorageStats();
  let conflictStrategy = 'skip';

  container.innerHTML = '';
  const page = el('div', { className: isNativeSettingsSheet ? 'rs-settings-sheet' : 'rs-page' });

  page.appendChild(el('div', { className: 'rs-page-header' }, [
    el('div', {}, [
      el('h1', { className: 'rs-page-title', text: t('settings.title') }),
      el('p', { className: 'rs-page-subtitle', text: 'Configure localization, commercial defaults, and local IndexedDB backup & restore.' }),
    ]),
  ]));

  // Local browser limitation notice
  page.appendChild(el('div', { className: 'rs-notice-bar' }, [
    el('strong', { text: `${t('overview.storageNoticeTitle')}: ` }),
    el('span', { text: t('common.localOnlyNotice') }),
  ]));

  // General Preferences Section
  const draft = { ...settings };
  const prefsCard = el('div', { className: 'rs-settings-card' }, [
    el('h2', { className: 'rs-section-title', text: t('settings.general') }),
    el('div', { className: 'rs-form-grid-2' }, [
      el('label', { className: 'rs-field' }, [
        el('span', { text: t('settings.language') }),
        el('select', {
          className: 'rs-select',
          onChange: (e) => { draft.locale = e.target.value; },
        }, [
          el('option', { value: 'sv', text: 'Svenska (sv)', selected: draft.locale === 'sv' }),
          el('option', { value: 'en', text: 'English (en)', selected: draft.locale === 'en' }),
        ]),
      ]),
      el('label', { className: 'rs-field' }, [
        el('span', { text: t('settings.defaultCurrency') }),
        el('input', { className: 'rs-input', value: draft.defaultCurrency, onInput: (e) => { draft.defaultCurrency = e.target.value.toUpperCase(); } }),
      ]),
      el('label', { className: 'rs-field' }, [
        el('span', { text: t('settings.defaultDisclosure') }),
        el('select', {
          className: 'rs-select',
          onChange: (e) => { draft.defaultDisclosureType = e.target.value; },
        }, ['affiliate', 'sponsored', 'advertisement', 'partner', 'commercial'].map((k) => el('option', {
          value: k,
          text: t(`disclosures.${k}`),
          selected: draft.defaultDisclosureType === k,
        }))),
      ]),
      el('label', { className: 'rs-field' }, [
        el('span', { text: 'Export CSS Class Prefix' }),
        el('input', { className: 'rs-input', value: draft.exportClassPrefix || 'rsx', onInput: (e) => { draft.exportClassPrefix = e.target.value.replace(/[^a-z0-9-]/gi, '') || 'rsx'; } }),
      ]),
    ]),
    el('label', { className: 'rs-checkbox', style: { marginTop: '12px' } }, [
      el('input', { type: 'checkbox', checked: Boolean(draft.autoSaveDrafts), onChange: (e) => { draft.autoSaveDrafts = e.target.checked; } }),
      el('span', { text: t('settings.autoSave') }),
    ]),
    el('div', { className: 'rs-row-actions', style: { marginTop: '16px' } }, [
      el('button', {
        type: 'button',
        className: 'rs-btn rs-btn-primary',
        text: t('common.save'),
        onClick: async () => {
          await store.saveSettings(draft);
          await loadLocale(draft.locale);
          showToast(t('common.saved'), 'success');
          if (typeof app.rerenderAll === 'function') app.rerenderAll();
        },
      }),
    ]),
  ]);
  page.appendChild(prefsCard);

  // Backup & Restore Section
  const restoreInput = el('input', {
    type: 'file',
    accept: '.json,application/json',
    style: { display: 'none' },
    onChange: async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const parsed = JSON.parse(await file.text());
        if (conflictStrategy === 'overwrite') {
          const ok = await confirmDialog({
            title: 'Confirm Overwrite on Restore',
            message: 'You selected "Overwrite existing". Matching records in your local database will be replaced by the backup file. Continue?',
            confirmLabel: 'Overwrite Matching Records',
            danger: true,
          });
          if (!ok) { restoreInput.value = ''; return; }
        }
        const report = await store.importFullBackup(parsed, conflictStrategy);
        showToast(`Restore complete: ${report.imported} added, ${report.copied} copied, ${report.overwritten} overwritten, ${report.skipped} skipped.`, 'success');
        if (typeof app.rerenderAll === 'function') app.rerenderAll();
      } catch (err) {
        showToast(err.message || 'Invalid backup JSON file.', 'error');
      }
      restoreInput.value = '';
    },
  });

  const backupCard = el('div', { className: 'rs-settings-card' }, [
    el('h2', { className: 'rs-section-title', text: t('settings.backup') }),
    el('p', { className: 'rs-cell-sub', text: 'Export all components, commercial registries, brand presets, and local media as a single portable JSON file.' }),
    el('div', { className: 'rs-form-grid-2', style: { marginTop: '12px' } }, [
      el('label', { className: 'rs-field' }, [
        el('span', { text: t('settings.conflictStrategy') }),
        el('select', { className: 'rs-select', onChange: (e) => { conflictStrategy = e.target.value; } }, [
          el('option', { value: 'skip', text: t('settings.conflictSkip') }),
          el('option', { value: 'copy', text: t('settings.conflictCopy') }),
          el('option', { value: 'overwrite', text: t('settings.conflictOverwrite') }),
        ]),
      ]),
    ]),
    restoreInput,
    el('div', { className: 'rs-row-actions', style: { marginTop: '14px' } }, [
      el('button', {
        type: 'button',
        className: 'rs-btn rs-btn-secondary',
        html: `${iconSvg('download', 15)}<span>${t('settings.exportBackup')}</span>`,
        onClick: async () => {
          const backup = await store.exportFullBackup();
          downloadText(JSON.stringify(backup, null, 2), `revenue-studio-backup-${new Date().toISOString().slice(0, 10)}.json`, 'application/json');
          showToast('Backup downloaded', 'success');
        },
      }),
      el('button', {
        type: 'button',
        className: 'rs-btn rs-btn-secondary',
        html: `${iconSvg('upload', 15)}<span>${t('settings.importBackup')}</span>`,
        onClick: () => restoreInput.click(),
      }),
    ]),
  ]);
  page.appendChild(backupCard);

  // Storage Stats
  const statsCard = el('div', { className: 'rs-settings-card' }, [
    el('h2', { className: 'rs-section-title', text: t('settings.storageStats') }),
    el('div', { className: 'rs-cell-sub rs-mono', text: `Database: ${stats.dbName} · Approx. Size: ${formatBytes(stats.totalBytes)}` }),
    el('div', { className: 'rs-stats-inline', style: { marginTop: '10px' } }, Object.entries(stats.counts).map(([k, v]) => el('span', {
      className: 'rs-stat-kv',
      text: `${k}: ${v}`,
    }))),
  ]);
  page.appendChild(statsCard);

  container.appendChild(page);
}
