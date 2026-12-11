/**
 * Revenue Studio — Export Center View (v1.0.0)
 * Provides isolated iframe preview outside the editor, Copy Code, Download File,
 * Single Component ZIP, and Multi-Component Pack ZIP.
 */

import { el, copyToClipboard, downloadText, downloadBlob } from '../core/utils.v1.2.0.js';
import { iconSvg } from '../core/icons.v1.2.0.js';
import { t } from '../core/i18n.v1.2.0.js';
import {
  exportHtmlCss,
  exportHtmlCssJs,
  exportReactJsx,
  exportWebComponent,
  exportWordPressSnippet,
  exportEmailHtml,
  exportMarkdown,
  exportStructuredJson,
  exportGraphicSvg,
  exportGraphicRaster,
  buildSingleComponentZip,
  buildMultiComponentPackZip,
} from '../exporters/index.v1.2.0.js';
import { openModal, showToast } from '../components/dialogs.v1.2.0.js';

const FORMATS = [
  { id: 'html-js', label: 'HTML + CSS + JS (Standalone)' },
  { id: 'html-css', label: 'HTML + CSS Snippet' },
  { id: 'react', label: 'React JSX + CSS' },
  { id: 'web-component', label: 'Web Component (Shadow DOM)' },
  { id: 'wordpress', label: 'WordPress HTML Snippet' },
  { id: 'email', label: 'Email HTML (Inline Styles)' },
  { id: 'markdown', label: 'Markdown' },
  { id: 'json', label: 'Structured JSON' },
  { id: 'svg', label: 'SVG Graphic (Non-Interactive)' },
  { id: 'png', label: 'PNG Image (Non-Interactive)' },
  { id: 'webp', label: 'WebP Image (Non-Interactive)' },
];

