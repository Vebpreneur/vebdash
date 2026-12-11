/**
 * Revenue Studio — Universal Component Element Definitions & Content Binding (v1.1.0)
 */

import { deepClone, uid } from '../core/utils.v1.2.0.js';
import { defaultDesignForStyle } from './styles.v1.2.0.js';

export const ELEMENT_TYPES = [
  { type: 'badge', label: 'Kicker / Index', group: 'Text' },
  { type: 'heading', label: 'Heading', group: 'Text' },
  { type: 'description', label: 'Description', group: 'Text' },
  { type: 'richtext', label: 'Rich Text', group: 'Text' },
  { type: 'statDisplay', label: 'Hero Metric / Date', group: 'Text' },
  { type: 'artwork', label: 'Vector Illustration', group: 'Media' },
  { type: 'image', label: 'Image / Framed Visual', group: 'Media' },
  { type: 'logo', label: 'Brand Logo', group: 'Media' },
  { type: 'icon', label: 'Icon Highlight', group: 'Media' },
  { type: 'videoThumb', label: 'Video Preview', group: 'Media' },
  { type: 'price', label: 'Price & Discount', group: 'Commercial' },
  { type: 'rating', label: 'Rating (Sourced)', group: 'Commercial' },
  { type: 'button', label: 'CTA Button', group: 'Actions' },
  { type: 'link', label: 'Text Link', group: 'Actions' },
  { type: 'expandDeck', label: 'Expandable Card Deck', group: 'Interactive' },
  { type: 'resourceGrid', label: 'Resource Directory', group: 'Structured' },
  { type: 'bentoGrid', label: 'Bento Grid', group: 'Structured' },
  { type: 'carousel', label: 'Product Carousel', group: 'Interactive' },
  { type: 'accordion', label: 'Expandable Details', group: 'Interactive' },
  { type: 'features', label: 'Feature List', group: 'Structured' },
  { type: 'proscons', label: 'Pros & Cons', group: 'Structured' },
  { type: 'list', label: 'Resource List', group: 'Structured' },
  { type: 'table', label: 'Comparison Table', group: 'Structured' },
  { type: 'collection', label: 'Product Collection', group: 'Structured' },
  { type: 'form', label: 'Lead / Newsletter Form', group: 'Interactive' },
  { type: 'interactive', label: 'Calculator / Quiz', group: 'Interactive' },
  { type: 'group', label: 'Nested Group', group: 'Layout' },
  { type: 'perforation', label: 'Ticket Perforation', group: 'Layout' },
  { type: 'divider', label: 'Divider', group: 'Layout' },
  { type: 'disclosure', label: 'Disclosure Label', group: 'Compliance' },
];

