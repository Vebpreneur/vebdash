/**
 * Whiteboard Studio 2.1.0 — Rich Document Objects
 * Supports Headings, Paragraphs, Lists, Checklists, Tables, Images, Validated Links,
 * Quotes, Code Blocks, Collapsible Sections, and Safe Markdown Import/Export.
 * Strictly DOM-constructed (zero raw unsanitized HTML injection).
 */

import { generateId, structuredCloneSafe } from './store.v221.js';
import { isSafeHttpUrl, renderHighlightedCode } from './smart-objects.v221.js';

export function createDocumentElement({ x = 0, y = 0, title = 'Research & Strategy Brief' } = {}) {
  return {
    id: generateId('doc'),
    type: 'document',
    title,
    name: title,
    x,
    y,
    width: 340,
    height: 280,
    rotation: 0,
    opacity: 1,
    locked: false,
    hidden: false,
    bgColor: null,
    blocks: [
      { id: generateId('blk'), type: 'heading', level: 1, text: title },
      { id: generateId('blk'), type: 'paragraph', text: 'Capture structured research findings, business hypotheses, links, tables, and action items directly inside your whiteboard.' },
      { id: generateId('blk'), type: 'checklist', items: [{ id: generateId('ci'), text: 'Collect primary customer evidence', done: true }, { id: generateId('ci'), text: 'Compare top 3 competitors', done: false }] },
      { id: generateId('blk'), type: 'quote', text: 'Decisions are strongest when linked directly to visual evidence and clear assumptions.' },
      { id: generateId('blk'), type: 'section', title: 'Detailed Notes (Collapsible)', body: 'Add supporting citations, calculations, or interview snippets here.', collapsed: false },
    ],
  };
}

export function documentToMarkdown(docEl) {
  const out = [];
  if (docEl.title) out.push(`# ${docEl.title}\n`);
  for (const blk of docEl.blocks || []) {
    if (blk.type === 'heading') {
      out.push(`${'#'.repeat(Math.max(1, Math.min(3, blk.level || 2)))} ${blk.text || ''}\n`);
    } else if (blk.type === 'paragraph') {
      out.push(`${blk.text || ''}\n`);
    } else if (blk.type === 'list') {
      (blk.items || []).forEach((it, idx) => {
        out.push(`${blk.ordered ? `${idx + 1}.` : '-'} ${it}`);
      });
      out.push('');
    } else if (blk.type === 'checklist') {
      (blk.items || []).forEach((it) => {
        out.push(`- [${it.done ? 'x' : ' '}] ${it.text || ''}`);
      });
      out.push('');
    } else if (blk.type === 'quote') {
      out.push(`> ${blk.text || ''}\n`);
    } else if (blk.type === 'code') {
      out.push(`\`\`\`${blk.language || 'javascript'}\n${blk.code || ''}\n\`\`\`\n`);
    } else if (blk.type === 'link') {
      const safeUrl = isSafeHttpUrl(blk.url) ? blk.url.trim() : '';
      if (safeUrl) out.push(`[${blk.label || safeUrl}](${safeUrl})\n`);
    } else if (blk.type === 'table') {
      const rows = blk.rows || [];
      if (rows.length) {
        out.push(`| ${rows[0].join(' | ')} |`);
        out.push(`| ${rows[0].map(() => '---').join(' | ')} |`);
        for (let r = 1; r < rows.length; r++) {
          out.push(`| ${rows[r].join(' | ')} |`);
        }
        out.push('');
      }
    } else if (blk.type === 'section') {
      out.push(`## ${blk.title || 'Section'}\n${blk.body || ''}\n`);
    } else if (blk.type === 'image') {
      out.push(`![${blk.alt || 'Image'}](${blk.caption || 'local-image'})\n`);
    }
  }
  return out.join('\n').trim() + '\n';
}