export async function renderExportCenterView(container, app) {
  const { store } = app;
  const [components, settings] = await Promise.all([store.getAll('components'), store.getSettings()]);
  const prefix = settings.exportClassPrefix || 'rsx';

  // Include unsaved active studio component if no saved components yet
  const available = [...components];
  if (app.activeComponent && !available.some((c) => c.id === app.activeComponent.id)) {
    available.unshift({ ...app.activeComponent, _unsaved: true });
  }

  let selectedId = app.exportComponentId || available[0]?.id || null;
  let activeFormat = 'html-js';

  container.innerHTML = '';
  const page = el('div', { className: 'rs-page' });

  const openPackModal = () => {
    if (!components.length) {
      showToast('Save at least one component before exporting a pack.', 'info');
      return;
    }
    const chosen = new Set(components.map((c) => c.id));
    const list = el('div', { className: 'rs-check-list' }, components.map((c) => el('label', { className: 'rs-checkbox' }, [
      el('input', {
        type: 'checkbox',
        checked: true,
        onChange: (e) => { if (e.target.checked) chosen.add(c.id); else chosen.delete(c.id); },
      }),
      el('span', { text: `${c.name} (v${c.version || 1})` }),
    ])));

    openModal({
      title: t('export.packExport'),
      subtitle: 'Bundle multiple reusable components into one organized ZIP archive.',
      body: list,
      saveLabel: 'Download Pack ZIP',
      onSave: () => {
        const picked = components.filter((c) => chosen.has(c.id));
        if (!picked.length) throw new Error('Select at least one component.');
        const { blob, filename } = buildMultiComponentPackZip(picked, prefix);
        downloadBlob(blob, filename);
        showToast(`Downloaded pack with ${picked.length} component(s)`, 'success');
      },
    });
  };

  page.appendChild(el('div', { className: 'rs-page-header' }, [
    el('div', {}, [
      el('h1', { className: 'rs-page-title', text: t('export.title') }),
      el('p', { className: 'rs-page-subtitle', text: t('export.subtitle') }),
    ]),
    el('div', { className: 'rs-page-actions' }, [
      el('button', {
        type: 'button',
        className: 'rs-btn rs-btn-secondary',
        html: `${iconSvg('package', 15)}<span>${t('export.packExport')}</span>`,
        onClick: openPackModal,
      }),
    ]),
  ]));

  page.appendChild(el('div', { className: 'rs-notice-bar' }, [
    el('span', { text: t('export.staticNotice') }),
  ]));

  if (!available.length) {
    page.appendChild(el('div', { className: 'rs-empty-box' }, [
      el('p', { text: 'No components available to export yet. Create a component in Component Studio or pick a template first.' }),
      el('button', { type: 'button', className: 'rs-btn rs-btn-primary rs-btn-sm', text: 'Open Component Studio', onClick: () => app.navigate('studio') }),
    ]));
    container.appendChild(page);
    return;
  }

  const controlsBar = el('div', { className: 'rs-export-controls' });
  const workspace = el('div', { className: 'rs-export-grid' });
  page.append(controlsBar, workspace);
  container.appendChild(page);

  function renderExportWorkspace() {
    controlsBar.innerHTML = '';
    workspace.innerHTML = '';

    const cmp = available.find((c) => c.id === selectedId) || available[0];
    selectedId = cmp.id;

    controlsBar.append(
      el('label', { className: 'rs-field', style: { minWidth: '240px' } }, [
        el('span', { text: t('export.selectComponent') }),
        el('select', {
          className: 'rs-select',
          onChange: (e) => { selectedId = e.target.value; renderExportWorkspace(); },
        }, available.map((c) => el('option', {
          value: c.id,
          text: `${c.name}${c._unsaved ? ' (Studio Draft)' : ` (v${c.version || 1})`}`,
          selected: c.id === selectedId,
        }))),
      ]),
      el('label', { className: 'rs-field', style: { minWidth: '240px' } }, [
        el('span', { text: 'Output Format' }),
        el('select', {
          className: 'rs-select',
          onChange: (e) => { activeFormat = e.target.value; renderExportWorkspace(); },
        }, FORMATS.map((f) => el('option', { value: f.id, text: f.label, selected: f.id === activeFormat }))),
      ]),
      el('div', { className: 'rs-export-cta-row' }, [
        el('button', {
          type: 'button',
          className: 'rs-btn rs-btn-primary',
          html: `${iconSvg('download', 15)}<span>${t('export.downloadZip')}</span>`,
          onClick: () => {
            const { blob, filename } = buildSingleComponentZip(cmp, prefix);
            downloadBlob(blob, filename);
            showToast(`Downloaded ${filename}`, 'success');
          },
        }),
      ]),
    );

    // Left column: Standalone Sandboxed Preview (outside editor CSS/JS!)
    const standaloneDoc = activeFormat === 'email'
      ? `<!doctype html><html><body style="margin:20px;background:#f8fafc;">${exportEmailHtml(cmp).code}</body></html>`
      : exportHtmlCssJs(cmp, prefix).code;

    const previewCard = el('div', { className: 'rs-export-panel' }, [
      el('div', { className: 'rs-panel-head-row' }, [
        el('strong', { text: t('export.standalonePreview') }),
        el('span', { className: 'rs-cell-sub', text: 'Isolated iframe · zero editor CSS' }),
      ]),
      activeFormat === 'svg' || activeFormat === 'png' || activeFormat === 'webp'
        ? el('div', { className: 'rs-graphic-preview-box' }, [
            el('div', { className: 'rs-notice-bar', text: t('export.imageNotice') }),
            el('div', { className: 'rs-svg-stage', html: exportGraphicSvg(cmp).svg }),
          ])
        : el('iframe', {
            className: 'rs-standalone-iframe',
            sandbox: 'allow-scripts allow-popups allow-forms',
            title: `Standalone preview of ${cmp.name}`,
            srcdoc: standaloneDoc,
          }),
    ]);

    // Right column: Deliverable Code / Actions
    const outputPanel = el('div', { className: 'rs-export-panel' });

    if (activeFormat === 'png' || activeFormat === 'webp') {
      const mime = activeFormat === 'webp' ? 'image/webp' : 'image/png';
      outputPanel.append(
        el('div', { className: 'rs-panel-head-row' }, [
          el('strong', { text: `${activeFormat.toUpperCase()} Graphic Export` }),
        ]),
        el('p', { className: 'rs-cell-sub', text: t('export.imageNotice') }),
        el('div', { className: 'rs-row-actions', style: { marginTop: '14px' } }, [
          el('button', {
            type: 'button',
            className: 'rs-btn rs-btn-primary',
            html: `${iconSvg('download', 15)}<span>Download ${activeFormat.toUpperCase()} (2x Retina)</span>`,
            onClick: async () => {
              try {
                const { blob, filename } = await exportGraphicRaster(cmp, mime);
                downloadBlob(blob, filename);
                showToast(`Downloaded ${filename}`, 'success');
              } catch (err) {
                showToast(err.message || 'Export failed', 'error');
              }
            },
          }),
        ]),
      );
    } else {
      let result;
      if (activeFormat === 'html-js') result = exportHtmlCssJs(cmp, prefix);
      else if (activeFormat === 'html-css') result = exportHtmlCss(cmp, prefix);
      else if (activeFormat === 'react') result = exportReactJsx(cmp, prefix);
      else if (activeFormat === 'web-component') result = exportWebComponent(cmp, prefix);
      else if (activeFormat === 'wordpress') result = exportWordPressSnippet(cmp, prefix);
      else if (activeFormat === 'email') result = exportEmailHtml(cmp);
      else if (activeFormat === 'markdown') result = exportMarkdown(cmp);
      else if (activeFormat === 'json') result = exportStructuredJson(cmp);
      else result = exportGraphicSvg(cmp);

      const actionBtns = [
        el('button', {
          type: 'button',
          className: 'rs-btn rs-btn-secondary rs-btn-xs',
          html: `${iconSvg('copy', 13)}<span>${t('export.copyCode')}</span>`,
          onClick: async () => {
            await copyToClipboard(result.code);
            showToast(t('common.copied'), 'success');
          },
        }),
        el('button', {
          type: 'button',
          className: 'rs-btn rs-btn-secondary rs-btn-xs',
          html: `${iconSvg('download', 13)}<span>${t('export.downloadFile')}</span>`,
          onClick: () => downloadText(result.code, result.filename, result.mime),
        }),
      ];

      if (activeFormat === 'react') {
        actionBtns.push(el('button', {
          type: 'button',
          className: 'rs-btn rs-btn-secondary rs-btn-xs',
          text: `Download ${result.cssFileName}`,
          onClick: () => downloadText(result.css, result.cssFileName, 'text/css;charset=utf-8'),
        }));
      }

      outputPanel.append(
        el('div', { className: 'rs-panel-head-row' }, [
          el('strong', { text: result.filename }),
          el('div', { className: 'rs-row-actions' }, actionBtns),
        ]),
        el('pre', { className: 'rs-code-block' }, [el('code', { text: result.code })]),
        el('div', { className: 'rs-integration-box' }, [
          el('strong', { text: `${t('export.integrationNotes')}: ` }),
          el('span', { text: result.instructions }),
        ]),
      );
    }

    workspace.append(previewCard, outputPanel);
  }

  renderExportWorkspace();
}
