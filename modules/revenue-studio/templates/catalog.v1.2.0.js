/**
 * Revenue Studio — Unified Creative Template Catalog (v1.1.0)
 * Combines 30 hand-crafted Flagship Showcase components + 304 fully art-directed
 * commercial templates (334 total) across 10 categories and 20 Framer-grade design collections.
 * Every template ships with complete visuals, realistic clearly-labeled demo content,
 * zero empty image placeholders, and 100% editability in Component Studio.
 */

import { deepClone, uid } from '../core/utils.v1.2.0.js';
import { defaultDesignForStyle, DESIGN_COLLECTIONS } from '../components/styles.v1.2.0.js';
import { createElement } from '../components/elements.v1.2.0.js';
import { BRAND_LOGOS, BRAND_LOGO_KEYS } from '../components/artwork.v1.2.0.js';
import { FLAGSHIP_TEMPLATES } from './flagship.v1.2.0.js';
import { TEMPLATES_SET_A } from './set-a.v1.2.0.js';
import { TEMPLATES_SET_B } from './set-b.v1.2.0.js';
import { TEMPLATES_SET_C } from './set-c.v1.2.0.js';

export { FLAGSHIP_TEMPLATES };

export const TEMPLATE_CATEGORIES = [
  { id: 'banners', labelKey: 'templates.categories.banners', defaultLabel: 'Banners' },
  { id: 'cards', labelKey: 'templates.categories.cards', defaultLabel: 'Promotional Cards' },
  { id: 'widgets', labelKey: 'templates.categories.widgets', defaultLabel: 'Widgets' },
  { id: 'comparison', labelKey: 'templates.categories.comparison', defaultLabel: 'Comparison' },
  { id: 'article', labelKey: 'templates.categories.article', defaultLabel: 'Article Blocks' },
  { id: 'interactive', labelKey: 'templates.categories.interactive', defaultLabel: 'Interactive Widgets' },
  { id: 'advertising', labelKey: 'templates.categories.advertising', defaultLabel: 'Advertising' },
  { id: 'collections', labelKey: 'templates.categories.collections', defaultLabel: 'Product Collections' },
  { id: 'newsletter', labelKey: 'templates.categories.newsletter', defaultLabel: 'Newsletter Blocks' },
  { id: 'social', labelKey: 'templates.categories.social', defaultLabel: 'Social Promotion' },
];

export const DESIGN_COLLECTION_LIST = Object.values(DESIGN_COLLECTIONS);

const ALL_STYLE_IDS = Object.keys(DESIGN_COLLECTIONS);

const STYLE_REMAP_POOLS = {
  'minimalist': ['soft-minimalism', 'monochrome', 'swiss-editorial'],
  'premium-saas': ['framer-inspired', 'modern-bento', 'interactive-motion', 'premium-technology'],
  'corporate': ['corporate-premium', 'swiss-editorial', 'native-advertising'],
  'editorial': ['luxury-editorial', 'digital-magazine', 'soft-minimalism'],
  'magazine': ['digital-magazine', 'swiss-editorial', 'retro-contemporary'],
  'ecommerce': ['product-showcase', 'modern-bento', 'bold-playful'],
  'marketplace': ['premium-marketplace', 'framer-inspired', 'modern-bento'],
  'glass': ['premium-technology', 'futuristic', 'organic-creative'],
  'bold-advertising': ['bold-playful', 'neo-brutalism', 'retro-contemporary'],
  'scandinavian': ['scandinavian', 'soft-minimalism', 'organic-creative'],
  'modern-dark': ['premium-technology', 'dark-luxury', 'monochrome', 'futuristic'],
  'clean-light': ['framer-inspired', 'soft-minimalism', 'premium-marketplace'],
  'compact': ['soft-minimalism', 'native-advertising', 'swiss-editorial'],
  'neutral': ['native-advertising', 'soft-minimalism', 'corporate-premium'],
  'luxury': ['dark-luxury', 'luxury-editorial'],
};

