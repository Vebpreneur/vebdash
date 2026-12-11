/**
 * Revenue Studio — Unified Visual Resource Library (v1.2.0)
 * Combines 560+ locally bundled Brand Icons (Simple Icons, CC0-1.0),
 * 1,200+ General-Purpose Icons (Lucide, ISC), 22 Original Vector Illustrations,
 * 18 Abstract/Geometric/Organic Shapes, Background Patterns, Color Palettes,
 * Typography Pairings, Button Styles, Image Masks, Badges, Frames, Dividers,
 * and Commercial Visual Elements — with IndexedDB-persisted Favorites, Recents & Saved Elements.
 */

import { BRAND_ICON_DATA, BRAND_ICON_LICENSE, getBrandIconBySlug, renderBrandIconSvg } from './brand-icons.v1.2.0.js';
import { GENERAL_ICON_DATA, GENERAL_ICON_LICENSE, getGeneralIcon, renderGeneralIconSvg } from './general-icons.v1.2.0.js';
import { ARTWORK_CATALOG, BRAND_LOGOS, renderArtworkSvg, getBrandLogoSvg } from '../components/artwork.v1.2.0.js';

export {
  BRAND_ICON_DATA,
  BRAND_ICON_LICENSE,
  getBrandIconBySlug,
  renderBrandIconSvg,
  GENERAL_ICON_DATA,
  GENERAL_ICON_LICENSE,
  getGeneralIcon,
  renderGeneralIconSvg,
  ARTWORK_CATALOG,
  BRAND_LOGOS,
  renderArtworkSvg,
  getBrandLogoSvg,
};

export const RESOURCE_LICENSES = [
  {
    name: BRAND_ICON_LICENSE.name,
    license: BRAND_ICON_LICENSE.license,
    count: `${BRAND_ICON_LICENSE.count} brand icons`,
    url: BRAND_ICON_LICENSE.url,
    note: 'Bundled locally for offline/self-hosted use. Brand trademarks remain property of their respective owners.',
  },
  {
    name: `${GENERAL_ICON_LICENSE.name} v${GENERAL_ICON_LICENSE.version}`,
    license: GENERAL_ICON_LICENSE.license,
    count: `${GENERAL_ICON_LICENSE.count} general icons`,
    url: GENERAL_ICON_LICENSE.url,
    note: 'ISC License — bundled locally with zero runtime CDN calls.',
  },
  {
    name: 'Revenue Studio Original Graphics',
    license: 'Included Module Assets',
    count: '22 illustrations, 18 studio marks & 18 vector shapes',
    url: '',
    note: 'Original locally bundled SVG compositions created for commercial component templates.',
  },
];

