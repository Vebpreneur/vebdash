/**
 * Whiteboard Studio 2.1 — Shared Modals & Drawers
 * - Mermaid Import Modal (Flowchart, Mindmap, Sequence, Org Structure, ER, Timeline)
 * - AI-Compatible Whiteboard Interchange View (Validator, Preview, Merge, 5 Examples, Schema, Copy AI Prompt)
 * - Connected Boards & Backlinks Drawer (Outgoing, Backlinks, Broken Reference Repair, Related, History)
 * - Smart Object / Document Editor Modal wrapper
 */

import { getBoardConnections } from './store.v221.js';
import { renderElementsToCanvas } from './thumbnails.v221.js';
import { MERMAID_EXAMPLES, parseMermaidToElements } from './mermaid-import.v221.js';
import {
  AI_INSTRUCTIONS_PROMPT,
  AI_INTERCHANGE_EXAMPLES,
  AI_INTERCHANGE_FORMAT,
  AI_INTERCHANGE_SCHEMA,
  AI_INTERCHANGE_SCHEMA_VERSION,
  exportBoardToAiInterchange,
  previewMergeIntoBoard,
  validateAiInterchange,
} from './ai-interchange.v221.js';
import { renderSmartObjectEditor } from './smart-objects.v221.js';
import { renderDocumentEditor } from './documents.v221.js';

const CLOSE_SVG =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>';

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'className') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k === 'html') node.innerHTML = v;
    else if (k === 'dataset') Object.assign(node.dataset, v);
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
    else if (v !== undefined && v !== null && v !== false) node.setAttribute(k, v === true ? '' : String(v));
  }
  for (const child of Array.isArray(children) ? children : [children]) {
    if (child == null || child === false) continue;
    node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
  }
  return node;
}

function downloadJsonFile(obj, filename) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

async function copyToClipboardSafe(text) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fallback below
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    return true;
  } catch {
    return false;
  }
}

/**
 * Opens the interactive Smart Object / Live Widget Editor Modal with explicit Save & Cancel,
 * unsaved changes tracking, immediate persistence verification, and storage error handling.
 */
export function openSmartObjectModal(
  modalBackdrop,
  element,
  { allElements, boards = [], t, customRenderer = null, subtitle = null, onCommit, onClose }
) {
  modalBackdrop.innerHTML = '';
  const body = el('div', { className: 'wbs-modal-body wbs-rich-modal-body' });
  const titleMap = {
    checklist: t('smart.checklist'),
    kanban: t('smart.kanban'),
    table: t('smart.table'),
    calculator: t('smart.calculator'),
    progress: t('smart.progress'),
    countdown: t('smart.countdown'),
    bookmark: t('smart.bookmark'),
    code: t('smart.code'),
    markdown: t('smart.markdown'),
    chart: t('smart.chart'),
    timeline: t('smart.timeline'),
    calendar: t('smart.calendar'),
  };

  let latestDraft = JSON.parse(JSON.stringify(element));
  let dirty = false;
  let saving = false;

  const statusText = el('span', { className: 'wbs-unsaved-indicator', text: '' });
  const errorBox = el('div', { className: 'wbs-val-error', hidden: true });
  const titleHeading = el('span', {
    className: 'wbs-modal-title',
    text: element.title || titleMap[element.smartType] || t('smart.title'),
  });

  const handleDraftUpdate = (nextDraft) => {
    if (!nextDraft) return;
    latestDraft = nextDraft;
    dirty = true;
    titleHeading.textContent = nextDraft.title || titleMap[nextDraft.smartType] || t('smart.title');
    statusText.textContent = t('persistence.unsavedChanges');
    errorBox.hidden = true;
  };

  const renderer = customRenderer || renderSmartObjectEditor;
  const controller = renderer(body, element, {
    allElements,
    boards,
    t,
    onUpdate: handleDraftUpdate,
    onChange: handleDraftUpdate,
    onDirtyChange: (isDirty) => {
      dirty = Boolean(isDirty);
      statusText.textContent = dirty ? t('persistence.unsavedChanges') : '';
    },
    onClose,
  });

  const saveBtn = el('button', {
    type: 'button',
    className: 'wbs-btn wbs-btn-primary',
    text: t('actions.save'),
    onClick: () => doSave(),
  });

  const cancelBtn = el('button', {
    type: 'button',
    className: 'wbs-btn wbs-btn-outline',
    text: t('actions.cancel'),
    onClick: () => onClose(),
  });

  async function doSave() {
    if (saving) return;
    saving = true;
    saveBtn.disabled = true;
    errorBox.hidden = true;
    try {
      const payload = typeof controller?.getDraft === 'function' ? controller.getDraft() : latestDraft;
      await onCommit(payload, true);
      dirty = false;
      onClose();
    } catch (err) {
      errorBox.textContent = `${t('persistence.saveFailed')}: ${err instanceof Error ? err.message : String(err)}`;
      errorBox.hidden = false;
    } finally {
      saving = false;
      saveBtn.disabled = false;
    }
  }

  const modal = el('div', { className: 'wbs-modal wbs-modal-lg' }, [
    el('div', { className: 'wbs-modal-header' }, [
      el('div', { className: 'wbs-modal-title-group' }, [
        titleHeading,
        el('span', { className: 'wbs-modal-subtitle', text: subtitle || titleMap[element.smartType] || element.smartType }),
      ]),
      el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm', html: CLOSE_SVG, onClick: onClose }),
    ]),
    errorBox,
    body,
    el('div', { className: 'wbs-modal-footer wbs-flex-between' }, [
      statusText,
      el('div', { className: 'wbs-row-gap' }, [cancelBtn, saveBtn]),
    ]),
  ]);

  modal.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      doSave();
    }
  });

  modalBackdrop.appendChild(modal);
  modalBackdrop.hidden = false;
}

