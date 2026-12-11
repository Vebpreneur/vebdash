/**
 * Revenue Studio — 20 Creative Design Collections & Isolated Component CSS Engine (v1.1.0)
 * Produces conflict-free scoped CSS for live preview, Component Studio, and all standalone exports.
 * Preserves full backwards compatibility with v1.0.0 saved style IDs.
 */

import { getBackgroundGraphicCss } from './artwork.v1.2.0.js';

export const DESIGN_COLLECTIONS = {
  'framer-inspired': {
    id: 'framer-inspired',
    label: 'Framer Inspired',
    tagline: 'Kinetic editorial cards, bold display scale, circular arrow triggers',
    appearance: 'light',
    background: '#FFFFFF',
    surface: '#F5F4F0',
    stageBg: '#F8F8F4',
    text: '#111114',
    muted: '#52525B',
    accent: '#111114',
    accentSecondary: '#DCFF55',
    accentText: '#FFFFFF',
    borderColor: '#E5E4DE',
    borderWidth: 1,
    borderRadius: 20,
    borderTreatment: 'solid',
    shadow: '0 10px 30px rgba(17, 17, 20, 0.05)',
    bgGraphic: 'none',
    hoverEffect: 'lift',
    headingFont: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
    bodyFont: "'DM Sans', system-ui, -apple-system, sans-serif",
    headingTracking: '-0.03em',
    padding: 28,
    gap: 18,
    buttonShape: 'pill',
    buttonRadius: 999,
  },
  'swiss-editorial': {
    id: 'swiss-editorial',
    label: 'Swiss Editorial',
    tagline: 'Stark typographic grid, hairline rules, Swiss vermilion focal point',
    appearance: 'light',
    background: '#FFFFFF',
    surface: '#F7F7F5',
    stageBg: '#EFEFEC',
    text: '#0A0A0A',
    muted: '#4A4A4A',
    accent: '#E63926',
    accentSecondary: '#0A0A0A',
    accentText: '#FFFFFF',
    borderColor: '#0A0A0A',
    borderWidth: 1,
    borderRadius: 0,
    borderTreatment: 'editorial-rules',
    shadow: 'none',
    bgGraphic: 'swiss-grid',
    hoverEffect: 'none',
    headingFont: "'Archivo', 'Plus Jakarta Sans', Helvetica, Arial, sans-serif",
    bodyFont: "'DM Sans', Helvetica, Arial, sans-serif",
    headingTracking: '-0.035em',
    padding: 30,
    gap: 18,
    buttonShape: 'sharp',
    buttonRadius: 0,
  },
  'bold-playful': {
    id: 'bold-playful',
    label: 'Bold & Playful',
    tagline: 'Acid lime, periwinkle, and coral surfaces with oversized display numbers',
    appearance: 'light',
    background: '#DCFF55',
    surface: '#F2FFAD',
    stageBg: '#F8F8F4',
    text: '#111111',
    muted: '#2D311B',
    accent: '#111111',
    accentSecondary: '#C6C1FF',
    accentText: '#FFFFFF',
    borderColor: 'rgba(17, 17, 17, 0.08)',
    borderWidth: 1,
    borderRadius: 22,
    borderTreatment: 'solid',
    shadow: '0 8px 24px rgba(17, 17, 17, 0.06)',
    bgGraphic: 'none',
    hoverEffect: 'lift',
    headingFont: "'Bricolage Grotesque', 'Plus Jakarta Sans', system-ui, sans-serif",
    bodyFont: "'DM Sans', system-ui, sans-serif",
    headingTracking: '-0.035em',
    padding: 28,
    gap: 16,
    buttonShape: 'pill',
    buttonRadius: 999,
  },
  'soft-minimalism': {
    id: 'soft-minimalism',
    label: 'Soft Minimalism',
    tagline: 'Warm alabaster surfaces, hushed stone ink, effortless breathing room',
    appearance: 'light',
    background: '#FAF9F6',
    surface: '#F1EFEA',
    stageBg: '#F4F2ED',
    text: '#1E1D1B',
    muted: '#6E6B64',
    accent: '#2B2A27',
    accentSecondary: '#D9D4C8',
    accentText: '#FAF9F6',
    borderColor: '#E8E5DD',
    borderWidth: 1,
    borderRadius: 18,
    borderTreatment: 'solid',
    shadow: '0 4px 20px rgba(30, 29, 27, 0.03)',
    bgGraphic: 'none',
    hoverEffect: 'none',
    headingFont: "'Plus Jakarta Sans', system-ui, sans-serif",
    bodyFont: "'DM Sans', system-ui, sans-serif",
    headingTracking: '-0.02em',
    padding: 34,
    gap: 18,
    buttonShape: 'pill',
    buttonRadius: 999,
  },
  'premium-technology': {
    id: 'premium-technology',
    label: 'Premium Technology',
    tagline: 'Deep obsidian canvas, radial top spotlight, precision crisp hairlines',
    appearance: 'dark',
    background: '#09090D',
    surface: '#13141B',
    stageBg: '#040406',
    text: '#F4F5F8',
    muted: '#9CA3AF',
    accent: '#FFFFFF',
    accentSecondary: '#6366F1',
    accentText: '#09090D',
    borderColor: '#242633',
    borderWidth: 1,
    borderRadius: 18,
    borderTreatment: 'glass-bevel',
    shadow: '0 18px 46px rgba(0, 0, 0, 0.45)',
    bgGraphic: 'radial-glow',
    hoverEffect: 'glow',
    headingFont: "'Plus Jakarta Sans', system-ui, sans-serif",
    bodyFont: "'DM Sans', system-ui, sans-serif",
    headingTracking: '-0.03em',
    padding: 30,
    gap: 18,
    buttonShape: 'rounded',
    buttonRadius: 10,
  },
  'neo-brutalism': {
    id: 'neo-brutalism',
    label: 'Neo-Brutalism',
    tagline: 'Ink-black structural strokes, hard offset shadows, fearless contrast',
    appearance: 'light',
    background: '#FFE55C',
    surface: '#FFFDF5',
    stageBg: '#F4F1E8',
    text: '#111111',
    muted: '#2E2B1E',
    accent: '#111111',
    accentSecondary: '#FF5A36',
    accentText: '#FFFFFF',
    borderColor: '#111111',
    borderWidth: 2,
    borderRadius: 10,
    borderTreatment: 'brutalist',
    shadow: '6px 6px 0px #111111',
    bgGraphic: 'dot-matrix',
    hoverEffect: 'lift',
    headingFont: "'Bricolage Grotesque', 'Archivo', system-ui, sans-serif",
    bodyFont: "'DM Sans', system-ui, sans-serif",
    headingTracking: '-0.03em',
    padding: 26,
    gap: 16,
    buttonShape: 'sharp',
    buttonRadius: 6,
  },
  'scandinavian': {
    id: 'scandinavian',
    label: 'Scandinavian',
    tagline: 'Birch paper, pine green focal accents, balanced Nordic calm',
    appearance: 'light',
    background: '#F9F8F4',
    surface: '#EFECE5',
    stageBg: '#F1EFE9',
    text: '#1B221E',
    muted: '#59635E',
    accent: '#1E4D3B',
    accentSecondary: '#D4A373',
    accentText: '#FFFFFF',
    borderColor: '#E1DDD3',
    borderWidth: 1,
    borderRadius: 12,
    borderTreatment: 'solid',
    shadow: 'none',
    bgGraphic: 'none',
    hoverEffect: 'none',
    headingFont: "'Plus Jakarta Sans', system-ui, sans-serif",
    bodyFont: "'DM Sans', system-ui, sans-serif",
    headingTracking: '-0.025em',
    padding: 30,
    gap: 18,
    buttonShape: 'rounded',
    buttonRadius: 8,
  },
  'luxury-editorial': {
    id: 'luxury-editorial',
    label: 'Luxury Editorial',
    tagline: 'High-contrast serif display, warm vellum paper, antique brass frames',
    appearance: 'light',
    background: '#FAF7F2',
    surface: '#F2ECE2',
    stageBg: '#EFEAE0',
    text: '#1A1715',
    muted: '#665D53',
    accent: '#1A1715',
    accentSecondary: '#9A7B4F',
    accentText: '#FAF7F2',
    borderColor: '#D4C7B4',
    borderWidth: 1,
    borderRadius: 2,
    borderTreatment: 'double',
    shadow: 'none',
    bgGraphic: 'none',
    hoverEffect: 'none',
    headingFont: "'Playfair Display', Georgia, Cambria, serif",
    bodyFont: "'DM Sans', system-ui, sans-serif",
    headingTracking: '-0.015em',
    padding: 34,
    gap: 18,
    buttonShape: 'sharp',
    buttonRadius: 2,
  },
  'modern-bento': {
    id: 'modern-bento',
    label: 'Modern Bento',
    tagline: 'Asymmetric architectural tiles, nested radius math, layered contrast',
    appearance: 'light',
    background: '#F2F3F5',
    surface: '#FFFFFF',
    stageBg: '#E9EBEE',
    text: '#111318',
    muted: '#5A6170',
    accent: '#111318',
    accentSecondary: '#4F46E5',
    accentText: '#FFFFFF',
    borderColor: '#E2E4E9',
    borderWidth: 1,
    borderRadius: 24,
    borderTreatment: 'solid',
    shadow: '0 8px 26px rgba(17, 19, 24, 0.04)',
    bgGraphic: 'none',
    hoverEffect: 'lift',
    headingFont: "'Plus Jakarta Sans', system-ui, sans-serif",
    bodyFont: "'DM Sans', system-ui, sans-serif",
    headingTracking: '-0.03em',
    padding: 22,
    gap: 14,
    buttonShape: 'pill',
    buttonRadius: 999,
  },
  'retro-contemporary': {
    id: 'retro-contemporary',
    label: 'Retro Contemporary',
    tagline: 'Warm risograph paper, cobalt blue, vermilion, monospace index tags',
    appearance: 'light',
    background: '#F4EFE6',
    surface: '#EAE2D3',
    stageBg: '#E7E0D2',
    text: '#161614',
    muted: '#524C42',
    accent: '#1F45FC',
    accentSecondary: '#E85D2A',
    accentText: '#FFFFFF',
    borderColor: '#161614',
    borderWidth: 1,
    borderRadius: 12,
    borderTreatment: 'solid',
    shadow: '4px 4px 0px rgba(22, 22, 20, 0.14)',
    bgGraphic: 'editorial-halftone',
    hoverEffect: 'lift',
    headingFont: "'Bricolage Grotesque', Georgia, sans-serif",
    bodyFont: "'DM Sans', system-ui, sans-serif",
    headingTracking: '-0.025em',
    padding: 28,
    gap: 16,
    buttonShape: 'pill',
    buttonRadius: 999,
  },
  'organic-creative': {
    id: 'organic-creative',
    label: 'Organic & Creative',
    tagline: 'Expressive botanical tones, sculptural SVG blobs, arch-masked visuals',
    appearance: 'light',
    background: '#EDE9FF',
    surface: '#FFFFFF',
    stageBg: '#F7F6FA',
    text: '#19142B',
    muted: '#52496E',
    accent: '#2D3FE0',
    accentSecondary: '#FF5A9D',
    accentText: '#FFFFFF',
    borderColor: 'rgba(45, 63, 224, 0.12)',
    borderWidth: 1,
    borderRadius: 24,
    borderTreatment: 'solid',
    shadow: '0 10px 28px rgba(45, 63, 224, 0.06)',
    bgGraphic: 'organic-mesh',
    hoverEffect: 'lift',
    headingFont: "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif",
    bodyFont: "'DM Sans', system-ui, sans-serif",
    headingTracking: '-0.03em',
    padding: 28,
    gap: 16,
    buttonShape: 'pill',
    buttonRadius: 999,
  },
  'premium-marketplace': {
    id: 'premium-marketplace',
    label: 'Premium Marketplace',
    tagline: 'Framer directory cards: warm stone tiles, vector logos, circular arrow CTAs',
    appearance: 'light',
    background: '#FFFFFF',
    surface: '#F4F3EF',
    stageBg: '#FFFFFF',
    text: '#141413',
    muted: '#5E5D59',
    accent: '#141413',
    accentSecondary: '#2563EB',
    accentText: '#FFFFFF',
    borderColor: '#E9E8E3',
    borderWidth: 1,
    borderRadius: 16,
    borderTreatment: 'solid',
    shadow: 'none',
    bgGraphic: 'none',
    hoverEffect: 'border-accent',
    headingFont: "'Plus Jakarta Sans', system-ui, sans-serif",
    bodyFont: "'DM Sans', system-ui, sans-serif",
    headingTracking: '-0.02em',
    padding: 24,
    gap: 14,
    buttonShape: 'circle-arrow',
    buttonRadius: 999,
  },
  'native-advertising': {
    id: 'native-advertising',
    label: 'Native Advertising',
    tagline: 'Publication-native editorial integration without disruptive banner chrome',
    appearance: 'light',
    background: '#FCFBF9',
    surface: '#F4F2EE',
    stageBg: '#FFFFFF',
    text: '#1D1B18',
    muted: '#5C5852',
    accent: '#1D1B18',
    accentSecondary: '#0F766E',
    accentText: '#FFFFFF',
    borderColor: '#E6E2DA',
    borderWidth: 1,
    borderRadius: 8,
    borderTreatment: 'editorial-rules',
    shadow: 'none',
    bgGraphic: 'none',
    hoverEffect: 'none',
    headingFont: "'Playfair Display', Georgia, serif",
    bodyFont: "'DM Sans', system-ui, sans-serif",
    headingTracking: '-0.015em',
    padding: 24,
    gap: 14,
    buttonShape: 'rounded',
    buttonRadius: 6,
  },
  'corporate-premium': {
    id: 'corporate-premium',
    label: 'Corporate Premium',
    tagline: 'Executive midnight navy, crisp white precision, tabular B2B authority',
    appearance: 'light',
    background: '#FFFFFF',
    surface: '#F5F7FA',
    stageBg: '#EEF2F6',
    text: '#0B1F3A',
    muted: '#475569',
    accent: '#0B1F3A',
    accentSecondary: '#1D4ED8',
    accentText: '#FFFFFF',
    borderColor: '#D6DEE8',
    borderWidth: 1,
    borderRadius: 8,
    borderTreatment: 'solid',
    shadow: '0 4px 18px rgba(11, 31, 58, 0.05)',
    bgGraphic: 'none',
    hoverEffect: 'border-accent',
    headingFont: "'Plus Jakarta Sans', system-ui, sans-serif",
    bodyFont: "'DM Sans', system-ui, sans-serif",
    headingTracking: '-0.025em',
    padding: 28,
    gap: 16,
    buttonShape: 'rounded',
    buttonRadius: 6,
  },
  'digital-magazine': {
    id: 'digital-magazine',
    label: 'Digital Magazine',
    tagline: 'Broadsheet masthead typography, double black rules, vermilion issue accents',
    appearance: 'light',
    background: '#FFFFFF',
    surface: '#F6F5F2',
    stageBg: '#F2F1ED',
    text: '#111111',
    muted: '#4D4D4D',
    accent: '#D92D20',
    accentSecondary: '#111111',
    accentText: '#FFFFFF',
    borderColor: '#111111',
    borderWidth: 1,
    borderRadius: 0,
    borderTreatment: 'editorial-rules',
    shadow: 'none',
    bgGraphic: 'none',
    hoverEffect: 'none',
    headingFont: "'Playfair Display', Georgia, serif",
    bodyFont: "'DM Sans', system-ui, sans-serif",
    headingTracking: '-0.02em',
    padding: 28,
    gap: 16,
    buttonShape: 'sharp',
    buttonRadius: 0,
  },
  'interactive-motion': {
    id: 'interactive-motion',
    label: 'Interactive Motion',
    tagline: 'Expandable card decks, smooth spring transitions, kinetic hover reveals',
    appearance: 'light',
    background: '#FFFFFF',
    surface: '#F6F6F3',
    stageBg: '#F4F4F0',
    text: '#111114',
    muted: '#52525B',
    accent: '#111114',
    accentSecondary: '#C6C1FF',
    accentText: '#FFFFFF',
    borderColor: '#E4E4E0',
    borderWidth: 1,
    borderRadius: 22,
    borderTreatment: 'solid',
    shadow: '0 12px 32px rgba(17, 17, 20, 0.06)',
    bgGraphic: 'none',
    hoverEffect: 'lift',
    headingFont: "'Plus Jakarta Sans', system-ui, sans-serif",
    bodyFont: "'DM Sans', system-ui, sans-serif",
    headingTracking: '-0.03em',
    padding: 24,
    gap: 16,
    buttonShape: 'pill',
    buttonRadius: 999,
  },
  'dark-luxury': {
    id: 'dark-luxury',
    label: 'Dark Luxury',
    tagline: 'Obsidian velvet, brushed champagne gold, serif editorial authority',
    appearance: 'dark',
    background: '#0D0C0B',
    surface: '#171512',
    stageBg: '#070606',
    text: '#F5F1E8',
    muted: '#B0A696',
    accent: '#D4B475',
    accentSecondary: '#8A6F3E',
    accentText: '#0D0C0B',
    borderColor: '#2E2820',
    borderWidth: 1,
    borderRadius: 4,
    borderTreatment: 'double',
    shadow: '0 18px 44px rgba(0, 0, 0, 0.5)',
    bgGraphic: 'spotlight-top',
    hoverEffect: 'glow',
    headingFont: "'Playfair Display', Georgia, serif",
    bodyFont: "'DM Sans', system-ui, sans-serif",
    headingTracking: '-0.01em',
    padding: 34,
    gap: 18,
    buttonShape: 'sharp',
    buttonRadius: 3,
  },
  'product-showcase': {
    id: 'product-showcase',
    label: 'Product Showcase',
    tagline: 'Gallery studio plinth backdrop, crisp object framing, clear specification bar',
    appearance: 'light',
    background: '#F4F4F5',
    surface: '#FFFFFF',
    stageBg: '#E8E8EC',
    text: '#09090B',
    muted: '#52525B',
    accent: '#09090B',
    accentSecondary: '#16A34A',
    accentText: '#FFFFFF',
    borderColor: '#E4E4E7',
    borderWidth: 1,
    borderRadius: 20,
    borderTreatment: 'solid',
    shadow: '0 10px 30px rgba(9, 9, 11, 0.05)',
    bgGraphic: 'none',
    hoverEffect: 'lift',
    headingFont: "'Plus Jakarta Sans', system-ui, sans-serif",
    bodyFont: "'DM Sans', system-ui, sans-serif",
    headingTracking: '-0.03em',
    padding: 26,
    gap: 16,
    buttonShape: 'pill',
    buttonRadius: 999,
  },
  'monochrome': {
    id: 'monochrome',
    label: 'Monochrome',
    tagline: 'Pure black and white architectural contrast with giant scale drama',
    appearance: 'dark',
    background: '#0A0A0A',
    surface: '#161616',
    stageBg: '#000000',
    text: '#FFFFFF',
    muted: '#A3A3A3',
    accent: '#FFFFFF',
    accentSecondary: '#404040',
    accentText: '#0A0A0A',
    borderColor: '#2A2A2A',
    borderWidth: 1,
    borderRadius: 8,
    borderTreatment: 'solid',
    shadow: 'none',
    bgGraphic: 'concentric-arcs',
    hoverEffect: 'border-accent',
    headingFont: "'Archivo', 'Plus Jakarta Sans', sans-serif",
    bodyFont: "'DM Sans', system-ui, sans-serif",
    headingTracking: '-0.035em',
    padding: 30,
    gap: 16,
    buttonShape: 'sharp',
    buttonRadius: 4,
  },
  'futuristic': {
    id: 'futuristic',
    label: 'Futuristic',
    tagline: 'Deep orbital slate, technical coordinate grid, luminous cyan data accents',
    appearance: 'dark',
    background: '#060A14',
    surface: '#0F172A',
    stageBg: '#03060C',
    text: '#F1F5F9',
    muted: '#94A3B8',
    accent: '#38BDF8',
    accentSecondary: '#818CF8',
    accentText: '#031321',
    borderColor: '#1E293B',
    borderWidth: 1,
    borderRadius: 14,
    borderTreatment: 'glass-bevel',
    shadow: '0 16px 40px rgba(2, 6, 23, 0.55)',
    bgGraphic: 'swiss-grid',
    hoverEffect: 'glow',
    headingFont: "'Archivo', 'Plus Jakarta Sans', sans-serif",
    bodyFont: "'DM Sans', system-ui, sans-serif",
    headingTracking: '-0.025em',
    padding: 28,
    gap: 16,
    buttonShape: 'rounded',
    buttonRadius: 8,
  },
};