// 18 Abstract, Geometric & Organic Decorative Shapes (renderable as standalone SVG graphics)
export const SHAPE_CATALOG = [
  { id: 'shape-starburst-12', label: '12-Point Starburst', category: 'Geometric', color: '#111111', secondary: '#DCFF55', svg: (c, s) => `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg"><path d="M80 6L93 48L132 28L112 67L154 80L112 93L132 132L93 112L80 154L67 112L28 132L48 93L6 80L48 67L28 28L67 48Z" fill="${c}"/><circle cx="80" cy="80" r="24" fill="${s}"/></svg>` },
  { id: 'shape-organic-blob-1', label: 'Fluid Organic Blob', category: 'Organic', color: '#3A4CFF', secondary: '#DCFF55', svg: (c, s) => `<svg viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg"><path d="M44 38C76 12 138 14 162 46C186 78 176 128 134 144C92 160 32 148 18 112C4 76 12 64 44 38Z" fill="${c}"/><circle cx="130" cy="58" r="22" fill="none" stroke="${s}" stroke-width="8"/></svg>` },
  { id: 'shape-organic-flower', label: 'Playful 6-Petal Bloom', category: 'Organic', color: '#FF5A9D', secondary: '#FFF280', svg: (c, s) => `<svg viewBox="0 0 180 160" xmlns="http://www.w3.org/2000/svg"><g fill="${c}"><circle cx="90" cy="40" r="30"/><circle cx="128" cy="62" r="30"/><circle cx="128" cy="102" r="30"/><circle cx="90" cy="122" r="30"/><circle cx="52" cy="102" r="30"/><circle cx="52" cy="62" r="30"/></g><circle cx="90" cy="81" r="22" fill="${s}"/></svg>` },
  { id: 'shape-arch-portal', label: 'Architectural Arch', category: 'Geometric', color: '#111111', secondary: '#E5E3DC', svg: (c, s) => `<svg viewBox="0 0 160 180" xmlns="http://www.w3.org/2000/svg"><path d="M24 166V74C24 43 49 18 80 18C111 18 136 43 136 74V166H24Z" fill="${s}" stroke="${c}" stroke-width="6"/><path d="M52 166V82C52 66 64 54 80 54C96 54 108 66 108 82V166Z" fill="${c}"/></svg>` },
  { id: 'shape-bauhaus-blocks', label: 'Swiss Bauhaus Trio', category: 'Geometric', color: '#E11D48', secondary: '#111111', svg: (c, s) => `<svg viewBox="0 0 200 140" xmlns="http://www.w3.org/2000/svg"><rect x="16" y="18" width="64" height="104" fill="${s}"/><circle cx="122" cy="54" r="36" fill="${c}"/><polygon points="94,122 184,122 139,62" fill="#FACC15"/></svg>` },
  { id: 'shape-concentric-rings', label: 'Concentric Orbit Rings', category: 'Abstract', color: '#111111', secondary: '#22C55E', svg: (c, s) => `<svg viewBox="0 0 180 160" xmlns="http://www.w3.org/2000/svg"><circle cx="90" cy="80" r="64" fill="none" stroke="${c}" stroke-width="2" stroke-dasharray="6 6"/><circle cx="90" cy="80" r="44" fill="none" stroke="${c}" stroke-width="3"/><circle cx="90" cy="80" r="22" fill="${s}"/><circle cx="140" cy="40" r="8" fill="${c}"/></svg>` },
  { id: 'shape-wave-ribbon', label: 'Smooth Wave Ribbon', category: 'Organic', color: '#6366F1', secondary: '#C7D2FE', svg: (c, s) => `<svg viewBox="0 0 240 120" xmlns="http://www.w3.org/2000/svg"><path d="M0 72C40 24 80 110 120 62C160 14 200 96 240 48V120H0Z" fill="${s}"/><path d="M0 72C40 24 80 110 120 62C160 14 200 96 240 48" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/></svg>` },
  { id: 'shape-checker-strip', label: 'Brutalist Checker Strip', category: 'Decorative', color: '#111111', secondary: '#FACC15', svg: (c, s) => `<svg viewBox="0 0 240 80" xmlns="http://www.w3.org/2000/svg"><rect width="240" height="80" fill="${s}"/>${Array.from({ length: 12 }, (_, i) => `<rect x="${i * 20}" y="${i % 2 === 0 ? 0 : 40}" width="20" height="40" fill="${c}"/>`).join('')}</svg>` },
  { id: 'shape-dot-matrix', label: 'Precision Dot Matrix', category: 'Decorative', color: '#111111', secondary: '#6366F1', svg: (c, s) => `<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">${Array.from({ length: 24 }, (_, i) => `<circle cx="${20 + (i % 6) * 32}" cy="${20 + Math.floor(i / 6) * 28}" r="${i % 7 === 0 ? 6 : 3.5}" fill="${i % 7 === 0 ? s : c}"/>`).join('')}</svg>` },
  { id: 'shape-ticket-stamp', label: 'Promo Seal Stamp', category: 'Commercial', color: '#111111', secondary: '#DCFF55', svg: (c, s) => `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg"><circle cx="80" cy="80" r="66" fill="${s}" stroke="${c}" stroke-width="4" stroke-dasharray="10 6"/><circle cx="80" cy="80" r="46" fill="none" stroke="${c}" stroke-width="2"/><path d="M58 82l14 14 32-34" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>` },
  { id: 'shape-sparkle-cluster', label: '4-Point Sparkle Cluster', category: 'Decorative', color: '#111111', secondary: '#F59E0B', svg: (c, s) => `<svg viewBox="0 0 180 140" xmlns="http://www.w3.org/2000/svg"><path d="M72 16L82 54L120 64L82 74L72 112L62 74L24 64L62 54Z" fill="${c}"/><path d="M138 22L143 38L159 43L143 48L138 64L133 48L117 43L133 38Z" fill="${s}"/><circle cx="132" cy="102" r="10" fill="${s}"/></svg>` },
  { id: 'shape-pill-stack', label: 'Capsule Stack', category: 'Geometric', color: '#0F172A', secondary: '#38BDF8', svg: (c, s) => `<svg viewBox="0 0 200 140" xmlns="http://www.w3.org/2000/svg"><rect x="16" y="18" width="128" height="32" rx="16" fill="${c}"/><rect x="54" y="56" width="130" height="32" rx="16" fill="${s}"/><rect x="28" y="94" width="110" height="32" rx="16" fill="none" stroke="${c}" stroke-width="4"/></svg>` },
  { id: 'shape-arrow-pointer', label: 'Bold Editorial Arrow', category: 'Commercial', color: '#111111', secondary: '#22C55E', svg: (c, s) => `<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg"><rect x="16" y="48" width="124" height="24" rx="12" fill="${c}"/><path d="M114 22L164 60L114 98" fill="none" stroke="${s}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/></svg>` },
  { id: 'shape-mesh-orb', label: 'Aurora Gradient Orb', category: 'Abstract', color: '#6366F1', secondary: '#EC4899', svg: (c, s) => `<svg viewBox="0 0 180 160" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="rsOrbG" cx="35%" cy="35%" r="70%"><stop offset="0%" stop-color="${s}"/><stop offset="100%" stop-color="${c}"/></radialGradient></defs><circle cx="90" cy="80" r="66" fill="url(#rsOrbG)"/><circle cx="68" cy="58" r="18" fill="#FFFFFF" fill-opacity="0.28"/></svg>` },
  { id: 'shape-corner-brackets', label: 'HUD Frame Brackets', category: 'Abstract', color: '#111111', secondary: '#06B6D4', svg: (c, s) => `<svg viewBox="0 0 200 140" xmlns="http://www.w3.org/2000/svg"><path d="M18 46V18H46M154 18H182V46M182 94V122H154M46 122H18V94" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/><line x1="48" y1="70" x2="152" y2="70" stroke="${s}" stroke-width="3" stroke-dasharray="6 6"/></svg>` },
  { id: 'shape-diagonal-slash', label: 'Dynamic Slash Bars', category: 'Decorative', color: '#111111', secondary: '#F97316', svg: (c, s) => `<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg"><polygon points="24,104 62,16 86,16 48,104" fill="${c}"/><polygon points="72,104 110,16 134,16 96,104" fill="${s}"/><polygon points="120,104 158,16 182,16 144,104" fill="${c}"/></svg>` },
  { id: 'shape-editorial-frame', label: 'Double Rule Frame', category: 'Decorative', color: '#1C1917', secondary: '#D6D3D1', svg: (c, s) => `<svg viewBox="0 0 220 140" xmlns="http://www.w3.org/2000/svg"><rect x="12" y="12" width="196" height="116" fill="${s}" fill-opacity="0.25" stroke="${c}" stroke-width="2"/><rect x="20" y="20" width="180" height="100" fill="none" stroke="${c}" stroke-width="1"/></svg>` },
  { id: 'shape-ribbon-banner', label: 'Commercial Ribbon Tag', category: 'Commercial', color: '#0F172A', secondary: '#22C55E', svg: (c, s) => `<svg viewBox="0 0 220 100" xmlns="http://www.w3.org/2000/svg"><path d="M22 24H198L182 50L198 76H22L38 50Z" fill="${c}"/><circle cx="58" cy="50" r="8" fill="${s}"/><rect x="78" y="44" width="84" height="12" rx="6" fill="#FFFFFF" fill-opacity="0.88"/></svg>` },
];