const ARTWORK_BY_STYLE = {
  'framer-inspired': ['studio-mobile-commerce', 'studio-modular-blocks', 'studio-laptop-analytics'],
  'swiss-editorial': ['swiss-bauhaus-poster', 'studio-fintech-chart', 'studio-book-editorial'],
  'bold-playful': ['organic-cobalt-star', 'organic-tangerine-burst', 'organic-indigo-wave'],
  'soft-minimalism': ['studio-workspace-desk', 'studio-book-editorial', 'studio-coffee-craft'],
  'premium-technology': ['studio-ai-prism', 'studio-cloud-nodes', 'studio-laptop-analytics'],
  'neo-brutalism': ['studio-modular-blocks', 'organic-tangerine-burst', 'swiss-bauhaus-poster'],
  'scandinavian': ['studio-workspace-desk', 'studio-coffee-craft', 'organic-emerald-ribbon'],
  'luxury-editorial': ['studio-packaging-bottle', 'studio-book-editorial', 'studio-coffee-craft'],
  'modern-bento': ['studio-modular-blocks', 'studio-laptop-analytics', 'studio-mobile-commerce'],
  'retro-contemporary': ['retro-halftone-sun', 'swiss-bauhaus-poster', 'organic-tangerine-burst'],
  'organic-creative': ['organic-magenta-bloom', 'organic-cobalt-star', 'organic-emerald-ribbon'],
  'premium-marketplace': ['studio-mobile-commerce', 'studio-laptop-analytics', 'studio-modular-blocks'],
  'native-advertising': ['studio-fintech-chart', 'studio-book-editorial', 'studio-workspace-desk'],
  'corporate-premium': ['studio-fintech-chart', 'studio-laptop-analytics', 'studio-cloud-nodes'],
  'digital-magazine': ['studio-audio-hardware', 'studio-camera-lens', 'studio-book-editorial'],
  'interactive-motion': ['studio-modular-blocks', 'organic-cobalt-star', 'studio-mobile-commerce'],
  'dark-luxury': ['studio-watch-dial', 'studio-credit-card', 'studio-camera-lens'],
  'product-showcase': ['studio-audio-hardware', 'studio-camera-lens', 'studio-packaging-bottle'],
  'monochrome': ['studio-camera-lens', 'swiss-bauhaus-poster', 'studio-laptop-analytics'],
  'futuristic': ['futuristic-orbit-hud', 'studio-ai-prism', 'studio-cloud-nodes'],
};