export function createElement(type, overrides = {}) {
  const base = {
    id: uid('el'),
    type,
    visible: true,
    props: {},
    linkBinding: null,
    children: type === 'group' ? [] : undefined,
  };

  switch (type) {
    case 'badge':
      base.props = { text: '01 / FEATURED SELECTION', style: 'kicker', showArrow: false };
      break;
    case 'heading':
      base.props = { text: 'Flexible Commercial Offer Title', level: 'h3', size: 28 };
      break;
    case 'description':
      base.props = { text: 'Describe the core value proposition, audience fit, and key reason to act.' };
      break;
    case 'richtext':
      base.props = { paragraphs: ['Add structured editorial commentary, usage notes, or commercial context here.', 'Each line renders as a clean paragraph with safe text escaping.'] };
      break;
    case 'statDisplay':
      base.props = {
        value: '24/7',
        unit: '',
        verticalUnit: false,
        label: 'Modular studio workflows.',
        caption: 'Editable demonstration figure — replace with your verified benchmark, date, or offer metric.',
        size: 54,
      };
      break;
    case 'artwork':
      base.props = {
        artworkKey: 'organic-cobalt-star',
        aspectRatio: '16/10',
        mask: 'rounded', // none | rounded | arch | pill | circle | diagonal
        primaryColor: '',
        secondaryColor: '',
        bgColor: '',
        caption: '',
      };
      break;
    case 'image':
      base.props = {
        src: '',
        artworkKey: 'studio-laptop-analytics',
        alt: 'Commercial product showcase',
        aspectRatio: '16/10',
        mask: 'rounded',
        caption: '',
        mediaId: '',
      };
      break;
    case 'logo':
      base.props = { name: 'Kova Studio', logoKey: 'kova', src: '', tagline: 'Demo Partner' };
      break;
    case 'icon':
      base.props = { iconName: 'star', label: 'Key Highlight' };
      break;
    case 'videoThumb':
      base.props = { title: 'Product Walkthrough Video', duration: '02:45', url: 'https://example.com/video', thumbnailUrl: '' };
      break;
    case 'price':
      base.props = { amount: '', previousAmount: '', currency: 'USD', interval: '/month', discountLabel: '' };
      break;
    case 'rating':
      base.props = { score: '', maxScore: '5', source: 'Editorial evaluation (enter verified score)' };
      break;
    case 'button':
      base.props = {
        label: 'Explore Offer',
        url: 'https://example.com',
        variant: 'primary', // primary | secondary | dark-pill | circle
        arrow: 'up-right', // none | right | up-right
        fullWidth: false,
        openNewTab: true,
        relSponsored: true,
      };
      break;
    case 'link':
      base.props = { label: 'Read full specification', url: 'https://example.com', openNewTab: true, relSponsored: true };
      break;
    case 'expandDeck':
      base.props = {
        variant: 'metric-accordion', // metric-accordion | ticket-pass | illustrated-trio
        expandable: true,
        activeIndex: 0,
        cards: [
          {
            kicker: '01 / WORKFLOW',
            stat: '3×',
            unit: '',
            title: 'Faster publishing cycles.',
            subtitle: 'Demo benchmark — edit to match your offer',
            detail: 'Standardize commercial cards once and deploy them across articles, landing pages, and newsletters.',
            artworkKey: '',
            bg: '#DCFF55',
            text: '#111111',
            dotColor: '#3A4CFF',
            ctaLabel: 'Explore Workflow',
            url: 'https://example.com',
            footerLeft: 'DEMO CARD',
            footerRight: '01 / 03',
          },
          {
            kicker: '02 / DESIGN',
            stat: '20',
            unit: '',
            title: 'Distinct visual languages.',
            subtitle: 'Editorial to Neo-Brutalist',
            detail: 'Switch between Swiss Editorial, Framer Inspired, Dark Luxury, and Soft Minimalism in one click.',
            artworkKey: '',
            bg: '#C6C1FF',
            text: '#111111',
            dotColor: '#FF5A9D',
            ctaLabel: 'Inspect Styles',
            url: 'https://example.com',
            footerLeft: 'DEMO CARD',
            footerRight: '02 / 03',
          },
          {
            kicker: '03 / EXPORT',
            stat: '100%',
            unit: '',
            title: 'Zero host dependencies.',
            subtitle: 'HTML, React, Web Component',
            detail: 'Every exported component carries isolated scoped CSS and optional vanilla interactivity.',
            artworkKey: '',
            bg: '#FFB6A3',
            text: '#111111',
            dotColor: '#2D3FE0',
            ctaLabel: 'Review Formats',
            url: 'https://example.com',
            footerLeft: 'DEMO CARD',
            footerRight: '03 / 03',
          },
        ],
      };
      break;
    case 'resourceGrid':
      base.props = {
        showFilter: false,
        columns: 3,
        items: [
          { category: 'Development', logoKey: 'codalab', title: 'CodaLab IDE', description: 'Demo entry: AI-assisted code workspace with inline diff review and terminal automation.', tags: ['Code', 'Editor'], url: 'https://example.com' },
          { category: 'Design', logoKey: 'forma', title: 'Forma Systems', description: 'Demo entry: Sketch component systems, responsive prototypes, and multi-brand design tokens.', tags: ['Interface', 'Systems'], url: 'https://example.com' },
          { category: 'Productivity', logoKey: 'verve', title: 'Verve Automate', description: 'Demo entry: Connect CRM, billing, and publishing workflows with auditable triggers.', tags: ['Automation', 'Ops'], url: 'https://example.com' },
        ],
      };
      break;
    case 'bentoGrid':
      base.props = {
        tiles: [
          { span: 4, bg: '#111114', text: '#FFFFFF', kicker: '01 / FLAGSHIP PICK', title: 'Norr Cloud Compute', description: 'Demo showcase: Predictable European cloud hosting engineered for low-latency publishing.', artworkKey: 'studio-cloud-nodes', ctaLabel: 'Explore Plan', url: 'https://example.com' },
          { span: 2, bg: '#DCFF55', text: '#111111', kicker: '02 / OFFER', stat: '14 d', title: 'Evaluation Trial', description: 'Enter verified trial duration and billing terms.', ctaLabel: 'View Terms', url: 'https://example.com' },
          { span: 2, bg: '#F4F3EF', text: '#111114', kicker: '03 / INTEGRATIONS', title: 'API & Webhooks', description: 'Connects cleanly to modern JAMstack and CMS stacks.', url: 'https://example.com' },
          { span: 4, bg: '#FFFFFF', text: '#111114', kicker: '04 / DIRECTORY', title: 'Compare Verified Tiers Side-by-Side', description: 'Transparent breakdown of bandwidth, SLA commitments, and team seats before signing up.', ctaLabel: 'Compare Tiers', url: 'https://example.com' },
        ],
      };
      break;
    case 'carousel':
      base.props = {
        title: 'Curated Studio Picks (Demo)',
        items: [
          { kicker: 'Hardware', title: 'Takt Monitor One', description: 'Demo product: Closed-back reference studio headphones with aluminum yoke.', price: 'Enter price', artworkKey: 'studio-audio-hardware', ctaLabel: 'Inspect Specs', url: 'https://example.com' },
          { kicker: 'Software', title: 'Velo Telemetry', description: 'Demo product: Privacy-first product analytics built for independent publishers.', price: 'Enter price', artworkKey: 'studio-laptop-analytics', ctaLabel: 'View Product', url: 'https://example.com' },
          { kicker: 'Design', title: 'Linen Grid Monograph', description: 'Demo product: 320-page hardcover reference on editorial typography systems.', price: 'Enter price', artworkKey: 'studio-book-editorial', ctaLabel: 'Preview Book', url: 'https://example.com' },
          { kicker: 'Fintech', title: 'Mirox Treasury Card', description: 'Demo product: Multi-currency corporate expense controls for distributed teams.', price: 'Enter price', artworkKey: 'studio-credit-card', ctaLabel: 'Review Terms', url: 'https://example.com' },
        ],
      };
      break;
    case 'accordion':
      base.props = {
        items: [
          { title: 'What is included in this partner offer?', body: 'Outline exact plan inclusions, setup support, and billing cycle terms clearly for readers.', open: true },
          { title: 'Eligibility and regional availability', body: 'Specify whether the offer applies to new accounts, specific regions, or annual billing commitments.', open: false },
          { title: 'Commercial disclosure & editorial independence', body: 'Explain transparently how affiliate or sponsorship relationships are handled on your site.', open: false },
        ],
      };
      break;
    case 'features':
      base.props = { items: ['Clear primary benefit or capability', 'Transparent pricing or trial terms', 'Adaptable to any website layout'] };
      break;
    case 'proscons':
      base.props = {
        prosTitle: 'Strengths',
        consTitle: 'Considerations',
        pros: ['Straightforward onboarding', 'Predictable pricing structure'],
        cons: ['Requires manual setup for custom workflows'],
      };
      break;
    case 'list':
      base.props = {
        title: 'Recommended Resources',
        items: [
          { label: 'Primary Solution Guide', meta: 'Resource', url: 'https://example.com' },
          { label: 'Alternative Option Overview', meta: 'Comparison', url: 'https://example.com' },
        ],
      };
      break;
    case 'table':
      base.props = {
        columns: ['Feature', 'Option A', 'Option B'],
        highlightCol: 1,
        rows: [
          ['Core Capability', 'Included', 'Included'],
          ['Team Collaboration', 'Unlimited seats', 'Up to 5 seats'],
          ['Support Level', 'Priority email', 'Standard email'],
        ],
      };
      break;
    case 'collection':
      base.props = {
        columns: 2,
        items: [
          { title: 'Kova Workspace', description: 'Demo item: Modular visual toolkit for commercial content teams.', price: '', artworkKey: 'studio-modular-blocks', ctaLabel: 'Explore', url: 'https://example.com' },
          { title: 'Norr Hosting', description: 'Demo item: Fast European cloud infrastructure with simple pricing.', price: '', artworkKey: 'studio-cloud-nodes', ctaLabel: 'Explore', url: 'https://example.com' },
        ],
      };
      break;
    case 'form':
      base.props = {
        title: 'Get notified about new offers',
        fields: [
          { name: 'email', label: 'Work Email', type: 'email', placeholder: 'you@company.com', required: true },
        ],
        submitLabel: 'Subscribe',
        actionUrl: '',
        privacyNote: 'No spam. Configure your own form endpoint URL before publishing.',
      };
      break;
    case 'interactive':
      base.props = {
        widgetType: 'cost-calculator',
        title: 'Monthly Cost Estimator',
        currency: 'USD',
        inputs: [
          { key: 'units', label: 'Seats / Units', min: 1, max: 200, step: 1, value: 10 },
          { key: 'unitPrice', label: 'Price per unit', min: 0, max: 500, step: 1, value: 19 },
          { key: 'discountPct', label: 'Annual discount (%)', min: 0, max: 60, step: 5, value: 15 },
        ],
        ctaLabel: 'Compare Plans',
        ctaUrl: 'https://example.com',
      };
      break;
    case 'group':
      base.props = { direction: 'row', gap: 12, span: 1, bg: '', padding: 0, radius: 0 };
      base.children = [];
      break;
    case 'perforation':
      base.props = { label: '' };
      break;
    case 'divider':
      base.props = { spacing: 8 };
      break;
    case 'disclosure':
      base.props = { type: 'affiliate', text: 'Affiliate disclosure: We may earn a commission if you purchase through links in this component.' };
      break;
    default:
      base.props = { text: '' };
  }

  return {
    ...base,
    ...overrides,
    props: { ...base.props, ...(overrides.props || {}) },
    children: overrides.children !== undefined ? overrides.children : base.children,
  };
}