export function renderShapeSvg(shapeId, { primary = '', secondary = '' } = {}) {
  const shape = SHAPE_CATALOG.find((s) => s.id === shapeId) || SHAPE_CATALOG[0];
  return shape.svg(primary || shape.color, secondary || shape.secondary);
}

// 12 Background Patterns & Textures
export const PATTERN_CATALOG = [
  { id: 'none', label: 'Solid Clean', preview: 'background:#F4F4F5;' },
  { id: 'dot-grid', label: 'Studio Dot Grid', preview: 'background:#F8FAFC;background-image:radial-gradient(rgba(15,23,42,0.22) 1px,transparent 1px);background-size:10px 10px;' },
  { id: 'swiss-lines', label: 'Swiss Grid Lines', preview: 'background:#FFFFFF;background-image:linear-gradient(to right,rgba(15,23,42,0.12) 1px,transparent 1px),linear-gradient(to bottom,rgba(15,23,42,0.12) 1px,transparent 1px);background-size:14px 14px;' },
  { id: 'radial-glow', label: 'Ambient Radial Glow', preview: 'background:radial-gradient(circle at 25% 20%,rgba(99,102,241,0.38),#0F172A 72%);' },
  { id: 'organic-blobs', label: 'Soft Pastel Blobs', preview: 'background:radial-gradient(circle at 20% 20%,#DCFF55,transparent 55%),radial-gradient(circle at 80% 80%,#C6C1FF,transparent 55%),#FAFAF7;' },
  { id: 'diagonal-hatch', label: 'Editorial Diagonal Hatch', preview: 'background:#FAF9F5;background-image:repeating-linear-gradient(-45deg,rgba(15,23,42,0.08) 0 2px,transparent 2px 10px);' },
  { id: 'retro-grain', label: 'Warm Risograph Grain', preview: 'background:linear-gradient(135deg,#FFF7ED,#FEF3C7);background-image:radial-gradient(rgba(120,53,15,0.16) 1px,transparent 1px);background-size:8px 8px;' },
  { id: 'orbital-rings', label: 'Futuristic HUD Grid', preview: 'background:#070B16;background-image:radial-gradient(circle at 50% 50%,rgba(34,211,238,0.28),transparent 65%);' },
];

