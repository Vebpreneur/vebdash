/**
 * Revenue Studio — Multi-Format Standalone Export Engine (v1.2.0)
 * Generates dependency-free deliverables:
 * HTML+CSS, HTML+CSS+JS, React JSX + CSS, Web Component, WordPress Snippet,
 * Email-compatible HTML, Markdown, JSON, Vector SVG, PNG, WebP, and ZIP packages.
 */

import { escapeHtml, sanitizeUrl, slugify, toPascalCase } from '../core/utils.v1.2.0.js';
import { buildComponentCss, defaultDesignForStyle } from '../components/styles.v1.2.0.js';
import { renderComponentHtml, componentHasInteractive } from '../components/renderer.v1.2.0.js';
import { getStandaloneInteractiveScript } from '../widgets/interactive.v1.2.0.js';
import { buildZipBlob } from '../core/zip.v1.2.0.js';

export function getScopeClass(component, prefix = 'rsx') {
  const cleanPrefix = String(prefix || 'rsx').replace(/[^a-z0-9-]/gi, '') || 'rsx';
  const suffix = slugify(component?.name || 'component').slice(0, 14);
  const hash = String(component?.id || '1').slice(-4).replace(/[^a-z0-9]/gi, '') || '1';
  return `${cleanPrefix}-${suffix}-${hash}`;
}

export function exportHtmlCss(component, prefix = 'rsx') {
  const scope = getScopeClass(component, prefix);
  const css = buildComponentCss(component, scope);
  const html = renderComponentHtml(component, scope);
  return {
    scope,
    css,
    html,
    code: `<!-- Revenue Studio Standalone Component: ${escapeHtml(component.name)} -->\n<style>\n${css}\n</style>\n${html}`,
    filename: `${slugify(component.name)}.html`,
    mime: 'text/html;charset=utf-8',
    instructions: 'Paste this snippet anywhere in your HTML page. All styles are isolated to a unique class prefix to prevent conflicts with host CSS.',
  };
}

export function exportHtmlCssJs(component, prefix = 'rsx') {
  const base = exportHtmlCss(component, prefix);
  const hasJs = componentHasInteractive(component);
  const js = hasJs ? getStandaloneInteractiveScript(`.${base.scope}`) : '// Static component — no runtime JavaScript required.';
  const fullDoc = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(component.name)}</title>
  <style>
    body { margin: 24px; font-family: system-ui, -apple-system, sans-serif; background: transparent; }
${base.css}
  </style>
</head>
<body>
${base.html}
${hasJs ? `<script>\n${js}\n</script>` : ''}
</body>
</html>`;
  return {
    ...base,
    js,
    code: fullDoc,
    filename: `${slugify(component.name)}-standalone.html`,
    mime: 'text/html;charset=utf-8',
    instructions: hasJs
      ? 'Complete standalone HTML document including scoped CSS and vanilla JavaScript runtime for interactive widgets. Works offline and with zero external dependencies.'
      : 'Complete standalone HTML document with isolated CSS. Ready for embedding or iframe delivery.',
  };
}

export function exportReactJsx(component, prefix = 'rsx') {
  const scope = getScopeClass(component, prefix);
  const compName = toPascalCase(component.name);
  const css = buildComponentCss(component, scope);
  const cssFileName = `${compName}.css`;
  const hasJs = componentHasInteractive(component);
  const htmlStr = renderComponentHtml(component, scope);

  const jsx = hasJs
    ? `import React, { useEffect, useRef } from 'react';
import './${cssFileName}';

const MARKUP = ${JSON.stringify(htmlStr)};

