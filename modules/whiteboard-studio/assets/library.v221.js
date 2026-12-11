/**
 * Whiteboard Studio 2.0 — Reusable Editable Visual Asset Library.
 * Built-in editable vector component kits (UI, Wireframes, Architecture, Cloud, Flowcharts)
 * constructed strictly as editable Canvas 2D object groups (zero untrusted SVG DOM injection).
 */

import { instantiateElements } from '../templates/builders.v221.js';

export const ASSET_CATEGORIES = [
  { id: 'all', name: { en: 'All Assets', sv: 'Alla tillgångar' } },
  { id: 'ui-web', name: { en: 'Website & UI Components', sv: 'Webb- & UI-komponenter' } },
  { id: 'wireframes', name: { en: 'Frames & Devices', sv: 'Ramar & enheter' } },
  { id: 'dashboards', name: { en: 'Tables & Dashboards', sv: 'Tabeller & dashboards' } },
  { id: 'infrastructure', name: { en: 'Databases, Servers & Cloud', sv: 'Databaser, servrar & moln' } },
  { id: 'flowcharts', name: { en: 'Flowchart & Diagram Nodes', sv: 'Flödesschema & noder' } },
  { id: 'shapes-icons', name: { en: 'Shapes & Callouts', sv: 'Former & markeringar' } },
];

function r(id, x, y, width, height, text = '', opts = {}) {
  return {
    id,
    type: opts.type || 'rect',
    x,
    y,
    width,
    height,
    rotation: 0,
    stroke: opts.stroke ?? '#171717',
    fill: opts.fill ?? '#ffffff',
    strokeWidth: opts.strokeWidth ?? 1.5,
    strokeStyle: opts.strokeStyle ?? 'solid',
    opacity: opts.opacity ?? 1,
    cornerRadius: opts.type && opts.type !== 'rect' ? 0 : opts.radius ?? 8,
    text,
    textColor: opts.textColor ?? '#171717',
    fontFamily: opts.fontFamily ?? 'sans',
    fontSize: opts.fontSize ?? 13,
    fontWeight: opts.fontWeight ?? '600',
    fontStyle: 'normal',
    textAlign: opts.textAlign ?? 'center',
    locked: false,
    groupId: null,
  };
}

function t(id, x, y, width, height, text, opts = {}) {
  return {
    id,
    type: 'text',
    x,
    y,
    width,
    height,
    rotation: 0,
    text,
    textColor: opts.color ?? '#171717',
    fontFamily: opts.fontFamily ?? 'sans',
    fontSize: opts.fontSize ?? 13,
    fontWeight: opts.fontWeight ?? '600',
    fontStyle: 'normal',
    textAlign: opts.align ?? 'left',
    opacity: 1,
    locked: false,
    groupId: null,
  };
}

function arr(id, x, y, x2, y2, stroke = '#52525b', startId = null, startA = 'right', endId = null, endA = 'left') {
  return {
    id,
    type: 'arrow',
    x,
    y,
    x2,
    y2,
    rotation: 0,
    stroke,
    strokeWidth: 1.8,
    strokeStyle: 'solid',
    opacity: 1,
    arrowStart: false,
    arrowEnd: true,
    startBinding: startId ? { elementId: startId, anchor: startA } : null,
    endBinding: endId ? { elementId: endId, anchor: endA } : null,
    locked: false,
    groupId: null,
  };
}