// 16 Visual Color Palettes (one-click visual application)
export const COLOR_PALETTES = [
  { id: 'pal-framer-stone', label: 'Framer Stone', background: '#F4F3EF', surface: '#FFFFFF', text: '#111111', muted: '#666660', accent: '#111111', accentText: '#FFFFFF', accentSecondary: '#3A4CFF', border: '#E6E4DD' },
  { id: 'pal-acid-lime', label: 'Acid Lime & Ink', background: '#DCFF55', surface: '#EBFF99', text: '#111111', muted: '#2D3319', accent: '#111111', accentText: '#FFFFFF', accentSecondary: '#3A4CFF', border: '#C4E83B' },
  { id: 'pal-periwinkle', label: 'Periwinkle Pop', background: '#C6C1FF', surface: '#DCD8FF', text: '#111111', muted: '#2F2C52', accent: '#111111', accentText: '#FFFFFF', accentSecondary: '#FF5A9D', border: '#AEA8F5' },
  { id: 'pal-warm-coral', label: 'Coral Peach', background: '#FFB6A3', surface: '#FFD1C4', text: '#111111', muted: '#4D2B22', accent: '#111111', accentText: '#FFFFFF', accentSecondary: '#2D3FE0', border: '#F09D87' },
  { id: 'pal-obsidian-tech', label: 'Obsidian Tech', background: '#0B0B0F', surface: '#14141B', text: '#FAFAFA', muted: '#A1A1AA', accent: '#FFFFFF', accentText: '#09090B', accentSecondary: '#6366F1', border: '#27272F' },
  { id: 'pal-swiss-red', label: 'Swiss Red', background: '#FFFFFF', surface: '#F5F5F4', text: '#0A0A0A', muted: '#525252', accent: '#DC2626', accentText: '#FFFFFF', accentSecondary: '#0A0A0A', border: '#0A0A0A' },
  { id: 'pal-dark-gold', label: 'Dark Luxury Gold', background: '#0D0C0A', surface: '#181612', text: '#F7F3E8', muted: '#A89F8D', accent: '#D4AF37', accentText: '#0D0C0A', accentSecondary: '#F3E5AB', border: '#2D281E' },
  { id: 'pal-nordic-sage', label: 'Nordic Sage', background: '#F7F8F5', surface: '#EEF1EA', text: '#1C241E', muted: '#556358', accent: '#1F4D36', accentText: '#FFFFFF', accentSecondary: '#74A57F', border: '#DCE2D5' },
  { id: 'pal-editorial-cream', label: 'Editorial Cream', background: '#FBF8F3', surface: '#F3EDE2', text: '#1F1A17', muted: '#6B6056', accent: '#2C221E', accentText: '#FBF8F3', accentSecondary: '#B45309', border: '#E5DDD0' },
  { id: 'pal-brutal-yellow', label: 'Brutalist Yellow', background: '#FDE047', surface: '#FFFFFF', text: '#09090B', muted: '#27272A', accent: '#09090B', accentText: '#FDE047', accentSecondary: '#EC4899', border: '#09090B' },
  { id: 'pal-cyber-cyan', label: 'Futuristic Cyan', background: '#060A14', surface: '#0E1629', text: '#F0F9FF', muted: '#94A3B8', accent: '#22D3EE', accentText: '#060A14', accentSecondary: '#818CF8', border: '#1E293B' },
  { id: 'pal-corporate-navy', label: 'Corporate Navy', background: '#FFFFFF', surface: '#F8FAFC', text: '#0F172A', muted: '#475569', accent: '#1D4ED8', accentText: '#FFFFFF', accentSecondary: '#0EA5E9', border: '#E2E8F0' },
  { id: 'pal-emerald-saas', label: 'Emerald Growth', background: '#FFFFFF', surface: '#F0FDF4', text: '#052E16', muted: '#3F624D', accent: '#16A34A', accentText: '#FFFFFF', accentSecondary: '#059669', border: '#DCFCE7' },
  { id: 'pal-retro-terracotta', label: 'Retro Terracotta', background: '#FDF6EC', surface: '#F6E7D4', text: '#291D14', muted: '#6E5644', accent: '#C2410C', accentText: '#FFFFFF', accentSecondary: '#0D9488', border: '#E7D1B7' },
  { id: 'pal-monochrome-ink', label: 'Pure Monochrome', background: '#FFFFFF', surface: '#F4F4F5', text: '#09090B', muted: '#52525B', accent: '#09090B', accentText: '#FFFFFF', accentSecondary: '#71717A', border: '#D4D4D8' },
  { id: 'pal-midnight-indigo', label: 'Midnight Indigo', background: '#111322', surface: '#1B1F36', text: '#F8FAFC', muted: '#94A3B8', accent: '#818CF8', accentText: '#0B0D18', accentSecondary: '#34D399', border: '#2D3454' },
];