/**
 * Opens the interactive Rich Document Object Editor Modal with explicit Save & Cancel,
 * unsaved changes indicator, and immediate persistence error handling.
 */
export function openDocumentModal(modalBackdrop, element, { t, onCommit, onClose }) {
  modalBackdrop.innerHTML = '';
  const body = el('div', { className: 'wbs-modal-body wbs-rich-modal-body' });

  let latestDraft = JSON.parse(JSON.stringify(element));
  let dirty = false;
  let saving = false;

  const statusText = el('span', { className: 'wbs-unsaved-indicator', text: '' });
  const errorBox = el('div', { className: 'wbs-val-error', hidden: true });
  const titleHeading = el('span', {
    className: 'wbs-modal-title',
    text: element.title || t('documents.title'),
  });

  const handleDraftUpdate = (nextDraft) => {
    if (!nextDraft) return;
    latestDraft = nextDraft;
    dirty = true;
    titleHeading.textContent = nextDraft.title || t('documents.title');
    statusText.textContent = t('persistence.unsavedChanges');
    errorBox.hidden = true;
  };

  const controller = renderDocumentEditor(body, element, {
    t,
    onUpdate: handleDraftUpdate,
    onChange: handleDraftUpdate,
    onDirtyChange: (isDirty) => {
      dirty = Boolean(isDirty);
      statusText.textContent = dirty ? t('persistence.unsavedChanges') : '';
    },
    onClose,
  });

  const saveBtn = el('button', {
    type: 'button',
    className: 'wbs-btn wbs-btn-primary',
    text: t('actions.save'),
    onClick: () => doSave(),
  });

  const cancelBtn = el('button', {
    type: 'button',
    className: 'wbs-btn wbs-btn-outline',
    text: t('actions.cancel'),
    onClick: () => onClose(),
  });

  async function doSave() {
    if (saving) return;
    saving = true;
    saveBtn.disabled = true;
    errorBox.hidden = true;
    try {
      const payload = typeof controller?.getDraft === 'function' ? controller.getDraft() : latestDraft;
      await onCommit(payload, true);
      dirty = false;
      onClose();
    } catch (err) {
      errorBox.textContent = `${t('persistence.saveFailed')}: ${err instanceof Error ? err.message : String(err)}`;
      errorBox.hidden = false;
    } finally {
      saving = false;
      saveBtn.disabled = false;
    }
  }

  const modal = el('div', { className: 'wbs-modal wbs-modal-xl' }, [
    el('div', { className: 'wbs-modal-header' }, [
      el('div', { className: 'wbs-modal-title-group' }, [
        titleHeading,
        el('span', { className: 'wbs-modal-subtitle', text: t('documents.subtitle') }),
      ]),
      el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm', html: CLOSE_SVG, onClick: onClose }),
    ]),
    errorBox,
    body,
    el('div', { className: 'wbs-modal-footer wbs-flex-between' }, [
      statusText,
      el('div', { className: 'wbs-row-gap' }, [cancelBtn, saveBtn]),
    ]),
  ]);

  modal.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      doSave();
    }
  });

  modalBackdrop.appendChild(modal);
  modalBackdrop.hidden = false;
}