// Backwards-compatible mapping for any v1.0.0 saved components using legacy style IDs
const LEGACY_STYLE_MAP = {
  'minimalist': 'soft-minimalism',
  'premium-saas': 'framer-inspired',
  'corporate': 'corporate-premium',
  'editorial': 'luxury-editorial',
  'magazine': 'digital-magazine',
  'ecommerce': 'product-showcase',
  'marketplace': 'premium-marketplace',
  'glass': 'premium-technology',
  'bold-advertising': 'bold-playful',
  'modern-dark': 'premium-technology',
  'clean-light': 'framer-inspired',
  'compact': 'soft-minimalism',
  'neutral': 'native-advertising',
  'luxury': 'dark-luxury',
  'custom': 'framer-inspired',
};

export const VISUAL_STYLES = DESIGN_COLLECTIONS;

export function resolveStylePreset(styleId = 'framer-inspired') {
  if (DESIGN_COLLECTIONS[styleId]) return DESIGN_COLLECTIONS[styleId];
  const mapped = LEGACY_STYLE_MAP[styleId];
  if (mapped && DESIGN_COLLECTIONS[mapped]) return DESIGN_COLLECTIONS[mapped];
  return DESIGN_COLLECTIONS['framer-inspired'];
}

export function getVisualStyleList() {
  return Object.values(DESIGN_COLLECTIONS);
}