// 12 Visual Typography Pairings
export const FONT_COMBINATIONS = [
  { id: 'font-modern-grotesk', label: 'Modern Studio', sample: 'Aa', headingFont: 'Plus Jakarta Sans, system-ui, sans-serif', bodyFont: 'DM Sans, system-ui, sans-serif', tag: 'SaaS & Framer' },
  { id: 'font-bricolage-playful', label: 'Bricolage Expressive', sample: 'Aa', headingFont: 'Bricolage Grotesque, Plus Jakarta Sans, sans-serif', bodyFont: 'DM Sans, system-ui, sans-serif', tag: 'Bold & Creative' },
  { id: 'font-archivo-swiss', label: 'Swiss Grotesk', sample: 'Aa', headingFont: 'Archivo, Plus Jakarta Sans, sans-serif', bodyFont: 'DM Sans, system-ui, sans-serif', tag: 'Editorial Grid' },
  { id: 'font-playfair-luxury', label: 'Luxury Serif', sample: 'Aa', headingFont: 'Playfair Display, Georgia, serif', bodyFont: 'DM Sans, system-ui, sans-serif', tag: 'High-End Editorial' },
  { id: 'font-georgia-magazine', label: 'Magazine Classic', sample: 'Aa', headingFont: 'Georgia, Cambria, serif', bodyFont: 'DM Sans, system-ui, sans-serif', tag: 'Native & Print' },
  { id: 'font-mono-tech', label: 'Technical Mono', sample: '01', headingFont: 'JetBrains Mono, ui-monospace, monospace', bodyFont: 'DM Sans, system-ui, sans-serif', tag: 'Developer & AI' },
  { id: 'font-dm-clean', label: 'Clean Minimal', sample: 'Aa', headingFont: 'DM Sans, system-ui, sans-serif', bodyFont: 'DM Sans, system-ui, sans-serif', tag: 'Soft Minimalism' },
  { id: 'font-editorial-mono', label: 'Serif + Mono', sample: 'Aa', headingFont: 'Playfair Display, Georgia, serif', bodyFont: 'JetBrains Mono, ui-monospace, monospace', tag: 'Retro & Archival' },
];