/**
 * Opens the Mermaid Diagram Import Modal with 6 examples, validation, and Canvas 2D preview.
 */
export function openMermaidImportModal(modalBackdrop, { t, theme = 'light', onInsertIntoCurrent, onCreateBoard, onClose }) {
  modalBackdrop.innerHTML = '';
  const lang = t.lang || 'en';

  let currentCode = MERMAID_EXAMPLES[0].code;
  let lastResult = parseMermaidToElements(currentCode);

  const textarea = el('textarea', {
    className: 'wbs-code-textarea',
    rows: 13,
    spellcheck: 'false',
    placeholder: t('mermaid.placeholder'),
  });
  textarea.value = currentCode;

  const previewCanvas = el('canvas', { className: 'wbs-preview-canvas', width: 520, height: 280 });
  const statusBox = el('div', { className: 'wbs-validation-box' });

  const insertBtn = el('button', {
    type: 'button',
    className: 'wbs-btn wbs-btn-primary',
    text: t('mermaid.insertIntoCurrent'),
    onClick: () => {
      if (!lastResult.ok || !lastResult.elements.length) return;
      onInsertIntoCurrent(lastResult.elements, lastResult.diagramType);
      onClose();
    },
  });

  const newBoardBtn = el('button', {
    type: 'button',
    className: 'wbs-btn wbs-btn-outline',
    text: t('mermaid.createNewBoard'),
    onClick: () => {
      if (!lastResult.ok || !lastResult.elements.length) return;
      onCreateBoard(lastResult.elements, `Mermaid ${lastResult.diagramType}`);
      onClose();
    },
  });

  function updateParse() {
    currentCode = textarea.value;
    lastResult = parseMermaidToElements(currentCode);
    statusBox.innerHTML = '';

    insertBtn.disabled = !lastResult.ok || !lastResult.elements.length;
    newBoardBtn.disabled = !lastResult.ok || !lastResult.elements.length;

    if (lastResult.ok) {
      statusBox.appendChild(
        el('div', {
          className: 'wbs-val-ok',
          text: t('mermaid.parsedSummary', {
            type: lastResult.diagramType,
            count: lastResult.elements.length,
          }),
        })
      );
      renderElementsToCanvas(previewCanvas, lastResult.elements, { theme, padding: 24 });
    } else {
      const ctx = previewCanvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = theme === 'dark' ? '#121214' : '#fafafa';
        ctx.fillRect(0, 0, previewCanvas.width, previewCanvas.height);
      }
    }

    for (const err of lastResult.errors || []) {
      statusBox.appendChild(el('div', { className: 'wbs-val-error', text: err }));
    }
    for (const warn of lastResult.warnings || []) {
      statusBox.appendChild(el('div', { className: 'wbs-val-warn', text: warn }));
    }
  }

  textarea.addEventListener('input', updateParse);

  const examplesRow = el(
    'div',
    { className: 'wbs-example-strip' },
    MERMAID_EXAMPLES.map((ex) =>
      el('button', {
        type: 'button',
        className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
        text: ex.label[lang] || ex.label.en,
        onClick: () => {
          textarea.value = ex.code;
          updateParse();
        },
      })
    )
  );

  const modal = el('div', { className: 'wbs-modal wbs-modal-xl' }, [
    el('div', { className: 'wbs-modal-header' }, [
      el('div', { className: 'wbs-modal-title-group' }, [
        el('span', { className: 'wbs-modal-title', text: t('mermaid.title') }),
        el('span', { className: 'wbs-modal-subtitle', text: t('mermaid.subtitle') }),
      ]),
      el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm', html: CLOSE_SVG, onClick: onClose }),
    ]),
    el('div', { className: 'wbs-modal-body wbs-split-modal-body' }, [
      el('div', { className: 'wbs-split-col' }, [
        el('div', { className: 'wbs-field-label', text: t('mermaid.examplesLabel') }),
        examplesRow,
        el('div', { className: 'wbs-field-label', style: 'margin-top:8px;', text: t('mermaid.sourceLabel') }),
        textarea,
        statusBox,
      ]),
      el('div', { className: 'wbs-split-col' }, [
        el('div', { className: 'wbs-field-label', text: t('mermaid.previewLabel') }),
        previewCanvas,
        el('p', { className: 'wbs-muted-note', text: t('mermaid.supportedNote') }),
      ]),
    ]),
    el('div', { className: 'wbs-modal-footer' }, [
      el('button', { type: 'button', className: 'wbs-btn wbs-btn-outline', text: t('actions.cancel'), onClick: onClose }),
      newBoardBtn,
      insertBtn,
    ]),
  ]);

  modal.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  });

  modalBackdrop.appendChild(modal);
  modalBackdrop.hidden = false;
  updateParse();
}

