/**
 * Whiteboard Studio 2.2.1 — Interactive Mode DOM Widget Layer
 *
 * Mounts zoom-accurate, world-transformed interactive controls over Smart Objects,
 * Live Workspace Components, Documents, Custom Builder Widgets, Research/Business cards,
 * and Board Links whenever Interactive Mode is active.
 *
 * Strictly isolates pointer/keyboard events from canvas pan/drag and host shortcuts.
 * Every user mutation immediately triggers Connected Smart Objects propagation,
 * Undo/Redo history recording, and IndexedDB persistence.
 */

import { generateId, structuredCloneSafe } from './store.v221.js';
import {
  computeCountdownParts,
  computeSmartProgress,
  evaluateSafeArithmetic,
} from './rich-renderers.v221.js';
import {
  isSafeHttpUrl,
  renderHighlightedCode,
  renderSafeMarkdown,
} from './smart-objects.v221.js';
import {
  computeIncomeExpenseTotals,
  computeOpportunityWeightedScore,
  formatStopwatchMs,
  formatTimerSeconds,
  isResearchSmartType,
} from './live-widgets.v221.js';
import { renderWidgetDeclarativePreview } from './widget-builder.v221.js';

function elNode(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'className') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
    else if (v !== undefined && v !== null && v !== false) node.setAttribute(k, v === true ? '' : String(v));
  }
  for (const c of Array.isArray(children) ? children : [children]) {
    if (c == null || c === false) continue;
    node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
  }
  return node;
}

function stopCanvasLeak(node) {
  const stop = (e) => {
    // Allow middle-button or Alt+drag to pan the canvas even over widgets
    if (e.type === 'pointerdown' && (e.button === 1 || e.altKey)) return;
    e.stopPropagation();
  };
  node.addEventListener('pointerdown', stop);
  node.addEventListener('pointerup', stop);
  node.addEventListener('mousedown', stop);
  node.addEventListener('click', stop);
  node.addEventListener('dblclick', stop);
  node.addEventListener('keydown', (e) => {
    e.stopPropagation();
  });
  node.addEventListener('keyup', (e) => {
    e.stopPropagation();
  });
  node.addEventListener('keypress', (e) => {
    e.stopPropagation();
  });
  return node;
}