export default function ${compName}() {
  const hostRef = useRef(null);

  useEffect(() => {
    const root = hostRef.current;
    if (!root) return;
    ${getStandaloneInteractiveScript('').replace('var root = document;', '/* root provided via React ref */')}
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}
`
    : `import React from 'react';
import './${cssFileName}';

export default function ${compName}() {
  return (
${htmlToJsx(htmlStr, 4)}
  );
}
`;

  return {
    scope,
    compName,
    css,
    cssFileName,
    code: jsx,
    filename: `${compName}.jsx`,
    mime: 'text/javascript;charset=utf-8',
    instructions: `Place ${compName}.jsx and ${cssFileName} in your React or Next.js components folder and import <${compName} /> anywhere. Zero external packages required.`,
  };
}

function htmlToJsx(html, indent = 4) {
  const pad = ' '.repeat(indent);
  const converted = html
    .replace(/\sclass="/g, ' className="')
    .replace(/\sreferrerpolicy="/gi, ' referrerPolicy="')
    .replace(/\sstroke-width="/g, ' strokeWidth="')
    .replace(/\sstroke-linecap="/g, ' strokeLinecap="')
    .replace(/\sstroke-linejoin="/g, ' strokeLinejoin="')
    .replace(/\sstroke-dasharray="/g, ' strokeDasharray="')
    .replace(/\sstroke-opacity="/g, ' strokeOpacity="')
    .replace(/\sfill-opacity="/g, ' fillOpacity="')
    .replace(/\sfill-rule="/g, ' fillRule="')
    .replace(/\sclip-rule="/g, ' clipRule="')
    .replace(/\stabindex="/gi, ' tabIndex="')
    .replace(/\saria-hidden="true"/g, ' aria-hidden="true"')
    .replace(/\sstyle="([^"]*)"/g, (_, cssText) => {
      const pairs = cssText.split(';').map((s) => s.trim()).filter(Boolean).map((decl) => {
        const idx = decl.indexOf(':');
        if (idx < 0) return null;
        const prop = decl.slice(0, idx).trim().replace(/-([a-z])/g, (__, c) => c.toUpperCase());
        const val = decl.slice(idx + 1).trim();
        return `${prop}: ${JSON.stringify(val)}`;
      }).filter(Boolean);
      return ` style={{ ${pairs.join(', ')} }}`;
    });
  return converted.split('\n').map((line) => `${pad}${line}`).join('\n');
}

export function exportWebComponent(component, prefix = 'rsx') {
  const scope = getScopeClass(component, prefix);
  const tagName = `rs-${slugify(component.name).slice(0, 24)}-${String(component.id || '1').slice(-4).toLowerCase().replace(/[^a-z0-9]/g, 'x')}`;
  const className = `${toPascalCase(component.name)}Element`;
  const css = buildComponentCss(component, scope);
  const html = renderComponentHtml(component, scope);
  const hasJs = componentHasInteractive(component);

  const code = `/**
 * Standalone Web Component: <${tagName}></${tagName}>
 * Shadow DOM isolated — zero CSS leakage in either direction.
 */
class ${className} extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    const shadow = this.attachShadow({ mode: 'open' });
    shadow.innerHTML = \`<style>${css.replace(/`/g, '\\`')}</style>${html.replace(/`/g, '\\`')}\`;
    ${hasJs ? `const root = shadow;\n${getStandaloneInteractiveScript('').replace('var root = document;', '')}` : ''}
  }
}
if (!customElements.get('${tagName}')) {
  customElements.define('${tagName}', ${className});
}
`;
  return {
    tagName,
    code,
    filename: `${tagName}.js`,
    mime: 'text/javascript;charset=utf-8',
    instructions: `Include <script type="module" src="${tagName}.js"></script> and drop <${tagName}></${tagName}> anywhere in HTML, Vue, Svelte, Angular, or CMS pages.`,
  };
}

export function exportWordPressSnippet(component, prefix = 'rsx') {
  const base = exportHtmlCss(component, prefix);
  const hasJs = componentHasInteractive(component);
  const jsBlock = hasJs ? `\n<script>\n${getStandaloneInteractiveScript(`.${base.scope}`)}\n</script>` : '';
  return {
    code: `<!-- wp:html -->\n<div class="${base.scope}-wp-wrap">\n<style>\n${base.css}\n</style>\n${base.html}${jsBlock}\n</div>\n<!-- /wp:html -->`,
    filename: `${slugify(component.name)}-wordpress.html`,
    mime: 'text/html;charset=utf-8',
    instructions: 'In WordPress Gutenberg, insert a "Custom HTML" block and paste this snippet. Uses isolated class names so your WordPress theme styles will not break layout.',
  };
}

export function exportEmailHtml(component) {
  const d = { ...defaultDesignForStyle(component?.design?.styleId), ...(component?.design || {}) };
  const maxW = Math.min(600, Number(d.maxWidth) || 600);
  const relAttr = component?.disclosure?.relSponsored !== false ? 'sponsored noopener noreferrer' : 'noopener noreferrer';

  const rows = [];
  const pushRow = (html) => {
    rows.push(`<tr><td style="padding:0 0 12px 0;font-family:Arial,Helvetica,sans-serif;font-size:${d.baseFontSize || 15}px;line-height:1.55;color:${d.text};">${html}</td></tr>`);
  };

  if (component.disclosure?.enabled && component.disclosure.placement === 'top' && component.disclosure.text) {
    pushRow(`<div style="font-size:11px;color:${d.muted};border-bottom:1px solid ${d.borderColor};padding-bottom:8px;">${escapeHtml(component.disclosure.text)}</div>`);
  }

  const walk = (list) => {
    for (const el of list || []) {
      if (el.visible === false) continue;
      const p = el.props || {};
      if (el.type === 'badge') {
        pushRow(`<div style="font-size:12px;font-weight:bold;color:${d.muted};">${escapeHtml(p.text || '')}</div>`);
      } else if (el.type === 'heading') {
        pushRow(`<div style="font-size:${p.size || 22}px;font-weight:bold;line-height:1.25;color:${d.text};">${escapeHtml(p.text || '')}</div>`);
      } else if (el.type === 'description') {
        pushRow(`<div style="color:${d.muted};">${escapeHtml(p.text || '')}</div>`);
      } else if (el.type === 'richtext') {
        (p.paragraphs || []).forEach((line) => pushRow(`<div style="color:${d.muted};">${escapeHtml(line)}</div>`));
      } else if (el.type === 'logo') {
        const logoImg = sanitizeUrl(p.logoUrl, { allowDataImage: true });
        pushRow(`<div style="font-weight:bold;font-size:15px;color:${d.text};">${logoImg ? `<img src="${escapeHtml(logoImg)}" alt="${escapeHtml(p.name || 'Logo')}" width="28" height="28" style="vertical-align:middle;margin-right:8px;border-radius:4px;border:0;" />` : ''}${escapeHtml(p.name || '')}${p.tagline ? ` · <span style="font-weight:normal;color:${d.muted};">${escapeHtml(p.tagline)}</span>` : ''}</div>`);
      } else if (el.type === 'image' && sanitizeUrl(p.src, { allowDataImage: true })) {
        pushRow(`<img src="${escapeHtml(sanitizeUrl(p.src, { allowDataImage: true }))}" alt="${escapeHtml(p.alt || '')}" width="${maxW - 48}" style="display:block;width:100%;max-width:100%;height:auto;border:0;border-radius:6px;" />`);
      } else if (el.type === 'price' && p.amount) {
        pushRow(`<div style="font-size:22px;font-weight:bold;color:${d.text};">${escapeHtml(p.amount)} ${escapeHtml(p.currency || '')} <span style="font-size:13px;font-weight:normal;color:${d.muted};">${escapeHtml(p.interval || '')}</span></div>`);
      } else if (el.type === 'features') {
        pushRow((p.items || []).map((it) => `<div style="margin-bottom:4px;">&#10003; ${escapeHtml(it)}</div>`).join(''));
      } else if (el.type === 'list') {
        const itemsHtml = (p.items || []).map((it) => {
          const u = sanitizeUrl(it.url);
          return `<div style="margin-bottom:6px;">${u ? `<a href="${escapeHtml(u)}" target="_blank" rel="${relAttr}" style="color:${d.accent};font-weight:bold;">${escapeHtml(it.label)}</a>` : escapeHtml(it.label)}${it.meta ? ` <span style="color:${d.muted};font-size:12px;">· ${escapeHtml(it.meta)}</span>` : ''}</div>`;
        }).join('');
        pushRow(`${p.title ? `<div style="font-weight:bold;margin-bottom:6px;">${escapeHtml(p.title)}</div>` : ''}${itemsHtml}`);
      } else if (el.type === 'collection') {
        const cards = (p.items || []).map((it) => {
          const u = sanitizeUrl(it.url) || '#';
          return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:10px;background:${d.surface};border:1px solid ${d.borderColor};border-radius:6px;"><tr><td style="padding:12px;"><div style="font-weight:bold;color:${d.text};">${escapeHtml(it.title)}</div><div style="font-size:13px;color:${d.muted};margin:4px 0 8px 0;">${escapeHtml(it.description || '')}</div><a href="${escapeHtml(u)}" target="_blank" rel="${relAttr}" style="color:${d.accent};font-weight:bold;font-size:13px;">${escapeHtml(it.ctaLabel || 'Explore')} &rarr;</a></td></tr></table>`;
        }).join('');
        pushRow(cards);
      } else if (el.type === 'button') {
        const u = sanitizeUrl(p.url) || '#';
        pushRow(`<table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="background:${d.accent};border-radius:${d.buttonRadius || 6}px;"><a href="${escapeHtml(u)}" target="_blank" rel="${relAttr}" style="display:inline-block;padding:10px 20px;font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:bold;color:${d.accentText};text-decoration:none;">${escapeHtml(p.label || 'Learn More')}</a></td></tr></table>`);
      } else if (el.type === 'link') {
        const u = sanitizeUrl(p.url) || '#';
        pushRow(`<a href="${escapeHtml(u)}" target="_blank" rel="${relAttr}" style="color:${d.accent};font-weight:bold;text-decoration:underline;">${escapeHtml(p.label || 'Open Link')}</a>`);
      } else if (el.type === 'statDisplay') {
        pushRow(`<div style="font-size:34px;font-weight:bold;line-height:1.05;color:${d.text};">${escapeHtml(p.value || '')} ${escapeHtml(p.unit || '')}</div><div style="font-weight:bold;margin-top:4px;color:${d.text};">${escapeHtml(p.label || '')}</div>`);
      } else if (el.type === 'expandDeck') {
        const deckRows = (p.cards || []).map((c) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:10px;background:${escapeHtml(c.bg || d.surface)};border-radius:10px;"><tr><td style="padding:14px;color:${escapeHtml(c.text || d.text)};"><div style="font-size:11px;font-weight:bold;">${escapeHtml(c.kicker || '')}</div><div style="font-size:22px;font-weight:bold;margin:4px 0;">${escapeHtml(c.stat ? `${c.stat} ${c.unit || ''} — ` : '')}${escapeHtml(c.title || '')}</div><div style="font-size:13px;">${escapeHtml(c.detail || c.subtitle || '')}</div>${c.ctaLabel ? `<div style="margin-top:8px;"><a href="${escapeHtml(sanitizeUrl(c.url) || '#')}" target="_blank" rel="${relAttr}" style="color:${escapeHtml(c.text || d.text)};font-weight:bold;">${escapeHtml(c.ctaLabel)} &rarr;</a></div>` : ''}</td></tr></table>`).join('');
        pushRow(deckRows);
      } else if (el.type === 'resourceGrid' || el.type === 'carousel') {
        const cards = (p.items || []).map((it) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:10px;background:${d.surface};border:1px solid ${d.borderColor};border-radius:8px;"><tr><td style="padding:12px;"><div style="font-size:11px;color:${d.muted};">${escapeHtml(it.category || it.kicker || '')}</div><div style="font-weight:bold;color:${d.text};">${escapeHtml(it.title || '')}</div><div style="font-size:13px;color:${d.muted};margin:4px 0 8px 0;">${escapeHtml(it.description || '')}</div><a href="${escapeHtml(sanitizeUrl(it.url) || '#')}" target="_blank" rel="${relAttr}" style="color:${d.accent};font-weight:bold;font-size:13px;">${escapeHtml(it.ctaLabel || 'Open')} &rarr;</a></td></tr></table>`).join('');
        pushRow(cards);
      } else if (el.type === 'bentoGrid') {
        const tiles = (p.tiles || []).map((t) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:10px;background:${escapeHtml(t.bg || d.surface)};border:1px solid ${d.borderColor};border-radius:8px;"><tr><td style="padding:14px;color:${escapeHtml(t.text || d.text)};"><div style="font-weight:bold;">${escapeHtml(t.title || '')}</div><div style="font-size:13px;margin:4px 0;">${escapeHtml(t.description || '')}</div></td></tr></table>`).join('');
        pushRow(tiles);
      } else if (el.type === 'accordion') {
        const acc = (p.items || []).map((it) => `<div style="margin-bottom:8px;"><strong>${escapeHtml(it.title || '')}</strong><div style="font-size:13px;color:${d.muted};">${escapeHtml(it.body || '')}</div></div>`).join('');
        pushRow(acc);
      } else if (el.type === 'divider' || el.type === 'perforation') {
        pushRow(`<hr style="border:0;border-top:1px dashed ${d.borderColor};margin:4px 0;" />`);
      } else if (el.type === 'group') {
        walk(el.children);
      }
    }
  };
  walk(component.elements);

  if (component.disclosure?.enabled && component.disclosure.placement !== 'top' && component.disclosure.text) {
    rows.push(`<tr><td style="padding-top:10px;border-top:1px solid ${d.borderColor};font-family:Arial,Helvetica,sans-serif;font-size:11px;color:${d.muted};">${escapeHtml(component.disclosure.text)}</td></tr>`);
  }

  const code = `<!-- Email-Compatible HTML Table Block (Inline Styles) -->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:${maxW}px;margin:0 auto;background:${d.background};border:${d.borderWidth || 1}px solid ${d.borderColor};border-radius:${d.borderRadius || 8}px;">
  <tr>
    <td style="padding:${Math.min(28, d.padding || 24)}px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        ${rows.join('\n        ')}
      </table>
    </td>
  </tr>
</table>`;

  return {
    code,
    filename: `${slugify(component.name)}-email.html`,
    mime: 'text/html;charset=utf-8',
    instructions: 'Table-based layout with explicit inline CSS for Gmail, Apple Mail, Outlook, Mailchimp, ConvertKit, and Beehiiv. Interactive JS widgets are omitted because email clients strip JavaScript.',
  };
}