export function markdownToDocumentBlocks(mdText) {
  const lines = String(mdText || '').replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const raw = lines[i];
    const trimmed = raw.trim();
    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim() || 'javascript';
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      blocks.push({ id: generateId('blk'), type: 'code', language: lang, code: codeLines.join('\n') });
      continue;
    }

    // Heading
    const hMatch = trimmed.match(/^(#{1,3})\s+(.*)$/);
    if (hMatch) {
      blocks.push({ id: generateId('blk'), type: 'heading', level: hMatch[1].length, text: hMatch[2].trim() });
      i++;
      continue;
    }

    // Quote
    if (trimmed.startsWith('> ')) {
      blocks.push({ id: generateId('blk'), type: 'quote', text: trimmed.slice(2).trim() });
      i++;
      continue;
    }

    // Table
    if (trimmed.startsWith('|') && trimmed.endsWith('|') && i + 1 < lines.length && /^\|\s*[-:]+/.test(lines[i + 1].trim())) {
      const parseRow = (ln) => ln.trim().slice(1, -1).split('|').map((c) => c.trim());
      const rows = [parseRow(trimmed)];
      i += 2;
      while (i < lines.length && lines[i].trim().startsWith('|') && lines[i].trim().endsWith('|')) {
        rows.push(parseRow(lines[i]));
        i++;
      }
      blocks.push({ id: generateId('blk'), type: 'table', rows });
      continue;
    }

    // Checklist
    if (/^[-*]\s+\[[ xX]\]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^[-*]\s+\[[ xX]\]\s+/.test(lines[i].trim())) {
        const m = lines[i].trim().match(/^[-*]\s+\[([ xX])\]\s+(.*)$/);
        if (m) items.push({ id: generateId('ci'), done: m[1].toLowerCase() === 'x', text: m[2].trim() });
        i++;
      }
      blocks.push({ id: generateId('blk'), type: 'checklist', items });
      continue;
    }

    // Bullet or ordered list
    if (/^[-*]\s+/.test(trimmed) || /^\d+\.\s+/.test(trimmed)) {
      const ordered = /^\d+\.\s+/.test(trimmed);
      const items = [];
      const re = ordered ? /^\d+\.\s+(.*)$/ : /^[-*]\s+(.*)$/;
      while (i < lines.length && re.test(lines[i].trim())) {
        const m = lines[i].trim().match(re);
        if (m) items.push(m[1].trim());
        i++;
      }
      blocks.push({ id: generateId('blk'), type: 'list', ordered, items });
      continue;
    }

    // Standalone safe link [label](https://...)
    const linkMatch = trimmed.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch && isSafeHttpUrl(linkMatch[2])) {
      blocks.push({ id: generateId('blk'), type: 'link', label: linkMatch[1].trim(), url: linkMatch[2].trim() });
      i++;
      continue;
    }

    // Paragraph (strip any raw HTML tags safely)
    const cleanText = trimmed.replace(/<[^>]*>/g, '');
    blocks.push({ id: generateId('blk'), type: 'paragraph', text: cleanText });
    i++;
  }

  return blocks.length ? blocks : [{ id: generateId('blk'), type: 'paragraph', text: '' }];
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