export function createBlankComponent(overrides = {}) {
  return {
    id: overrides.id || uid('cmp'),
    name: overrides.name || 'Untitled Commercial Component',
    category: overrides.category || 'cards',
    tags: overrides.tags || [],
    templateId: overrides.templateId || null,
    version: overrides.version || 1,
    contentSource: overrides.contentSource || { mode: 'independent', recordType: null, recordId: null },
    design: { ...defaultDesignForStyle(overrides.styleId || 'framer-inspired'), ...(overrides.design || {}) },
    disclosure: {
      enabled: true,
      type: 'affiliate',
      placement: 'bottom',
      text: 'Contains commercial links',
      relSponsored: true,
      ...(overrides.disclosure || {}),
    },
    elements: overrides.elements || [
      createElement('badge', { props: { text: '01 / FEATURED SELECTION', style: 'kicker', showArrow: true } }),
      createElement('heading', { props: { text: 'Your Commercial Headline', level: 'h3', size: 28 } }),
      createElement('description', { props: { text: 'Add a concise summary of the product, service, or partner offer.' } }),
      createElement('button', { props: { label: 'Explore Offer', url: 'https://example.com', variant: 'primary', arrow: 'up-right', openNewTab: true, relSponsored: true } }),
    ],
  };
}

export function applyProductToComponent(component, product, mode = 'linked') {
  const next = deepClone(component);
  next.contentSource = { mode, recordType: 'product', recordId: product.id };
  const walk = (list) => {
    for (const el of list) {
      if (el.type === 'heading') el.props.text = product.name || el.props.text;
      if (el.type === 'description') el.props.text = product.description || el.props.text;
      if (el.type === 'badge' && product.category) el.props.text = product.category;
      if (el.type === 'logo' && product.provider) {
        el.props.name = product.provider;
        if (product.logoUrl) el.props.src = product.logoUrl;
      }
      if (el.type === 'image' && product.imageUrl) {
        el.props.src = product.imageUrl;
        el.props.alt = product.name || el.props.alt;
      }
      if (el.type === 'price') {
        el.props.amount = product.price ?? '';
        el.props.previousAmount = product.previousPrice ?? '';
        el.props.currency = product.currency || 'USD';
        el.props.interval = product.billingInterval || '';
        el.props.discountLabel = product.discount || '';
      }
      if (el.type === 'rating' && product.rating) {
        el.props.score = product.rating;
        el.props.source = product.ratingSource || '';
      }
      if (el.type === 'features' && Array.isArray(product.features) && product.features.length) {
        el.props.items = [...product.features];
      }
      if (el.type === 'button' || el.type === 'link') {
        if (product.ctaLabel) el.props.label = product.ctaLabel;
        if (product.destinationUrl) el.props.url = product.destinationUrl;
        if (product.linkId) el.linkBinding = { linkId: product.linkId, mode };
      }
      if (Array.isArray(el.children)) walk(el.children);
    }
  };
  walk(next.elements);
  if (product.disclosureRequirement) {
    next.disclosure.enabled = true;
    next.disclosure.text = product.disclosureRequirement;
  }
  return next;
}