async function copyText(str) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(String(str || ''));
      return true;
    }
  } catch {
    // fallback
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = String(str || '');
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

function openExternalSafe(url) {
  if (!isSafeHttpUrl(url)) return false;
  const a = document.createElement('a');
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  document.body.appendChild(a);
  a.click();
  a.remove();
  return true;
}

export class InteractiveWidgetLayer {
  constructor(stageEl, options = {}) {
    this.stageEl = stageEl;
    this.options = {
      ...options,
      onMutateElement: options.onMutateElement || options.onElementMutate,
      onOpenBoard: options.onOpenBoard || options.onNavigateBoard,
      onOpenModalEditor: options.onOpenModalEditor || options.onOpenConfig,
      onToast: options.onToast || options.onNotice,
    };
    this.active = false;
    this.theme = 'light';
    this.camera = { x: 0, y: 0, zoom: 1 };
    this.elements = [];
    this.boards = [];
    this.tickTimer = null;
    this.tickCallbacks = [];
    this.localUiState = new Map(); // elementId -> transient UI view state (e.g. calendar month, markdown edit mode)
    this._lastRenderSignature = '';

    this.root = elNode('div', { className: 'wbs-interactive-layer', hidden: true });
    this.world = elNode('div', { className: 'wbs-interactive-world' });
    this.root.appendChild(this.world);
    stageEl.appendChild(this.root);
  }

  _computeSignature(elements, boards, theme) {
    const interactiveEls = (elements || []).filter(
      (e) => !e.hidden && (e.type === 'smart' || e.type === 'document' || e.type === 'board-link')
    );
    try {
      return `${theme}|${(boards || []).length}|${JSON.stringify(interactiveEls)}`;
    } catch {
      return `${theme}|${Date.now()}`;
    }
  }

  sync({ active, elements, camera, theme, boards } = {}) {
    if (camera) {
      this.setCamera(camera);
    }
    const nextElements = Array.isArray(elements) ? elements : this.elements;
    const nextBoards = Array.isArray(boards) ? boards : this.boards;
    const nextTheme = theme || this.theme;
    const nextActive = active !== undefined ? Boolean(active) : this.active;

    this.elements = nextElements;
    this.boards = nextBoards;
    this.theme = nextTheme;

    if (!nextActive) {
      if (this.active) {
        this.active = false;
        this.root.hidden = true;
        this.stopTicker();
        this.world.innerHTML = '';
        this._lastRenderSignature = '';
      }
      return;
    }

    const wasInactive = !this.active;
    this.active = true;
    this.root.hidden = false;

    const sig = this._computeSignature(nextElements, nextBoards, nextTheme);
    if (wasInactive || sig !== this._lastRenderSignature) {
      this._lastRenderSignature = sig;
      this.render();
    }
    if (wasInactive) {
      this.startTicker();
    }
  }

  setActive(active) {
    this.sync({ active: Boolean(active) });
  }

  setCamera(cam) {
    this.camera = { x: cam.x || 0, y: cam.y || 0, zoom: cam.zoom || 1 };
    this.world.style.transform = `translate(${this.camera.x}px, ${this.camera.y}px) scale(${this.camera.zoom})`;
  }

  setData({ elements = [], boards = [], theme = 'light' } = {}) {
    this.sync({ elements, boards, theme });
  }

  startTicker() {
    this.stopTicker();
    this.tickTimer = setInterval(() => {
      if (!this.active) return;
      for (const fn of this.tickCallbacks) {
        try {
          fn();
        } catch {
          // ignore tick failure
        }
      }
    }, 500);
  }

  stopTicker() {
    if (this.tickTimer) {
      clearInterval(this.tickTimer);
      this.tickTimer = null;
    }
  }

  destroy() {
    this.stopTicker();
    this.root.remove();
  }

  getUiState(id, fallback = {}) {
    if (!this.localUiState.has(id)) this.localUiState.set(id, { ...fallback });
    return this.localUiState.get(id);
  }

  mutate(elementId, updater, { pushHistory = true, rerender = true } = {}) {
    const target = this.elements.find((e) => e.id === elementId);
    if (!target) return;
    const next = structuredCloneSafe(target);
    if (!next.data && next.type === 'smart') next.data = {};
    updater(next);
    this.options.onMutateElement?.(elementId, next, {
      pushHistory,
      commitHistory: pushHistory,
      immediateSave: true,
    });
    if (rerender && this.active) {
      this._lastRenderSignature = this._computeSignature(this.elements, this.boards, this.theme);
      this.render();
    }
  }

  render() {
    if (!this.active) return;
    this.tickCallbacks = [];
    this.world.innerHTML = '';
    this.setCamera(this.camera);

    const interactiveEls = (this.elements || []).filter(
      (e) => !e.hidden && (e.type === 'smart' || e.type === 'document' || e.type === 'board-link')
    );

    for (const item of interactiveEls) {
      const card = this.buildWidgetCard(item);
      if (card) this.world.appendChild(card);
    }
  }

  buildWidgetCard(item) {
    const isDark = this.theme === 'dark';
    const w = Math.max(160, Number(item.width) || 300);
    const h = Math.max(80, Number(item.height) || 200);
    const accent = item.accentColor || '#2563eb';
    const bg = item.bgColor || (isDark ? '#18181b' : '#ffffff');
    const isDarkBg = bg === '#18181b' || (!item.bgColor && isDark);

    const shell = stopCanvasLeak(
      elNode('div', {
        className: `wbs-iw-card${isDarkBg ? ' is-dark' : ''}`,
        style: `left:${Math.round(item.x)}px;top:${Math.round(item.y)}px;width:${Math.round(w)}px;height:${Math.round(h)}px;background:${bg};font-size:${Number(item.fontSize) || 13}px;`,
      })
    );

    if (item.type === 'board-link') {
      const targetBoard = this.boards.find((b) => b.id === item.targetBoardId && !b.trashedAt);
      const body = elNode('button', {
        type: 'button',
        className: 'wbs-iw-boardlink-btn',
        onClick: () => {
          if (targetBoard) this.options.onOpenBoard?.(targetBoard.id);
          else this.options.onToast?.('Linked board was deleted or moved to trash.');
        },
      }, [
        elNode('span', { className: 'wbs-iw-kicker', text: targetBoard ? 'LINKED BOARD' : 'BROKEN LINK' }),
        elNode('span', { className: 'wbs-iw-link-title', text: targetBoard ? targetBoard.name : item.targetBoardName || 'Missing Board' }),
        item.note ? elNode('span', { className: 'wbs-iw-sub', text: item.note }) : null,
      ]);
      shell.appendChild(body);
      return shell;
    }

    const header = elNode('div', { className: 'wbs-iw-header' }, [
      elNode('div', { className: 'wbs-iw-title-wrap' }, [
        elNode('span', { className: 'wbs-iw-title', text: item.title || item.smartType || 'Document' }),
        item.data?.sourceLabel
          ? elNode('span', { className: 'wbs-iw-conn-meta', text: `· ${item.data.sourceLabel}` })
          : null,
      ]),
      elNode('button', {
        type: 'button',
        className: 'wbs-iw-mini-btn',
        title: 'Configure / Full Editor',
        text: 'Edit',
        onClick: () => this.options.onOpenModalEditor?.(item),
      }),
    ]);

    const body = elNode('div', { className: 'wbs-iw-body' });
    shell.append(header, body);

    if (item.data?.connectionWarning) {
      body.appendChild(elNode('div', { className: 'wbs-iw-warn', text: item.data.connectionWarning }));
    }

    if (item.type === 'document') {
      this.renderDocumentCard(body, item);
      return shell;
    }

    const st = item.smartType;
    switch (st) {
      case 'checklist':
        this.renderChecklist(body, item, accent);
        break;
      case 'kanban':
        this.renderKanban(body, item, accent);
        break;
      case 'table':
        this.renderTable(body, item);
        break;
      case 'calculator':
        this.renderCalculator(body, item, accent);
        break;
      case 'progress':
        this.renderProgress(body, item, accent);
        break;
      case 'countdown':
        this.renderCountdown(body, item, accent);
        break;
      case 'bookmark':
        this.renderBookmark(body, item, accent);
        break;
      case 'code':
        this.renderCodeBlock(body, item);
        break;
      case 'markdown':
        this.renderMarkdown(body, item);
        break;
      case 'chart':
        this.renderChart(body, item, accent);
        break;
      case 'timeline':
        this.renderTimeline(body, item, accent);
        break;
      case 'calendar':
        this.renderCalendar(body, item, accent);
        break;
      case 'quick-launch':
        this.renderQuickLaunch(body, item, accent);
        break;
      case 'link-collection':
        this.renderLinkCollection(body, item, accent);
        break;
      case 'task-list':
        this.renderTaskList(body, item, accent);
        break;
      case 'daily-planner':
        this.renderDailyPlanner(body, item, accent);
        break;
      case 'quick-notes':
      case 'scratchpad':
        this.renderQuickNoteOrScratchpad(body, item);
        break;
      case 'clock':
        this.renderClock(body, item);
        break;
      case 'world-clock':
        this.renderWorldClock(body, item);
        break;
      case 'focus-timer':
        this.renderFocusTimer(body, item, accent);
        break;
      case 'stopwatch':
        this.renderStopwatch(body, item, accent);
        break;
      case 'countdown-timer':
        this.renderCountdownTimer(body, item, accent);
        break;
      case 'goal-tracker':
        this.renderGoalTracker(body, item, accent);
        break;
      case 'project-progress':
        this.renderProjectProgress(body, item, accent);
        break;
      case 'habit-tracker':
        this.renderHabitTracker(body, item, accent);
        break;
      case 'board-navigator':
        this.renderBoardNavigator(body, item, accent);
        break;
      case 'info-card':
        this.renderInfoCard(body, item);
        break;
      case 'image-card':
        this.renderImageCard(body, item);
        break;
      case 'quick-capture':
        this.renderQuickCapture(body, item, accent);
        break;
      case 'manual-stats':
        this.renderManualStats(body, item, accent);
        break;
      case 'income-expense':
        this.renderIncomeExpense(body, item, accent);
        break;
      case 'opportunity-score':
        this.renderOpportunityScore(body, item, accent);
        break;
      case 'idea-incubator':
        this.renderIdeaIncubator(body, item, accent);
        break;
      case 'custom-widget':
        renderWidgetDeclarativePreview(body, { layout: item.data?.layout || {}, blocks: item.data?.blocks || [] }, {
          boards: this.boards,
          interactive: true,
          onOpenBoard: (bid) => this.options.onOpenBoard?.(bid),
          onBlockMutate: () => {
            this.mutate(item.id, (n) => {
              n.data.blocks = structuredCloneSafe(item.data.blocks);
            });
          },
        });
        break;
      default:
        if (isResearchSmartType(st)) {
          this.renderResearchCard(body, item, accent);
        } else {
          body.appendChild(elNode('div', { className: 'wbs-iw-sub', text: item.title || st }));
        }
        break;
    }

    return shell;
  }

  // -------------------- 12 Core Smart Objects --------------------
  renderChecklist(body, item, accent) {
    const items = Array.isArray(item.data?.items) ? item.data.items : [];
    const done = items.filter((i) => i.done).length;
    const pct = items.length ? Math.round((done / items.length) * 100) : 0;

    body.append(
      elNode('div', { className: 'wbs-iw-progress-row' }, [
        elNode('div', { className: 'wbs-smart-track', style: 'flex:1;' }, [
          elNode('div', { className: 'wbs-smart-fill', style: `width:${pct}%;background:${accent};` }),
        ]),
        elNode('span', { className: 'wbs-iw-num', text: `${done}/${items.length}` }),
      ])
    );

    const list = elNode('div', { className: 'wbs-iw-list' });
    items.forEach((it, idx) => {
      list.appendChild(
        elNode('label', { className: `wbs-iw-check-row${it.done ? ' is-done' : ''}` }, [
          elNode('input', {
            type: 'checkbox',
            checked: Boolean(it.done),
            onChange: (e) => {
              this.mutate(item.id, (n) => {
                n.data.items[idx].done = e.target.checked;
              });
            },
          }),
          elNode('span', { text: it.text || '' }),
        ])
      );
    });

    const addInput = elNode('input', { className: 'wbs-iw-input', placeholder: '+ Add item & press Enter' });
    addInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && addInput.value.trim()) {
        e.preventDefault();
        const txt = addInput.value.trim();
        this.mutate(item.id, (n) => {
          n.data.items = Array.isArray(n.data.items) ? n.data.items : [];
          n.data.items.push({ id: generateId('ci'), text: txt, done: false });
        });
      }
    });
    body.append(list, addInput);
  }

  renderKanban(body, item, accent) {
    const cols = Array.isArray(item.data?.columns) ? item.data.columns : [];
    const board = elNode('div', { className: 'wbs-iw-kanban' });

    cols.forEach((col, ci) => {
      const colEl = elNode('div', { className: 'wbs-iw-kanban-col' });
      colEl.addEventListener('dragover', (e) => {
        e.preventDefault();
        colEl.classList.add('is-drop');
      });
      colEl.addEventListener('dragleave', () => colEl.classList.remove('is-drop'));
      colEl.addEventListener('drop', (e) => {
        e.preventDefault();
        colEl.classList.remove('is-drop');
        try {
          const payload = JSON.parse(e.dataTransfer.getData('text/plain') || '{}');
          if (payload.elId !== item.id) return;
          const fromCol = payload.colIdx;
          const cardIdx = payload.cardIdx;
          if (fromCol === ci || fromCol == null || cardIdx == null) return;
          this.mutate(item.id, (n) => {
            const [moved] = n.data.columns[fromCol].cards.splice(cardIdx, 1);
            if (moved) n.data.columns[ci].cards.push(moved);
          });
        } catch {
          // ignore
        }
      });

      colEl.appendChild(
        elNode('div', { className: 'wbs-iw-kanban-head' }, [
          elNode('span', { text: col.title || `Col ${ci + 1}` }),
          elNode('span', { className: 'wbs-iw-num', text: String((col.cards || []).length) }),
        ])
      );

      (col.cards || []).forEach((card, kIdx) => {
        const cardNode = elNode('div', { className: 'wbs-iw-kanban-card', draggable: 'true' }, [
          elNode('span', { className: 'wbs-iw-kanban-title', text: card.title || 'Card' }),
          elNode('div', { className: 'wbs-iw-kanban-actions' }, [
            ci > 0
              ? elNode('button', {
                  type: 'button',
                  className: 'wbs-iw-tiny-btn',
                  text: '←',
                  onClick: () =>
                    this.mutate(item.id, (n) => {
                      const [mv] = n.data.columns[ci].cards.splice(kIdx, 1);
                      if (mv) n.data.columns[ci - 1].cards.push(mv);
                    }),
                })
              : null,
            ci < cols.length - 1
              ? elNode('button', {
                  type: 'button',
                  className: 'wbs-iw-tiny-btn',
                  text: '→',
                  onClick: () =>
                    this.mutate(item.id, (n) => {
                      const [mv] = n.data.columns[ci].cards.splice(kIdx, 1);
                      if (mv) n.data.columns[ci + 1].cards.push(mv);
                    }),
                })
              : null,
          ]),
        ]);
        cardNode.addEventListener('dragstart', (e) => {
          e.dataTransfer.setData('text/plain', JSON.stringify({ elId: item.id, colIdx: ci, cardIdx: kIdx }));
        });
        colEl.appendChild(cardNode);
      });

      const addCard = elNode('input', { className: 'wbs-iw-input', placeholder: '+ Card' });
      addCard.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && addCard.value.trim()) {
          e.preventDefault();
          const title = addCard.value.trim();
          this.mutate(item.id, (n) => {
            n.data.columns[ci].cards.push({ id: generateId('kc'), title, tag: '' });
          });
        }
      });
      colEl.appendChild(addCard);
      board.appendChild(colEl);
    });

    body.appendChild(board);
  }

  renderTable(body, item) {
    const rows = Array.isArray(item.data?.rows) ? item.data.rows : [['Col 1', 'Col 2'], ['', '']];
    const table = elNode('table', { className: 'wbs-iw-table' });
    rows.forEach((row, rIdx) => {
      const tr = elNode('tr');
      (Array.isArray(row) ? row : []).forEach((cell, cIdx) => {
        const td = elNode(rIdx === 0 ? 'th' : 'td');
        const inp = elNode('input', {
          className: 'wbs-iw-cell-input',
          value: String(cell ?? ''),
          onChange: (e) => {
            this.mutate(item.id, (n) => {
              n.data.rows[rIdx][cIdx] = e.target.value;
            });
          },
        });
        td.appendChild(inp);
        tr.appendChild(td);
      });
      table.appendChild(tr);
    });
    const addRowBtn = elNode('button', {
      type: 'button',
      className: 'wbs-iw-mini-btn',
      style: 'margin-top:6px;',
      text: '+ Row',
      onClick: () => {
        const colCount = rows[0]?.length || 2;
        this.mutate(item.id, (n) => {
          n.data.rows.push(Array(colCount).fill(''));
        });
      },
    });
    body.append(table, addRowBtn);
  }

  renderCalculator(body, item, accent) {
    const exprVal = String(item.data?.expression || '');
    const res = evaluateSafeArithmetic(exprVal);
    const displayResult = elNode('div', {
      className: 'wbs-iw-calc-res',
      text: res.ok ? `= ${res.formatted}` : exprVal ? 'Err' : '0',
    });

    const exprInput = elNode('input', {
      className: 'wbs-iw-input wbs-iw-mono',
      value: exprVal,
      placeholder: '(1200 * 12) * 0.85',
      onInput: (e) => {
        const r = evaluateSafeArithmetic(e.target.value);
        displayResult.textContent = r.ok ? `= ${r.formatted}` : e.target.value ? 'Err' : '0';
      },
      onChange: (e) => {
        this.mutate(
          item.id,
          (n) => {
            n.data.expression = e.target.value;
            const r = evaluateSafeArithmetic(e.target.value);
            n.data.lastResult = r.ok ? r.formatted : '';
          },
          { rerender: false }
        );
      },
    });

    const commitExpr = (nextExpr) => {
      exprInput.value = nextExpr;
      const r = evaluateSafeArithmetic(nextExpr);
      displayResult.textContent = r.ok ? `= ${r.formatted}` : nextExpr ? 'Err' : '0';
      this.mutate(
        item.id,
        (n) => {
          n.data.expression = nextExpr;
          n.data.lastResult = r.ok ? r.formatted : '';
        },
        { rerender: false }
      );
    };

    const keys = ['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', '0', '.', 'C', '+', '(', ')', '⌫', '='];
    const pad = elNode('div', { className: 'wbs-iw-calc-grid' });
    for (const k of keys) {
      pad.appendChild(
        elNode('button', {
          type: 'button',
          className: `wbs-iw-calc-key${k === '=' ? ' is-eq' : ''}`,
          style: k === '=' ? `background:${accent};color:#fff;` : '',
          text: k,
          onClick: () => {
            const cur = exprInput.value;
            if (k === 'C') commitExpr('');
            else if (k === '⌫') commitExpr(cur.slice(0, -1));
            else if (k === '=') {
              const r = evaluateSafeArithmetic(cur);
              if (r.ok) commitExpr(String(r.value));
            } else {
              commitExpr(cur + k);
            }
          },
        })
      );
    }

    body.append(exprInput, displayResult, pad);
  }

  renderProgress(body, item, accent) {
    const computed = computeSmartProgress(item, this.elements);
    const pct = computed.value;
    const isLinked = item.data?.mode === 'linked' && item.data?.sourceId;

    body.append(
      elNode('div', { className: 'wbs-flex-between' }, [
        elNode('span', { className: 'wbs-iw-sub', text: computed.label || item.data?.label || 'Progress' }),
        elNode('span', { className: 'wbs-iw-big-num', style: `color:${accent};`, text: `${pct}%` }),
      ]),
      elNode('div', { className: 'wbs-smart-track', style: 'height:10px;margin:8px 0;' }, [
        elNode('div', { className: 'wbs-smart-fill', style: `width:${pct}%;background:${accent};` }),
      ])
    );

    if (!isLinked) {
      const slider = elNode('input', {
        type: 'range',
        min: '0',
        max: '100',
        value: String(pct),
        className: 'wbs-iw-range',
        onChange: (e) => {
          this.mutate(item.id, (n) => {
            n.data.mode = 'manual';
            n.data.value = Number(e.target.value) || 0;
          });
        },
      });
      body.appendChild(slider);
    } else {
      body.appendChild(elNode('div', { className: 'wbs-iw-sub', text: 'Auto-synced from connected object' }));
    }
  }

  renderCountdown(body, item, accent) {
    const readout = elNode('div', { className: 'wbs-iw-big-num', style: `color:${accent};` });
    const sub = elNode('div', { className: 'wbs-iw-sub', text: item.data?.label || item.data?.targetDate || '' });
    const updateTick = () => {
      const parts = computeCountdownParts(item.data?.targetDate);
      readout.textContent = parts.expired
        ? 'Completed'
        : `${parts.days}d ${String(parts.hours).padStart(2, '0')}h ${String(parts.minutes).padStart(2, '0')}m ${String(parts.seconds ?? 0).padStart(2, '0')}s`;
    };
    updateTick();
    this.tickCallbacks.push(updateTick);

    const dateInp = elNode('input', {
      type: 'date',
      className: 'wbs-iw-input',
      style: 'margin-top:8px;',
      value: String(item.data?.targetDate || '').slice(0, 10),
      onChange: (e) => {
        this.mutate(item.id, (n) => {
          n.data.targetDate = e.target.value;
        });
      },
    });
    body.append(readout, sub, dateInp);
  }

  renderBookmark(body, item, accent) {
    const url = item.data?.url || '';
    const safe = isSafeHttpUrl(url);
    body.append(
      elNode('div', { className: 'wbs-iw-sub', text: item.data?.description || '' }),
      elNode('div', { className: 'wbs-row-gap', style: 'margin-top:8px;flex-wrap:wrap;' }, [
        safe
          ? elNode('button', {
              type: 'button',
              className: 'wbs-btn wbs-btn-sm wbs-btn-primary',
              style: `background:${accent};border-color:${accent};`,
              text: 'Open Link ↗',
              onClick: () => openExternalSafe(url),
            })
          : elNode('span', { className: 'wbs-iw-warn', text: 'Invalid URL' }),
        url
          ? elNode('button', {
              type: 'button',
              className: 'wbs-iw-mini-btn',
              text: 'Copy URL',
              onClick: async () => {
                await copyText(url);
                this.options.onToast?.('Copied URL');
              },
            })
          : null,
      ])
    );
  }

  renderCodeBlock(body, item) {
    const st = this.getUiState(item.id, { editing: false });
    const bar = elNode('div', { className: 'wbs-flex-between', style: 'margin-bottom:6px;' }, [
      elNode('span', { className: 'wbs-iw-sub', text: item.data?.language || 'javascript' }),
      elNode('div', { className: 'wbs-row-gap' }, [
        elNode('button', {
          type: 'button',
          className: 'wbs-iw-mini-btn',
          text: st.editing ? 'Highlight' : 'Edit',
          onClick: () => {
            st.editing = !st.editing;
            this.render();
          },
        }),
        elNode('button', {
          type: 'button',
          className: 'wbs-iw-mini-btn',
          text: 'Copy',
          onClick: async () => {
            await copyText(item.data?.code || '');
            this.options.onToast?.('Copied code');
          },
        }),
      ]),
    ]);
    body.appendChild(bar);
    if (st.editing) {
      const ta = elNode('textarea', {
        className: 'wbs-iw-textarea wbs-iw-mono',
        onChange: (e) => {
          this.mutate(item.id, (n) => {
            n.data.code = e.target.value;
          });
        },
      });
      ta.value = item.data?.code || '';
      body.appendChild(ta);
    } else {
      const pre = elNode('pre', { className: 'wbs-iw-code-pre' });
      renderHighlightedCode(pre, item.data?.code || '', item.data?.language || 'javascript');
      body.appendChild(pre);
    }
  }

  renderMarkdown(body, item) {
    const st = this.getUiState(item.id, { editing: false });
    const toggle = elNode('button', {
      type: 'button',
      className: 'wbs-iw-mini-btn',
      style: 'margin-bottom:6px;',
      text: st.editing ? 'Preview' : 'Edit Markdown',
      onClick: () => {
        st.editing = !st.editing;
        this.render();
      },
    });
    body.appendChild(toggle);
    if (st.editing) {
      const ta = elNode('textarea', {
        className: 'wbs-iw-textarea',
        onChange: (e) => {
          this.mutate(item.id, (n) => {
            n.data.content = e.target.value;
          });
        },
      });
      ta.value = item.data?.content || '';
      body.appendChild(ta);
    } else {
      const box = elNode('div', { className: 'wbs-iw-md-view' });
      renderSafeMarkdown(box, item.data?.content || '');
      body.appendChild(box);
    }
  }

  renderChart(body, item, accent) {
    const labels = Array.isArray(item.data?.labels) ? item.data.labels : ['Q1', 'Q2', 'Q3', 'Q4'];
    const values = Array.isArray(item.data?.values) ? item.data.values.map((v) => Number(v) || 0) : [12, 24, 18, 32];
    const chartType = item.data?.chartType || 'bar';

    const typeBar = elNode(
      'div',
      { className: 'wbs-row-gap', style: 'margin-bottom:6px;' },
      ['bar', 'line', 'pie'].map((ct) =>
        elNode('button', {
          type: 'button',
          className: `wbs-iw-mini-btn${chartType === ct ? ' is-active' : ''}`,
          text: ct,
          onClick: () =>
            this.mutate(item.id, (n) => {
              n.data.chartType = ct;
            }),
        })
      )
    );

    const maxVal = Math.max(1, ...values.map((v) => Math.abs(v)));
    const visual = elNode('div', { className: 'wbs-iw-chart-bars' });
    labels.forEach((lbl, idx) => {
      const val = values[idx] ?? 0;
      const pct = Math.max(4, Math.round((Math.max(0, val) / maxVal) * 100));
      visual.appendChild(
        elNode('div', { className: 'wbs-iw-chart-row' }, [
          elNode('span', { className: 'wbs-iw-chart-lbl', text: lbl }),
          elNode('div', { className: 'wbs-smart-track', style: 'flex:1;' }, [
            elNode('div', { className: 'wbs-smart-fill', style: `width:${pct}%;background:${accent};` }),
          ]),
          elNode('input', {
            type: 'number',
            className: 'wbs-iw-inline-num',
            value: String(val),
            onChange: (e) => {
              this.mutate(item.id, (n) => {
                n.data.values = [...values];
                n.data.values[idx] = Number(e.target.value) || 0;
              });
            },
          }),
        ])
      );
    });
    body.append(typeBar, visual);
  }

  renderTimeline(body, item, accent) {
    const ms = Array.isArray(item.data?.milestones) ? item.data.milestones : [];
    const cycle = { planned: 'in-progress', 'in-progress': 'done', done: 'planned' };
    const list = elNode('div', { className: 'wbs-iw-list' });
    ms.forEach((m, idx) => {
      const status = m.status || 'planned';
      list.appendChild(
        elNode('div', { className: 'wbs-iw-tl-row' }, [
          elNode('button', {
            type: 'button',
            className: `wbs-iw-mini-btn${status === 'done' ? ' is-active' : ''}`,
            style: status === 'done' ? `background:${accent};color:#fff;` : '',
            text: status,
            onClick: () =>
              this.mutate(item.id, (n) => {
                n.data.milestones[idx].status = cycle[status] || 'done';
              }),
          }),
          elNode('span', { className: 'wbs-iw-num', text: m.date || '' }),
          elNode('span', { text: m.title || '' }),
        ])
      );
    });
    body.appendChild(list);
  }

  renderCalendar(body, item, accent) {
    const now = new Date();
    const st = this.getUiState(item.id, { year: now.getFullYear(), month: now.getMonth(), selectedDate: now.toISOString().slice(0, 10) });
    const events = Array.isArray(item.data?.events) ? item.data.events : [];
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    const nav = elNode('div', { className: 'wbs-flex-between', style: 'margin-bottom:6px;' }, [
      elNode('button', {
        type: 'button',
        className: 'wbs-iw-mini-btn',
        text: '‹',
        onClick: () => {
          st.month--;
          if (st.month < 0) {
            st.month = 11;
            st.year--;
          }
          this.render();
        },
      }),
      elNode('span', { className: 'wbs-iw-num', text: `${monthNames[st.month]} ${st.year}` }),
      elNode('div', { className: 'wbs-row-gap' }, [
        elNode('button', {
          type: 'button',
          className: 'wbs-iw-mini-btn',
          text: 'Today',
          onClick: () => {
            const d = new Date();
            st.year = d.getFullYear();
            st.month = d.getMonth();
            st.selectedDate = d.toISOString().slice(0, 10);
            this.render();
          },
        }),
        elNode('button', {
          type: 'button',
          className: 'wbs-iw-mini-btn',
          text: '›',
          onClick: () => {
            st.month++;
            if (st.month > 11) {
              st.month = 0;
              st.year++;
            }
            this.render();
          },
        }),
      ]),
    ]);

    const grid = elNode('div', { className: 'wbs-iw-cal-grid' });
    for (const wd of ['M', 'T', 'W', 'T', 'F', 'S', 'S']) {
      grid.appendChild(elNode('span', { className: 'wbs-iw-cal-wd', text: wd }));
    }
    const firstDay = new Date(st.year, st.month, 1);
    const startOffset = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(st.year, st.month + 1, 0).getDate();
    for (let i = 0; i < startOffset; i++) grid.appendChild(elNode('span', { text: '' }));

    const evDates = new Set(events.map((e) => e.date));
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${st.year}-${String(st.month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const isSel = st.selectedDate === iso;
      const hasEv = evDates.has(iso);
      grid.appendChild(
        elNode('button', {
          type: 'button',
          className: `wbs-iw-cal-day${isSel ? ' is-selected' : ''}${hasEv ? ' has-ev' : ''}`,
          style: isSel ? `background:${accent};color:#fff;` : '',
          text: String(d),
          onClick: () => {
            st.selectedDate = iso;
            this.render();
          },
        })
      );
    }

    const dayEvents = events.filter((e) => e.date === st.selectedDate);
    const evList = elNode('div', { className: 'wbs-iw-list', style: 'margin-top:6px;' });
    for (const ev of dayEvents) {
      evList.appendChild(
        elNode('div', { className: 'wbs-flex-between' }, [
          elNode('span', { text: `${ev.time || ''} ${ev.title}` }),
          elNode('button', {
            type: 'button',
            className: 'wbs-iw-tiny-btn',
            text: '×',
            onClick: () =>
              this.mutate(item.id, (n) => {
                n.data.events = (n.data.events || []).filter((x) => x.id !== ev.id);
              }),
          }),
        ])
      );
    }

    const addEv = elNode('input', {
      className: 'wbs-iw-input',
      style: 'margin-top:4px;',
      placeholder: `+ Event on ${st.selectedDate} (Enter)`,
    });
    addEv.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && addEv.value.trim()) {
        e.preventDefault();
        const title = addEv.value.trim();
        this.mutate(item.id, (n) => {
          n.data.events = Array.isArray(n.data.events) ? n.data.events : [];
          n.data.events.push({ id: generateId('ev'), date: st.selectedDate, time: '09:00', title, note: '' });
        });
      }
    });

    body.append(nav, grid, evList, addEv);
  }

  renderDocumentCard(body, item) {
    const blocks = Array.isArray(item.blocks) ? item.blocks : [];
    const list = elNode('div', { className: 'wbs-iw-list' });
    blocks.forEach((blk, idx) => {
      if (blk.type === 'heading') {
        list.appendChild(
          elNode('input', {
            className: 'wbs-iw-doc-heading',
            value: blk.text || '',
            onChange: (e) =>
              this.mutate(item.id, (n) => {
                n.blocks[idx].text = e.target.value;
              }),
          })
        );
      } else if (blk.type === 'paragraph' || blk.type === 'quote') {
        const ta = elNode('textarea', {
          className: 'wbs-iw-textarea',
          rows: 2,
          onChange: (e) =>
            this.mutate(item.id, (n) => {
              n.blocks[idx].text = e.target.value;
            }),
        });
        ta.value = blk.text || '';
        list.appendChild(ta);
      } else if (blk.type === 'checklist') {
        for (let ci = 0; ci < (blk.items || []).length; ci++) {
          const it = blk.items[ci];
          list.appendChild(
            elNode('label', { className: `wbs-iw-check-row${it.done ? ' is-done' : ''}` }, [
              elNode('input', {
                type: 'checkbox',
                checked: Boolean(it.done),
                onChange: (e) =>
                  this.mutate(item.id, (n) => {
                    n.blocks[idx].items[ci].done = e.target.checked;
                  }),
              }),
              elNode('span', { text: it.text || '' }),
            ])
          );
        }
      } else if (blk.type === 'bullet' || blk.type === 'numbered') {
        for (const t of blk.items || []) {
          list.appendChild(elNode('div', { className: 'wbs-iw-sub', text: `• ${t}` }));
        }
      }
    });
    body.appendChild(list);
  }

  // -------------------- 21 Live Workspace Components --------------------
  renderQuickLaunch(body, item, accent) {
    const grid = elNode('div', { className: 'wbs-iw-btn-grid' });
    for (const it of item.data?.items || []) {
      grid.appendChild(
        elNode('button', {
          type: 'button',
          className: 'wbs-iw-launch-btn',
          style: `border-color:${accent}33;`,
          text: it.label || 'Open',
          onClick: () => {
            if (it.targetBoardId) this.options.onOpenBoard?.(it.targetBoardId);
            else if (it.url && isSafeHttpUrl(it.url)) openExternalSafe(it.url);
          },
        })
      );
    }
    body.appendChild(grid);
  }

  renderLinkCollection(body, item, accent) {
    const st = this.getUiState(item.id, { q: '' });
    const search = elNode('input', {
      className: 'wbs-iw-input',
      value: st.q,
      placeholder: 'Filter links...',
      onInput: (e) => {
        st.q = e.target.value;
        renderRows();
      },
    });
    const list = elNode('div', { className: 'wbs-iw-list', style: 'margin-top:6px;' });
    const renderRows = () => {
      list.innerHTML = '';
      const q = st.q.trim().toLowerCase();
      for (const lk of item.data?.links || []) {
        if (q && !`${lk.title} ${lk.group} ${lk.url}`.toLowerCase().includes(q)) continue;
        list.appendChild(
          elNode('button', {
            type: 'button',
            className: 'wbs-iw-link-row',
            onClick: () => openExternalSafe(lk.url),
          }, [
            elNode('span', { style: `color:${accent};font-weight:600;`, text: `${lk.title || lk.url} ↗` }),
            elNode('span', { className: 'wbs-iw-sub', text: lk.group || '' }),
          ])
        );
      }
    };
    renderRows();
    body.append(search, list);
  }

  renderTaskList(body, item, accent) {
    const filter = item.data?.filter || 'all';
    const items = Array.isArray(item.data?.items) ? item.data.items : [];
    const bar = elNode(
      'div',
      { className: 'wbs-row-gap', style: 'margin-bottom:6px;' },
      ['all', 'active', 'done'].map((f) =>
        elNode('button', {
          type: 'button',
          className: `wbs-iw-mini-btn${filter === f ? ' is-active' : ''}`,
          style: filter === f ? `background:${accent};color:#fff;` : '',
          text: f,
          onClick: () =>
            this.mutate(item.id, (n) => {
              n.data.filter = f;
            }),
        })
      )
    );
    const list = elNode('div', { className: 'wbs-iw-list' });
    items.forEach((it, idx) => {
      if (filter === 'active' && it.done) return;
      if (filter === 'done' && !it.done) return;
      list.appendChild(
        elNode('label', { className: `wbs-iw-check-row${it.done ? ' is-done' : ''}` }, [
          elNode('input', {
            type: 'checkbox',
            checked: Boolean(it.done),
            onChange: (e) =>
              this.mutate(item.id, (n) => {
                n.data.items[idx].done = e.target.checked;
              }),
          }),
          elNode('span', { style: 'flex:1;', text: it.text || '' }),
          elNode('span', { className: 'wbs-iw-sub', text: `${it.priority || ''}${it.due ? ` · ${it.due}` : ''}` }),
        ])
      );
    });
    const addInp = elNode('input', { className: 'wbs-iw-input', placeholder: '+ Add task (Enter)' });
    addInp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && addInp.value.trim()) {
        e.preventDefault();
        const text = addInp.value.trim();
        this.mutate(item.id, (n) => {
          n.data.items.push({ id: generateId('tk'), text, done: false, priority: 'medium', due: '' });
        });
      }
    });
    body.append(bar, list, addInp);
  }

  renderDailyPlanner(body, item, accent) {
    const slots = Array.isArray(item.data?.slots) ? item.data.slots : [];
    const synced = Array.isArray(item.data?.syncedTasks) ? item.data.syncedTasks : [];
    body.appendChild(elNode('div', { className: 'wbs-iw-sub', text: item.data?.date || '' }));
    const list = elNode('div', { className: 'wbs-iw-list' });
    slots.forEach((sl, idx) => {
      list.appendChild(
        elNode('label', { className: `wbs-iw-check-row${sl.done ? ' is-done' : ''}` }, [
          elNode('input', {
            type: 'checkbox',
            checked: Boolean(sl.done),
            onChange: (e) =>
              this.mutate(item.id, (n) => {
                n.data.slots[idx].done = e.target.checked;
              }),
          }),
          elNode('span', { className: 'wbs-iw-num', style: `color:${accent};`, text: sl.time || '' }),
          elNode('span', { text: sl.text || '' }),
        ])
      );
    });
    if (synced.length) {
      list.appendChild(elNode('div', { className: 'wbs-iw-kicker', style: 'margin-top:6px;', text: 'CONNECTED TASKS' }));
      for (const tk of synced) {
        list.appendChild(elNode('div', { className: 'wbs-iw-sub', text: `• ${tk.text}` }));
      }
    }
    body.appendChild(list);
  }

  renderQuickNoteOrScratchpad(body, item) {
    const ta = elNode('textarea', {
      className: 'wbs-iw-textarea',
      style: 'flex:1;min-height:110px;',
      placeholder: item.data?.placeholder || 'Type notes...',
      onChange: (e) =>
        this.mutate(
          item.id,
          (n) => {
            n.data.content = e.target.value;
            n.data.updatedAt = Date.now();
          },
          { rerender: false }
        ),
    });
    ta.value = item.data?.content || '';
    const actions = elNode('div', { className: 'wbs-row-gap', style: 'margin-top:6px;' }, [
      elNode('button', {
        type: 'button',
        className: 'wbs-iw-mini-btn',
        text: 'Copy',
        onClick: async () => {
          await copyText(ta.value);
          this.options.onToast?.('Copied notes');
        },
      }),
      item.smartType === 'scratchpad'
        ? elNode('button', {
            type: 'button',
            className: 'wbs-iw-mini-btn',
            text: 'Clear',
            onClick: () =>
              this.mutate(item.id, (n) => {
                n.data.content = '';
              }),
          })
        : null,
    ]);
    body.append(ta, actions);
  }

  renderClock(body, item) {
    const timeEl = elNode('div', { className: 'wbs-iw-clock-time' });
    const dateEl = elNode('div', { className: 'wbs-iw-sub' });
    const tick = () => {
      const now = new Date();
      timeEl.textContent = now.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: item.data?.showSeconds !== false ? '2-digit' : undefined,
        hour12: Boolean(item.data?.hour12),
      });
      dateEl.textContent = `${item.data?.label || 'Local'} · ${now.toLocaleDateString()}`;
    };
    tick();
    this.tickCallbacks.push(tick);
    body.append(timeEl, dateEl);
  }

  renderWorldClock(body, item) {
    const list = elNode('div', { className: 'wbs-iw-list' });
    const rows = (item.data?.zones || []).map((z) => {
      const valNode = elNode('span', { className: 'wbs-iw-num' });
      list.appendChild(elNode('div', { className: 'wbs-flex-between' }, [elNode('span', { text: z.label || z.timeZone }), valNode]));
      return { z, valNode };
    });
    const tick = () => {
      const now = new Date();
      for (const { z, valNode } of rows) {
        try {
          valNode.textContent = new Intl.DateTimeFormat([], {
            timeZone: z.timeZone,
            hour: '2-digit',
            minute: '2-digit',
            hour12: Boolean(item.data?.hour12),
          }).format(now);
        } catch {
          valNode.textContent = '--:--';
        }
      }
    };
    tick();
    this.tickCallbacks.push(tick);
    body.appendChild(list);
  }

  renderFocusTimer(body, item, accent) {
    const d = item.data || {};
    const timeNode = elNode('div', { className: 'wbs-iw-clock-time', style: `color:${accent};` });
    const getLiveRemaining = () => {
      if (!d.running || !d.startedAt) return Math.max(0, Number(d.remainingSec ?? (d.focusMinutes || 25) * 60));
      const elapsed = Math.floor((Date.now() - d.startedAt) / 1000);
      return Math.max(0, (Number(d.remainingSec) || 0) - elapsed);
    };
    const tick = () => {
      const rem = getLiveRemaining();
      timeNode.textContent = formatTimerSeconds(rem);
      if (d.running && rem === 0) {
        this.mutate(item.id, (n) => {
          n.data.running = false;
          n.data.startedAt = null;
          if (n.data.mode === 'focus') n.data.completedSessions = (n.data.completedSessions || 0) + 1;
          n.data.mode = n.data.mode === 'focus' ? 'break' : 'focus';
          n.data.remainingSec = (n.data.mode === 'focus' ? n.data.focusMinutes || 25 : n.data.breakMinutes || 5) * 60;
        });
      }
    };
    tick();
    this.tickCallbacks.push(tick);

    body.append(
      elNode('div', { className: 'wbs-iw-sub', text: `${d.mode === 'break' ? 'Break' : 'Focus'} · ${d.completedSessions || 0} sessions` }),
      timeNode,
      elNode('div', { className: 'wbs-row-gap', style: 'margin-top:8px;' }, [
        elNode('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-sm wbs-btn-primary',
          style: `background:${accent};border-color:${accent};`,
          text: d.running ? 'Pause' : 'Start',
          onClick: () =>
            this.mutate(item.id, (n) => {
              if (n.data.running) {
                n.data.remainingSec = getLiveRemaining();
                n.data.running = false;
                n.data.startedAt = null;
              } else {
                n.data.running = true;
                n.data.startedAt = Date.now();
              }
            }),
        }),
        elNode('button', {
          type: 'button',
          className: 'wbs-iw-mini-btn',
          text: 'Reset',
          onClick: () =>
            this.mutate(item.id, (n) => {
              n.data.running = false;
              n.data.startedAt = null;
              n.data.remainingSec = (n.data.mode === 'break' ? n.data.breakMinutes || 5 : n.data.focusMinutes || 25) * 60;
            }),
        }),
      ])
    );
  }

  renderStopwatch(body, item, accent) {
    const d = item.data || {};
    const timeNode = elNode('div', { className: 'wbs-iw-clock-time', style: `color:${accent};` });
    const getLiveMs = () => (d.elapsedMs || 0) + (d.running && d.startedAt ? Date.now() - d.startedAt : 0);
    const tick = () => {
      timeNode.textContent = formatStopwatchMs(getLiveMs());
    };
    tick();
    this.tickCallbacks.push(tick);

    const lapsWrap = elNode('div', { className: 'wbs-iw-list', style: 'margin-top:6px;' });
    (d.laps || []).slice(0, 4).forEach((lap, idx) => {
      lapsWrap.appendChild(elNode('div', { className: 'wbs-iw-sub wbs-iw-num', text: `Lap ${idx + 1}: ${formatStopwatchMs(lap)}` }));
    });

    body.append(
      timeNode,
      elNode('div', { className: 'wbs-row-gap', style: 'margin-top:6px;' }, [
        elNode('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-sm wbs-btn-primary',
          style: `background:${accent};border-color:${accent};`,
          text: d.running ? 'Pause' : 'Start',
          onClick: () =>
            this.mutate(item.id, (n) => {
              if (n.data.running) {
                n.data.elapsedMs = getLiveMs();
                n.data.running = false;
                n.data.startedAt = null;
              } else {
                n.data.running = true;
                n.data.startedAt = Date.now();
              }
            }),
        }),
        elNode('button', {
          type: 'button',
          className: 'wbs-iw-mini-btn',
          text: 'Lap',
          onClick: () =>
            this.mutate(item.id, (n) => {
              n.data.laps = Array.isArray(n.data.laps) ? n.data.laps : [];
              n.data.laps.unshift(getLiveMs());
            }),
        }),
        elNode('button', {
          type: 'button',
          className: 'wbs-iw-mini-btn',
          text: 'Reset',
          onClick: () =>
            this.mutate(item.id, (n) => {
              n.data.elapsedMs = 0;
              n.data.running = false;
              n.data.startedAt = null;
              n.data.laps = [];
            }),
        }),
      ]),
      lapsWrap
    );
  }

  renderCountdownTimer(body, item, accent) {
    const d = item.data || {};
    const timeNode = elNode('div', { className: 'wbs-iw-clock-time', style: `color:${accent};` });
    const getLiveRemaining = () => {
      if (!d.running || !d.startedAt) return Math.max(0, Number(d.remainingSec ?? d.durationSec ?? 600));
      return Math.max(0, (Number(d.remainingSec) || 0) - Math.floor((Date.now() - d.startedAt) / 1000));
    };
    const tick = () => {
      const rem = getLiveRemaining();
      timeNode.textContent = formatTimerSeconds(rem);
      if (d.running && rem === 0) {
        this.mutate(item.id, (n) => {
          n.data.running = false;
          n.data.startedAt = null;
          n.data.remainingSec = 0;
        });
      }
    };
    tick();
    this.tickCallbacks.push(tick);

    body.append(
      elNode('div', { className: 'wbs-iw-sub', text: d.label || 'Timer' }),
      timeNode,
      elNode('div', { className: 'wbs-row-gap', style: 'margin-top:8px;' }, [
        elNode('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-sm wbs-btn-primary',
          style: `background:${accent};border-color:${accent};`,
          text: d.running ? 'Pause' : 'Start',
          onClick: () =>
            this.mutate(item.id, (n) => {
              if (n.data.running) {
                n.data.remainingSec = getLiveRemaining();
                n.data.running = false;
                n.data.startedAt = null;
              } else {
                if ((n.data.remainingSec || 0) <= 0) n.data.remainingSec = n.data.durationSec || 600;
                n.data.running = true;
                n.data.startedAt = Date.now();
              }
            }),
        }),
        elNode('button', {
          type: 'button',
          className: 'wbs-iw-mini-btn',
          text: 'Reset',
          onClick: () =>
            this.mutate(item.id, (n) => {
              n.data.running = false;
              n.data.startedAt = null;
              n.data.remainingSec = n.data.durationSec || 600;
            }),
        }),
      ])
    );
  }

  renderGoalTracker(body, item, accent) {
    const d = item.data || {};
    const cur = Number(d.current) || 0;
    const tgt = Math.max(1, Number(d.target) || 10);
    const pct = Math.min(100, Math.max(0, Math.round((cur / tgt) * 100)));

    body.append(
      elNode('div', { className: 'wbs-flex-between' }, [
        elNode('span', { className: 'wbs-iw-big-num', style: `color:${accent};`, text: `${cur} / ${tgt} ${d.unit || ''}` }),
        elNode('span', { className: 'wbs-iw-num', text: `${pct}%` }),
      ]),
      elNode('div', { className: 'wbs-smart-track', style: 'height:8px;margin:8px 0;' }, [
        elNode('div', { className: 'wbs-smart-fill', style: `width:${pct}%;background:${accent};` }),
      ]),
      elNode('div', { className: 'wbs-row-gap' }, [
        elNode('button', {
          type: 'button',
          className: 'wbs-iw-mini-btn',
          text: `-${d.step || 1}`,
          onClick: () =>
            this.mutate(item.id, (n) => {
              n.data.current = Math.max(0, (Number(n.data.current) || 0) - (Number(n.data.step) || 1));
            }),
        }),
        elNode('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-sm wbs-btn-primary',
          style: `background:${accent};border-color:${accent};`,
          text: `+${d.step || 1}`,
          onClick: () =>
            this.mutate(item.id, (n) => {
              n.data.current = (Number(n.data.current) || 0) + (Number(n.data.step) || 1);
            }),
        }),
        elNode('span', { className: 'wbs-iw-sub', text: d.note || '' }),
      ])
    );
  }

  renderProjectProgress(body, item, accent) {
    const d = item.data || {};
    const pct = Math.max(0, Math.min(100, Number(d.progress) || 0));
    body.append(
      elNode('div', { className: 'wbs-flex-between' }, [
        elNode('span', { className: 'wbs-iw-sub', text: d.status || 'Active' }),
        elNode('span', { className: 'wbs-iw-big-num', style: `color:${accent};`, text: `${pct}%` }),
      ]),
      elNode('div', { className: 'wbs-smart-track', style: 'height:8px;margin:6px 0;' }, [
        elNode('div', { className: 'wbs-smart-fill', style: `width:${pct}%;background:${accent};` }),
      ])
    );
    const list = elNode('div', { className: 'wbs-iw-list' });
    (d.milestones || []).forEach((ms, idx) => {
      list.appendChild(
        elNode('label', { className: `wbs-iw-check-row${ms.done ? ' is-done' : ''}` }, [
          elNode('input', {
            type: 'checkbox',
            checked: Boolean(ms.done),
            onChange: (e) =>
              this.mutate(item.id, (n) => {
                n.data.milestones[idx].done = e.target.checked;
                if (!n.data.sourceLabel) {
                  const doneCnt = n.data.milestones.filter((m) => m.done).length;
                  n.data.progress = Math.round((doneCnt / Math.max(1, n.data.milestones.length)) * 100);
                }
              }),
          }),
          elNode('span', { text: ms.label || '' }),
        ])
      );
    });
    body.appendChild(list);
  }

  renderHabitTracker(body, item, accent) {
    const d = item.data || {};
    const days = d.days || ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    const table = elNode('table', { className: 'wbs-iw-table' });
    const head = elNode('tr', {}, [
      elNode('th', { text: 'Habit' }),
      ...days.map((dy) => elNode('th', { text: dy.slice(0, 2) })),
      elNode('th', { text: 'Sum' }),
    ]);
    table.appendChild(head);
    (d.habits || []).forEach((hb, hIdx) => {
      const checks = Array.isArray(hb.checks) ? hb.checks : Array(7).fill(false);
      const sum = checks.filter(Boolean).length;
      const tr = elNode('tr', {}, [
        elNode('td', { text: hb.name || '' }),
        ...days.map((_, dIdx) =>
          elNode('td', {}, [
            elNode('input', {
              type: 'checkbox',
              checked: Boolean(checks[dIdx]),
              onChange: (e) =>
                this.mutate(item.id, (n) => {
                  n.data.habits[hIdx].checks[dIdx] = e.target.checked;
                }),
            }),
          ])
        ),
        elNode('td', { className: 'wbs-iw-num', style: `color:${accent};font-weight:600;`, text: `${sum}/7` }),
      ]);
      table.appendChild(tr);
    });
    body.appendChild(table);
  }

  renderBoardNavigator(body, item, accent) {
    const d = item.data || {};
    const active = this.boards.filter((b) => !b.trashedAt && !b.archived);
    const chosen = d.showAllActive !== false ? active : active.filter((b) => (d.boardIds || []).includes(b.id));
    const list = elNode('div', { className: 'wbs-iw-list' });
    for (const b of chosen) {
      list.appendChild(
        elNode('button', {
          type: 'button',
          className: 'wbs-iw-link-row',
          onClick: () => this.options.onOpenBoard?.(b.id),
        }, [
          elNode('span', { style: `color:${accent};font-weight:600;`, text: b.name }),
          elNode('span', { className: 'wbs-iw-num', text: `${b.elements?.length || 0}` }),
        ])
      );
    }
    if (!chosen.length) list.appendChild(elNode('div', { className: 'wbs-iw-sub', text: 'No boards selected' }));
    body.appendChild(list);
  }

  renderInfoCard(body, item) {
    const d = item.data || {};
    if (d.kicker) body.appendChild(elNode('div', { className: 'wbs-iw-kicker', text: d.kicker }));
    if (d.summary) body.appendChild(elNode('div', { className: 'wbs-iw-sub', style: 'margin-bottom:6px;', text: d.summary }));
    const list = elNode('div', { className: 'wbs-iw-list' });
    for (const r of d.rows || []) {
      list.appendChild(
        elNode('div', { className: 'wbs-flex-between wbs-iw-kv-row' }, [
          elNode('span', { className: 'wbs-iw-sub', text: r.label || '' }),
          elNode('span', { style: 'font-weight:600;', text: r.value || '' }),
        ])
      );
    }
    body.appendChild(list);
  }

  renderImageCard(body, item) {
    const d = item.data || {};
    if (d.dataUrl && d.dataUrl.startsWith('data:image/')) {
      body.appendChild(
        elNode('img', {
          src: d.dataUrl,
          alt: d.caption || item.title || 'Image',
          className: 'wbs-iw-img',
          style: `object-fit:${d.fit === 'contain' ? 'contain' : 'cover'};`,
        })
      );
    } else {
      body.appendChild(elNode('div', { className: 'wbs-iw-sub', text: 'Click Edit to upload a local image.' }));
    }
    if (d.caption) body.appendChild(elNode('div', { className: 'wbs-iw-sub', style: 'margin-top:4px;', text: d.caption }));
  }

  renderQuickCapture(body, item, accent) {
    const inp = elNode('input', { className: 'wbs-iw-input', placeholder: 'Capture thought & press Enter...' });
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && inp.value.trim()) {
        e.preventDefault();
        const text = inp.value.trim();
        this.mutate(item.id, (n) => {
          n.data.entries = Array.isArray(n.data.entries) ? n.data.entries : [];
          n.data.entries.unshift({ id: generateId('qc'), text, createdAt: Date.now() });
        });
      }
    });
    const list = elNode('div', { className: 'wbs-iw-list', style: 'margin-top:6px;' });
    (item.data?.entries || []).forEach((en, idx) => {
      list.appendChild(
        elNode('div', { className: 'wbs-flex-between wbs-iw-kv-row' }, [
          elNode('span', { style: 'flex:1;', text: en.text || '' }),
          elNode('div', { className: 'wbs-row-gap' }, [
            elNode('button', {
              type: 'button',
              className: 'wbs-iw-tiny-btn',
              title: 'Create Sticky Note on canvas',
              style: `color:${accent};`,
              text: 'Note',
              onClick: () => this.options.onPromoteCaptureToSticky?.(item, en.text),
            }),
            elNode('button', {
              type: 'button',
              className: 'wbs-iw-tiny-btn',
              text: '×',
              onClick: () =>
                this.mutate(item.id, (n) => {
                  n.data.entries.splice(idx, 1);
                }),
            }),
          ]),
        ])
      );
    });
    body.append(inp, list);
  }

  renderManualStats(body, item, accent) {
    const d = item.data || {};
    body.append(
      elNode('div', { className: 'wbs-iw-sub', text: d.label || item.title }),
      elNode('div', {
        className: 'wbs-iw-clock-time',
        style: `color:${accent};margin:4px 0;`,
        text: `${d.value ?? '0'}${d.unit ? ` ${d.unit}` : ''}`,
      }),
      d.delta ? elNode('div', { className: 'wbs-iw-sub', text: d.delta }) : null
    );
  }

  renderIncomeExpense(body, item, accent) {
    const d = item.data || {};
    const cur = d.currency || 'USD';
    const totals = computeIncomeExpenseTotals(d.entries || []);
    body.appendChild(
      elNode('div', { className: 'wbs-iw-ledger-summary' }, [
        elNode('span', { className: 'wbs-iw-num', style: 'color:#059669;', text: `+${totals.income}` }),
        elNode('span', { className: 'wbs-iw-num', style: 'color:#dc2626;', text: `-${totals.expense}` }),
        elNode('span', { className: 'wbs-iw-num', style: `font-weight:700;color:${accent};`, text: `Net ${totals.net} ${cur}` }),
      ])
    );

    const list = elNode('div', { className: 'wbs-iw-list' });
    (d.entries || []).forEach((en, idx) => {
      list.appendChild(
        elNode('div', { className: 'wbs-flex-between wbs-iw-kv-row' }, [
          elNode('span', { text: en.label || '' }),
          elNode('div', { className: 'wbs-row-gap' }, [
            elNode('span', {
              className: 'wbs-iw-num',
              style: `color:${en.type === 'income' ? '#059669' : '#dc2626'};`,
              text: `${en.type === 'income' ? '+' : '-'}${en.amount}`,
            }),
            elNode('button', {
              type: 'button',
              className: 'wbs-iw-tiny-btn',
              text: '×',
              onClick: () =>
                this.mutate(item.id, (n) => {
                  n.data.entries.splice(idx, 1);
                }),
            }),
          ]),
        ])
      );
    });

    let addType = 'expense';
    const typeSel = elNode(
      'select',
      { className: 'wbs-iw-mini-select', onChange: (e) => (addType = e.target.value) },
      [
        elNode('option', { value: 'expense', text: '-' }),
        elNode('option', { value: 'income', text: '+' }),
      ]
    );
    const lblInp = elNode('input', { className: 'wbs-iw-input', style: 'flex:1;', placeholder: 'Label' });
    const amtInp = elNode('input', { type: 'number', className: 'wbs-iw-inline-num', style: 'width:68px;', placeholder: '0' });
    const addBtn = elNode('button', {
      type: 'button',
      className: 'wbs-iw-mini-btn',
      text: 'Add',
      onClick: () => {
        if (!lblInp.value.trim()) return;
        this.mutate(item.id, (n) => {
          n.data.entries = Array.isArray(n.data.entries) ? n.data.entries : [];
          n.data.entries.unshift({
            id: generateId('ie'),
            type: addType,
            label: lblInp.value.trim(),
            amount: Math.abs(Number(amtInp.value) || 0),
            date: new Date().toISOString().slice(0, 10),
          });
        });
      },
    });
    body.append(list, elNode('div', { className: 'wbs-row-gap', style: 'margin-top:6px;' }, [typeSel, lblInp, amtInp, addBtn]));
  }

  renderOpportunityScore(body, item, accent) {
    const d = item.data || {};
    const criteria = d.criteria || [];
    const opps = d.opportunities || [];
    const table = elNode('table', { className: 'wbs-iw-table' });
    table.appendChild(
      elNode('tr', {}, [
        elNode('th', { text: 'Opportunity' }),
        ...criteria.map((c) => elNode('th', { text: `${c.name} (${c.weight}%)` })),
        elNode('th', { text: 'Score' }),
      ])
    );
    opps.forEach((op, oIdx) => {
      const weighted = computeOpportunityWeightedScore(criteria, op.scores);
      table.appendChild(
        elNode('tr', {}, [
          elNode('td', { text: op.name || '' }),
          ...criteria.map((c) =>
            elNode('td', {}, [
              elNode('input', {
                type: 'number',
                min: '0',
                max: '10',
                className: 'wbs-iw-inline-num',
                value: String(op.scores?.[c.id] ?? 5),
                onChange: (e) =>
                  this.mutate(item.id, (n) => {
                    if (!n.data.opportunities[oIdx].scores) n.data.opportunities[oIdx].scores = {};
                    n.data.opportunities[oIdx].scores[c.id] = Math.max(0, Math.min(10, Number(e.target.value) || 0));
                  }),
              }),
            ])
          ),
          elNode('td', { className: 'wbs-iw-num', style: `font-weight:700;color:${accent};`, text: `${weighted}` }),
        ])
      );
    });
    body.appendChild(table);
  }

  renderIdeaIncubator(body, item, accent) {
    const d = item.data || {};
    const stages = d.stages || ['Discovery', 'Validation', 'Pilot', 'Scale'];
    const list = elNode('div', { className: 'wbs-iw-list' });
    (d.items || []).forEach((it, idx) => {
      list.appendChild(
        elNode('div', { className: 'wbs-flex-between wbs-iw-kv-row' }, [
          elNode('span', { style: 'flex:1;font-weight:500;', text: it.title || '' }),
          elNode(
            'select',
            {
              className: 'wbs-iw-mini-select',
              style: `color:${accent};`,
              onChange: (e) =>
                this.mutate(item.id, (n) => {
                  n.data.items[idx].stage = e.target.value;
                }),
            },
            stages.map((sg) => elNode('option', { value: sg, text: sg, selected: it.stage === sg }))
          ),
        ])
      );
    });
    body.appendChild(list);
  }

  renderResearchCard(body, item, accent) {
    const d = item.data || {};
    const ver = d.verificationStatus || 'observation';
    body.appendChild(
      elNode('div', { className: 'wbs-iw-kicker', text: `${item.smartType.replace('research-', '').toUpperCase()} · ${ver.toUpperCase()}` })
    );
    if (d.url && isSafeHttpUrl(d.url)) {
      body.appendChild(
        elNode('button', {
          type: 'button',
          className: 'wbs-iw-link-row',
          onClick: () => openExternalSafe(d.url),
        }, [elNode('span', { style: `color:${accent};`, text: `${d.url} ↗` })])
      );
    }
    if (item.smartType === 'research-inbox') {
      const list = elNode('div', { className: 'wbs-iw-list' });
      (d.items || []).forEach((it, idx) => {
        list.appendChild(
          elNode('label', { className: `wbs-iw-check-row${it.done ? ' is-done' : ''}` }, [
            elNode('input', {
              type: 'checkbox',
              checked: Boolean(it.done),
              onChange: (e) =>
                this.mutate(item.id, (n) => {
                  n.data.items[idx].done = e.target.checked;
                }),
            }),
            elNode('span', { text: it.text || '' }),
          ])
        );
      });
      const addInp = elNode('input', { className: 'wbs-iw-input', placeholder: '+ Add source or note (Enter)' });
      addInp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && addInp.value.trim()) {
          e.preventDefault();
          const txt = addInp.value.trim();
          this.mutate(item.id, (n) => {
            n.data.items.push({ id: generateId('ri'), text: txt, url: '', tag: 'inbox', done: false });
          });
        }
      });
      body.append(list, addInp);
      return;
    }

    const lines = [d.description, d.summary, d.quote, d.positioning, d.strengths ? `Strengths: ${d.strengths}` : '', d.gaps ? `Gaps: ${d.gaps}` : '', d.need, d.question, d.hypothesis, d.decision, d.rationale, d.notes].filter(Boolean);
    for (const ln of lines.slice(0, 5)) {
      body.appendChild(elNode('div', { className: 'wbs-iw-sub', text: ln }));
    }
    if (Array.isArray(d.tags) && d.tags.length) {
      body.appendChild(elNode('div', { className: 'wbs-iw-sub', style: 'margin-top:4px;', text: d.tags.map((tg) => `#${tg}`).join(' ') }));
    }
  }
}