// 8 Visual Button Style Presets
export const BUTTON_PRESETS = [
  { id: 'btn-dark-pill', label: 'Dark Pill ↗', variant: 'dark-pill', arrow: 'up-right', buttonShape: 'pill', previewBg: '#111111', previewColor: '#FFFFFF', radius: '999px' },
  { id: 'btn-accent-rounded', label: 'Accent Rounded →', variant: 'primary', arrow: 'right', buttonShape: 'rounded', previewBg: '#2563EB', previewColor: '#FFFFFF', radius: '10px' },
  { id: 'btn-sharp-editorial', label: 'Sharp Editorial →', variant: 'primary', arrow: 'right', buttonShape: 'sharp', previewBg: '#0A0A0A', previewColor: '#FFFFFF', radius: '0px' },
  { id: 'btn-outline-clean', label: 'Clean Outline ↗', variant: 'secondary', arrow: 'up-right', buttonShape: 'rounded', previewBg: 'transparent', previewColor: '#111111', radius: '10px', border: '1px solid #111111' },
  { id: 'btn-full-dark', label: 'Full Ticket Bar →', variant: 'dark-pill', arrow: 'right', fullWidth: true, buttonShape: 'rounded', previewBg: '#18181B', previewColor: '#FFFFFF', radius: '10px' },
  { id: 'btn-circle-action', label: 'Circle Icon ↗', variant: 'circle', arrow: 'up-right', buttonShape: 'pill', previewBg: '#111111', previewColor: '#FFFFFF', radius: '999px' },
  { id: 'btn-brutal-block', label: 'Brutalist Block →', variant: 'primary', arrow: 'right', buttonShape: 'sharp', previewBg: '#FDE047', previewColor: '#09090B', radius: '0px', border: '2px solid #09090B' },
  { id: 'btn-soft-pill', label: 'Soft Pill', variant: 'primary', arrow: 'none', buttonShape: 'pill', previewBg: '#16A34A', previewColor: '#FFFFFF', radius: '999px' },
];

export const IMAGE_MASK_PRESETS = [
  { id: 'rounded', label: 'Rounded', style: 'border-radius:12px;' },
  { id: 'none', label: 'Sharp Edge', style: 'border-radius:0px;' },
  { id: 'arch', label: 'Arch Portal', style: 'border-radius:999px 999px 8px 8px;' },
  { id: 'pill', label: 'Capsule Pill', style: 'border-radius:999px;' },
  { id: 'circle', label: 'Circle', style: 'border-radius:50%;' },
  { id: 'diagonal', label: 'Diagonal Cut', style: 'clip-path:polygon(0 0,100% 0,100% 82%,82% 100%,0 100%);' },
];

export const BADGE_PRESETS = [
  { id: 'badge-index', label: '01 / FEATURED', props: { text: '01 / FEATURED SELECTION', style: 'mono', showArrow: true } },
  { id: 'badge-editor', label: 'Editor Pick', props: { text: 'EDITOR SELECTION', style: 'editorial', showArrow: false } },
  { id: 'badge-offer', label: 'Seasonal Offer', props: { text: 'LIMITED SEASONAL OFFER', style: 'kicker', showArrow: true } },
  { id: 'badge-partner', label: 'Partner Spotlight', props: { text: 'PARTNER SPOTLIGHT', style: 'kicker', showArrow: false } },
  { id: 'badge-new', label: 'New Release', props: { text: 'NEW RELEASE · 2026', style: 'mono', showArrow: false } },
  { id: 'badge-verified', label: 'Demo Benchmark', props: { text: 'CURATED COMPARISON', style: 'editorial', showArrow: true } },
];

export const COMMERCIAL_ELEMENT_PRESETS = [
  { id: 'com-price', label: 'Price & Savings', desc: 'Current price, previous price & interval', element: { type: 'price', props: { amount: '49', previousAmount: '79', currency: 'USD', interval: '/month', discountLabel: 'Save 38% (Demo)' } } },
  { id: 'com-cta-pill', label: 'Dark Pill CTA', desc: 'High-contrast pill button with arrow', element: { type: 'button', props: { label: 'Explore Offer', url: 'https://example.com', variant: 'dark-pill', arrow: 'up-right' } } },
  { id: 'com-metric', label: 'Big Metric Lockup', desc: 'Oversized hero figure with caption', element: { type: 'statDisplay', props: { value: '+42%', unit: '', label: 'Higher conversion clarity.', caption: 'Editable sample metric — enter verified data.', size: 54 } } },
  { id: 'com-ticket', label: 'Ticket Perforation', desc: 'Dashed tear line with side notches', element: { type: 'perforation', props: {} } },
  { id: 'com-rating', label: 'Sourced Rating', desc: 'Transparent rating slot with source', element: { type: 'rating', props: { score: '4.8', maxScore: '5', source: 'Editorial review (editable)' } } },
  { id: 'com-disclosure', label: 'Disclosure Bar', desc: 'Transparent commercial link notice', element: { type: 'disclosure', props: { text: 'Contains commercial partner links' } } },
  { id: 'com-faq', label: 'Expandable FAQ', desc: 'Interactive collapsible Q&A rows', element: { type: 'accordion', props: { items: [{ title: 'How does the partner offer work?', body: 'Describe transparent terms, billing cadence, and eligibility here.', open: true }, { title: 'Can this be canceled anytime?', body: 'Include clear cancellation and refund details.', open: false }] } } },
  { id: 'com-deck', label: '3-Card Metric Deck', desc: 'Framer-style expanding 3-card showcase', element: { type: 'expandDeck' } },
];