export function applyCollectionToComponent(component, collection, productsList, mode = 'linked') {
  const next = deepClone(component);
  next.contentSource = { mode, recordType: 'collection', recordId: collection.id };
  const items = (collection.itemIds || [])
    .map((id) => productsList.find((p) => p.id === id))
    .filter(Boolean);
  if (!items.length) return next;

  const walk = (list) => {
    for (const el of list) {
      if (el.type === 'collection' || el.type === 'carousel') {
        el.props.items = items.map((p) => ({
          kicker: p.category || '',
          title: p.name,
          description: p.description || '',
          price: p.price ? `${p.price} ${p.currency || ''}${p.billingInterval ? ` ${p.billingInterval}` : ''}`.trim() : '',
          ctaLabel: p.ctaLabel || 'Explore',
          url: p.destinationUrl || 'https://example.com',
          imageUrl: p.imageUrl || '',
        }));
      }
      if (el.type === 'resourceGrid') {
        el.props.items = items.map((p) => ({
          category: p.category || 'Resource',
          logoKey: 'forma',
          title: p.name,
          description: p.description || '',
          tags: Array.isArray(p.tags) && p.tags.length ? p.tags.slice(0, 2) : [p.provider || 'Partner'],
          url: p.destinationUrl || 'https://example.com',
        }));
      }
      if (el.type === 'table') {
        el.props.columns = ['Attribute', ...items.slice(0, 4).map((p) => p.name)];
        el.props.rows = [
          ['Category', ...items.slice(0, 4).map((p) => p.category || '—')],
          ['Price', ...items.slice(0, 4).map((p) => (p.price ? `${p.price} ${p.currency || ''}` : '—'))],
          ['Billing', ...items.slice(0, 4).map((p) => p.billingInterval || '—')],
          ['Availability', ...items.slice(0, 4).map((p) => p.availability || '—')],
        ];
      }
      if (el.type === 'list') {
        el.props.title = collection.name || el.props.title;
        el.props.items = items.map((p) => ({
          label: p.name,
          meta: p.category || p.provider || '',
          url: p.destinationUrl || 'https://example.com',
        }));
      }
      if (Array.isArray(el.children)) walk(el.children);
    }
  };
  walk(next.elements);
  return next;
}