export function exportMarkdown(component) {
  const lines = [];
  if (component.disclosure?.enabled && component.disclosure.placement === 'top' && component.disclosure.text) {
    lines.push(`*${component.disclosure.text}*`, '');
  }
  const walk = (list) => {
    for (const el of list || []) {
      if (el.visible === false) continue;
      const p = el.props || {};
      if (el.type === 'badge') lines.push(`**${p.text}**`, '');
      else if (el.type === 'heading') lines.push(`### ${p.text}`, '');
      else if (el.type === 'description') lines.push(p.text || '', '');
      else if (el.type === 'richtext') lines.push(...(p.paragraphs || []), '');
      else if (el.type === 'price' && p.amount) lines.push(`**Price:** ${p.amount} ${p.currency || ''} ${p.interval || ''}`.trim(), '');
      else if (el.type === 'features') { (p.items || []).forEach((it) => lines.push(`- ${it}`)); lines.push(''); }
      else if (el.type === 'proscons') {
        lines.push(`**${p.prosTitle || 'Pros'}**`, ...(p.pros || []).map((x) => `- + ${x}`), '', `**${p.consTitle || 'Cons'}**`, ...(p.cons || []).map((x) => `- - ${x}`), '');
      } else if (el.type === 'table' && p.columns?.length) {
        lines.push(`| ${p.columns.join(' | ')} |`, `| ${p.columns.map(() => '---').join(' | ')} |`);
        (p.rows || []).forEach((r) => lines.push(`| ${r.join(' | ')} |`));
        lines.push('');
      } else if (el.type === 'list') {
        if (p.title) lines.push(`**${p.title}**`);
        (p.items || []).forEach((it) => lines.push(`- [${it.label}](${sanitizeUrl(it.url) || '#'})${it.meta ? ` — ${it.meta}` : ''}`));
        lines.push('');
      } else if (el.type === 'collection') {
        (p.items || []).forEach((it) => lines.push(`- **${it.title}**${it.price ? ` (${it.price})` : ''}: ${it.description || ''} — [${it.ctaLabel || 'Explore'}](${sanitizeUrl(it.url) || '#'})`));
        lines.push('');
      } else if (el.type === 'button' || el.type === 'link') {
        lines.push(`[${p.label || 'Learn More'}](${sanitizeUrl(p.url) || '#'})`, '');
      } else if (el.type === 'statDisplay') {
        lines.push(`**${p.value || ''} ${p.unit || ''}** — ${p.label || ''}`.trim(), p.caption || '', '');
      } else if (el.type === 'expandDeck') {
        (p.cards || []).forEach((c) => lines.push(`- **${c.title || c.kicker}**${c.stat ? ` (${c.stat})` : ''}: ${c.detail || c.subtitle || ''} — [${c.ctaLabel || 'Open'}](${sanitizeUrl(c.url) || '#'})`));
        lines.push('');
      } else if (el.type === 'resourceGrid' || el.type === 'carousel') {
        (p.items || []).forEach((it) => lines.push(`- **${it.title}** (${it.category || it.kicker || 'Resource'}): ${it.description || ''} — [${it.ctaLabel || 'Open'}](${sanitizeUrl(it.url) || '#'})`));
        lines.push('');
      } else if (el.type === 'bentoGrid') {
        (p.tiles || []).forEach((t) => lines.push(`- **${t.title || t.kicker}**: ${t.description || ''}`));
        lines.push('');
      } else if (el.type === 'accordion') {
        (p.items || []).forEach((it) => lines.push(`- **${it.title}**: ${it.body || ''}`));
        lines.push('');
      } else if (el.type === 'divider' || el.type === 'perforation') {
        lines.push('---', '');
      } else if (el.type === 'group') {
        walk(el.children);
      }
    }
  };
  walk(component.elements);
  if (component.disclosure?.enabled && component.disclosure.placement !== 'top' && component.disclosure.text) {
    lines.push(`---`, `*${component.disclosure.text}*`);
  }
  return {
    code: lines.join('\n').trim(),
    filename: `${slugify(component.name)}.md`,
    mime: 'text/markdown;charset=utf-8',
    instructions: 'Clean GitHub-Flavored Markdown suitable for documentation, Ghost, Hugo, Jekyll, Notion, and static site generators.',
  };
}