export function defaultDesignForStyle(styleId = 'framer-inspired') {
  const s = resolveStylePreset(styleId);
  return {
    styleId: styleId === 'custom' ? 'custom' : s.id,
    appearance: s.appearance,
    background: s.background,
    gradient: s.gradient || '',
    backgroundImage: '',
    surface: s.surface,
    stageBg: s.stageBg || '#F8F8F4',
    text: s.text,
    muted: s.muted,
    accent: s.accent,
    accentSecondary: s.accentSecondary || s.accent,
    accentText: s.accentText,
    borderColor: s.borderColor,
    borderWidth: s.borderWidth,
    borderRadius: s.borderRadius,
    borderTreatment: s.borderTreatment || 'solid',
    shadow: s.shadow,
    bgGraphic: s.bgGraphic || 'none',
    hoverEffect: s.hoverEffect || 'none',
    headingFont: s.headingFont,
    bodyFont: s.bodyFont,
    headingTracking: s.headingTracking || '-0.025em',
    baseFontSize: 15,
    headingWeight: 700,
    padding: s.padding,
    gap: s.gap,
    align: 'left',
    layout: 'stack', // stack | horizontal | grid | split | asymmetric-left | asymmetric-right | bento | ticket | editorial-bar
    columns: 1,
    maxWidth: 920,
    minHeight: 0,
    buttonStyle: 'solid', // solid | outline | soft
    buttonShape: s.buttonShape || 'rounded',
    buttonRadius: s.buttonRadius ?? 10,
  };
}