export function applyBrandPresetToComponent(component, preset) {
  const next = deepClone(component);
  if (!preset) return next;
  next.design = {
    ...next.design,
    styleId: 'custom',
    background: preset.colors?.background || next.design.background,
    surface: preset.colors?.surface || next.design.surface,
    text: preset.colors?.text || next.design.text,
    muted: preset.colors?.muted || next.design.muted,
    accent: preset.colors?.accent || next.design.accent,
    accentText: preset.colors?.accentText || next.design.accentText,
    borderColor: preset.colors?.border || next.design.borderColor,
    headingFont: preset.typography?.headingFont || next.design.headingFont,
    bodyFont: preset.typography?.bodyFont || next.design.bodyFont,
    baseFontSize: preset.typography?.baseSize || next.design.baseFontSize,
    headingWeight: preset.typography?.headingWeight || next.design.headingWeight,
    borderWidth: preset.borderStyle?.width ?? next.design.borderWidth,
    borderRadius: preset.borderStyle?.radius ?? next.design.borderRadius,
    padding: preset.spacing?.padding ?? next.design.padding,
    gap: preset.spacing?.gap ?? next.design.gap,
    buttonRadius: preset.buttonStyle?.radius ?? next.design.buttonRadius,
    buttonStyle: preset.buttonStyle?.variant || next.design.buttonStyle,
    gradient: '',
  };
  if (preset.disclosureText) {
    next.disclosure.text = preset.disclosureText;
  }
  if (preset.ctaPreferences) {
    const walk = (list) => {
      for (const el of list) {
        if (el.type === 'button') {
          el.props.openNewTab = Boolean(preset.ctaPreferences.openNewTab);
          el.props.relSponsored = Boolean(preset.ctaPreferences.relSponsored);
        }
        if (el.type === 'logo' && preset.logoUrl) {
          el.props.src = preset.logoUrl;
        }
        if (Array.isArray(el.children)) walk(el.children);
      }
    };
    walk(next.elements);
  }
  return next;
}