export const BUILTIN_ASSETS = [
  // Website & UI Components
  {
    id: 'asset-btn-primary',
    category: 'ui-web',
    name: { en: 'Primary Action Button', sv: 'Primär knapp' },
    tags: ['button', 'cta', 'ui', 'web'],
    elements: [r('a1', 0, 0, 156, 42, 'Get Started', { fill: '#171717', stroke: '#171717', textColor: '#ffffff', radius: 8 })],
  },
  {
    id: 'asset-btn-pair',
    category: 'ui-web',
    name: { en: 'Primary + Secondary Button Pair', sv: 'Knappar (Primär + Sekundär)' },
    tags: ['buttons', 'actions', 'dialog', 'ui'],
    elements: [
      r('a1', 0, 0, 116, 38, 'Cancel', { fill: '#ffffff', stroke: '#d4d4d8', textColor: '#171717', radius: 8 }),
      r('a2', 128, 0, 132, 38, 'Save Changes', { fill: '#2563eb', stroke: '#2563eb', textColor: '#ffffff', radius: 8 }),
    ],
  },
  {
    id: 'asset-navbar',
    category: 'ui-web',
    name: { en: 'Website Navigation Bar', sv: 'Navigeringsfält (Webb)' },
    tags: ['navbar', 'header', 'navigation', 'web'],
    elements: [
      r('a1', 0, 0, 680, 56, '', { fill: '#ffffff', stroke: '#e4e4e7', radius: 10 }),
      t('a2', 20, 18, 120, 24, 'Brand Studio', { fontSize: 15, fontWeight: '700' }),
      t('a3', 190, 20, 290, 22, 'Product    Templates    Pricing    Docs', { fontSize: 13, fontWeight: '500', color: '#52525b' }),
      r('a4', 556, 11, 108, 34, 'Sign Up', { fill: '#171717', stroke: '#171717', textColor: '#ffffff', radius: 7, fontSize: 12 }),
    ],
  },
  {
    id: 'asset-login-form',
    category: 'ui-web',
    name: { en: 'Sign-In Form Card', sv: 'Inloggningsformulär' },
    tags: ['form', 'input', 'login', 'ui'],
    elements: [
      r('a1', 0, 0, 300, 268, '', { fill: '#ffffff', stroke: '#d4d4d8', radius: 12 }),
      t('a2', 24, 22, 220, 26, 'Sign in to workspace', { fontSize: 16, fontWeight: '700' }),
      r('a3', 24, 68, 252, 40, 'Email address', { fill: '#fafafa', stroke: '#d4d4d8', textColor: '#71717a', textAlign: 'left', fontWeight: '400', radius: 7 }),
      r('a4', 24, 120, 252, 40, 'Password', { fill: '#fafafa', stroke: '#d4d4d8', textColor: '#71717a', textAlign: 'left', fontWeight: '400', radius: 7 }),
      r('a5', 24, 178, 252, 42, 'Continue', { fill: '#171717', stroke: '#171717', textColor: '#ffffff', radius: 8 }),
      t('a6', 24, 232, 252, 20, 'Forgot password?  ·  Create account', { fontSize: 11.5, fontWeight: '400', color: '#71717a', align: 'center' }),
    ],
  },
  {
    id: 'asset-feature-card',
    category: 'ui-web',
    name: { en: 'Feature / Content Card', sv: 'Innehållskort (UI Card)' },
    tags: ['card', 'feature', 'ui', 'web'],
    elements: [
      r('a1', 0, 0, 260, 210, '', { fill: '#ffffff', stroke: '#e4e4e7', radius: 12 }),
      r('a2', 16, 16, 228, 96, 'Preview / Media', { fill: '#f4f4f5', stroke: '#e4e4e7', textColor: '#71717a', radius: 8, fontSize: 12 }),
      t('a3', 16, 126, 228, 24, 'Card Headline Title', { fontSize: 15, fontWeight: '700' }),
      t('a4', 16, 152, 228, 42, 'Supporting description text explaining the core value.', { fontSize: 12, fontWeight: '400', color: '#52525b' }),
    ],
  },
  {
    id: 'asset-search-bar',
    category: 'ui-web',
    name: { en: 'Search & Filter Bar', sv: 'Sök- och filterfält' },
    tags: ['search', 'filter', 'input', 'ui'],
    elements: [
      r('a1', 0, 0, 340, 40, 'Search boards, templates...', { fill: '#ffffff', stroke: '#d4d4d8', textColor: '#71717a', textAlign: 'left', fontWeight: '400', radius: 8 }),
      r('a2', 350, 0, 92, 40, 'Filter', { fill: '#f4f4f5', stroke: '#d4d4d8', textColor: '#171717', radius: 8 }),
    ],
  },

  // Frames & Devices
  {
    id: 'asset-browser-window',
    category: 'wireframes',
    name: { en: 'Desktop Browser Window', sv: 'Webbläsarfönster (Desktop)' },
    tags: ['browser', 'desktop', 'wireframe', 'window'],
    elements: [
      r('a1', 0, 0, 560, 360, '', { fill: '#ffffff', stroke: '#27272a', strokeWidth: 2, radius: 10 }),
      r('a2', 0, 0, 560, 38, 'https://app.example.com/workspace', { fill: '#f4f4f5', stroke: '#d4d4d8', textColor: '#52525b', fontSize: 12, fontFamily: 'mono', radius: 8 }),
      r('a3', 14, 13, 10, 10, '', { type: 'ellipse', fill: '#ef4444', stroke: '#ef4444', strokeWidth: 1 }),
      r('a4', 30, 13, 10, 10, '', { type: 'ellipse', fill: '#f59e0b', stroke: '#f59e0b', strokeWidth: 1 }),
      r('a5', 46, 13, 10, 10, '', { type: 'ellipse', fill: '#10b981', stroke: '#10b981', strokeWidth: 1 }),
    ],
  },
  {
    id: 'asset-mobile-device',
    category: 'wireframes',
    name: { en: 'Mobile Device Frame', sv: 'Mobilram (Smartphone)' },
    tags: ['mobile', 'phone', 'ios', 'wireframe'],
    elements: [
      r('a1', 0, 0, 250, 480, '', { fill: '#ffffff', stroke: '#171717', strokeWidth: 2.5, radius: 28 }),
      r('a2', 85, 14, 80, 10, '', { fill: '#171717', stroke: '#171717', radius: 5 }),
      r('a3', 14, 38, 222, 390, 'Mobile Screen Area', { fill: '#fafafa', stroke: '#e4e4e7', textColor: '#71717a', radius: 12, fontSize: 12 }),
      r('a4', 82, 452, 86, 6, '', { fill: '#d4d4d8', stroke: '#d4d4d8', radius: 3 }),
    ],
  },
  {
    id: 'asset-modal-dialog',
    category: 'wireframes',
    name: { en: 'Modal Dialog Box', sv: 'Modaldialog' },
    tags: ['modal', 'dialog', 'popup', 'ui'],
    elements: [
      r('a1', 0, 0, 360, 210, '', { fill: '#ffffff', stroke: '#d4d4d8', radius: 12 }),
      t('a2', 20, 18, 260, 24, 'Confirm Action', { fontSize: 15, fontWeight: '700' }),
      t('a3', 20, 56, 320, 66, 'Explain the impact clearly so the user can proceed with confidence.', { fontSize: 12.5, fontWeight: '400', color: '#52525b' }),
      r('a4', 164, 154, 82, 36, 'Cancel', { fill: '#ffffff', stroke: '#d4d4d8', radius: 7, fontSize: 12 }),
      r('a5', 256, 154, 84, 36, 'Confirm', { fill: '#171717', stroke: '#171717', textColor: '#ffffff', radius: 7, fontSize: 12 }),
    ],
  },

  // Tables & Dashboards
  {
    id: 'asset-kpi-stat-card',
    category: 'dashboards',
    name: { en: 'KPI Metric Tile', sv: 'KPI-nyckeltalskort' },
    tags: ['kpi', 'metric', 'dashboard', 'stat'],
    elements: [
      r('a1', 0, 0, 200, 110, '', { fill: '#ffffff', stroke: '#e4e4e7', radius: 10 }),
      t('a2', 16, 14, 168, 20, 'Active Boards', { fontSize: 12, fontWeight: '500', color: '#71717a' }),
      t('a3', 16, 40, 168, 34, '1,248', { fontSize: 26, fontWeight: '700', fontFamily: 'mono' }),
      t('a4', 16, 78, 168, 20, '+18.4% vs last month', { fontSize: 11.5, fontWeight: '500', color: '#059669' }),
    ],
  },
  {
    id: 'asset-data-table',
    category: 'dashboards',
    name: { en: 'Structured 3x4 Data Table', sv: 'Datatabell (3x4)' },
    tags: ['table', 'grid', 'data', 'dashboard'],
    elements: [
      r('h1', 0, 0, 140, 38, 'Name', { fill: '#171717', stroke: '#171717', textColor: '#ffffff', radius: 4 }),
      r('h2', 142, 0, 120, 38, 'Status', { fill: '#171717', stroke: '#171717', textColor: '#ffffff', radius: 4 }),
      r('h3', 264, 0, 120, 38, 'Owner', { fill: '#171717', stroke: '#171717', textColor: '#ffffff', radius: 4 }),
      r('r1c1', 0, 40, 140, 36, 'Item Alpha', { fill: '#ffffff', stroke: '#e4e4e7', fontWeight: '500', radius: 4 }),
      r('r1c2', 142, 40, 120, 36, 'Active', { fill: '#ecfdf5', stroke: '#e4e4e7', textColor: '#047857', radius: 4 }),
      r('r1c3', 264, 40, 120, 36, 'Design', { fill: '#ffffff', stroke: '#e4e4e7', fontWeight: '400', radius: 4 }),
      r('r2c1', 0, 78, 140, 36, 'Item Beta', { fill: '#ffffff', stroke: '#e4e4e7', fontWeight: '500', radius: 4 }),
      r('r2c2', 142, 78, 120, 36, 'In Review', { fill: '#eff6ff', stroke: '#e4e4e7', textColor: '#1d4ed8', radius: 4 }),
      r('r2c3', 264, 78, 120, 36, 'Engineering', { fill: '#ffffff', stroke: '#e4e4e7', fontWeight: '400', radius: 4 }),
    ],
  },
  {
    id: 'asset-bar-chart-card',
    category: 'dashboards',
    name: { en: 'Mini Bar Chart Widget', sv: 'Stapeldiagramkort' },
    tags: ['chart', 'bars', 'dashboard', 'analytics'],
    elements: [
      r('bg', 0, 0, 280, 180, '', { fill: '#ffffff', stroke: '#e4e4e7', radius: 10 }),
      t('ttl', 16, 14, 240, 22, 'Weekly Activity', { fontSize: 13.5, fontWeight: '700' }),
      r('b1', 28, 102, 30, 56, '', { fill: '#93c5fd', stroke: '#2563eb', radius: 4 }),
      r('b2', 74, 76, 30, 82, '', { fill: '#93c5fd', stroke: '#2563eb', radius: 4 }),
      r('b3', 120, 90, 30, 68, '', { fill: '#93c5fd', stroke: '#2563eb', radius: 4 }),
      r('b4', 166, 54, 30, 104, '', { fill: '#2563eb', stroke: '#1d4ed8', radius: 4 }),
      r('b5', 212, 68, 30, 90, '', { fill: '#93c5fd', stroke: '#2563eb', radius: 4 }),
    ],
  },

  // Databases, Servers & Cloud Infrastructure
  {
    id: 'asset-database-node',
    category: 'infrastructure',
    name: { en: 'Database Cylinder Symbol', sv: 'Databassymbol' },
    tags: ['database', 'postgres', 'sql', 'storage', 'infra'],
    elements: [
      r('body', 0, 18, 126, 92, 'PostgreSQL\nDatabase', { fill: '#f5f3ff', stroke: '#7c3aed', textColor: '#4c1d95', radius: 10, fontSize: 12.5 }),
      r('top', 0, 0, 126, 34, '', { type: 'ellipse', fill: '#ddd6fe', stroke: '#7c3aed' }),
    ],
  },
  {
    id: 'asset-server-rack',
    category: 'infrastructure',
    name: { en: 'Application Server Node', sv: 'Applikationsserver' },
    tags: ['server', 'backend', 'compute', 'infra'],
    elements: [
      r('s1', 0, 0, 160, 34, 'API Server Node 1', { fill: '#f4f4f5', stroke: '#171717', fontFamily: 'mono', fontSize: 11.5, radius: 6 }),
      r('s2', 0, 40, 160, 34, 'API Server Node 2', { fill: '#f4f4f5', stroke: '#171717', fontFamily: 'mono', fontSize: 11.5, radius: 6 }),
      r('s3', 0, 80, 160, 34, 'Worker Process', { fill: '#ecfdf5', stroke: '#059669', textColor: '#065f46', fontFamily: 'mono', fontSize: 11.5, radius: 6 }),
    ],
  },
  {
    id: 'asset-cloud-zone',
    category: 'infrastructure',
    name: { en: 'Cloud VPC / Region Zone', sv: 'Molnzon (Cloud VPC)' },
    tags: ['cloud', 'vpc', 'aws', 'gcp', 'infrastructure'],
    elements: [
      r('z1', 0, 0, 320, 190, '', { fill: '#eff6ff', stroke: '#2563eb', strokeStyle: 'dashed', radius: 16 }),
      t('z2', 16, 12, 220, 24, 'Cloud Region · VPC Private', { color: '#1d4ed8', fontSize: 12.5 }),
      r('z3', 20, 54, 128, 60, 'Load Balancer', { fill: '#ffffff', stroke: '#2563eb', fontSize: 12 }),
      r('z4', 176, 54, 124, 60, 'App Cluster', { fill: '#ffffff', stroke: '#059669', fontSize: 12 }),
      arr('za', 148, 84, 176, 84, '#2563eb', 'z3', 'right', 'z4', 'left'),
    ],
  },
  {
    id: 'asset-api-gateway',
    category: 'infrastructure',
    name: { en: 'API Gateway + Cache Pair', sv: 'API-gateway & cache' },
    tags: ['api', 'gateway', 'redis', 'cache'],
    elements: [
      r('g1', 0, 0, 150, 64, 'API Gateway\nAuth + TLS', { fill: '#eff6ff', stroke: '#2563eb', textColor: '#1e3a8a', fontSize: 12 }),
      r('g2', 200, 0, 140, 64, 'Redis Cache\nTTL 5m', { fill: '#fff1f2', stroke: '#e11d48', textColor: '#881337', fontSize: 12 }),
      arr('ga', 150, 32, 200, 32, '#52525b', 'g1', 'right', 'g2', 'left'),
    ],
  },
  {
    id: 'asset-queue-worker',
    category: 'infrastructure',
    name: { en: 'Message Queue & Worker', sv: 'Meddelandekö & arbetare' },
    tags: ['queue', 'kafka', 'async', 'worker'],
    elements: [
      r('q1', 0, 6, 148, 52, 'Event Queue', { fill: '#fffbeb', stroke: '#d97706', textColor: '#78350f', radius: 22 }),
      r('q2', 196, 0, 140, 64, 'Async Worker', { fill: '#ecfdf5', stroke: '#059669', textColor: '#064e3b', radius: 8 }),
      arr('qa', 148, 32, 196, 32, '#d97706', 'q1', 'right', 'q2', 'left'),
    ],
  },

  // Flowchart & Diagram Nodes
  {
    id: 'asset-flow-decision',
    category: 'flowcharts',
    name: { en: 'Decision Branch Block', sv: 'Beslutsnod med grenar' },
    tags: ['decision', 'diamond', 'flowchart', 'branch'],
    elements: [
      r('d1', 0, 30, 130, 100, 'Condition\nMet?', { type: 'diamond', fill: '#fffbeb', stroke: '#d97706', textColor: '#78350f', fontSize: 12.5 }),
      r('yes', 190, 0, 130, 56, 'Yes → Proceed', { fill: '#ecfdf5', stroke: '#059669', textColor: '#064e3b', fontSize: 12 }),
      r('no', 190, 96, 130, 56, 'No → Fallback', { fill: '#fff1f2', stroke: '#e11d48', textColor: '#881337', fontSize: 12 }),
      arr('ay', 130, 80, 190, 28, '#059669', 'd1', 'right', 'yes', 'left'),
      arr('an', 130, 80, 190, 124, '#e11d48', 'd1', 'right', 'no', 'left'),
    ],
  },
  {
    id: 'asset-flow-sequence-3',
    category: 'flowcharts',
    name: { en: '3-Step Process Strip', sv: '3-stegs processflöde' },
    tags: ['process', 'steps', 'flowchart', 'arrows'],
    elements: [
      r('p1', 0, 0, 136, 62, '1. Input', { fill: '#eff6ff', stroke: '#2563eb', textColor: '#1e3a8a' }),
      r('p2', 184, 0, 136, 62, '2. Process', { fill: '#f5f3ff', stroke: '#7c3aed', textColor: '#4c1d95' }),
      r('p3', 368, 0, 136, 62, '3. Output', { fill: '#ecfdf5', stroke: '#059669', textColor: '#064e3b' }),
      arr('a1', 136, 31, 184, 31, '#52525b', 'p1', 'right', 'p2', 'left'),
      arr('a2', 320, 31, 368, 31, '#52525b', 'p2', 'right', 'p3', 'left'),
    ],
  },
  {
    id: 'asset-flow-terminal',
    category: 'flowcharts',
    name: { en: 'Start / End Pill Terminal', sv: 'Start / Slut-nod' },
    tags: ['start', 'end', 'terminal', 'flowchart'],
    elements: [r('t1', 0, 0, 146, 54, 'Start / End', { type: 'ellipse', fill: '#ecfdf5', stroke: '#059669', textColor: '#064e3b' })],
  },

  // Shapes & Callouts
  {
    id: 'asset-callout-note',
    category: 'shapes-icons',
    name: { en: 'Annotation Callout Box', sv: 'Kommentarsruta' },
    tags: ['callout', 'annotation', 'note', 'review'],
    elements: [
      r('c1', 0, 0, 220, 88, 'Annotation: Highlight key rationale or design note here.', {
        fill: '#fffbeb',
        stroke: '#d97706',
        strokeStyle: 'dashed',
        textColor: '#78350f',
        fontSize: 12.5,
        fontWeight: '500',
        textAlign: 'left',
      }),
    ],
  },
  {
    id: 'asset-sticky-cluster',
    category: 'shapes-icons',
    name: { en: 'Workshop Sticky Pack (3)', sv: 'Post-it-paket (3 st)' },
    tags: ['sticky', 'notes', 'workshop', 'brainstorm'],
    elements: [
      { id: 's1', type: 'sticky', x: 0, y: 0, width: 150, height: 130, rotation: 0, fill: '#fef08a', textColor: '#422006', text: 'Idea 1', fontFamily: 'sans', fontSize: 14, fontWeight: '500', fontStyle: 'normal', textAlign: 'left', opacity: 1, locked: false, groupId: null },
      { id: 's2', type: 'sticky', x: 164, y: 0, width: 150, height: 130, rotation: 0, fill: '#bbf7d0', textColor: '#052e16', text: 'Idea 2', fontFamily: 'sans', fontSize: 14, fontWeight: '500', fontStyle: 'normal', textAlign: 'left', opacity: 1, locked: false, groupId: null },
      { id: 's3', type: 'sticky', x: 328, y: 0, width: 150, height: 130, rotation: 0, fill: '#bfdbfe', textColor: '#172554', text: 'Idea 3', fontFamily: 'sans', fontSize: 14, fontWeight: '500', fontStyle: 'normal', textAlign: 'left', opacity: 1, locked: false, groupId: null },
    ],
  },
  {
    id: 'asset-user-actor',
    category: 'shapes-icons',
    name: { en: 'User / Actor Avatar Node', sv: 'Användare / Aktör' },
    tags: ['user', 'actor', 'avatar', 'diagram'],
    elements: [
      r('u1', 26, 0, 44, 44, '', { type: 'ellipse', fill: '#eff6ff', stroke: '#2563eb' }),
      r('u2', 0, 50, 96, 42, 'End User', { fill: '#eff6ff', stroke: '#2563eb', textColor: '#1e3a8a', radius: 18, fontSize: 12 }),
    ],
  },
  {
    id: 'asset-warning-triangle',
    category: 'shapes-icons',
    name: { en: 'Risk / Alert Marker', sv: 'Risk- / varningsmarkör' },
    tags: ['risk', 'warning', 'alert', 'triangle'],
    elements: [
      r('w1', 0, 0, 94, 82, '!', { type: 'triangle', fill: '#fef2f2', stroke: '#dc2626', textColor: '#dc2626', fontSize: 22, fontWeight: '700' }),
    ],
  },
];

export function instantiateAsset(asset, options = {}) {
  return instantiateElements(asset.elements || [], { group: true, ...options });
}