/**
 * Renders the full AI-Compatible Whiteboard Interchange workspace view.
 * Reusable in both Whiteboard Hub ("AI Interchange" section) and the Editor modal.
 */
export function renderAiInterchangeView(
  container,
  { boards = [], activeBoard = null, t, theme = 'light', onCreateBoardFromAi, onMergeIntoBoard, onToast = () => {} }
) {
  container.innerHTML = '';
  const lang = t.lang || 'en';
  const activeBoards = boards.filter((b) => !b.archived && !b.trashedAt);

  let activeTab = 'import'; // 'import' | 'examples' | 'export' | 'schema'
  let rawJsonText = JSON.stringify(AI_INTERCHANGE_EXAMPLES[0].payload, null, 2);
  let selectedMergeBoardId = activeBoard?.id || activeBoards[0]?.id || '';
  let selectedExportBoardId = activeBoard?.id || activeBoards[0]?.id || '';
  let validationState = validateAiInterchange(rawJsonText);

  const fileInput = el('input', { type: 'file', accept: '.json,application/json', hidden: true });
  container.appendChild(fileInput);

  const tabBar = el('div', { className: 'wbs-segmented', style: 'max-width:560px;margin-bottom:14px;' });
  const contentArea = el('div', { className: 'wbs-ai-content' });

  function renderTabs() {
    tabBar.innerHTML = '';
    const defs = [
      ['import', t('aiInterchange.tabs.import')],
      ['examples', t('aiInterchange.tabs.examples')],
      ['export', t('aiInterchange.tabs.export')],
      ['schema', t('aiInterchange.tabs.schema')],
    ];
    for (const [id, label] of defs) {
      tabBar.appendChild(
        el('button', {
          type: 'button',
          className: `wbs-seg-btn${activeTab === id ? ' is-active' : ''}`,
          text: label,
          onClick: () => {
            activeTab = id;
            renderTabs();
            renderBody();
          },
        })
      );
    }
  }

  function renderBody() {
    contentArea.innerHTML = '';

    if (activeTab === 'import') {
      const textarea = el('textarea', {
        className: 'wbs-code-textarea',
        rows: 14,
        spellcheck: 'false',
        placeholder: t('aiInterchange.pastePlaceholder'),
      });
      textarea.value = rawJsonText;

      const statusBox = el('div', { className: 'wbs-validation-box' });
      const previewCanvas = el('canvas', { className: 'wbs-preview-canvas', width: 520, height: 260 });
      const mergeInfoBox = el('div', { className: 'wbs-merge-info' });

      const mergeSelect = el(
        'select',
        {
          className: 'wbs-select',
          style: 'flex:1;',
          onChange: (e) => {
            selectedMergeBoardId = e.target.value;
            refreshValidation();
          },
        },
        activeBoards.map((b) =>
          el('option', {
            value: b.id,
            text: `${b.name} (${b.elements?.length || 0})`,
            selected: b.id === selectedMergeBoardId,
          })
        )
      );

      const createBtn = el('button', {
        type: 'button',
        className: 'wbs-btn wbs-btn-primary',
        text: t('aiInterchange.importAsNewBoard'),
        onClick: async () => {
          if (!validationState.ok || !validationState.board) return;
          await onCreateBoardFromAi(validationState.board);
        },
      });

      const mergeBtn = el('button', {
        type: 'button',
        className: 'wbs-btn wbs-btn-outline',
        text: t('aiInterchange.mergeIntoSelected'),
        onClick: async () => {
          if (!validationState.ok || !validationState.board || !selectedMergeBoardId) return;
          await onMergeIntoBoard(selectedMergeBoardId, validationState.board);
        },
      });

      function refreshValidation() {
        rawJsonText = textarea.value;
        validationState = validateAiInterchange(rawJsonText);
        statusBox.innerHTML = '';
        mergeInfoBox.innerHTML = '';

        createBtn.disabled = !validationState.ok;
        mergeBtn.disabled = !validationState.ok || !selectedMergeBoardId;

        if (validationState.ok && validationState.board) {
          const b = validationState.board;
          statusBox.appendChild(
            el('div', {
              className: 'wbs-val-ok',
              text: t('aiInterchange.validSummary', {
                name: b.name,
                count: b.elements.length,
                mode: b.workspaceMode || 'creative',
              }),
            })
          );
          renderElementsToCanvas(previewCanvas, b.elements, {
            theme: b.settings?.theme || theme,
            background: b.settings?.background || 'dots',
            padding: 24,
          });

          const targetBoard = activeBoards.find((x) => x.id === selectedMergeBoardId);
          if (targetBoard) {
            const diff = previewMergeIntoBoard(targetBoard, b);
            mergeInfoBox.textContent = t('aiInterchange.mergePreviewSummary', {
              existing: diff.existingCount,
              added: diff.addedCount,
              total: diff.totalCount,
              target: targetBoard.name,
            });
          }
        } else {
          const ctx = previewCanvas.getContext('2d');
          if (ctx) {
            ctx.fillStyle = theme === 'dark' ? '#121214' : '#fafafa';
            ctx.fillRect(0, 0, previewCanvas.width, previewCanvas.height);
          }
        }

        for (const err of validationState.errors || []) {
          statusBox.appendChild(el('div', { className: 'wbs-val-error', text: err }));
        }
        for (const warn of validationState.warnings || []) {
          statusBox.appendChild(el('div', { className: 'wbs-val-warn', text: warn }));
        }
      }

      textarea.addEventListener('input', refreshValidation);
      fileInput.onchange = async () => {
        const f = fileInput.files?.[0];
        if (!f) return;
        textarea.value = await f.text();
        refreshValidation();
      };

      const quickExamples = el(
        'div',
        { className: 'wbs-example-strip' },
        AI_INTERCHANGE_EXAMPLES.map((ex) =>
          el('button', {
            type: 'button',
            className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
            text: ex.name?.[lang] || ex.name?.en || ex.title?.[lang] || ex.id,
            onClick: () => {
              textarea.value = JSON.stringify(ex.payload, null, 2);
              refreshValidation();
            },
          })
        )
      );

      contentArea.appendChild(
        el('div', { className: 'wbs-ai-grid' }, [
          el('div', { className: 'wbs-split-col' }, [
            el('div', { className: 'wbs-flex-between' }, [
              el('span', { className: 'wbs-field-label', text: t('aiInterchange.inputJson') }),
              el('div', { className: 'wbs-row-gap' }, [
                el('button', {
                  type: 'button',
                  className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
                  text: t('aiInterchange.uploadJson'),
                  onClick: () => {
                    fileInput.value = '';
                    fileInput.click();
                  },
                }),
                el('button', {
                  type: 'button',
                  className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
                  text: t('aiInterchange.copyAiPrompt'),
                  onClick: async () => {
                    const ok = await copyToClipboardSafe(AI_INSTRUCTIONS_PROMPT);
                    onToast(ok ? t('aiInterchange.promptCopied') : t('toasts.importError'));
                  },
                }),
              ]),
            ]),
            quickExamples,
            textarea,
            statusBox,
          ]),
          el('div', { className: 'wbs-split-col' }, [
            el('div', { className: 'wbs-field-label', text: t('aiInterchange.livePreview') }),
            previewCanvas,
            el('div', { className: 'wbs-merge-card' }, [
              el('div', { className: 'wbs-field-label', text: t('aiInterchange.mergeTarget') }),
              mergeSelect,
              mergeInfoBox,
              el('div', { className: 'wbs-row-gap', style: 'margin-top:8px;' }, [createBtn, mergeBtn]),
            ]),
          ]),
        ])
      );

      refreshValidation();
    } else if (activeTab === 'examples') {
      const grid = el('div', { className: 'wbs-board-grid' });
      for (const ex of AI_INTERCHANGE_EXAMPLES) {
        const preview = el('canvas', { className: 'wbs-card-thumb', width: 320, height: 180 });
        const validated = validateAiInterchange(ex.payload);
        if (validated.ok && validated.board) {
          renderElementsToCanvas(preview, validated.board.elements, { theme, padding: 18 });
        }
        grid.appendChild(
          el('article', { className: 'wbs-board-card' }, [
            el('div', { className: 'wbs-card-thumb-wrap' }, [preview]),
            el('div', { className: 'wbs-card-body' }, [
              el('div', { className: 'wbs-card-title', text: ex.name?.[lang] || ex.name?.en || ex.title?.[lang] || ex.id }),
              el('div', { className: 'wbs-card-meta', text: ex.desc?.[lang] || ex.desc?.en || ex.description?.[lang] || '' }),
              el('div', { className: 'wbs-row-gap', style: 'margin-top:10px;flex-wrap:wrap;' }, [
                el('button', {
                  type: 'button',
                  className: 'wbs-btn wbs-btn-sm wbs-btn-primary',
                  text: t('aiInterchange.importAsNewBoard'),
                  onClick: async () => {
                    if (validated.ok && validated.board) await onCreateBoardFromAi(validated.board);
                  },
                }),
                el('button', {
                  type: 'button',
                  className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
                  text: t('aiInterchange.loadInValidator'),
                  onClick: () => {
                    rawJsonText = JSON.stringify(ex.payload, null, 2);
                    activeTab = 'import';
                    renderTabs();
                    renderBody();
                  },
                }),
                el('button', {
                  type: 'button',
                  className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
                  text: t('actions.exportJson'),
                  onClick: () => downloadJsonFile(ex.payload, `ai-example-${ex.id}.json`),
                }),
              ]),
            ]),
          ])
        );
      }
      contentArea.appendChild(grid);
    } else if (activeTab === 'export') {
      const selectBoard = el(
        'select',
        {
          className: 'wbs-select',
          style: 'min-width:260px;',
          onChange: (e) => {
            selectedExportBoardId = e.target.value;
            renderExportPreview();
          },
        },
        activeBoards.map((b) =>
          el('option', {
            value: b.id,
            text: `${b.name} (${b.elements?.length || 0})`,
            selected: b.id === selectedExportBoardId,
          })
        )
      );

      const jsonPre = el('pre', { className: 'wbs-json-pre' });
      let currentExportObj = null;

      function renderExportPreview() {
        const b = activeBoards.find((x) => x.id === selectedExportBoardId) || activeBoard || activeBoards[0];
        if (!b) {
          jsonPre.textContent = '{}';
          return;
        }
        currentExportObj = exportBoardToAiInterchange(b);
        jsonPre.textContent = JSON.stringify(currentExportObj, null, 2);
      }

      contentArea.appendChild(
        el('div', { className: 'wbs-settings-card' }, [
          el('div', { className: 'wbs-flex-between', style: 'flex-wrap:wrap;gap:8px;' }, [
            selectBoard,
            el('div', { className: 'wbs-row-gap' }, [
              el('button', {
                type: 'button',
                className: 'wbs-btn wbs-btn-primary',
                text: t('aiInterchange.downloadAiJson'),
                onClick: () => {
                  if (!currentExportObj) return;
                  downloadJsonFile(currentExportObj, `${(currentExportObj.board?.title || currentExportObj.board?.name || 'board').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.ai-whiteboard.json`);
                  onToast(t('toasts.exportedJson'));
                },
              }),
              el('button', {
                type: 'button',
                className: 'wbs-btn wbs-btn-outline',
                text: t('aiInterchange.copyJson'),
                onClick: async () => {
                  if (!currentExportObj) return;
                  const ok = await copyToClipboardSafe(JSON.stringify(currentExportObj, null, 2));
                  onToast(ok ? t('toasts.copied') : t('toasts.importError'));
                },
              }),
              el('button', {
                type: 'button',
                className: 'wbs-btn wbs-btn-outline',
                text: t('aiInterchange.copyAiPrompt'),
                onClick: async () => {
                  const ok = await copyToClipboardSafe(AI_INSTRUCTIONS_PROMPT);
                  onToast(ok ? t('aiInterchange.promptCopied') : t('toasts.importError'));
                },
              }),
            ]),
          ]),
          jsonPre,
        ])
      );
      renderExportPreview();
    } else {
      // Schema & AI Prompt Documentation
      contentArea.appendChild(
        el('div', { className: 'wbs-settings-card wbs-form-stack' }, [
          el('div', { className: 'wbs-flex-between', style: 'flex-wrap:wrap;gap:8px;' }, [
            el('div', {}, [
              el('strong', { text: `${AI_INTERCHANGE_FORMAT} (v${AI_INTERCHANGE_SCHEMA_VERSION})` }),
              el('div', { className: 'wbs-muted-note', text: t('aiInterchange.schemaNote') }),
            ]),
            el('div', { className: 'wbs-row-gap' }, [
              el('button', {
                type: 'button',
                className: 'wbs-btn wbs-btn-primary',
                text: t('aiInterchange.copyAiPrompt'),
                onClick: async () => {
                  const ok = await copyToClipboardSafe(AI_INSTRUCTIONS_PROMPT);
                  onToast(ok ? t('aiInterchange.promptCopied') : t('toasts.importError'));
                },
              }),
              el('button', {
                type: 'button',
                className: 'wbs-btn wbs-btn-outline',
                text: t('aiInterchange.downloadSchema'),
                onClick: () => downloadJsonFile(AI_INTERCHANGE_SCHEMA, 'whiteboard-studio-ai-interchange.schema.json'),
              }),
              el('button', {
                type: 'button',
                className: 'wbs-btn wbs-btn-outline',
                text: t('aiInterchange.downloadSpec'),
                onClick: () =>
                  downloadJsonFile(
                    {
                      format: AI_INTERCHANGE_FORMAT,
                      schemaVersion: AI_INTERCHANGE_SCHEMA_VERSION,
                      instructions: AI_INSTRUCTIONS_PROMPT,
                      schema: AI_INTERCHANGE_SCHEMA,
                    },
                    'whiteboard-studio-ai-interchange-spec.json'
                  ),
              }),
            ]),
          ]),
          el('div', { className: 'wbs-field-label', text: t('aiInterchange.aiPromptTitle') }),
          el('pre', { className: 'wbs-json-pre', text: AI_INSTRUCTIONS_PROMPT }),
          el('div', { className: 'wbs-field-label', text: 'JSON Schema (Draft 2020-12)' }),
          el('pre', { className: 'wbs-json-pre', text: JSON.stringify(AI_INTERCHANGE_SCHEMA, null, 2) }),
        ])
      );
    }
  }

  renderTabs();
  renderBody();
  container.append(tabBar, contentArea);
}