export function exportStructuredJson(component) {
  return {
    code: JSON.stringify(component, null, 2),
    filename: `${slugify(component.name)}.json`,
    mime: 'application/json;charset=utf-8',
    instructions: 'Portable structured JSON schema. Can be re-imported into Revenue Studio or consumed by headless CMS pipelines.',
  };
}

/**
 * Pure Vector SVG Graphic Export (No tainted foreignObject — 100% reliable SVG + PNG + WebP conversion!)
 */
export function exportGraphicSvg(component) {
  const d = { ...defaultDesignForStyle(component?.design?.styleId), ...(component?.design || {}) };
  const width = Math.max(480, Math.min(1080, Number(d.maxWidth) || 720));
  const pad = 40;
  const maxTextW = width - pad * 2;

  const blocks = [];
  const collectText = (list) => {
    for (const el of list || []) {
      if (el.visible === false) continue;
      const p = el.props || {};
      if (el.type === 'badge' && p.text) blocks.push({ kind: 'badge', text: p.text });
      else if (el.type === 'image' && typeof p.src === 'string' && p.src.startsWith('data:image/')) blocks.push({ kind: 'image', src: p.src });
      else if (el.type === 'logo' && p.name) blocks.push({ kind: 'badge', text: p.tagline ? `${p.name} · ${p.tagline}` : p.name });
      else if (el.type === 'heading' && p.text) blocks.push({ kind: 'heading', text: p.text });
      else if (el.type === 'description' && p.text) blocks.push({ kind: 'body', text: p.text });
      else if (el.type === 'richtext' && p.paragraphs?.length) blocks.push({ kind: 'body', text: p.paragraphs[0] });
      else if (el.type === 'price' && p.amount) blocks.push({ kind: 'price', text: `${p.amount} ${p.currency || ''} ${p.interval || ''}`.trim() });
      else if (el.type === 'features' && p.items?.length) p.items.slice(0, 4).forEach((it) => blocks.push({ kind: 'bullet', text: `• ${it}` }));
      else if (el.type === 'statDisplay' && p.value) blocks.push({ kind: 'heading', text: `${p.value}${p.unit ? ` ${p.unit}` : ''} · ${p.label || ''}` });
      else if (el.type === 'expandDeck' && p.cards?.length) p.cards.slice(0, 3).forEach((c) => blocks.push({ kind: 'bullet', text: `• ${c.stat ? `${c.stat} — ` : ''}${c.title || c.kicker}: ${c.detail || c.subtitle || ''}` }));
      else if ((el.type === 'resourceGrid' || el.type === 'carousel') && p.items?.length) p.items.slice(0, 4).forEach((it) => blocks.push({ kind: 'bullet', text: `• ${it.title} (${it.category || it.kicker || ''}) — ${it.description || ''}` }));
      else if (el.type === 'bentoGrid' && p.tiles?.length) p.tiles.slice(0, 4).forEach((t) => blocks.push({ kind: 'bullet', text: `• ${t.title || t.kicker}${t.description ? ` — ${t.description}` : ''}` }));
      else if (el.type === 'collection' && p.items?.length) p.items.slice(0, 3).forEach((it) => blocks.push({ kind: 'bullet', text: `• ${it.title}${it.description ? ` — ${it.description}` : ''}` }));
      else if (el.type === 'button' && p.label) blocks.push({ kind: 'cta', text: p.label });
      else if (el.type === 'group') collectText(el.children);
    }
  };
  collectText(component.elements);

  const wrapLine = (text, charsPerLine) => {
    const words = String(text || '').split(/\s+/);
    const out = [];
    let cur = '';
    for (const w of words) {
      if ((cur + ' ' + w).trim().length > charsPerLine) {
        if (cur) out.push(cur);
        cur = w;
      } else {
        cur = (cur + ' ' + w).trim();
      }
    }
    if (cur) out.push(cur);
    return out;
  };

  let y = pad + 18;
  const svgEls = [];

  if (component.disclosure?.enabled && component.disclosure.placement === 'top' && component.disclosure.text) {
    svgEls.push(`<text x="${pad}" y="${y}" font-family="system-ui, -apple-system, sans-serif" font-size="12" fill="${escapeHtml(d.muted)}">${escapeHtml(component.disclosure.text)}</text>`);
    y += 28;
  }

  for (const b of blocks) {
    if (b.kind === 'image' && b.src) {
      const imgH = 180;
      svgEls.push(`<image x="${pad}" y="${y - 10}" width="${maxTextW}" height="${imgH}" href="${escapeHtml(b.src)}" preserveAspectRatio="xMidYMid slice" />`);
      y += imgH + 18;
    } else if (b.kind === 'badge') {
      svgEls.push(`<text x="${pad}" y="${y}" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="600" fill="${escapeHtml(d.muted)}">${escapeHtml(b.text)}</text>`);
      y += 26;
    } else if (b.kind === 'heading') {
      const lines = wrapLine(b.text, Math.floor(maxTextW / 16));
      for (const ln of lines) {
        svgEls.push(`<text x="${pad}" y="${y}" font-family="system-ui, -apple-system, sans-serif" font-size="28" font-weight="700" fill="${escapeHtml(d.text)}">${escapeHtml(ln)}</text>`);
        y += 36;
      }
      y += 6;
    } else if (b.kind === 'body') {
      const lines = wrapLine(b.text, Math.floor(maxTextW / 8.5));
      for (const ln of lines.slice(0, 4)) {
        svgEls.push(`<text x="${pad}" y="${y}" font-family="system-ui, -apple-system, sans-serif" font-size="16" fill="${escapeHtml(d.muted)}">${escapeHtml(ln)}</text>`);
        y += 24;
      }
      y += 10;
    } else if (b.kind === 'price') {
      svgEls.push(`<text x="${pad}" y="${y}" font-family="system-ui, -apple-system, sans-serif" font-size="26" font-weight="700" fill="${escapeHtml(d.text)}">${escapeHtml(b.text)}</text>`);
      y += 36;
    } else if (b.kind === 'bullet') {
      const lines = wrapLine(b.text, Math.floor(maxTextW / 8.5));
      svgEls.push(`<text x="${pad}" y="${y}" font-family="system-ui, -apple-system, sans-serif" font-size="15" fill="${escapeHtml(d.text)}">${escapeHtml(lines[0] || '')}</text>`);
      y += 24;
    } else if (b.kind === 'cta') {
      const btnW = Math.min(260, Math.max(130, b.text.length * 10 + 44));
      svgEls.push(`<rect x="${pad}" y="${y - 12}" width="${btnW}" height="42" rx="${d.buttonRadius || 8}" fill="${escapeHtml(d.accent)}" />`);
      svgEls.push(`<text x="${pad + btnW / 2}" y="${y + 14}" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="15" font-weight="600" fill="${escapeHtml(d.accentText)}">${escapeHtml(b.text)}</text>`);
      y += 52;
    }
  }

  if (component.disclosure?.enabled && component.disclosure.placement !== 'top' && component.disclosure.text) {
    svgEls.push(`<line x1="${pad}" y1="${y}" x2="${width - pad}" y2="${y}" stroke="${escapeHtml(d.borderColor)}" stroke-width="1" />`);
    y += 22;
    svgEls.push(`<text x="${pad}" y="${y}" font-family="system-ui, -apple-system, sans-serif" font-size="12" fill="${escapeHtml(d.muted)}">${escapeHtml(component.disclosure.text.slice(0, 95))}</text>`);
    y += 14;
  }

  const height = Math.max(Number(d.minHeight) || 320, y + pad);
  const bgFill = d.background && d.background.startsWith('#') ? d.background : '#FFFFFF';
  const borderCol = d.borderColor && d.borderColor.startsWith('#') ? d.borderColor : '#E2E8F0';
  const rx = Math.min(24, Number(d.borderRadius) || 12);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="${rx}" fill="${escapeHtml(bgFill)}" stroke="${escapeHtml(borderCol)}" stroke-width="${Math.max(1, Number(d.borderWidth) || 1)}" />
  ${svgEls.join('\n  ')}
</svg>`;

  return {
    svg,
    width,
    height,
    code: svg,
    filename: `${slugify(component.name)}.svg`,
    mime: 'image/svg+xml;charset=utf-8',
    instructions: 'Static non-interactive SVG vector graphic for social posts, slide decks, or design tools. Links inside graphics are NOT clickable on social platforms.',
  };
}

/**
 * Rasterizes the exported pure SVG onto an HTML5 Canvas to generate crisp 2x PNG or WebP images.
 */
export async function exportGraphicRaster(component, format = 'image/png') {
  const { svg, width, height } = exportGraphicSvg(component);
  const scale = 2;
  const svgBlob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error('Image rasterization failed in this browser.'));
      i.src = url;
    });

    const canvas = document.createElement('canvas');
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);
    ctx.drawImage(img, 0, 0, width, height);

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, format, 0.94));
    if (!blob || (format === 'image/webp' && blob.type !== 'image/webp')) {
      throw new Error(format === 'image/webp' ? 'WebP encoding is not supported by this browser. Use PNG or SVG instead.' : 'Could not create PNG image.');
    }
    const ext = format === 'image/webp' ? 'webp' : 'png';
    return {
      blob,
      filename: `${slugify(component.name)}.${ext}`,
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function buildSingleComponentZip(component, prefix = 'rsx') {
  const folder = slugify(component.name);
  const htmlCss = exportHtmlCss(component, prefix);
  const htmlJs = exportHtmlCssJs(component, prefix);
  const react = exportReactJsx(component, prefix);
  const wc = exportWebComponent(component, prefix);
  const wp = exportWordPressSnippet(component, prefix);
  const email = exportEmailHtml(component);
  const md = exportMarkdown(component);
  const json = exportStructuredJson(component);
  const svg = exportGraphicSvg(component);

  const readme = `# ${component.name} (Exported from Revenue Studio)

Included standalone deliverables:
- ${folder}/snippet.html            — Scoped HTML + CSS snippet
- ${folder}/standalone.html         — Complete standalone HTML page (with interactive JS if applicable)
- ${folder}/${react.filename}       — React JSX component
- ${folder}/${react.cssFileName}    — Scoped CSS for React component
- ${folder}/${wc.filename}          — Shadow DOM Web Component (<${wc.tagName}>)
- ${folder}/wordpress.html          — WordPress Gutenberg Custom HTML block snippet
- ${folder}/email.html              — Table-based inline-CSS email block
- ${folder}/component.md            — Markdown version
- ${folder}/component.json          — Structured JSON (re-importable into Revenue Studio)
- ${folder}/graphic.svg             — Static non-interactive SVG graphic

Important notes:
- All exports operate independently of Revenue Studio and contain zero hidden tracking scripts.
- Static exports are point-in-time snapshots. If you update links or pricing in Revenue Studio, re-export to publish updates.
- Image graphics (SVG/PNG/WebP) are non-interactive; links are not clickable inside social media images.
`;

  const entries = [
    { path: `${folder}/snippet.html`, content: htmlCss.code },
    { path: `${folder}/standalone.html`, content: htmlJs.code },
    { path: `${folder}/${react.filename}`, content: react.code },
    { path: `${folder}/${react.cssFileName}`, content: react.css },
    { path: `${folder}/${wc.filename}`, content: wc.code },
    { path: `${folder}/wordpress.html`, content: wp.code },
    { path: `${folder}/email.html`, content: email.code },
    { path: `${folder}/component.md`, content: md.code },
    { path: `${folder}/component.json`, content: json.code },
    { path: `${folder}/graphic.svg`, content: svg.code },
    { path: `${folder}/README.txt`, content: readme },
  ];

  return {
    blob: buildZipBlob(entries),
    filename: `${folder}-export-pack.zip`,
  };
}

export function buildMultiComponentPackZip(components, prefix = 'rsx') {
  const entries = [];
  const manifestList = [];

  for (const cmp of components) {
    const folder = slugify(cmp.name) + '-' + String(cmp.id).slice(-4);
    const htmlJs = exportHtmlCssJs(cmp, prefix);
    const react = exportReactJsx(cmp, prefix);
    const wc = exportWebComponent(cmp, prefix);
    const email = exportEmailHtml(cmp);
    const json = exportStructuredJson(cmp);
    entries.push(
      { path: `component-pack/${folder}/standalone.html`, content: htmlJs.code },
      { path: `component-pack/${folder}/${react.filename}`, content: react.code },
      { path: `component-pack/${folder}/${react.cssFileName}`, content: react.css },
      { path: `component-pack/${folder}/${wc.filename}`, content: wc.code },
      { path: `component-pack/${folder}/email.html`, content: email.code },
      { path: `component-pack/${folder}/component.json`, content: json.code },
    );
    manifestList.push({ id: cmp.id, name: cmp.name, version: cmp.version || 1, folder });
  }

  entries.push({
    path: 'component-pack/pack-manifest.json',
    content: JSON.stringify({ exportedAt: new Date().toISOString(), count: components.length, components: manifestList }, null, 2),
  });

  return {
    blob: buildZipBlob(entries),
    filename: `revenue-studio-component-pack-${components.length}.zip`,
  };
}
