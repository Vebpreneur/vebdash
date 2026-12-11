/**
 * Whiteboard Studio 2.1.0 — 12 Interactive Smart Objects & Connected Board Link Factory
 * Zero eval(), zero raw unsanitized HTML injection, full URL validation.
 */

import { generateId, structuredCloneSafe } from './store.v221.js';
import {
  computeCountdownParts,
  computeSmartProgress,
  drawRichElement,
  evaluateSafeArithmetic,
} from './rich-renderers.v221.js';

export function isSafeHttpUrl(url) {
  try {
    const u = new URL(String(url || '').trim());
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

export const SMART_OBJECT_TYPES = Object.freeze([
  { id: 'checklist', name: { en: 'Checklist', sv: 'Checklista' }, desc: { en: 'Interactive tasks with completion progress', sv: 'Interaktiva uppgifter med framsteg' }, w: 280, h: 220 },
  { id: 'kanban', name: { en: 'Kanban Board', sv: 'Kanban-tavla' }, desc: { en: 'Editable columns and draggable cards', sv: 'Redigerbara kolumner och kort' }, w: 480, h: 270 },
  { id: 'table', name: { en: 'Table', sv: 'Tabell' }, desc: { en: 'Editable rows, columns, and cells', sv: 'Redigerbara rader, kolumner och celler' }, w: 380, h: 220 },
  { id: 'calculator', name: { en: 'Calculator', sv: 'Kalkylator' }, desc: { en: 'Safe arithmetic calculations & history', sv: 'Säker aritmetik och historik' }, w: 280, h: 210 },
  { id: 'progress', name: { en: 'Progress Bar', sv: 'Förloppsindikator' }, desc: { en: 'Manual or checklist-derived progress', sv: 'Manuellt eller checklista-kopplat förlopp' }, w: 280, h: 148 },
  { id: 'countdown', name: { en: 'Countdown', sv: 'Nedräkning' }, desc: { en: 'Live countdown to a target date', sv: 'Nedräkning till måldatum' }, w: 280, h: 148 },
  { id: 'bookmark', name: { en: 'Bookmark', sv: 'Bokmärke' }, desc: { en: 'Clickable URL, title, notes, and category', sv: 'Klickbar URL, titel, anteckning och kategori' }, w: 310, h: 158 },
  { id: 'code', name: { en: 'Code Block', sv: 'Kodblock' }, desc: { en: 'Editable code with local syntax highlighting', sv: 'Redigerbar kod med lokal syntaxmarkering' }, w: 360, h: 220 },
  { id: 'markdown', name: { en: 'Markdown Note', sv: 'Markdown-anteckning' }, desc: { en: 'Formatted rich notes in Markdown', sv: 'Formaterad text i Markdown' }, w: 340, h: 230 },
  { id: 'chart', name: { en: 'Chart', sv: 'Diagram' }, desc: { en: 'Bar, line, pie, and donut data charts', sv: 'Stapel-, linje-, cirkel- och munkdiagram' }, w: 380, h: 250 },
  { id: 'timeline', name: { en: 'Timeline', sv: 'Tidslinje' }, desc: { en: 'Editable project milestones and dates', sv: 'Redigerbara milstolpar och datum' }, w: 460, h: 180 },
  { id: 'calendar', name: { en: 'Calendar', sv: 'Kalender' }, desc: { en: 'Local planning schedule and events', sv: 'Lokal planeringskalender och händelser' }, w: 330, h: 240 },
]);

function defaultDatePlusDays(days) {
  const d = new Date(Date.now() + days * 86400000);
  return d.toISOString().slice(0, 16);
}

export function createSmartObjectElement(smartType, { x = 0, y = 0, title = '' } = {}) {
  const meta = SMART_OBJECT_TYPES.find((s) => s.id === smartType) || SMART_OBJECT_TYPES[0];
  const id = generateId('smart');
  let data = {};

  switch (meta.id) {
    case 'checklist':
      data = {
        items: [
          { id: generateId('chk'), text: 'Define objectives & scope', done: true },
          { id: generateId('chk'), text: 'Validate assumptions with research', done: false },
          { id: generateId('chk'), text: 'Confirm launch milestones', done: false },
        ],
      };
      break;
    case 'kanban':
      data = {
        columns: [
          { id: generateId('col'), title: 'To Do', cards: [{ id: generateId('crd'), title: 'Customer interviews' }, { id: generateId('crd'), title: 'Pricing benchmarks' }] },
          { id: generateId('col'), title: 'In Progress', cards: [{ id: generateId('crd'), title: 'Value proposition draft' }] },
          { id: generateId('col'), title: 'Done', cards: [{ id: generateId('crd'), title: 'Kickoff notes' }] },
        ],
      };
      break;
    case 'table':
      data = {
        headers: ['Item', 'Owner', 'Status', 'Impact'],
        rows: [
          ['Market sizing', 'Strategy', 'In review', 'High'],
          ['Partner shortlist', 'BD', 'Draft', 'Medium'],
          ['Pilot budget', 'Finance', 'Approved', 'High'],
        ],
      };
      break;
    case 'calculator':
      data = {
        expression: '(1200 * 12) * 0.85',
        history: [{ expr: '1200 * 12', result: '14,400' }],
      };
      break;
    case 'progress':
      data = {
        mode: 'manual', // 'manual' | 'checklist'
        value: 65,
        sourceChecklistId: null,
        label: 'Quarter Goal Progress',
      };
      break;
    case 'countdown':
      data = {
        eventLabel: 'Product Launch Milestone',
        targetDate: defaultDatePlusDays(21),
      };
      break;
    case 'bookmark':
      data = {
        bookmarkTitle: 'Industry Research Report',
        url: 'https://example.com/report',
        description: 'Key market benchmarks and customer trend takeaways.',
        category: 'Research',
      };
      break;
    case 'code':
      data = {
        language: 'javascript',
        code: '// Example pricing calculation\nconst mrr = seats * pricePerSeat;\nconst arr = mrr * 12;\nreturn { mrr, arr };',
      };
      break;
    case 'markdown':
      data = {
        markdown: '## Key Takeaways\n\n- **Focus**: Enterprise onboarding speed\n- **Metric**: Time-to-first-value < 15 min\n\n> Validate with 5 pilot teams before Q3.',
      };
      break;
    case 'chart':
      data = {
        chartType: 'bar', // 'bar' | 'line' | 'pie' | 'donut'
        points: [
          { label: 'Q1', value: 28 },
          { label: 'Q2', value: 44 },
          { label: 'Q3', value: 52 },
          { label: 'Q4', value: 76 },
        ],
      };
      break;
    case 'timeline':
      data = {
        milestones: [
          { id: generateId('ms'), date: '2026-05-01', label: 'Discovery', done: true },
          { id: generateId('ms'), date: '2026-06-15', label: 'Beta Pilot', done: false },
          { id: generateId('ms'), date: '2026-08-01', label: 'Public Launch', done: false },
          { id: generateId('ms'), date: '2026-10-01', label: 'Scale Phase', done: false },
        ],
      };
      break;
    case 'calendar':
      data = {
        monthLabel: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
        events: [
          { id: generateId('ev'), date: defaultDatePlusDays(2).slice(0, 10), time: '10:00', title: 'Strategy review', note: 'Review Q3 priorities' },
          { id: generateId('ev'), date: defaultDatePlusDays(5).slice(0, 10), time: '14:00', title: 'Partner sync', note: 'Finalize distribution terms' },
        ],
      };
      break;
  }

  return {
    id,
    type: 'smart',
    smartType: meta.id,
    title: title || meta.name.en,
    name: title || meta.name.en,
    x,
    y,
    width: meta.w,
    height: meta.h,
    rotation: 0,
    opacity: 1,
    locked: false,
    hidden: false,
    accentColor: '#171717',
    bgColor: null,
    data,
  };
}

export function createBoardLinkElement(targetBoard, { x = 0, y = 0, note = '' } = {}) {
  return {
    id: generateId('blink'),
    type: 'board-link',
    x,
    y,
    width: 280,
    height: 118,
    rotation: 0,
    opacity: 1,
    locked: false,
    hidden: false,
    accentColor: '#2563eb',
    targetBoardId: targetBoard?.id || null,
    targetBoardName: targetBoard?.name || 'Linked Board',
    note: String(note || ''),
    name: targetBoard?.name || 'Linked Board',
  };
}

function el(tag, attrs = {}, children = []) {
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

/**
 * Local safe syntax highlighter (DOM nodes only, zero raw HTML injection).
 */
export function renderHighlightedCode(preEl, code, language = 'javascript') {
  preEl.textContent = '';
  const kwList = {
    javascript: /\b(const|let|var|function|return|if|else|for|while|switch|case|break|import|export|from|default|async|await|class|new|try|catch|throw|true|false|null|undefined)\b/g,
    typescript: /\b(const|let|var|function|return|if|else|for|while|import|export|from|async|await|class|interface|type|enum|readonly|public|private|true|false|null|undefined)\b/g,
    python: /\b(def|class|return|if|elif|else|for|while|import|from|as|with|try|except|raise|True|False|None|and|or|not|in|is|async|await)\b/g,
    sql: /\b(SELECT|FROM|WHERE|JOIN|LEFT|RIGHT|INNER|ON|GROUP|BY|ORDER|LIMIT|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|AS|AND|OR|NOT|NULL|DISTINCT)\b/gi,
    json: /\b(true|false|null)\b/g,
  };
  const kwRe = kwList[language] || kwList.javascript;
  const lines = String(code || '').split('\n');

  lines.forEach((line, idx) => {
    const row = el('div', { className: 'wbs-code-line' });
    row.appendChild(el('span', { className: 'wbs-code-ln', text: String(idx + 1).padStart(2, ' ') }));
    const codeSpan = el('span', { className: 'wbs-code-txt' });

    const trimmed = line.trim();
    if (trimmed.startsWith('//') || trimmed.startsWith('#') || trimmed.startsWith('--')) {
      codeSpan.appendChild(el('span', { className: 'wbs-tok-comment', text: line }));
    } else {
      // Split strings vs non-strings safely
      const parts = line.split(/("(?:\\.|[^"])*"|'(?:\\.|[^'])*'|`(?:\\.|[^`])*`)/g);
      for (const part of parts) {
        if (!part) continue;
        if ((part.startsWith('"') && part.endsWith('"')) || (part.startsWith("'") && part.endsWith("'")) || (part.startsWith('`') && part.endsWith('`'))) {
          codeSpan.appendChild(el('span', { className: 'wbs-tok-str', text: part }));
        } else {
          let last = 0;
          kwRe.lastIndex = 0;
          let m;
          while ((m = kwRe.exec(part)) !== null) {
            if (m.index > last) {
              appendNumbersAndText(codeSpan, part.slice(last, m.index));
            }
            codeSpan.appendChild(el('span', { className: 'wbs-tok-kw', text: m[0] }));
            last = m.index + m[0].length;
          }
          if (last < part.length) {
            appendNumbersAndText(codeSpan, part.slice(last));
          }
        }
      }
    }
    row.appendChild(codeSpan);
    preEl.appendChild(row);
  });
}

function appendNumbersAndText(parent, str) {
  const numParts = str.split(/(\b\d+(?:\.\d+)?\b)/g);
  for (const p of numParts) {
    if (!p) continue;
    if (/^\d+(?:\.\d+)?$/.test(p)) {
      parent.appendChild(el('span', { className: 'wbs-tok-num', text: p }));
    } else {
      parent.appendChild(document.createTextNode(p));
    }
  }
}

/**
 * Safe DOM-only Markdown renderer (zero innerHTML / raw HTML injection).
 */
export function renderSafeMarkdown(container, markdownText) {
  container.textContent = '';
  const lines = String(markdownText || '').split('\n');
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();
    if (!trimmed) {
      i++;
      continue;
    }
    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim() || 'javascript';
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      const pre = el('div', { className: 'wbs-code-preview' });
      renderHighlightedCode(pre, codeLines.join('\n'), lang);
      container.appendChild(pre);
      continue;
    }
    if (/^#{1,3}\s+/.test(trimmed)) {
      const level = trimmed.match(/^(#{1,3})/)[1].length;
      const h = el(`h${level + 1}`, { className: `wbs-md-h${level}` });
      appendInlineMarkdown(h, trimmed.replace(/^#{1,3}\s+/, ''));
      container.appendChild(h);
      i++;
      continue;
    }
    if (trimmed.startsWith('> ')) {
      const bq = el('blockquote', { className: 'wbs-md-quote' });
      appendInlineMarkdown(bq, trimmed.slice(2));
      container.appendChild(bq);
      i++;
      continue;
    }
    if (/^[-*]\s+/.test(trimmed)) {
      const ul = el('ul', { className: 'wbs-md-list' });
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        const li = el('li');
        appendInlineMarkdown(li, lines[i].trim().replace(/^[-*]\s+/, ''));
        ul.appendChild(li);
        i++;
      }
      container.appendChild(ul);
      continue;
    }
    const p = el('p', { className: 'wbs-md-p' });
    appendInlineMarkdown(p, trimmed);
    container.appendChild(p);
    i++;
  }
}

function appendInlineMarkdown(parent, text) {
  const tokenRe = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  let m;
  while ((m = tokenRe.exec(text)) !== null) {
    if (m.index > last) parent.appendChild(document.createTextNode(text.slice(last, m.index)));
    const tok = m[0];
    if (tok.startsWith('**') && tok.endsWith('**')) {
      parent.appendChild(el('strong', { text: tok.slice(2, -2) }));
    } else if (tok.startsWith('`') && tok.endsWith('`')) {
      parent.appendChild(el('code', { className: 'wbs-md-inline-code', text: tok.slice(1, -1) }));
    } else if (tok.startsWith('[')) {
      const lm = tok.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (lm && isSafeHttpUrl(lm[2])) {
        parent.appendChild(
          el('a', {
            href: lm[2].trim(),
            target: '_blank',
            rel: 'noopener noreferrer',
            className: 'wbs-md-link',
            text: lm[1],
          })
        );
      } else {
        parent.appendChild(document.createTextNode(lm ? lm[1] : tok));
      }
    }
    last = m.index + tok.length;
  }
  if (last < text.length) parent.appendChild(document.createTextNode(text.slice(last)));
}

/**
 * Interactive Smart Object Editor Modal Body — cleanly separated from canvas interactions.
 */
export function renderSmartObjectEditor(
  targetContainer,
  element,
  { allElements = [], boards = [], t, onUpdate, onChange, onDirtyChange, onClose } = {}
) {
  targetContainer.innerHTML = '';
  const draft = structuredCloneSafe(element);
  if (!draft.data) draft.data = {};
  const initialJson = JSON.stringify(draft);
  let dirty = false;

  const commit = () => {
    draft.name = draft.title || draft.smartType;
    const snap = structuredCloneSafe(draft);
    const nextDirty = JSON.stringify(snap) !== initialJson;
    if (nextDirty !== dirty) {
      dirty = nextDirty;
      onDirtyChange?.(dirty);
    }
    onUpdate?.(snap);
    onChange?.(snap);
  };

  const titleInput = el('input', {
    className: 'wbs-input',
    value: draft.title || '',
    placeholder: 'Object title...',
    onInput: (e) => {
      draft.title = e.target.value;
      commit();
    },
  });

  const accentInput = el('input', {
    type: 'color',
    className: 'wbs-color-native',
    value: draft.accentColor || '#2563eb',
    onInput: (e) => {
      draft.accentColor = e.target.value;
      commit();
    },
  });

  const bgSelect = el(
    'select',
    {
      className: 'wbs-select',
      onChange: (e) => {
        draft.bgColor = e.target.value || null;
        commit();
      },
    },
    [
      ['', 'Auto (Theme)'],
      ['#ffffff', 'White'],
      ['#fafafa', 'Soft Gray'],
      ['#eff6ff', 'Blue Tint'],
      ['#ecfdf5', 'Green Tint'],
      ['#fffbeb', 'Amber Tint'],
      ['#fef2f2', 'Red Tint'],
      ['#18181b', 'Dark Surface'],
    ].map(([val, label]) =>
      el('option', { value: val, text: label, selected: (draft.bgColor || '') === val })
    )
  );

  const fontSizeInput = el('input', {
    type: 'number',
    className: 'wbs-input',
    style: 'width:76px',
    min: '10',
    max: '22',
    value: String(draft.fontSize || 13),
    onInput: (e) => {
      draft.fontSize = Math.max(10, Math.min(22, Number(e.target.value) || 13));
      commit();
    },
  });

  const styleBar = el('div', { className: 'wbs-row-gap', style: 'flex-wrap:wrap;align-items:flex-end;' }, [
    el('label', { className: 'wbs-field', style: 'flex:1;min-width:160px;' }, [
      el('span', { text: t ? t('hub.name') : 'Title' }),
      titleInput,
    ]),
    el('label', { className: 'wbs-field' }, [
      el('span', { text: t ? t('properties.accent') : 'Accent' }),
      accentInput,
    ]),
    el('label', { className: 'wbs-field', style: 'min-width:120px;' }, [
      el('span', { text: t ? t('properties.fill') : 'Surface' }),
      bgSelect,
    ]),
    el('label', { className: 'wbs-field' }, [
      el('span', { text: 'px' }),
      fontSizeInput,
    ]),
  ]);

  const body = el('div', { className: 'wbs-smart-editor-body' });
  const wrap = el('div', { className: 'wbs-form-stack' }, [styleBar, body]);
  targetContainer.appendChild(wrap);

  const st = draft.smartType;

  if (st === 'checklist') {
    const renderList = () => {
      body.innerHTML = '';
      const items = (draft.data.items = Array.isArray(draft.data.items) ? draft.data.items : []);
      const done = items.filter((i) => i.done).length;
      const pct = items.length ? Math.round((done / items.length) * 100) : 0;

      body.appendChild(
        el('div', { className: 'wbs-smart-progress-wrap' }, [
          el('div', { className: 'wbs-flex-between' }, [
            el('span', { className: 'wbs-text-subtle', text: `${done}/${items.length} completed` }),
            el('span', { className: 'wbs-prop-value', text: `${pct}%` }),
          ]),
          el('div', { className: 'wbs-smart-track' }, [
            el('div', { className: 'wbs-smart-fill', style: `width:${pct}%` }),
          ]),
        ])
      );

      const list = el('div', { className: 'wbs-form-stack' });
      items.forEach((it, idx) => {
        const row = el('div', { className: 'wbs-row-gap' }, [
          el('input', {
            type: 'checkbox',
            className: 'wbs-checkbox',
            checked: Boolean(it.done),
            onChange: (e) => {
              it.done = e.target.checked;
              commit();
              renderList();
            },
          }),
          el('input', {
            className: 'wbs-input',
            style: 'flex:1',
            value: it.text || '',
            onInput: (e) => {
              it.text = e.target.value;
              commit();
            },
          }),
          el('button', {
            type: 'button',
            className: 'wbs-btn wbs-btn-sm wbs-btn-danger',
            text: '×',
            onClick: () => {
              items.splice(idx, 1);
              commit();
              renderList();
            },
          }),
        ]);
        list.appendChild(row);
      });

      const addInput = el('input', { className: 'wbs-input', style: 'flex:1', placeholder: 'Add checklist item...' });
      const addItem = () => {
        const txt = addInput.value.trim();
        if (!txt) return;
        items.push({ id: generateId('chk'), text: txt, done: false });
        addInput.value = '';
        commit();
        renderList();
      };
      addInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          addItem();
        }
      });

      body.append(
        list,
        el('div', { className: 'wbs-row-gap' }, [
          addInput,
          el('button', { type: 'button', className: 'wbs-btn wbs-btn-primary wbs-btn-sm', text: '+ Add', onClick: addItem }),
        ])
      );
    };
    renderList();
  } else if (st === 'kanban') {
    let dragPayload = null;
    const renderKanban = () => {
      body.innerHTML = '';
      const cols = (draft.data.columns = Array.isArray(draft.data.columns) ? draft.data.columns : []);
      const boardGrid = el('div', { className: 'wbs-kanban-grid' });

      cols.forEach((col, ci) => {
        const colEl = el('div', { className: 'wbs-kanban-col' });
        colEl.addEventListener('dragover', (e) => {
          e.preventDefault();
          colEl.classList.add('is-drop-target');
        });
        colEl.addEventListener('dragleave', () => colEl.classList.remove('is-drop-target'));
        colEl.addEventListener('drop', (e) => {
          e.preventDefault();
          colEl.classList.remove('is-drop-target');
          if (!dragPayload) return;
          const srcCol = cols[dragPayload.colIdx];
          if (!srcCol) return;
          const [moved] = srcCol.cards.splice(dragPayload.cardIdx, 1);
          if (moved) {
            col.cards = col.cards || [];
            col.cards.push(moved);
            dragPayload = null;
            commit();
            renderKanban();
          }
        });

        colEl.appendChild(
          el('div', { className: 'wbs-row-gap' }, [
            el('input', {
              className: 'wbs-input',
              style: 'flex:1;font-weight:600',
              value: col.title || '',
              onInput: (e) => {
                col.title = e.target.value;
                commit();
              },
            }),
            cols.length > 1 &&
              el('button', {
                type: 'button',
                className: 'wbs-btn wbs-btn-sm wbs-btn-danger',
                text: '×',
                onClick: () => {
                  cols.splice(ci, 1);
                  commit();
                  renderKanban();
                },
              }),
          ])
        );

        const cardsWrap = el('div', { className: 'wbs-kanban-cards' });
        (col.cards || []).forEach((card, cardIdx) => {
          const cardEl = el('div', { className: 'wbs-kanban-card', draggable: 'true' }, [
            el('input', {
              className: 'wbs-input',
              value: card.title || '',
              onInput: (e) => {
                card.title = e.target.value;
                commit();
              },
            }),
            el('div', { className: 'wbs-flex-between', style: 'margin-top:4px' }, [
              el('div', { className: 'wbs-row-gap' }, [
                ci > 0 &&
                  el('button', {
                    type: 'button',
                    className: 'wbs-btn wbs-btn-sm',
                    text: '←',
                    onClick: () => {
                      col.cards.splice(cardIdx, 1);
                      cols[ci - 1].cards.push(card);
                      commit();
                      renderKanban();
                    },
                  }),
                ci < cols.length - 1 &&
                  el('button', {
                    type: 'button',
                    className: 'wbs-btn wbs-btn-sm',
                    text: '→',
                    onClick: () => {
                      col.cards.splice(cardIdx, 1);
                      cols[ci + 1].cards.push(card);
                      commit();
                      renderKanban();
                    },
                  }),
              ]),
              el('button', {
                type: 'button',
                className: 'wbs-btn wbs-btn-sm wbs-btn-danger',
                text: '×',
                onClick: () => {
                  col.cards.splice(cardIdx, 1);
                  commit();
                  renderKanban();
                },
              }),
            ]),
          ]);
          cardEl.addEventListener('dragstart', () => {
            dragPayload = { colIdx: ci, cardIdx };
          });
          cardsWrap.appendChild(cardEl);
        });

        const addCardBtn = el('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-outline wbs-btn-sm',
          text: '+ Card',
          onClick: () => {
            col.cards = col.cards || [];
            col.cards.push({ id: generateId('crd'), title: 'New task' });
            commit();
            renderKanban();
          },
        });
        colEl.append(cardsWrap, addCardBtn);
        boardGrid.appendChild(colEl);
      });

      body.append(
        boardGrid,
        el('div', { className: 'wbs-row-gap' }, [
          el('button', {
            type: 'button',
            className: 'wbs-btn wbs-btn-outline wbs-btn-sm',
            text: '+ Add column',
            onClick: () => {
              cols.push({ id: generateId('col'), title: `Column ${cols.length + 1}`, cards: [] });
              commit();
              renderKanban();
            },
          }),
        ])
      );
    };
    renderKanban();
  } else if (st === 'table') {
    const renderTable = () => {
      body.innerHTML = '';
      const headers = (draft.data.headers = Array.isArray(draft.data.headers) ? draft.data.headers : ['Col 1', 'Col 2']);
      const rows = (draft.data.rows = Array.isArray(draft.data.rows) ? draft.data.rows : [['', '']]);

      const tbl = el('table', { className: 'wbs-edit-table' });
      const thead = el('thead');
      const htr = el('tr');
      headers.forEach((hVal, ci) => {
        htr.appendChild(
          el('th', {}, [
            el('div', { className: 'wbs-row-gap' }, [
              el('input', {
                className: 'wbs-input',
                value: hVal,
                onInput: (e) => {
                  headers[ci] = e.target.value;
                  commit();
                },
              }),
              headers.length > 1 &&
                el('button', {
                  type: 'button',
                  className: 'wbs-btn wbs-btn-sm wbs-btn-danger',
                  text: '×',
                  onClick: () => {
                    headers.splice(ci, 1);
                    rows.forEach((r) => r.splice(ci, 1));
                    commit();
                    renderTable();
                  },
                }),
            ]),
          ])
        );
      });
      htr.appendChild(el('th'));
      thead.appendChild(htr);

      const tbody = el('tbody');
      rows.forEach((r, ri) => {
        const tr = el('tr');
        for (let ci = 0; ci < headers.length; ci++) {
          tr.appendChild(
            el('td', {}, [
              el('input', {
                className: 'wbs-input',
                value: r[ci] ?? '',
                onInput: (e) => {
                  r[ci] = e.target.value;
                  commit();
                },
              }),
            ])
          );
        }
        tr.appendChild(
          el('td', {}, [
            el('button', {
              type: 'button',
              className: 'wbs-btn wbs-btn-sm wbs-btn-danger',
              text: '×',
              onClick: () => {
                rows.splice(ri, 1);
                commit();
                renderTable();
              },
            }),
          ])
        );
        tbody.appendChild(tr);
      });
      tbl.append(thead, tbody);

      body.append(
        el('div', { className: 'wbs-table-scroll' }, [tbl]),
        el('div', { className: 'wbs-row-gap' }, [
          el('button', {
            type: 'button',
            className: 'wbs-btn wbs-btn-outline wbs-btn-sm',
            text: '+ Row',
            onClick: () => {
              rows.push(headers.map(() => ''));
              commit();
              renderTable();
            },
          }),
          el('button', {
            type: 'button',
            className: 'wbs-btn wbs-btn-outline wbs-btn-sm',
            text: '+ Column',
            onClick: () => {
              headers.push(`Col ${headers.length + 1}`);
              rows.forEach((r) => r.push(''));
              commit();
              renderTable();
            },
          }),
        ])
      );
    };
    renderTable();
  } else if (st === 'calculator') {
    const resultEl = el('div', { className: 'wbs-calc-result' });
    const historyList = el('div', { className: 'wbs-form-stack' });
    const exprInput = el('input', {
      className: 'wbs-input',
      style: 'font-family:var(--wbs-font-mono)',
      value: draft.data.expression || '',
      placeholder: 'e.g. (1200 * 12) * 0.85',
    });

    const refreshCalc = () => {
      const res = evaluateSafeArithmetic(exprInput.value);
      resultEl.textContent = res.ok ? `= ${res.formatted}` : `Error: ${res.error}`;
      resultEl.classList.toggle('wbs-danger', !res.ok);
      historyList.innerHTML = '';
      (draft.data.history || []).slice(0, 6).forEach((item) => {
        historyList.appendChild(
          el('button', {
            type: 'button',
            className: 'wbs-menu-item',
            onClick: () => {
              exprInput.value = item.expr;
              draft.data.expression = item.expr;
              commit();
              refreshCalc();
            },
          }, [
            el('span', { style: 'font-family:var(--wbs-font-mono);font-size:12px', text: item.expr }),
            el('span', { className: 'wbs-prop-value', text: `= ${item.result}` }),
          ])
        );
      });
    };

    exprInput.addEventListener('input', () => {
      draft.data.expression = exprInput.value;
      commit();
      refreshCalc();
    });

    const pushHistory = () => {
      const res = evaluateSafeArithmetic(exprInput.value);
      if (!res.ok) return;
      draft.data.history = [{ expr: exprInput.value.trim(), result: res.formatted }, ...(draft.data.history || [])].slice(0, 10);
      commit();
      refreshCalc();
    };

    const keys = ['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', '0', '.', '(', ')', '+', '%', '^', 'C'];
    const pad = el('div', { className: 'wbs-calc-pad' });
    keys.forEach((k) => {
      pad.appendChild(
        el('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-outline wbs-btn-sm',
          text: k,
          onClick: () => {
            if (k === 'C') exprInput.value = '';
            else exprInput.value += k;
            draft.data.expression = exprInput.value;
            commit();
            refreshCalc();
          },
        })
      );
    });

    body.append(
      exprInput,
      el('div', { className: 'wbs-flex-between' }, [
        resultEl,
        el('button', { type: 'button', className: 'wbs-btn wbs-btn-primary wbs-btn-sm', text: '= Save to history', onClick: pushHistory }),
      ]),
      pad,
      historyList
    );
    refreshCalc();
  } else if (st === 'progress') {
    const checklists = (allElements || []).filter((x) => x.type === 'smart' && x.smartType === 'checklist');
    const renderProg = () => {
      body.innerHTML = '';
      const modeSel = el('select', { className: 'wbs-select' }, [
        el('option', { value: 'manual', text: 'Manual percentage' }),
        el('option', { value: 'checklist', text: 'Derived from Checklist on this board' }),
      ]);
      modeSel.value = draft.data.mode || 'manual';
      modeSel.addEventListener('change', () => {
        draft.data.mode = modeSel.value;
        if (draft.data.mode === 'checklist' && !draft.data.sourceChecklistId && checklists[0]) {
          draft.data.sourceChecklistId = checklists[0].id;
        }
        commit();
        renderProg();
      });

      const labelInput = el('input', {
        className: 'wbs-input',
        value: draft.data.label || '',
        placeholder: 'Label...',
        onInput: (e) => {
          draft.data.label = e.target.value;
          commit();
        },
      });

      const computed = computeSmartProgress(draft, allElements);
      const preview = el('div', { className: 'wbs-smart-progress-wrap' }, [
        el('div', { className: 'wbs-flex-between' }, [
          el('span', { className: 'wbs-text-subtle', text: computed.detail }),
          el('span', { className: 'wbs-prop-value', text: `${computed.pct}%` }),
        ]),
        el('div', { className: 'wbs-smart-track' }, [
          el('div', { className: 'wbs-smart-fill', style: `width:${computed.pct}%` }),
        ]),
      ]);

      body.append(
        el('label', { className: 'wbs-field' }, [el('span', { text: 'Label' }), labelInput]),
        el('label', { className: 'wbs-field' }, [el('span', { text: 'Progress source' }), modeSel])
      );

      if (draft.data.mode === 'checklist') {
        const chkSel = el('select', { className: 'wbs-select' });
        if (!checklists.length) {
          chkSel.appendChild(el('option', { value: '', text: 'No checklist on this board yet' }));
        } else {
          checklists.forEach((c) => chkSel.appendChild(el('option', { value: c.id, text: c.title || c.id })));
          chkSel.value = draft.data.sourceChecklistId || checklists[0].id;
        }
        chkSel.addEventListener('change', () => {
          draft.data.sourceChecklistId = chkSel.value || null;
          commit();
          renderProg();
        });
        body.appendChild(el('label', { className: 'wbs-field' }, [el('span', { text: 'Linked checklist' }), chkSel]));
      } else {
        const range = el('input', {
          type: 'range',
          className: 'wbs-range',
          min: 0,
          max: 100,
          value: draft.data.value ?? 50,
          onInput: (e) => {
            draft.data.value = Number(e.target.value);
            commit();
            renderProg();
          },
        });
        body.appendChild(range);
      }
      body.appendChild(preview);
    };
    renderProg();
  } else if (st === 'countdown') {
    const readout = el('div', { className: 'wbs-calc-result' });
    const updateReadout = () => {
      const p = computeCountdownParts(draft.data.targetDate);
      readout.textContent = p.label;
    };
    body.append(
      el('label', { className: 'wbs-field' }, [
        el('span', { text: 'Milestone / Event Label' }),
        el('input', {
          className: 'wbs-input',
          value: draft.data.eventLabel || '',
          onInput: (e) => {
            draft.data.eventLabel = e.target.value;
            commit();
          },
        }),
      ]),
      el('label', { className: 'wbs-field' }, [
        el('span', { text: 'Target Date & Time' }),
        el('input', {
          type: 'datetime-local',
          className: 'wbs-input',
          value: String(draft.data.targetDate || '').slice(0, 16),
          onInput: (e) => {
            draft.data.targetDate = e.target.value;
            commit();
            updateReadout();
          },
        }),
      ]),
      readout
    );
    updateReadout();
  } else if (st === 'bookmark') {
    const linkRow = el('div', { className: 'wbs-row-gap' });
    const renderLinkBtn = () => {
      linkRow.innerHTML = '';
      if (isSafeHttpUrl(draft.data.url)) {
        linkRow.appendChild(
          el('a', {
            href: draft.data.url.trim(),
            target: '_blank',
            rel: 'noopener noreferrer',
            className: 'wbs-btn wbs-btn-primary wbs-btn-sm',
            text: 'Open URL ↗',
          })
        );
      } else {
        linkRow.appendChild(el('span', { className: 'wbs-text-subtle wbs-danger', text: 'Enter a valid http:// or https:// URL' }));
      }
    };
    body.append(
      el('label', { className: 'wbs-field' }, [
        el('span', { text: 'URL (http:// or https://)' }),
        el('input', {
          className: 'wbs-input',
          value: draft.data.url || '',
          placeholder: 'https://...',
          onInput: (e) => {
            draft.data.url = e.target.value;
            commit();
            renderLinkBtn();
          },
        }),
      ]),
      el('label', { className: 'wbs-field' }, [
        el('span', { text: 'Bookmark Title' }),
        el('input', {
          className: 'wbs-input',
          value: draft.data.bookmarkTitle || '',
          onInput: (e) => {
            draft.data.bookmarkTitle = e.target.value;
            commit();
          },
        }),
      ]),
      el('label', { className: 'wbs-field' }, [
        el('span', { text: 'Category' }),
        el('input', {
          className: 'wbs-input',
          value: draft.data.category || '',
          onInput: (e) => {
            draft.data.category = e.target.value;
            commit();
          },
        }),
      ]),
      el('label', { className: 'wbs-field' }, [
        el('span', { text: 'Description / Notes' }),
        el('textarea', {
          className: 'wbs-textarea',
          rows: 3,
          text: draft.data.description || '',
          onInput: (e) => {
            draft.data.description = e.target.value;
            commit();
          },
        }),
      ]),
      linkRow
    );
    renderLinkBtn();
  } else if (st === 'code') {
    const langSel = el('select', { className: 'wbs-select' }, [
      'javascript', 'typescript', 'python', 'sql', 'json',
    ].map((l) => el('option', { value: l, text: l })));
    langSel.value = draft.data.language || 'javascript';

    const preview = el('div', { className: 'wbs-code-preview' });
    const ta = el('textarea', {
      className: 'wbs-textarea wbs-textarea-mono',
      rows: 7,
      text: draft.data.code || '',
    });
    const refreshCode = () => renderHighlightedCode(preview, draft.data.code || '', draft.data.language || 'javascript');
    ta.addEventListener('input', () => {
      draft.data.code = ta.value;
      commit();
      refreshCode();
    });
    langSel.addEventListener('change', () => {
      draft.data.language = langSel.value;
      commit();
      refreshCode();
    });

    body.append(
      el('div', { className: 'wbs-flex-between' }, [el('span', { className: 'wbs-text-subtle', text: 'Language' }), langSel]),
      ta,
      preview
    );
    refreshCode();
  } else if (st === 'markdown') {
    const preview = el('div', { className: 'wbs-md-preview' });
    const ta = el('textarea', {
      className: 'wbs-textarea wbs-textarea-mono',
      rows: 7,
      text: draft.data.markdown || '',
    });
    const refreshMd = () => renderSafeMarkdown(preview, draft.data.markdown || '');
    ta.addEventListener('input', () => {
      draft.data.markdown = ta.value;
      commit();
      refreshMd();
    });
    body.append(ta, preview);
    refreshMd();
  } else if (st === 'chart') {
    const renderChartEd = () => {
      body.innerHTML = '';
      const pts = (draft.data.points = Array.isArray(draft.data.points) ? draft.data.points : []);
      const typeSel = el('select', { className: 'wbs-select' }, [
        el('option', { value: 'bar', text: 'Bar Chart' }),
        el('option', { value: 'line', text: 'Line Chart' }),
        el('option', { value: 'pie', text: 'Pie Chart' }),
        el('option', { value: 'donut', text: 'Donut Chart' }),
      ]);
      typeSel.value = draft.data.chartType || 'bar';

      const canvas = el('canvas', { className: 'wbs-chart-preview-canvas', width: 460, height: 200 });
      const drawPrev = () => {
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawRichElement(ctx, { ...draft, x: 0, y: 0, width: canvas.width, height: canvas.height }, { isDark: false });
      };

      typeSel.addEventListener('change', () => {
        draft.data.chartType = typeSel.value;
        commit();
        drawPrev();
      });

      const list = el('div', { className: 'wbs-form-stack' });
      pts.forEach((pt, idx) => {
        list.appendChild(
          el('div', { className: 'wbs-row-gap' }, [
            el('input', {
              className: 'wbs-input',
              style: 'flex:1',
              value: pt.label || '',
              placeholder: 'Label',
              onInput: (e) => {
                pt.label = e.target.value;
                commit();
                drawPrev();
              },
            }),
            el('input', {
              type: 'number',
              className: 'wbs-input',
              style: 'width:100px;font-family:var(--wbs-font-mono)',
              value: pt.value ?? 0,
              onInput: (e) => {
                pt.value = Number(e.target.value) || 0;
                commit();
                drawPrev();
              },
            }),
            el('button', {
              type: 'button',
              className: 'wbs-btn wbs-btn-sm wbs-btn-danger',
              text: '×',
              onClick: () => {
                pts.splice(idx, 1);
                commit();
                renderChartEd();
              },
            }),
          ])
        );
      });

      body.append(
        el('div', { className: 'wbs-flex-between' }, [el('span', { className: 'wbs-text-subtle', text: 'Chart type' }), typeSel]),
        canvas,
        list,
        el('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-outline wbs-btn-sm',
          text: '+ Add data point',
          onClick: () => {
            pts.push({ label: `Item ${pts.length + 1}`, value: 25 });
            commit();
            renderChartEd();
          },
        })
      );
      drawPrev();
    };
    renderChartEd();
  } else if (st === 'timeline') {
    const renderTimeline = () => {
      body.innerHTML = '';
      const ms = (draft.data.milestones = Array.isArray(draft.data.milestones) ? draft.data.milestones : []);
      const list = el('div', { className: 'wbs-form-stack' });
      ms.forEach((m, idx) => {
        list.appendChild(
          el('div', { className: 'wbs-row-gap' }, [
            el('input', {
              type: 'checkbox',
              className: 'wbs-checkbox',
              checked: Boolean(m.done),
              onChange: (e) => {
                m.done = e.target.checked;
                commit();
              },
            }),
            el('input', {
              type: 'date',
              className: 'wbs-input',
              style: 'width:142px',
              value: String(m.date || '').slice(0, 10),
              onInput: (e) => {
                m.date = e.target.value;
                commit();
              },
            }),
            el('input', {
              className: 'wbs-input',
              style: 'flex:1',
              value: m.label || '',
              placeholder: 'Milestone...',
              onInput: (e) => {
                m.label = e.target.value;
                commit();
              },
            }),
            el('button', {
              type: 'button',
              className: 'wbs-btn wbs-btn-sm wbs-btn-danger',
              text: '×',
              onClick: () => {
                ms.splice(idx, 1);
                commit();
                renderTimeline();
              },
            }),
          ])
        );
      });
      body.append(
        list,
        el('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-outline wbs-btn-sm',
          text: '+ Add milestone',
          onClick: () => {
            ms.push({ id: generateId('ms'), date: new Date().toISOString().slice(0, 10), label: 'New milestone', done: false });
            commit();
            renderTimeline();
          },
        })
      );
    };
    renderTimeline();
  } else if (st === 'calendar') {
    const renderCal = () => {
      body.innerHTML = '';
      const evs = (draft.data.events = Array.isArray(draft.data.events) ? draft.data.events : []);
      body.appendChild(
        el('label', { className: 'wbs-field' }, [
          el('span', { text: 'Period / Month label' }),
          el('input', {
            className: 'wbs-input',
            value: draft.data.monthLabel || '',
            onInput: (e) => {
              draft.data.monthLabel = e.target.value;
              commit();
            },
          }),
        ])
      );
      const list = el('div', { className: 'wbs-form-stack' });
      evs.forEach((ev, idx) => {
        list.appendChild(
          el('div', { className: 'wbs-row-gap' }, [
            el('input', {
              type: 'date',
              className: 'wbs-input',
              style: 'width:136px',
              value: String(ev.date || '').slice(0, 10),
              onInput: (e) => {
                ev.date = e.target.value;
                commit();
              },
            }),
            el('input', {
              className: 'wbs-input',
              style: 'flex:1',
              value: ev.title || '',
              placeholder: 'Event title...',
              onInput: (e) => {
                ev.title = e.target.value;
                commit();
              },
            }),
            el('button', {
              type: 'button',
              className: 'wbs-btn wbs-btn-sm wbs-btn-danger',
              text: '×',
              onClick: () => {
                evs.splice(idx, 1);
                commit();
                renderCal();
              },
            }),
          ])
        );
      });
      body.append(
        list,
        el('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-outline wbs-btn-sm',
          text: '+ Add event',
          onClick: () => {
            evs.push({ id: generateId('ev'), date: new Date().toISOString().slice(0, 10), time: '09:00', title: 'Planning session', note: '' });
            commit();
            renderCal();
          },
        })
      );
    };
    renderCal();
  }

  return {
    getDraft: () => structuredCloneSafe(draft),
    isDirty: () => dirty,
    close: onClose,
  };
}