/**
 * Renders the Connected Boards & Backlinks drawer inside the Canvas Editor.
 */
export async function renderConnectedBoardsDrawer(
  drawerEl,
  {
    userId,
    activeBoard,
    allBoards,
    navHistory,
    onBack,
    onForward,
    onNavigateBoard,
    onInsertBoardLink,
    onRepairBrokenLink,
    onRemoveBrokenLink,
    onClose,
    t,
  }
) {
  drawerEl.innerHTML = '';
  const conn = await getBoardConnections(userId, activeBoard.id);
  const otherBoards = allBoards.filter((b) => b.id !== activeBoard.id && !b.archived && !b.trashedAt);

  const header = el('div', { className: 'wbs-panel-header' }, [
    el('span', { className: 'wbs-panel-title', text: t('links.title') }),
    el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm', html: CLOSE_SVG, onClick: onClose }),
  ]);

  const navRow = el('div', { className: 'wbs-drawer-controls' }, [
    el('div', { className: 'wbs-row-gap' }, [
      el('button', {
        type: 'button',
        className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
        style: 'flex:1;',
        disabled: !navHistory.canBack,
        text: `← ${t('links.back')}`,
        onClick: onBack,
      }),
      el('button', {
        type: 'button',
        className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
        style: 'flex:1;',
        disabled: !navHistory.canForward,
        text: `${t('links.forward')} →`,
        onClick: onForward,
      }),
    ]),
  ]);

  // Quick insert board link card
  if (otherBoards.length) {
    const linkSelect = el(
      'select',
      { className: 'wbs-select', style: 'flex:1;' },
      otherBoards.map((b) => el('option', { value: b.id, text: b.name }))
    );
    navRow.appendChild(
      el('div', { className: 'wbs-row-gap', style: 'margin-top:6px;' }, [
        linkSelect,
        el('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-sm wbs-btn-primary',
          text: t('links.insertCard'),
          onClick: () => {
            const target = otherBoards.find((b) => b.id === linkSelect.value);
            if (target) onInsertBoardLink(target);
          },
        }),
      ])
    );
  }

  const listWrap = el('div', { className: 'wbs-drawer-list' });

  const renderSection = (title, items, renderItem, emptyText) => {
    listWrap.appendChild(el('div', { className: 'wbs-drawer-section-title', text: `${title} (${items.length})` }));
    if (!items.length) {
      listWrap.appendChild(el('div', { className: 'wbs-empty-inline', text: emptyText }));
      return;
    }
    for (const item of items) {
      listWrap.appendChild(renderItem(item));
    }
  };

  renderSection(
    t('links.outgoing'),
    conn.outgoing,
    (item) =>
      el(
        'button',
        {
          type: 'button',
          className: 'wbs-link-row',
          onClick: () => onNavigateBoard(item.targetBoard.id),
        },
        [
          el('span', { className: 'wbs-link-row-title', text: item.targetBoard.name }),
          el('span', { className: 'wbs-link-row-sub', text: `${item.targetBoard.elements?.length || 0} obj →` }),
        ]
      ),
    t('links.emptyOutgoing')
  );

  renderSection(
    t('links.backlinks'),
    conn.backlinks,
    (b) =>
      el(
        'button',
        {
          type: 'button',
          className: 'wbs-link-row',
          onClick: () => onNavigateBoard(b.id),
        },
        [
          el('span', { className: 'wbs-link-row-title', text: b.name }),
          el('span', { className: 'wbs-link-row-sub', text: `${b.elements?.length || 0} obj ↗` }),
        ]
      ),
    t('links.emptyBacklinks')
  );

  if (conn.broken.length) {
    renderSection(
      t('links.broken'),
      conn.broken,
      (brk) => {
        const relinkSel = el(
          'select',
          { className: 'wbs-select', style: 'width:100%;margin-top:6px;' },
          [
            el('option', { value: '', text: t('links.pickReplacement') }),
            ...otherBoards.map((b) => el('option', { value: b.id, text: b.name })),
          ]
        );
        return el('div', { className: 'wbs-snapshot-item wbs-broken-link-box' }, [
          el('div', { className: 'wbs-snapshot-title', text: brk.label || t('links.missingBoard') }),
          el('div', { className: 'wbs-snapshot-meta', text: t('links.brokenHint') }),
          relinkSel,
          el('div', { className: 'wbs-snapshot-actions' }, [
            el('button', {
              type: 'button',
              className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
              text: t('links.relink'),
              onClick: () => {
                const target = otherBoards.find((b) => b.id === relinkSel.value);
                if (target) onRepairBrokenLink(brk.elementId, target);
              },
            }),
            el('button', {
              type: 'button',
              className: 'wbs-btn wbs-btn-sm wbs-btn-danger',
              text: t('actions.delete'),
              onClick: () => onRemoveBrokenLink(brk.elementId),
            }),
          ]),
        ]);
      },
      ''
    );
  }

  renderSection(
    t('links.related'),
    conn.related,
    (b) =>
      el(
        'button',
        {
          type: 'button',
          className: 'wbs-link-row',
          onClick: () => onNavigateBoard(b.id),
        },
        [
          el('span', { className: 'wbs-link-row-title', text: b.name }),
          el('span', { className: 'wbs-link-row-sub', text: (b.tags || []).slice(0, 2).join(', ') || b.workspaceMode || 'board' }),
        ]
      ),
    t('links.emptyRelated')
  );

  drawerEl.append(header, navRow, listWrap);
}