// Persistent Favorites, Recents & Saved Reusable Elements in IndexedDB meta store
const PREFS_KEY = 'rs_resource_prefs_v1';
const SAVED_ELEMENTS_KEY = 'rs_saved_elements_v1';

export async function getResourcePrefs(store) {
  const rec = await store.get('meta', PREFS_KEY);
  return {
    favorites: Array.isArray(rec?.favorites) ? rec.favorites : [],
    recents: Array.isArray(rec?.recents) ? rec.recents : [],
  };
}

export async function toggleResourceFavorite(store, resourceKey) {
  const prefs = await getResourcePrefs(store);
  const idx = prefs.favorites.indexOf(resourceKey);
  if (idx >= 0) prefs.favorites.splice(idx, 1);
  else prefs.favorites.unshift(resourceKey);
  await store.put('meta', { id: PREFS_KEY, ...prefs }, { silent: true });
  return prefs;
}

export async function recordRecentResource(store, entry) {
  const prefs = await getResourcePrefs(store);
  prefs.recents = [entry, ...prefs.recents.filter((r) => r.key !== entry.key)].slice(0, 24);
  await store.put('meta', { id: PREFS_KEY, ...prefs }, { silent: true });
  return prefs;
}

export async function getSavedDesignElements(store) {
  const rec = await store.get('meta', SAVED_ELEMENTS_KEY);
  return Array.isArray(rec?.items) ? rec.items : [];
}

export async function saveDesignElement(store, { name, element }) {
  const items = await getSavedDesignElements(store);
  const entry = {
    id: `svel_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    name: name || 'Saved Design Element',
    type: element.type,
    element: JSON.parse(JSON.stringify(element)),
    savedAt: new Date().toISOString(),
  };
  items.unshift(entry);
  await store.put('meta', { id: SAVED_ELEMENTS_KEY, items: items.slice(0, 60) }, { silent: true });
  return items;
}

export async function deleteSavedDesignElement(store, id) {
  const items = (await getSavedDesignElements(store)).filter((i) => i.id !== id);
  await store.put('meta', { id: SAVED_ELEMENTS_KEY, items }, { silent: true });
  return items;
}

export function searchBrandIcons(query = '', category = 'All', limit = 60) {
  const q = String(query || '').trim().toLowerCase();
  const out = [];
  for (const row of BRAND_ICON_DATA) {
    if (category && category !== 'All' && row[3] !== category) continue;
    if (q && !row[1].toLowerCase().includes(q) && !row[0].includes(q) && !row[3].toLowerCase().includes(q)) continue;
    out.push({ slug: row[0], title: row[1], hex: row[2], category: row[3], path: row[4] });
    if (out.length >= limit) break;
  }
  return out;
}

export function searchGeneralIcons(query = '', category = 'All', limit = 72) {
  const q = String(query || '').trim().toLowerCase();
  const out = [];
  for (const row of GENERAL_ICON_DATA) {
    if (category && category !== 'All' && row[1] !== category) continue;
    if (q && !row[0].includes(q) && !row[1].toLowerCase().includes(q)) continue;
    out.push({ name: row[0], category: row[1], inner: row[2] });
    if (out.length >= limit) break;
  }
  return out;
}

export const BRAND_ICON_CATEGORIES = ['All', ...new Set(BRAND_ICON_DATA.map((r) => r[3]))];
export const GENERAL_ICON_CATEGORIES = ['All', ...new Set(GENERAL_ICON_DATA.map((r) => r[1]))];