const DEMO_SCENARIOS = [
  { brand: 'Kova Studio', logoKey: 'kova', cat: 'Design Systems', tag: 'UI', desc: 'Modular component workspace for publishers and product teams building reusable commercial assets.' },
  { brand: 'Norr Cloud', logoKey: 'norr', cat: 'Cloud Hosting', tag: 'EU Edge', desc: 'Low-latency European edge hosting with predictable flat pricing and instant rollbacks.' },
  { brand: 'Velo Metrics', logoKey: 'velo', cat: 'Analytics', tag: 'Privacy', desc: 'Lightweight, cookie-free conversion analytics tailored for editorial sites and SaaS docs.' },
  { brand: 'Sora AI', logoKey: 'sora', cat: 'AI Workflow', tag: 'Automation', desc: 'Structured research synthesis and editorial brief generation with strict workspace privacy.' },
  { brand: 'Takt Audio', logoKey: 'takt', cat: 'Studio Hardware', tag: 'Acoustics', desc: 'Closed-back reference studio headphones engineered in brushed aluminum for creators.' },
  { brand: 'Lumen Press', logoKey: 'lumen', cat: 'Publishing', tag: 'Newsletter', desc: 'Independent publication engine combining fast editorial pages, memberships, and sponsor slots.' },
  { brand: 'Mirox Pay', logoKey: 'mirox', cat: 'Fintech', tag: 'Treasury', desc: 'Multi-currency corporate cards and automated VAT receipt capture across EUR, SEK, and USD.' },
  { brand: 'Kanso Desk', logoKey: 'kanso', cat: 'Productivity', tag: 'Writing', desc: 'Calm archival Markdown workspace for long-form research, citations, and editorial drafts.' },
  { brand: 'Plinth Commerce', logoKey: 'plinth', cat: 'E-Commerce', tag: 'Checkout', desc: 'Headless digital checkout with localized invoicing and instant licensing delivery.' },
  { brand: 'Aether Compute', logoKey: 'aether', cat: 'AI Infrastructure', tag: 'GPU', desc: 'Dedicated European inference clusters with transparent per-second billing and clear caps.' },
  { brand: 'Brik Builder', logoKey: 'brik', cat: 'Microsites', tag: 'No-Code', desc: 'Fast visual landing page toolkit built for agencies, campaigns, and product directories.' },
  { brand: 'Helio Mail', logoKey: 'helio', cat: 'Email Delivery', tag: 'SMTP', desc: 'High-deliverability transactional and editorial digest infrastructure with clean logs.' },
  { brand: 'Strata Data', logoKey: 'strata', cat: 'B2B Advisory', tag: 'Compliance', desc: 'Fixed-scope cloud governance, data residency audits, and infrastructure optimization.' },
  { brand: 'Verve Flow', logoKey: 'verve', cat: 'Automation', tag: 'Ops', desc: 'Reliable workflow orchestration connecting CRM records, billing events, and content hubs.' },
  { brand: 'Oslo Goods', logoKey: 'oslo', cat: 'Workspace Objects', tag: 'Nordic', desc: 'FSC-certified birch desk organizers, matte stoneware vessels, and glare-free task lighting.' },
  { brand: 'Forma Design', logoKey: 'forma', cat: 'Prototyping', tag: 'Tokens', desc: 'Multi-brand design token architecture and interactive component prototyping for web teams.' },
  { brand: 'CodaLab IDE', logoKey: 'codalab', cat: 'Developer Tools', tag: 'Code', desc: 'AI-assisted local code editor with repository-wide refactoring and zero data retention.' },
  { brand: 'Monolith Press', logoKey: 'monolith', cat: 'Print & Media', tag: 'Monograph', desc: 'Archival linen-bound design monographs and quarterly trade editions for creative directors.' },
];

const PLAYFUL_CARD_PALETTES = [
  { bg: '#DCFF55', text: '#111111', muted: '#2B3116', accent: '#111111', accentText: '#FFFFFF' },
  { bg: '#C6C1FF', text: '#111111', muted: '#2D2847', accent: '#111111', accentText: '#FFFFFF' },
  { bg: '#FFB6A3', text: '#111111', muted: '#42241C', accent: '#111111', accentText: '#FFFFFF' },
];