/**
 * Generates clean, completely isolated CSS scoped strictly to `.{scope}`.
 * Exported components retain every visual detail, hover state, mask, ticket notch,
 * bento composition, and interactive accordion/carousel state outside Revenue Studio.
 */
export function buildComponentCss(component, scope = 'rsx-c') {
  const d = { ...defaultDesignForStyle(component?.design?.styleId), ...(component?.design || {}) };
  const isDark = d.appearance === 'dark';
  const inkTint = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(17,17,20,0.055)';
  const accentTint = isDark ? 'rgba(99,102,241,0.22)' : 'rgba(58,76,255,0.12)';
  const bgGraphicCss = d.bgGraphic && d.bgGraphic !== 'none'
    ? getBackgroundGraphicCss(d.bgGraphic, inkTint, accentTint)
    : '';

  const bgPos = d.backgroundPosition || 'center';
  const bgFit = d.backgroundFit || 'cover';
  const overlayAlpha = Number(d.backgroundOverlay) || 0;
  const overlayLayer = overlayAlpha > 0
    ? `linear-gradient(rgba(0,0,0,${Math.min(0.85, overlayAlpha)}), rgba(0,0,0,${Math.min(0.85, overlayAlpha)})), `
    : '';
  const bgValue = d.backgroundImage
    ? `${overlayLayer}url("${String(d.backgroundImage).replace(/"/g, '')}") ${bgPos}/${bgFit} no-repeat, ${d.background}`
    : (d.gradient || d.background);

  const maxW = Number(d.maxWidth) > 0 ? `${Number(d.maxWidth)}px` : '100%';
  const minH = Number(d.minHeight) > 0 ? `${Number(d.minHeight)}px` : 'auto';
  const alignItems = d.align === 'center' ? 'center' : d.align === 'right' ? 'flex-end' : 'stretch';
  const textAlign = d.align || 'left';

  const btnBg = d.buttonStyle === 'outline' ? 'transparent' : d.buttonStyle === 'soft' ? d.surface : d.accent;
  const btnColor = d.buttonStyle === 'outline' ? d.accent : d.buttonStyle === 'soft' ? d.text : d.accentText;
  const btnBorder = d.buttonStyle === 'outline'
    ? `1.5px solid ${d.accent}`
    : d.borderTreatment === 'brutalist'
      ? `2px solid #111111`
      : `1px solid ${d.buttonStyle === 'soft' ? d.borderColor : 'transparent'}`;
  const btnRadius = d.buttonShape === 'pill' ? 999 : d.buttonShape === 'sharp' ? 2 : (d.buttonRadius ?? 10);

  let borderCss = `border: ${d.borderWidth}px solid ${d.borderColor};`;
  let extraRootCss = '';
  if (d.borderTreatment === 'brutalist') {
    borderCss = `border: 2.5px solid #111111;`;
    extraRootCss = `box-shadow: ${d.shadow || '6px 6px 0px #111111'};`;
  } else if (d.borderTreatment === 'double') {
    borderCss = `border: 1px solid ${d.borderColor}; outline: 1px solid ${d.borderColor}; outline-offset: -7px;`;
  } else if (d.borderTreatment === 'editorial-rules') {
    borderCss = `border: 0; border-top: 2px solid ${d.borderColor}; border-bottom: 1px solid ${d.borderColor};`;
  } else if (d.borderTreatment === 'glass-bevel') {
    borderCss = `border: 1px solid ${d.borderColor}; box-shadow: inset 0 1px 0 rgba(255,255,255,0.09), ${d.shadow || '0 14px 36px rgba(0,0,0,0.35)'};`;
  } else if (d.borderTreatment === 'none') {
    borderCss = `border: 0;`;
  }

  let hoverCss = '';
  if (d.hoverEffect === 'lift') {
    hoverCss = `.${scope}:hover { transform: translateY(-2px); }`;
  } else if (d.hoverEffect === 'glow') {
    hoverCss = `.${scope}:hover { border-color: ${d.accentSecondary || d.accent}; }`;
  } else if (d.hoverEffect === 'border-accent') {
    hoverCss = `.${scope}:hover { border-color: ${d.accent}; }`;
  }

  let layoutCss = `display:flex;flex-direction:column;gap:${d.gap}px;align-items:${alignItems};`;
  if (d.layout === 'horizontal') {
    layoutCss = `display:flex;flex-direction:row;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:${d.gap}px;`;
  } else if (d.layout === 'split') {
    layoutCss = `display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:${Math.max(18, d.gap)}px;align-items:center;`;
  } else if (d.layout === 'asymmetric-left') {
    layoutCss = `display:grid;grid-template-columns:minmax(0,1.42fr) minmax(0,1fr);gap:${Math.max(18, d.gap)}px;align-items:center;`;
  } else if (d.layout === 'asymmetric-right') {
    layoutCss = `display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.42fr);gap:${Math.max(18, d.gap)}px;align-items:center;`;
  } else if (d.layout === 'bento') {
    layoutCss = `display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:${d.gap}px;align-items:stretch;`;
  } else if (d.layout === 'grid') {
    const cols = Math.max(1, Math.min(4, Number(d.columns) || 2));
    layoutCss = `display:grid;grid-template-columns:repeat(${cols},minmax(0,1fr));gap:${d.gap}px;align-items:stretch;`;
  }

  const innerRadius = Math.max(4, Math.min(20, (Number(d.borderRadius) || 12) - 6));

  return `
.${scope} {
  box-sizing: border-box;
  width: 100%;
  max-width: ${maxW};
  min-height: ${minH};
  margin: 0 auto;
  padding: ${d.padding}px;
  background: ${bgValue};
  ${bgGraphicCss}
  color: ${d.text};
  ${borderCss}
  border-radius: ${d.borderRadius}px;
  box-shadow: ${d.shadow || 'none'};
  ${extraRootCss}
  font-family: ${d.bodyFont};
  font-size: ${d.baseFontSize}px;
  line-height: 1.55;
  text-align: ${textAlign};
  position: relative;
  overflow: hidden;
  transition: transform 220ms cubic-bezier(0.16, 1, 0.3, 1), border-color 220ms ease, box-shadow 220ms ease;
  -webkit-font-smoothing: antialiased;
}
${hoverCss}
.${scope} *, .${scope} *::before, .${scope} *::after {
  box-sizing: border-box;
}
.${scope}-body {
  ${layoutCss}
  position: relative;
  z-index: 1;
}
.${scope}-el {
  min-width: 0;
  max-width: 100%;
}
.${scope}-kicker-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
}
.${scope}-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: ${d.muted};
}
.${scope}-badge.is-mono {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 11px;
  letter-spacing: 0.04em;
}
.${scope}-badge.is-editorial {
  border-bottom: 1px solid ${d.borderColor};
  padding-bottom: 6px;
  width: 100%;
  justify-content: space-between;
}
.${scope}-arrow-glyph {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  opacity: 0.72;
  transition: transform 180ms cubic-bezier(0.16, 1, 0.3, 1);
}
.${scope}:hover .${scope}-arrow-glyph {
  transform: translate(2px, -2px);
}
.${scope}-heading {
  margin: 0;
  font-family: ${d.headingFont};
  font-weight: ${d.headingWeight};
  color: ${d.text};
  line-height: 1.12;
  letter-spacing: ${d.headingTracking || '-0.025em'};
  text-wrap: balance;
}
.${scope}-desc, .${scope}-richtext {
  margin: 0;
  color: ${d.muted};
  font-size: ${d.baseFontSize}px;
  line-height: 1.6;
}
.${scope}-richtext p { margin: 0 0 8px 0; }
.${scope}-richtext p:last-child { margin-bottom: 0; }

/* Oversized Editorial Metric / Date Lockup (Ref 1 & Ref 2) */
.${scope}-stat {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
}
.${scope}-stat-figure-row {
  display: inline-flex;
  align-items: flex-start;
  gap: 6px;
  line-height: 0.94;
}
.${scope}-stat-val {
  font-family: ${d.headingFont};
  font-weight: 800;
  letter-spacing: -0.045em;
  color: ${d.text};
  font-variant-numeric: tabular-nums;
}
.${scope}-stat-unit-vert {
  writing-mode: vertical-rl;
  text-orientation: mixed;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  padding-top: 6px;
  color: ${d.text};
  opacity: 0.85;
}
.${scope}-stat-unit-inline {
  font-size: 0.42em;
  font-weight: 700;
  opacity: 0.8;
  margin-left: 4px;
}
.${scope}-stat-label {
  font-family: ${d.headingFont};
  font-size: 1.12em;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: ${d.text};
}
.${scope}-stat-caption {
  font-size: 0.88em;
  color: ${d.muted};
  line-height: 1.45;
  max-width: 38ch;
}

/* Ticket Perforation Divider with Semicircular Side Cutout Notches (Ref 2) */
.${scope}-perforation {
  position: relative;
  width: calc(100% + ${d.padding * 2}px);
  margin: 6px -${d.padding}px;
  height: 22px;
  display: flex;
  align-items: center;
}
.${scope}-perforation-line {
  width: 100%;
  border-top: 1.5px dashed ${isDark ? 'rgba(255,255,255,0.24)' : 'rgba(17,17,17,0.22)'};
  margin: 0 18px;
}
.${scope}-perforation::before, .${scope}-perforation::after {
  content: '';
  position: absolute;
  top: 50%;
  width: 18px;
  height: 18px;
  border-radius: 999px;
  background: var(--rs-stage-bg, ${d.stageBg || '#F8F8F4'});
  transform: translateY(-50%);
}
.${scope}-perforation::before { left: -9px; }
.${scope}-perforation::after { right: -9px; }

/* Artwork & Graphic Masking */
.${scope}-artwork {
  width: 100%;
  overflow: hidden;
  border-radius: ${innerRadius}px;
  position: relative;
}
.${scope}-artwork.mask-arch { border-radius: 999px 999px 14px 14px; }
.${scope}-artwork.mask-pill { border-radius: 999px; }
.${scope}-artwork.mask-circle { border-radius: 50%; aspect-ratio: 1 / 1 !important; }
.${scope}-artwork.mask-diagonal { clip-path: polygon(0 0, 100% 0, 100% 88%, 0 100%); border-radius: ${innerRadius}px; }
.${scope}-artwork.mask-none { border-radius: 0; }

/* Prices */
.${scope}-price-row {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 8px;
  font-variant-numeric: tabular-nums;
  justify-content: ${d.align === 'center' ? 'center' : d.align === 'right' ? 'flex-end' : 'flex-start'};
}
.${scope}-price-current {
  font-family: ${d.headingFont};
  font-size: 1.75em;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: ${d.text};
}
.${scope}-price-prev {
  font-size: 0.92em;
  color: ${d.muted};
  text-decoration: line-through;
}
.${scope}-price-interval { font-size: 0.85em; color: ${d.muted}; }
.${scope}-price-discount {
  font-size: 0.8em;
  font-weight: 700;
  color: ${d.accentSecondary || d.accent};
}

/* Creative Buttons & Circular Arrow Triggers */
.${scope}-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 11px 22px;
  border-radius: ${btnRadius}px;
  background: ${btnBg};
  color: ${btnColor};
  border: ${btnBorder};
  font-family: inherit;
  font-size: 0.92em;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  white-space: nowrap;
  transition: transform 160ms cubic-bezier(0.16, 1, 0.3, 1), opacity 160ms ease, background-color 160ms ease;
}
.${scope}-btn:hover { opacity: 0.92; transform: translateY(-1px); }
.${scope}-btn.is-full { width: 100%; justify-content: space-between; }
.${scope}-btn.is-pill { border-radius: 999px; }
.${scope}-btn.is-sharp { border-radius: 2px; }
.${scope}-btn-secondary {
  background: ${d.surface};
  color: ${d.text};
  border: 1px solid ${d.borderColor};
}
.${scope}-btn-dark-pill {
  background: #141414;
  color: #FFFFFF;
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 999px;
}
.${scope}-btn-circle {
  width: 38px;
  height: 38px;
  padding: 0;
  border-radius: 999px;
  background: #141414;
  color: #FFFFFF;
  border: 0;
}
.${scope}-link {
  color: ${d.accent};
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 4px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

/* Images & Logos */
.${scope}-img-wrap {
  width: 100%;
  overflow: hidden;
  border-radius: ${innerRadius}px;
  background: ${d.surface};
  border: 1px solid ${d.borderColor};
  position: relative;
}
.${scope}-img-wrap.mask-arch { border-radius: 999px 999px 14px 14px; }
.${scope}-img-wrap.mask-pill { border-radius: 999px; }
.${scope}-img-wrap.mask-circle { border-radius: 50%; aspect-ratio: 1 / 1 !important; }
.${scope}-img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.${scope}-logo {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-family: ${d.headingFont};
  font-weight: 700;
  font-size: 1.02em;
  letter-spacing: -0.02em;
  color: ${d.text};
}
.${scope}-logo img { height: 32px; width: auto; object-fit: contain; border-radius: 6px; }
.${scope}-logo-tag { font-weight: 400; font-size: 0.82em; color: ${d.muted}; }

/* Rating, Lists, Pros/Cons, Tables */
.${scope}-rating {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.9em;
  font-variant-numeric: tabular-nums;
  color: ${d.text};
}
.${scope}-rating-source { font-size: 0.82em; color: ${d.muted}; }
.${scope}-list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
  text-align: left;
}
.${scope}-list li {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  color: ${d.text};
  font-size: 0.92em;
}
.${scope}-proscons {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  width: 100%;
  text-align: left;
}
.${scope}-pc-col {
  padding: 16px;
  background: ${d.surface};
  border: 1px solid ${d.borderColor};
  border-radius: ${innerRadius}px;
}
.${scope}-pc-title {
  margin: 0 0 10px 0;
  font-family: ${d.headingFont};
  font-size: 0.9em;
  font-weight: 700;
  color: ${d.text};
}
.${scope}-divider {
  width: 100%;
  height: 1px;
  background: ${d.borderColor};
  border: 0;
  margin: 4px 0;
}
.${scope}-table-wrap { width: 100%; overflow-x: auto; }
.${scope}-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9em;
  font-variant-numeric: tabular-nums;
  text-align: left;
}
.${scope}-table th, .${scope}-table td {
  padding: 12px 14px;
  border-bottom: 1px solid ${d.borderColor};
}
.${scope}-table th {
  font-family: ${d.headingFont};
  font-weight: 700;
  background: ${d.surface};
  color: ${d.text};
}
.${scope}-table td.is-highlight, .${scope}-table th.is-highlight {
  background: ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(17,17,20,0.045)'};
  font-weight: 600;
}

/* Interactive Expandable Card Deck (Ref 1 Metric Accordion, Ref 2 Ticket Trio, Ref 4 Illustrated Trio) */
.${scope}-deck {
  display: flex;
  gap: 12px;
  width: 100%;
  align-items: stretch;
}
.${scope}-deck-card {
  flex: 1 1 0%;
  min-width: 0;
  border-radius: 20px;
  padding: 22px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 16px;
  position: relative;
  overflow: hidden;
  cursor: pointer;
  transition: flex-grow 320ms cubic-bezier(0.16, 1, 0.3, 1), transform 220ms cubic-bezier(0.16, 1, 0.3, 1);
  text-align: left;
}
.${scope}-deck.is-expandable .${scope}-deck-card.is-expanded {
  flex: 2.15 1 0%;
}
.${scope}-deck-card:hover {
  transform: translateY(-2px);
}
.${scope}-deck-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  opacity: 0.82;
}
.${scope}-deck-dot {
  width: 7px;
  height: 7px;
  border-radius: 999px;
  flex-shrink: 0;
}
.${scope}-deck-stat-row {
  display: flex;
  align-items: flex-start;
  gap: 5px;
  line-height: 0.92;
  margin-top: 8px;
}
.${scope}-deck-stat {
  font-family: ${d.headingFont};
  font-size: 46px;
  font-weight: 800;
  letter-spacing: -0.045em;
  font-variant-numeric: tabular-nums;
}
.${scope}-deck-card.is-expanded .${scope}-deck-stat {
  font-size: 56px;
}
.${scope}-deck-month {
  writing-mode: vertical-rl;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.1em;
  padding-top: 4px;
}
.${scope}-deck-title {
  margin: 6px 0 0 0;
  font-family: ${d.headingFont};
  font-size: 20px;
  font-weight: 800;
  line-height: 1.12;
  letter-spacing: -0.03em;
}
.${scope}-deck-card.is-ticket .${scope}-deck-title {
  font-size: 25px;
  text-transform: uppercase;
  letter-spacing: -0.03em;
}
.${scope}-deck-sub {
  margin: 4px 0 0 0;
  font-size: 12.5px;
  opacity: 0.72;
}
.${scope}-deck-art {
  width: 100%;
  aspect-ratio: 4 / 3;
  margin: 4px 0;
  border-radius: 14px;
  overflow: hidden;
}
.${scope}-deck-perf {
  position: relative;
  height: 18px;
  margin: 4px -22px;
  display: flex;
  align-items: center;
}
.${scope}-deck-perf-line {
  width: 100%;
  border-top: 1.5px dashed rgba(17, 17, 17, 0.22);
  margin: 0 14px;
}
.${scope}-deck-perf::before, .${scope}-deck-perf::after {
  content: '';
  position: absolute;
  top: 50%;
  width: 14px;
  height: 14px;
  border-radius: 999px;
  background: ${d.background};
  transform: translateY(-50%);
}
.${scope}-deck-perf::before { left: -7px; }
.${scope}-deck-perf::after { right: -7px; }
.${scope}-deck-detail {
  font-size: 13px;
  line-height: 1.48;
  opacity: 0.82;
}
.${scope}-deck.is-expandable .${scope}-deck-card:not(.is-expanded) .${scope}-deck-only-expanded {
  display: none;
}
.${scope}-deck-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  margin-top: auto;
}
.${scope}-deck-ticket-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  opacity: 0.65;
  padding-top: 4px;
}

/* Framer Marketplace Resource Directory Grid (Ref 3) */
.${scope}-res-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
}
.${scope}-res-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 14px;
  width: 100%;
  text-align: left;
}
.${scope}-res-card {
  background: ${d.surface};
  border: 1px solid ${d.borderColor};
  border-radius: 16px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  transition: transform 180ms cubic-bezier(0.16, 1, 0.3, 1), border-color 180ms ease;
}
.${scope}-res-card:hover {
  transform: translateY(-2px);
  border-color: ${d.accent};
}
.${scope}-res-cat {
  font-size: 12px;
  font-weight: 500;
  color: ${d.muted};
}
.${scope}-res-title {
  margin: 0;
  font-family: ${d.headingFont};
  font-size: 17px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: ${d.text};
}
.${scope}-res-desc {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.5;
  color: ${d.muted};
}
.${scope}-res-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: auto;
  padding-top: 8px;
}
.${scope}-res-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.${scope}-res-tag {
  padding: 3px 8px;
  font-size: 11px;
  font-weight: 500;
  color: ${d.muted};
  background: ${d.background};
  border: 1px solid ${d.borderColor};
  border-radius: 5px;
}

/* Asymmetric Modern Bento Grid */
.${scope}-bento {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 12px;
  width: 100%;
  text-align: left;
}
.${scope}-bento-tile {
  border-radius: 18px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  position: relative;
  overflow: hidden;
  border: 1px solid ${d.borderColor};
  transition: transform 180ms cubic-bezier(0.16, 1, 0.3, 1);
}
.${scope}-bento-tile:hover { transform: translateY(-2px); }

/* Interactive Carousel */
.${scope}-carousel {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.${scope}-carousel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.${scope}-carousel-track {
  display: flex;
  gap: 14px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scroll-behavior: smooth;
  padding-bottom: 6px;
  scrollbar-width: thin;
}
.${scope}-carousel-slide {
  flex: 0 0 260px;
  scroll-snap-align: start;
  background: ${d.surface};
  border: 1px solid ${d.borderColor};
  border-radius: ${innerRadius}px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  text-align: left;
}
.${scope}-carousel-nav {
  display: inline-flex;
  gap: 6px;
}
.${scope}-carousel-btn {
  width: 34px;
  height: 34px;
  border-radius: 999px;
  border: 1px solid ${d.borderColor};
  background: ${d.background};
  color: ${d.text};
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
}

/* Interactive Accordion */
.${scope}-accordion {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  text-align: left;
}
.${scope}-acc-item {
  border: 1px solid ${d.borderColor};
  border-radius: ${innerRadius}px;
  background: ${d.surface};
  overflow: hidden;
}
.${scope}-acc-trigger {
  width: 100%;
  padding: 14px 16px;
  border: 0;
  background: transparent;
  color: ${d.text};
  font-family: ${d.headingFont};
  font-size: 0.96em;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  cursor: pointer;
  text-align: left;
}
.${scope}-acc-panel {
  padding: 0 16px 14px 16px;
  font-size: 0.9em;
  color: ${d.muted};
  line-height: 1.55;
  display: none;
}
.${scope}-acc-item.is-open .${scope}-acc-panel { display: block; }

/* Collections, Forms, Interactive Widgets */
.${scope}-collection {
  display: grid;
  gap: 14px;
  width: 100%;
  text-align: left;
}
.${scope}-col-item {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px;
  background: ${d.surface};
  border: 1px solid ${d.borderColor};
  border-radius: ${innerRadius}px;
  transition: transform 180ms ease;
}
.${scope}-col-item:hover { transform: translateY(-2px); }
.${scope}-col-item-title {
  margin: 0;
  font-family: ${d.headingFont};
  font-weight: 700;
  font-size: 1.02em;
  color: ${d.text};
}
.${scope}-col-item-desc { margin: 0; font-size: 0.88em; color: ${d.muted}; line-height: 1.5; }
.${scope}-form { display: flex; flex-direction: column; gap: 10px; width: 100%; text-align: left; }
.${scope}-input, .${scope}-select {
  width: 100%;
  padding: 10px 13px;
  border: 1px solid ${d.borderColor};
  border-radius: ${Math.max(4, Math.min(12, btnRadius))}px;
  background: ${d.background};
  color: ${d.text};
  font-family: inherit;
  font-size: 0.92em;
}
.${scope}-widget {
  width: 100%;
  padding: 18px;
  background: ${d.surface};
  border: 1px solid ${d.borderColor};
  border-radius: ${innerRadius}px;
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.${scope}-widget-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 12px; }
.${scope}-widget-field { display: flex; flex-direction: column; gap: 5px; font-size: 0.84em; font-weight: 500; color: ${d.muted}; }
.${scope}-widget-result {
  padding: 14px 16px;
  background: ${d.background};
  border: 1px solid ${d.borderColor};
  border-radius: ${Math.max(6, innerRadius - 2)}px;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  font-variant-numeric: tabular-nums;
}
.${scope}-widget-val {
  font-family: ${d.headingFont};
  font-size: 1.5em;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: ${d.text};
}
.${scope}-disclosure {
  font-size: 11.5px;
  color: ${d.muted};
  line-height: 1.4;
  padding-top: 10px;
  border-top: 1px solid ${d.borderColor};
  margin-top: 10px;
  text-align: left;
  position: relative;
  z-index: 1;
}
.${scope}-disclosure.is-top {
  border-top: 0;
  border-bottom: 1px solid ${d.borderColor};
  padding-top: 0;
  padding-bottom: 8px;
  margin-top: 0;
  margin-bottom: 12px;
}
.${scope}-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
}
.${scope}-group.is-row {
  flex-direction: row;
  flex-wrap: wrap;
  align-items: center;
}
.${scope}-group.is-between {
  flex-direction: row;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
}
.${scope}-video {
  position: relative;
  border-radius: ${innerRadius}px;
  overflow: hidden;
  border: 1px solid ${d.borderColor};
  background: ${d.surface};
  padding: 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  text-decoration: none;
  color: ${d.text};
}

@media (max-width: 720px) {
  .${scope} { padding: ${Math.max(16, Math.round(d.padding * 0.72))}px; }
  .${scope}-body { grid-template-columns: 1fr !important; flex-direction: column !important; align-items: stretch !important; }
  .${scope}-proscons { grid-template-columns: 1fr; }
  .${scope}-deck { flex-direction: column; }
  .${scope}-deck.is-expandable .${scope}-deck-card.is-expanded { flex: 1 1 auto; }
  .${scope}-bento { grid-template-columns: 1fr !important; }
  .${scope}-bento-tile { grid-column: span 1 !important; }
}
`.trim();
}