export function renderDocumentEditor(
  targetContainer,
  docEl,
  { t, onUpdate, onChange, onDirtyChange, onUploadImage } = {}
) {
  targetContainer.innerHTML = '';
  const draft = structuredCloneSafe(docEl);
  draft.blocks = Array.isArray(draft.blocks) ? draft.blocks : [];
  const initialJson = JSON.stringify(draft);
  let dirty = false;
  let viewMode = 'edit'; // 'edit' | 'read' | 'markdown'

  const commit = () => {
    draft.name = draft.title || 'Document';
    const snap = structuredCloneSafe(draft);
    const nextDirty = JSON.stringify(snap) !== initialJson;
    if (nextDirty !== dirty) {
      dirty = nextDirty;
      onDirtyChange?.(dirty);
    }
    onUpdate?.(snap);
    onChange?.(snap);
  };

  const mdFileInput = el('input', { type: 'file', accept: '.md,.markdown,.txt', hidden: true });
  const imgFileInput = el('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp,image/gif', hidden: true });

  const headerRow = el('div', { className: 'wbs-flex-between' });
  const titleInput = el('input', {
    className: 'wbs-input',
    style: 'flex:1;font-size:15px;font-weight:600;height:36px',
    value: draft.title || '',
    placeholder: 'Document title...',
    onInput: (e) => {
      draft.title = e.target.value;
      commit();
    },
  });

  const modeBar = el('div', { className: 'wbs-segmented' });
  const contentArea = el('div', { className: 'wbs-doc-content' });
  const addBar = el('div', { className: 'wbs-row-gap wbs-doc-addbar' });

  const renderModes = () => {
    modeBar.innerHTML = '';
    [
      { id: 'edit', label: 'Edit Blocks' },
      { id: 'read', label: 'Read View' },
      { id: 'markdown', label: 'Markdown' },
    ].forEach((m) => {
      modeBar.appendChild(
        el('button', {
          type: 'button',
          className: `wbs-seg-btn${viewMode === m.id ? ' is-active' : ''}`,
          text: m.label,
          onClick: () => {
            viewMode = m.id;
            renderModes();
            renderBody();
          },
        })
      );
    });
  };

  const addBlock = (type) => {
    const id = generateId('blk');
    if (type === 'heading') draft.blocks.push({ id, type, level: 2, text: 'Section Heading' });
    else if (type === 'paragraph') draft.blocks.push({ id, type, text: '' });
    else if (type === 'list') draft.blocks.push({ id, type, ordered: false, items: ['Key point 1', 'Key point 2'] });
    else if (type === 'checklist') draft.blocks.push({ id, type, items: [{ id: generateId('ci'), text: 'Action item', done: false }] });
    else if (type === 'table') draft.blocks.push({ id, type, rows: [['Column A', 'Column B'], ['Value 1', 'Value 2']] });
    else if (type === 'quote') draft.blocks.push({ id, type, text: 'Important observation or citation...' });
    else if (type === 'code') draft.blocks.push({ id, type, language: 'javascript', code: '// snippet' });
    else if (type === 'link') draft.blocks.push({ id, type, label: 'Reference Link', url: 'https://example.com' });
    else if (type === 'section') draft.blocks.push({ id, type, title: 'Collapsible Section', body: 'Details...', collapsed: false });
    commit();
    renderBody();
  };

  const blockTypes = [
    ['heading', '+ Heading'],
    ['paragraph', '+ Text'],
    ['list', '+ List'],
    ['checklist', '+ Checklist'],
    ['table', '+ Table'],
    ['link', '+ Link'],
    ['quote', '+ Quote'],
    ['code', '+ Code'],
    ['section', '+ Collapsible'],
  ];
  blockTypes.forEach(([type, label]) => {
    addBar.appendChild(
      el('button', {
        type: 'button',
        className: 'wbs-btn wbs-btn-outline wbs-btn-sm',
        text: label,
        onClick: () => addBlock(type),
      })
    );
  });
  addBar.appendChild(
    el('button', {
      type: 'button',
      className: 'wbs-btn wbs-btn-outline wbs-btn-sm',
      text: '+ Image',
      onClick: () => {
        imgFileInput.value = '';
        imgFileInput.click();
      },
    })
  );

  imgFileInput.addEventListener('change', async () => {
    const file = imgFileInput.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl.startsWith('data:image/')) return;
      if (onUploadImage) {
        try {
          await onUploadImage(file, dataUrl);
        } catch {
          // keep inline dataUrl fallback
        }
      }
      draft.blocks.push({ id: generateId('blk'), type: 'image', alt: file.name, dataUrl, caption: file.name });
      commit();
      renderBody();
    };
    reader.readAsDataURL(file);
  });

  mdFileInput.addEventListener('change', async () => {
    const file = mdFileInput.files?.[0];
    if (!file) return;
    const txt = await file.text();
    draft.blocks = markdownToDocumentBlocks(txt);
    commit();
    viewMode = 'edit';
    renderModes();
    renderBody();
  });

  const renderBody = () => {
    contentArea.innerHTML = '';
    addBar.hidden = viewMode !== 'edit';

    if (viewMode === 'markdown') {
      const mdTa = el('textarea', {
        className: 'wbs-textarea wbs-textarea-mono',
        rows: 14,
        text: documentToMarkdown(draft),
      });
      contentArea.append(
        mdTa,
        el('div', { className: 'wbs-row-gap', style: 'margin-top:8px' }, [
          el('button', {
            type: 'button',
            className: 'wbs-btn wbs-btn-primary wbs-btn-sm',
            text: 'Apply Markdown to Document',
            onClick: () => {
              draft.blocks = markdownToDocumentBlocks(mdTa.value);
              commit();
              viewMode = 'edit';
              renderModes();
              renderBody();
            },
          }),
          el('button', {
            type: 'button',
            className: 'wbs-btn wbs-btn-outline wbs-btn-sm',
            text: 'Import .md file',
            onClick: () => {
              mdFileInput.value = '';
              mdFileInput.click();
            },
          }),
          el('button', {
            type: 'button',
            className: 'wbs-btn wbs-btn-outline wbs-btn-sm',
            text: 'Export .md file',
            onClick: () => {
              const blob = new Blob([documentToMarkdown(draft)], { type: 'text/markdown' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `${(draft.title || 'document').replace(/[^a-z0-9-_]+/gi, '_').toLowerCase()}.md`;
              document.body.appendChild(a);
              a.click();
              a.remove();
              setTimeout(() => URL.revokeObjectURL(url), 1000);
            },
          }),
        ])
      );
      return;
    }

    if (viewMode === 'read') {
      const readBox = el('div', { className: 'wbs-doc-read' });
      for (const blk of draft.blocks) {
        if (blk.type === 'heading') {
          readBox.appendChild(el(`h${Math.min(4, (blk.level || 2) + 1)}`, { className: `wbs-md-h${blk.level || 2}`, text: blk.text || '' }));
        } else if (blk.type === 'paragraph') {
          readBox.appendChild(el('p', { className: 'wbs-md-p', text: blk.text || '' }));
        } else if (blk.type === 'list') {
          const listEl = el(blk.ordered ? 'ol' : 'ul', { className: 'wbs-md-list' });
          (blk.items || []).forEach((it) => listEl.appendChild(el('li', { text: it })));
          readBox.appendChild(listEl);
        } else if (blk.type === 'checklist') {
          const chkWrap = el('div', { className: 'wbs-form-stack' });
          (blk.items || []).forEach((it) => {
            chkWrap.appendChild(
              el('label', { className: 'wbs-check-row' }, [
                el('input', {
                  type: 'checkbox',
                  className: 'wbs-checkbox',
                  checked: Boolean(it.done),
                  onChange: (e) => {
                    it.done = e.target.checked;
                    commit();
                  },
                }),
                el('span', { text: it.text || '' }),
              ])
            );
          });
          readBox.appendChild(chkWrap);
        } else if (blk.type === 'quote') {
          readBox.appendChild(el('blockquote', { className: 'wbs-md-quote', text: blk.text || '' }));
        } else if (blk.type === 'code') {
          const pre = el('div', { className: 'wbs-code-preview' });
          renderHighlightedCode(pre, blk.code || '', blk.language || 'javascript');
          readBox.appendChild(pre);
        } else if (blk.type === 'link') {
          if (isSafeHttpUrl(blk.url)) {
            readBox.appendChild(
              el('p', {}, [
                el('a', { href: blk.url.trim(), target: '_blank', rel: 'noopener noreferrer', className: 'wbs-md-link', text: `${blk.label || blk.url} ↗` }),
              ])
            );
          }
        } else if (blk.type === 'table') {
          const tbl = el('table', { className: 'wbs-edit-table' });
          (blk.rows || []).forEach((r, ri) => {
            const tr = el('tr');
            r.forEach((c) => tr.appendChild(el(ri === 0 ? 'th' : 'td', { text: c })));
            tbl.appendChild(tr);
          });
          readBox.appendChild(el('div', { className: 'wbs-table-scroll' }, [tbl]));
        } else if (blk.type === 'image' && blk.dataUrl?.startsWith('data:image/')) {
          readBox.appendChild(
            el('figure', { className: 'wbs-doc-fig' }, [
              el('img', { src: blk.dataUrl, alt: blk.alt || 'Embedded image', className: 'wbs-doc-img' }),
              blk.caption && el('figcaption', { className: 'wbs-text-subtle', text: blk.caption }),
            ])
          );
        } else if (blk.type === 'section') {
          const secBody = el('div', { className: 'wbs-doc-sec-body', text: blk.body || '' });
          secBody.hidden = Boolean(blk.collapsed);
          const toggleBtn = el('button', {
            type: 'button',
            className: 'wbs-doc-sec-toggle',
            text: `${blk.collapsed ? '▸' : '▾'} ${blk.title || 'Section'}`,
            onClick: () => {
              blk.collapsed = !blk.collapsed;
              secBody.hidden = blk.collapsed;
              toggleBtn.textContent = `${blk.collapsed ? '▸' : '▾'} ${blk.title || 'Section'}`;
              commit();
            },
          });
          readBox.appendChild(el('div', { className: 'wbs-doc-section' }, [toggleBtn, secBody]));
        }
      }
      contentArea.appendChild(readBox);
      return;
    }

    // Edit Blocks View
    const list = el('div', { className: 'wbs-form-stack' });
    draft.blocks.forEach((blk, idx) => {
      const card = el('div', { className: 'wbs-doc-block' });
      const bar = el('div', { className: 'wbs-flex-between wbs-doc-block-bar' }, [
        el('span', { className: 'wbs-prop-value', text: blk.type.toUpperCase() }),
        el('div', { className: 'wbs-row-gap' }, [
          idx > 0 &&
            el('button', {
              type: 'button',
              className: 'wbs-btn wbs-btn-sm',
              text: '↑',
              onClick: () => {
                const [m] = draft.blocks.splice(idx, 1);
                draft.blocks.splice(idx - 1, 0, m);
                commit();
                renderBody();
              },
            }),
          idx < draft.blocks.length - 1 &&
            el('button', {
              type: 'button',
              className: 'wbs-btn wbs-btn-sm',
              text: '↓',
              onClick: () => {
                const [m] = draft.blocks.splice(idx, 1);
                draft.blocks.splice(idx + 1, 0, m);
                commit();
                renderBody();
              },
            }),
          el('button', {
            type: 'button',
            className: 'wbs-btn wbs-btn-sm wbs-btn-danger',
            text: '×',
            onClick: () => {
              draft.blocks.splice(idx, 1);
              commit();
              renderBody();
            },
          }),
        ]),
      ]);
      card.appendChild(bar);

      if (blk.type === 'heading') {
        const lvlSel = el('select', { className: 'wbs-select' }, [
          el('option', { value: '1', text: 'H1' }),
          el('option', { value: '2', text: 'H2' }),
          el('option', { value: '3', text: 'H3' }),
        ]);
        lvlSel.value = String(blk.level || 2);
        lvlSel.addEventListener('change', () => {
          blk.level = Number(lvlSel.value);
          commit();
        });
        card.appendChild(
          el('div', { className: 'wbs-row-gap' }, [
            lvlSel,
            el('input', {
              className: 'wbs-input',
              style: 'flex:1;font-weight:600',
              value: blk.text || '',
              onInput: (e) => {
                blk.text = e.target.value;
                commit();
              },
            }),
          ])
        );
      } else if (blk.type === 'paragraph' || blk.type === 'quote') {
        card.appendChild(
          el('textarea', {
            className: 'wbs-textarea',
            rows: 3,
            text: blk.text || '',
            onInput: (e) => {
              blk.text = e.target.value;
              commit();
            },
          })
        );
      } else if (blk.type === 'list') {
        const ta = el('textarea', {
          className: 'wbs-textarea',
          rows: 3,
          placeholder: 'One list item per line...',
          text: (blk.items || []).join('\n'),
          onInput: (e) => {
            blk.items = e.target.value.split('\n');
            commit();
          },
        });
        card.appendChild(ta);
      } else if (blk.type === 'checklist') {
        const cWrap = el('div', { className: 'wbs-form-stack' });
        (blk.items || []).forEach((ci, cIdx) => {
          cWrap.appendChild(
            el('div', { className: 'wbs-row-gap' }, [
              el('input', {
                type: 'checkbox',
                className: 'wbs-checkbox',
                checked: Boolean(ci.done),
                onChange: (e) => {
                  ci.done = e.target.checked;
                  commit();
                },
              }),
              el('input', {
                className: 'wbs-input',
                style: 'flex:1',
                value: ci.text || '',
                onInput: (e) => {
                  ci.text = e.target.value;
                  commit();
                },
              }),
              el('button', {
                type: 'button',
                className: 'wbs-btn wbs-btn-sm wbs-btn-danger',
                text: '×',
                onClick: () => {
                  blk.items.splice(cIdx, 1);
                  commit();
                  renderBody();
                },
              }),
            ])
          );
        });
        cWrap.appendChild(
          el('button', {
            type: 'button',
            className: 'wbs-btn wbs-btn-outline wbs-btn-sm',
            text: '+ Item',
            onClick: () => {
              blk.items = blk.items || [];
              blk.items.push({ id: generateId('ci'), text: '', done: false });
              commit();
              renderBody();
            },
          })
        );
        card.appendChild(cWrap);
      } else if (blk.type === 'table') {
        const rows = (blk.rows = Array.isArray(blk.rows) && blk.rows.length ? blk.rows : [['A', 'B'], ['', '']]);
        const tbl = el('table', { className: 'wbs-edit-table' });
        rows.forEach((r, ri) => {
          const tr = el('tr');
          r.forEach((cell, ci) => {
            tr.appendChild(
              el(ri === 0 ? 'th' : 'td', {}, [
                el('input', {
                  className: 'wbs-input',
                  value: cell,
                  onInput: (e) => {
                    r[ci] = e.target.value;
                    commit();
                  },
                }),
              ])
            );
          });
          tbl.appendChild(tr);
        });
        card.append(
          el('div', { className: 'wbs-table-scroll' }, [tbl]),
          el('div', { className: 'wbs-row-gap', style: 'margin-top:6px' }, [
            el('button', {
              type: 'button',
              className: 'wbs-btn wbs-btn-outline wbs-btn-sm',
              text: '+ Row',
              onClick: () => {
                rows.push(rows[0].map(() => ''));
                commit();
                renderBody();
              },
            }),
            el('button', {
              type: 'button',
              className: 'wbs-btn wbs-btn-outline wbs-btn-sm',
              text: '+ Col',
              onClick: () => {
                rows.forEach((r, i) => r.push(i === 0 ? `Col ${r.length + 1}` : ''));
                commit();
                renderBody();
              },
            }),
          ])
        );
      } else if (blk.type === 'code') {
        card.appendChild(
          el('textarea', {
            className: 'wbs-textarea wbs-textarea-mono',
            rows: 4,
            text: blk.code || '',
            onInput: (e) => {
              blk.code = e.target.value;
              commit();
            },
          })
        );
      } else if (blk.type === 'link') {
        card.appendChild(
          el('div', { className: 'wbs-grid-2' }, [
            el('input', {
              className: 'wbs-input',
              value: blk.label || '',
              placeholder: 'Link label',
              onInput: (e) => {
                blk.label = e.target.value;
                commit();
              },
            }),
            el('input', {
              className: 'wbs-input',
              value: blk.url || '',
              placeholder: 'https://...',
              onInput: (e) => {
                blk.url = e.target.value;
                commit();
              },
            }),
          ])
        );
      } else if (blk.type === 'section') {
        card.append(
          el('div', { className: 'wbs-row-gap' }, [
            el('input', {
              className: 'wbs-input',
              style: 'flex:1;font-weight:600',
              value: blk.title || '',
              placeholder: 'Section title',
              onInput: (e) => {
                blk.title = e.target.value;
                commit();
              },
            }),
            el('button', {
              type: 'button',
              className: 'wbs-btn wbs-btn-outline wbs-btn-sm',
              text: blk.collapsed ? 'Expand' : 'Collapse',
              onClick: () => {
                blk.collapsed = !blk.collapsed;
                commit();
                renderBody();
              },
            }),
          ]),
          !blk.collapsed &&
            el('textarea', {
              className: 'wbs-textarea',
              rows: 3,
              text: blk.body || '',
              onInput: (e) => {
                blk.body = e.target.value;
                commit();
              },
            })
        );
      } else if (blk.type === 'image' && blk.dataUrl?.startsWith('data:image/')) {
        card.append(
          el('img', { src: blk.dataUrl, alt: blk.alt || 'Image', className: 'wbs-doc-img' }),
          el('input', {
            className: 'wbs-input',
            value: blk.caption || '',
            placeholder: 'Caption...',
            onInput: (e) => {
              blk.caption = e.target.value;
              commit();
            },
          })
        );
      }

      list.appendChild(card);
    });
    contentArea.appendChild(list);
  };

  headerRow.append(titleInput, modeBar);
  targetContainer.append(mdFileInput, imgFileInput, headerRow, addBar, contentArea);
  renderModes();
  renderBody();

  return {
    getDraft: () => structuredCloneSafe(draft),
    isDirty: () => dirty,
  };
}