function hashStr(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function isGenericPlaceholder(str) {
  if (!str) return false;
  return /^(Option [ABC]|Product (Alpha|Beta|Gamma|Name)|Partner Name|Brand Name|Item \d|Tool [ABC]|Provider [AB]|Capability (one|two|three)|Concise factual summary|Short highlight|Editorial rationale)/i.test(str.trim());
}

/**
 * Art-directs legacy v1.0.0 templates into full Framer-grade v1.1.0 designs:
 * - Maps onto all 20 distinct Design Collections
 * - Populates every image/collection/logo with curated bespoke SVG artwork & vector brand marks
 * - Upgrades generic placeholder labels into rich clearly-labeled cross-industry demos
 * - Introduces asymmetric splits, arch/diagonal masks, ticket perforations, Framer resource grids,
 *   and expressive display typography so no two adjacent templates look like clones.
 */
function artDirectLegacyTemplate(rawTpl, index) {
  const tpl = deepClone(rawTpl);
  const seed = hashStr(tpl.id);
  const pool = STYLE_REMAP_POOLS[tpl.styleId] || ALL_STYLE_IDS;
  const newStyleId = DESIGN_COLLECTIONS[tpl.styleId] ? tpl.styleId : pool[seed % pool.length];
  tpl.styleId = newStyleId;

  const scenario = DEMO_SCENARIOS[seed % DEMO_SCENARIOS.length];
  const scenario2 = DEMO_SCENARIOS[(seed + 5) % DEMO_SCENARIOS.length];
  const scenario3 = DEMO_SCENARIOS[(seed + 11) % DEMO_SCENARIOS.length];
  const artPool = ARTWORK_BY_STYLE[newStyleId] || ARTWORK_BY_STYLE['framer-inspired'];
  const pickedArt = artPool[seed % artPool.length];
  const maskChoices = ['rounded', 'rounded', 'arch', 'diagonal', 'none'];
  const pickedMask = newStyleId === 'swiss-editorial' || newStyleId === 'digital-magazine'
    ? 'none'
    : (newStyleId === 'organic-creative' || newStyleId === 'luxury-editorial' || newStyleId === 'scandinavian')
      ? maskChoices[seed % 3 === 0 ? 2 : 0]
      : 'rounded';

  tpl.design = tpl.design || {};

  // Vary bold-playful backgrounds across lime / periwinkle / coral (Ref 1, 2, 4)
  if (newStyleId === 'bold-playful' && !tpl.design.background) {
    const pal = PLAYFUL_CARD_PALETTES[seed % PLAYFUL_CARD_PALETTES.length];
    Object.assign(tpl.design, pal);
  }

  // Upgrade symmetric splits into editorial asymmetric splits where fitting
  if (tpl.design.layout === 'split') {
    tpl.design.layout = seed % 2 === 0 ? 'asymmetric-left' : 'asymmetric-right';
  }

  // Enrich elements recursively
  let hasVisual = false;
  const isTicketLike = /coupon|voucher|discount|promo-code|pass|deal/i.test(`${tpl.id} ${tpl.name}`);
  const isDirectoryLike = /directory|logo|partners|stack|recommended-tools|alternatives|best-offers|reading/i.test(`${tpl.id} ${tpl.name}`);

  const upgradeList = (list, depth = 0) => {
    for (let i = 0; i < list.length; i++) {
      const el = list[i];
      const p = el.props || (el.props = {});

      if (el.type === 'badge') {
        p.style = ['swiss-editorial', 'futuristic', 'monochrome', 'retro-contemporary'].includes(newStyleId)
          ? 'mono'
          : (newStyleId === 'luxury-editorial' || newStyleId === 'digital-magazine')
            ? 'editorial'
            : 'kicker';
        if (['framer-inspired', 'bold-playful', 'interactive-motion', 'swiss-editorial'].includes(newStyleId)) {
          p.showArrow = true;
        }
        if (p.text && !p.text.includes('/')) {
          const idxNum = String((seed % 9) + 1).padStart(2, '0');
          if (p.style === 'mono') p.text = `${idxNum} / ${p.text.toUpperCase()}`;
        }
      }

      if (el.type === 'heading') {
        const curSize = Number(p.size) || 22;
        if (curSize <= 22 && depth === 0) p.size = Math.min(34, curSize + 5);
        else if (curSize <= 24) p.size = curSize + 3;
      }

      if (el.type === 'image') {
        hasVisual = true;
        if (!p.src) {
          p.artworkKey = artPool[(seed + i) % artPool.length];
          p.mask = pickedMask;
        }
      }

      if (el.type === 'artwork') {
        hasVisual = true;
      }

      if (el.type === 'logo') {
        if (!p.logoKey) p.logoKey = scenario.logoKey;
        if (!p.name || isGenericPlaceholder(p.name) || /Service Provider|Brand Partner|Featured Partner/i.test(p.name)) {
          p.name = scenario.brand;
          if (!p.tagline) p.tagline = `${scenario.cat} (Demo)`;
        }
      }

      if (el.type === 'button') {
        p.arrow = newStyleId === 'swiss-editorial' || newStyleId === 'neo-brutalism' || newStyleId === 'luxury-editorial'
          ? 'right'
          : 'up-right';
        if (newStyleId === 'bold-playful' || newStyleId === 'organic-creative') {
          p.variant = p.variant === 'secondary' ? 'secondary' : 'dark-pill';
        }
      }

      if (el.type === 'features' && Array.isArray(p.items)) {
        p.items = p.items.map((line, li) => {
          if (isGenericPlaceholder(line)) {
            const defaults = [
              `Designed for ${scenario.cat.toLowerCase()} teams needing predictable output`,
              'Zero host CSS collisions with clean responsive breakpoints',
              'Transparent commercial terms and direct destination controls',
            ];
            return defaults[li % defaults.length];
          }
          return line;
        });
      }

      if (el.type === 'collection' && Array.isArray(p.items)) {
        hasVisual = true;
        // Convert directory-style collections into Framer Marketplace Resource Grids!
        if (isDirectoryLike && p.items.length >= 2 && p.items.length <= 6 && seed % 2 === 0) {
          el.type = 'resourceGrid';
          el.props = {
            showFilter: p.items.length >= 4 && tpl.category === 'widgets',
            columns: Math.min(3, p.items.length),
            items: p.items.map((it, idx) => {
              const sc = DEMO_SCENARIOS[(seed + idx * 3) % DEMO_SCENARIOS.length];
              return {
                category: sc.cat,
                logoKey: sc.logoKey,
                title: isGenericPlaceholder(it.title) ? sc.brand : it.title,
                description: isGenericPlaceholder(it.description) ? sc.desc : (it.description || sc.desc),
                tags: [sc.tag, 'Demo'],
                url: it.url || 'https://example.com',
              };
            }),
          };
        } else {
          p.items = p.items.map((it, idx) => {
            const sc = DEMO_SCENARIOS[(seed + idx * 4) % DEMO_SCENARIOS.length];
            const art = ARTWORK_BY_STYLE[newStyleId]?.[(seed + idx) % 3] || pickedArt;
            return {
              ...it,
              title: isGenericPlaceholder(it.title) ? `${sc.brand}` : it.title,
              description: isGenericPlaceholder(it.description) ? sc.desc : (it.description || sc.desc),
              artworkKey: it.artworkKey || (p.items.length <= 4 ? art : ''),
            };
          });
        }
      }

      if (el.type === 'table' && Array.isArray(p.columns)) {
        p.columns = p.columns.map((c, ci) => {
          if (ci === 1 && isGenericPlaceholder(c)) return `${scenario.brand} (Demo)`;
          if (ci === 2 && isGenericPlaceholder(c)) return `${scenario2.brand} (Demo)`;
          if (ci === 3 && isGenericPlaceholder(c)) return `${scenario3.brand} (Demo)`;
          return c;
        });
      }

      if (Array.isArray(el.children)) {
        upgradeList(el.children, depth + 1);
      }
    }
  };

  upgradeList(tpl.elements);

  // Add ticket perforation divider to coupon/deal/voucher cards in stack layout!
  if (isTicketLike && tpl.design.layout === 'stack' && tpl.elements.length >= 3 && !tpl.elements.some((e) => e.type === 'perforation')) {
    tpl.elements.splice(Math.min(2, tpl.elements.length - 1), 0, { type: 'perforation', props: {} });
  }

  // Give visual-rich cards, social graphics, and banners without visuals bespoke studio/organic artwork
  // when appropriate (avoiding slim notification strips, minimal text-only bars, and dense tables/widgets).
  const wantsArtwork = !hasVisual
    && !/slim|text-only|minimal|inline|disclosure|table|matrix|checklist|faq/i.test(`${tpl.id} ${tpl.name}`)
    && (
      tpl.category === 'social'
      || (tpl.category === 'cards' && seed % 2 === 0)
      || (tpl.category === 'advertising' && seed % 2 === 0)
      || (tpl.category === 'banners' && tpl.design.layout === 'stack' && seed % 3 === 0)
    );

  if (wantsArtwork) {
    const ratio = tpl.category === 'social' ? '4/3' : '16/9';
    const insertAt = tpl.elements[0]?.type === 'badge' || tpl.elements[0]?.type === 'logo' ? 1 : 0;
    tpl.elements.splice(insertAt, 0, {
      type: 'artwork',
      props: {
        artworkKey: pickedArt,
        aspectRatio: ratio,
        mask: pickedMask,
      },
    });
  }

  // Ensure every template's disclosure honestly signals demo example if unaltered
  if (tpl.disclosure && tpl.disclosure.text === 'Contains commercial links') {
    tpl.disclosure.text = 'Demo layout · Contains commercial links (replace with your active partner details).';
  }

  return tpl;
}

const ART_DIRECTED_LEGACY = [
  ...TEMPLATES_SET_A,
  ...TEMPLATES_SET_B,
  ...TEMPLATES_SET_C,
].map((tpl, idx) => artDirectLegacyTemplate(tpl, idx));

export const BUILTIN_TEMPLATES = [
  ...FLAGSHIP_TEMPLATES,
  ...ART_DIRECTED_LEGACY,
];

function hydrateElements(specs) {
  return (specs || []).map((spec) => {
    const built = createElement(spec.type, {
      props: deepClone(spec.props || {}),
      visible: spec.visible !== false,
    });
    if (Array.isArray(spec.children)) {
      built.children = hydrateElements(spec.children);
    }
    return built;
  });
}

/**
 * Converts any template specification into a full, editable Component instance
 * ready for Component Studio, previewing, or exporting.
 */
export function instantiateTemplate(tpl, { customName = null } = {}) {
  if (!tpl) return null;
  if (tpl.isPersonal && tpl.componentData) {
    const clone = deepClone(tpl.componentData);
    clone.id = uid('cmp');
    clone.name = customName || `${tpl.name} Copy`;
    clone.templateId = tpl.id;
    clone.version = 1;
    return clone;
  }

  const baseDesign = defaultDesignForStyle(tpl.styleId || 'framer-inspired');
  const design = {
    ...baseDesign,
    ...(tpl.design || {}),
  };

  return {
    id: uid('cmp'),
    name: customName || tpl.name,
    category: tpl.category || 'cards',
    tags: [...(tpl.tags || [])],
    templateId: tpl.id,
    version: 1,
    contentSource: { mode: 'independent', recordType: null, recordId: null },
    design,
    disclosure: {
      enabled: true,
      type: 'affiliate',
      placement: 'bottom',
      text: 'Contains commercial links',
      relSponsored: true,
      ...(tpl.disclosure || {}),
    },
    elements: hydrateElements(tpl.elements),
  };
}

export function getTemplateCounts(personalTemplates = []) {
  const counts = {
    all: BUILTIN_TEMPLATES.length + personalTemplates.length,
    featured: FLAGSHIP_TEMPLATES.length,
    personal: personalTemplates.length,
  };
  for (const cat of TEMPLATE_CATEGORIES) counts[cat.id] = 0;
  for (const st of DESIGN_COLLECTION_LIST) counts[`style:${st.id}`] = 0;
  for (const tpl of BUILTIN_TEMPLATES) {
    if (counts[tpl.category] !== undefined) counts[tpl.category]++;
    if (counts[`style:${tpl.styleId}`] !== undefined) counts[`style:${tpl.styleId}`]++;
  }
  return counts;
}

export function searchTemplates(allTemplates, { category = 'all', query = '', styleId = 'all', featuredOnly = false } = {}) {
  const q = String(query || '').trim().toLowerCase();
  return allTemplates.filter((tpl) => {
    if (featuredOnly && !tpl.featured) return false;
    if (category === 'personal' && !tpl.isPersonal) return false;
    if (category === 'featured' && !tpl.featured) return false;
    if (category !== 'all' && category !== 'personal' && category !== 'featured' && tpl.category !== category) return false;
    if (styleId !== 'all' && tpl.styleId !== styleId) return false;
    if (!q) return true;
    const styleLabel = DESIGN_COLLECTIONS[tpl.styleId]?.label || '';
    const hay = `${tpl.name} ${tpl.purpose || ''} ${tpl.category || ''} ${tpl.styleId || ''} ${styleLabel} ${(tpl.tags || []).join(' ')} ${tpl.id}`.toLowerCase();
    return hay.includes(q);
  });
}
