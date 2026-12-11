/**
 * Whiteboard Studio 2.1.0 — 110 Editable Business & Research Components
 * Reusable individual components & compact editable object groups
 * (distinct from full-board templates).
 */

import { generateId, structuredCloneSafe } from './store.v221.js';

export const BUSINESS_COMPONENT_CATEGORIES = Object.freeze([
  { id: 'business-models', name: { en: 'Business Models', sv: 'Affärsmodeller' } },
  { id: 'revenue-finance', name: { en: 'Revenue & Finance', sv: 'Intäkter & ekonomi' } },
  { id: 'partnerships-ecosystems', name: { en: 'Partnerships & Ecosystems', sv: 'Partnerskap & ekosystem' } },
  { id: 'market-competitors', name: { en: 'Market & Competitors', sv: 'Marknad & konkurrenter' } },
  { id: 'swot-pestle', name: { en: 'SWOT & PESTLE', sv: 'SWOT & PESTLE' } },
  { id: 'value-prop', name: { en: 'Value Proposition & Customers', sv: 'Värdeerbjudande & kunder' } },
  { id: 'org-structures', name: { en: 'Org & Stakeholders', sv: 'Organisation & intressenter' } },
  { id: 'opportunity-decisions', name: { en: 'Opportunities & Decisions', sv: 'Möjligheter & beslut' } },
  { id: 'strategic-planning', name: { en: 'Strategic Planning', sv: 'Strategisk planering' } },
  { id: 'project-prioritization', name: { en: 'Project & Prioritization', sv: 'Projekt & prioritering' } },
  { id: 'growth-funnels', name: { en: 'Growth & Marketing Funnels', sv: 'Tillväxt & trattar' } },
  { id: 'research-workflow', name: { en: 'Research & Knowledge Cards', sv: 'Research & kunskapskort' } },
]);

// Compact primitive builders for clean editable components
function rect(id, x, y, w, h, text, opts = {}) {
  return {
    id,
    type: 'rect',
    x,
    y,
    width: w,
    height: h,
    rotation: 0,
    stroke: opts.stroke || '#171717',
    fill: opts.fill || '#ffffff',
    strokeWidth: opts.strokeWidth ?? 1.5,
    strokeStyle: opts.strokeStyle || 'solid',
    opacity: 1,
    cornerRadius: opts.radius ?? 10,
    text: text || '',
    textColor: opts.textColor || '#171717',
    fontFamily: opts.fontFamily || 'sans',
    fontSize: opts.fontSize || 13,
    fontWeight: opts.fontWeight || '600',
    fontStyle: 'normal',
    textAlign: opts.align || 'left',
    locked: false,
    groupId: null,
  };
}

function ellipse(id, x, y, w, h, text, opts = {}) {
  return {
    ...rect(id, x, y, w, h, text, { align: 'center', ...opts }),
    type: 'ellipse',
  };
}

function diamond(id, x, y, w, h, text, opts = {}) {
  return {
    ...rect(id, x, y, w, h, text, { align: 'center', ...opts }),
    type: 'diamond',
  };
}

function sticky(id, x, y, w, h, text, fill = '#fef08a') {
  return {
    id,
    type: 'sticky',
    x,
    y,
    width: w,
    height: h,
    rotation: 0,
    fill,
    textColor: '#27272a',
    text,
    fontFamily: 'sans',
    fontSize: 13,
    fontWeight: '500',
    fontStyle: 'normal',
    textAlign: 'left',
    opacity: 1,
    locked: false,
    groupId: null,
  };
}

function txt(id, x, y, w, h, text, opts = {}) {
  return {
    id,
    type: 'text',
    x,
    y,
    width: w,
    height: h,
    rotation: 0,
    text,
    textColor: opts.color || '#171717',
    fontFamily: opts.mono ? 'mono' : 'sans',
    fontSize: opts.size || 13,
    fontWeight: opts.weight || '600',
    fontStyle: 'normal',
    textAlign: opts.align || 'left',
    opacity: 1,
    locked: false,
    groupId: null,
  };
}

function arrow(id, x1, y1, x2, y2, startId = null, startAnchor = 'right', endId = null, endAnchor = 'left', stroke = '#52525b') {
  return {
    id,
    type: 'arrow',
    x: x1,
    y: y1,
    x2,
    y2,
    rotation: 0,
    stroke,
    strokeWidth: 1.75,
    strokeStyle: 'solid',
    opacity: 1,
    arrowStart: false,
    arrowEnd: true,
    startBinding: startId ? { elementId: startId, anchor: startAnchor } : null,
    endBinding: endId ? { elementId: endId, anchor: endAnchor } : null,
    locked: false,
    groupId: null,
  };
}

// Reusable archetype builders for crisp, varied visual components
function cardBlock({ kicker, title, body, accent = '#171717', fill = '#ffffff', w = 260, h = 152 }) {
  return [
    rect('c_bg', 0, 0, w, h, '', { stroke: accent, fill, radius: 10, strokeWidth: 1.5 }),
    rect('c_top', 1, 1, w - 2, 28, `  ${kicker}`, { stroke: 'transparent', fill: accent, textColor: '#ffffff', radius: 9, fontSize: 11, fontWeight: '600', align: 'left' }),
    txt('c_title', 14, 38, w - 28, 24, title, { size: 14, weight: '700' }),
    txt('c_body', 14, 66, w - 28, h - 76, body, { size: 12, weight: '400', color: '#52525b' }),
  ];
}

function pairFlow({ leftTitle, rightTitle, relation = '→', leftFill = '#eff6ff', rightFill = '#ecfdf5', leftStroke = '#2563eb', rightStroke = '#059669' }) {
  return [
    rect('p_l', 0, 0, 176, 86, leftTitle, { fill: leftFill, stroke: leftStroke, align: 'center', fontSize: 13 }),
    rect('p_r', 248, 0, 176, 86, rightTitle, { fill: rightFill, stroke: rightStroke, align: 'center', fontSize: 13 }),
    arrow('p_a', 176, 43, 248, 43, 'p_l', 'right', 'p_r', 'left', '#52525b'),
    txt('p_lbl', 180, 16, 66, 20, relation, { size: 11, weight: '600', align: 'center', color: '#52525b' }),
  ];
}

function trioRow({ header, items, accent = '#171717', fills = ['#ffffff', '#f8fafc', '#ffffff'] }) {
  const out = [txt('t_hdr', 0, 0, 520, 24, header, { size: 14, weight: '700', color: accent })];
  items.forEach((it, idx) => {
    out.push(rect(`t_${idx}`, idx * 178, 32, 166, 98, it, { fill: fills[idx % fills.length], stroke: accent, align: 'left', fontSize: 12 }));
  });
  return out;
}

function hubSpoke({ center, spokes, stroke = '#2563eb', fill = '#eff6ff' }) {
  const out = [ellipse('hs_c', 150, 105, 140, 74, center, { stroke, fill, fontSize: 13 })];
  const coords = [
    [0, 0, 'right', 'left'],
    [300, 0, 'left', 'right'],
    [0, 210, 'right', 'left'],
    [300, 210, 'left', 'right'],
  ];
  spokes.slice(0, 4).forEach((s, i) => {
    const [sx, sy, a1, a2] = coords[i];
    out.push(rect(`hs_${i}`, sx, sy, 136, 58, s, { stroke: '#52525b', fill: '#ffffff', align: 'center', fontSize: 12 }));
    out.push(arrow(`hs_a${i}`, 220, 142, sx + 68, sy + 29, 'hs_c', a2, `hs_${i}`, a1, '#71717a'));
  });
  return out;
}

function decisionFork({ question, yesText, noText }) {
  return [
    diamond('df_q', 110, 0, 180, 104, question, { stroke: '#2563eb', fill: '#eff6ff', fontSize: 12.5 }),
    rect('df_y', 0, 144, 165, 72, yesText, { stroke: '#059669', fill: '#ecfdf5', align: 'center', fontSize: 12 }),
    rect('df_n', 235, 144, 165, 72, noText, { stroke: '#dc2626', fill: '#fef2f2', align: 'center', fontSize: 12 }),
    arrow('df_ay', 155, 78, 82, 144, 'df_q', 'left', 'df_y', 'top', '#059669'),
    arrow('df_an', 245, 78, 317, 144, 'df_q', 'right', 'df_n', 'top', '#dc2626'),
  ];
}

function stackedLayers({ title, layers, colors }) {
  const out = [txt('sl_h', 0, 0, 320, 24, title, { size: 14, weight: '700' })];
  layers.forEach((lbl, idx) => {
    const w = 320 - idx * 36;
    const x = idx * 18;
    out.push(rect(`sl_${idx}`, x, 32 + idx * 52, w, 44, lbl, { fill: colors[idx % colors.length], stroke: '#171717', align: 'center', fontSize: 12.5 }));
  });
  return out;
}

function miniMatrix({ title, tl, tr, bl, br, xAxis = 'Impact →', yAxis = 'Effort ↑' }) {
  return [
    txt('mm_t', 26, 0, 320, 24, title, { size: 14, weight: '700' }),
    rect('mm_tl', 26, 30, 158, 92, tl, { fill: '#ecfdf5', stroke: '#059669', align: 'center', fontSize: 12 }),
    rect('mm_tr', 188, 30, 158, 92, tr, { fill: '#eff6ff', stroke: '#2563eb', align: 'center', fontSize: 12 }),
    rect('mm_bl', 26, 126, 158, 92, bl, { fill: '#f4f4f5', stroke: '#71717a', align: 'center', fontSize: 12 }),
    rect('mm_br', 188, 126, 158, 92, br, { fill: '#fef2f2', stroke: '#dc2626', align: 'center', fontSize: 12 }),
    txt('mm_x', 26, 224, 320, 20, xAxis, { size: 11, align: 'center', color: '#52525b' }),
    txt('mm_y', 0, 110, 24, 24, yAxis.slice(0, 2), { size: 11, color: '#52525b' }),
  ];
}

function orgNode({ lead, reports, stroke = '#171717' }) {
  const out = [rect('og_0', 130, 0, 176, 62, lead, { stroke, fill: '#f4f4f5', align: 'center', fontSize: 13 })];
  reports.forEach((rep, i) => {
    const rx = i * 150;
    out.push(rect(`og_${i + 1}`, rx, 110, 136, 56, rep, { stroke: '#52525b', fill: '#ffffff', align: 'center', fontSize: 12 }));
    out.push(arrow(`og_a${i}`, 218, 62, rx + 68, 110, 'og_0', 'bottom', `og_${i + 1}`, 'top', '#71717a'));
  });
  return out;
}

// 110 Component Specifications
const SPECS = [
  // 1. Business Models (10)
  ['bm-value-prop', 'business-models', 'Value Proposition Block', 'Värdeerbjudande-block', 'Core offer, target benefit, and differentiation.', 'Kärnerbjudande, nytta och differentiering.', ['canvas', 'offer'], () => cardBlock({ kicker: 'VALUE PROPOSITION', title: 'Core Customer Promise', body: '• Primary problem solved\n• Quantified outcome\n• Why choose us vs status quo', accent: '#171717' })],
  ['bm-customer-segment', 'business-models', 'Customer Segment Card', 'Kundsegmentkort', 'Ideal buyer profile, budget, and purchase trigger.', 'Idealkund, budget och köputlösare.', ['segment', 'icp'], () => cardBlock({ kicker: 'CUSTOMER SEGMENT', title: 'Primary Buyer Profile', body: '• Segment & company size\n• Buying trigger\n• Decision makers', accent: '#2563eb', fill: '#f8fafc' })],
  ['bm-key-partner', 'business-models', 'Key Partner Block', 'Nyckelpartner-block', 'Partner role, value exchange, and dependency.', 'Partnerroll, värdeutbyte och beroende.', ['partner'], () => cardBlock({ kicker: 'KEY PARTNER', title: 'Strategic Partner', body: '• Resource or channel provided\n• Incentive / rev share\n• Risk mitigation', accent: '#0891b2' })],
  ['bm-key-resource', 'business-models', 'Key Resource Card', 'Nyckelresurskort', 'Critical IP, talent, data, or infrastructure asset.', 'Kritisk IP, kompetens, data eller infrastruktur.', ['resource'], () => cardBlock({ kicker: 'KEY RESOURCE', title: 'Core Asset / Capability', body: '• Proprietary data or IP\n• Core team skill\n• Defensibility score', accent: '#7c3aed' })],
  ['bm-key-activity', 'business-models', 'Key Activity Block', 'Nyckelaktivitet', 'High-leverage operational loop driving value.', 'Värdeskapande nyckelaktivitet.', ['operations'], () => cardBlock({ kicker: 'KEY ACTIVITY', title: 'Core Operational Loop', body: '• Weekly recurring action\n• Owner & KPI\n• Bottleneck watch', accent: '#059669' })],
  ['bm-channel-node', 'business-models', 'Distribution Channel Card', 'Distributionskanal', 'Acquisition, delivery, and conversion economics.', 'Anskaffnings- och leveranskanal.', ['channel'], () => cardBlock({ kicker: 'CHANNEL', title: 'Go-To-Market Channel', body: '• Reach mechanism\n• Estimated CAC\n• Conversion bottleneck', accent: '#d97706' })],
  ['bm-cost-structure', 'business-models', 'Cost Structure Block', 'Kostnadsstruktur', 'Fixed vs variable cost breakdown.', 'Fasta och rörliga kostnader.', ['cost'], () => cardBlock({ kicker: 'COST STRUCTURE', title: 'Fixed & Variable Drivers', body: '• Fixed: Team, tooling, infra\n• Variable: COGS, support, fees\n• Scale leverage point', accent: '#dc2626' })],
  ['bm-customer-rel', 'business-models', 'Customer Relationship Block', 'Kundrelation', 'Self-serve, hybrid, or dedicated account model.', 'Självservice, hybrid eller dedikerad support.', ['retention'], () => cardBlock({ kicker: 'RELATIONSHIP', title: 'Onboarding & Retention Model', body: '• Touch model (Self-serve / High-touch)\n• Expansion motion\n• Renewal trigger', accent: '#0f766e' })],
  ['bm-unit-econ', 'business-models', 'Unit Economics Summary', 'Enhetsekonomi', 'ARPU, gross margin, payback, and LTV:CAC.', 'ARPU, bruttomarginal, återbetalningstid och LTV:CAC.', ['metrics', 'saas'], () => trioRow({ header: 'Unit Economics Snapshot', items: ['ARPU / Month\n$149\nGross Margin: 82%', 'CAC & Payback\n$850 CAC\n6.9 mo payback', 'LTV : CAC\n4.2x ratio\nTarget: > 3.0x'], accent: '#171717' })],
  ['bm-unfair-adv', 'business-models', 'Moat & Unfair Advantage', 'Konkurrensfördel / Moat', 'Defensible moat factors that compound over time.', 'Försvarbara fördelar som växer över tid.', ['moat'], () => cardBlock({ kicker: 'DEFENSIBILITY', title: 'Compounding Moat', body: '• Network effect or switching cost\n• Proprietary workflow data\n• Brand & community trust', accent: '#4338ca' })],

  // 2. Revenue & Finance (10)
  ['rf-pricing-tier', 'revenue-finance', 'Subscription Pricing Tier', 'Prenumerationsnivå', 'Plan name, monthly price, limits, and target persona.', 'Plannamn, månadspris, gränser och målgrupp.', ['pricing', 'saas'], () => cardBlock({ kicker: 'PRICING TIER · PRO', title: '$49 / user / month', body: '• Target: Growing teams (10–100)\n• Includes: Unlimited boards, SSO\n• Annual discount: 20%', accent: '#171717', h: 164 })],
  ['rf-usage-tier', 'revenue-finance', 'Usage-Based Pricing Block', 'Förbrukningsbaserad modell', 'Metered value metric, base fee, and overage tiers.', 'Värdemått, grundavgift och volymtrappa.', ['usage', 'pricing'], () => cardBlock({ kicker: 'USAGE MODEL', title: 'Base + Metered Consumption', body: '• Value metric: Active workspaces\n• Base platform fee: $199/mo\n• Overage: $0.12 / unit', accent: '#2563eb' })],
  ['rf-freemium-split', 'revenue-finance', 'Freemium vs Paid Split', 'Freemium vs Betalplan', 'Clear boundary between free utility and paid upgrade trigger.', 'Gräns mellan gratisversion och uppgradering.', ['freemium'], () => pairFlow({ leftTitle: 'Free Tier\nCore utility\nViral sharing', rightTitle: 'Paid Upgrade\nTeam permissions\nExports & scale', relation: 'Upgrade' })],
  ['rf-margin-waterfall', 'revenue-finance', 'Margin Breakdown Stack', 'Marginaltrappa', 'Gross revenue down to net contribution margin.', 'Bruttointäkt ned till täckningsbidrag.', ['margin', 'finance'], () => stackedLayers({ title: 'Contribution Margin Stack', layers: ['Gross Revenue · 100%', 'Direct COGS & Payment Fees · -18%', 'Gross Profit · 82%', 'CAC & Variable Support · -24%', 'Net Contribution · 58%'], colors: ['#eff6ff', '#fef2f2', '#ecfdf5', '#fff7ed', '#f4f4f5'] })],
  ['rf-cac-ltv', 'revenue-finance', 'CAC vs LTV Comparator', 'CAC mot LTV', 'Side-by-side acquisition cost vs lifetime value.', 'Jämförelse mellan anskaffningskostnad och livstidsvärde.', ['ltv', 'cac'], () => pairFlow({ leftTitle: 'Blended CAC\n$620\nPaid + Content', rightTitle: '3-Year LTV\n$3,100\n5.0x LTV/CAC', relation: 'vs', leftFill: '#fff7ed', leftStroke: '#d97706' })],
  ['rf-runway-block', 'revenue-finance', 'Cash Runway Block', 'Kassaflöde & Runway', 'Cash balance, monthly net burn, and zero-cash date.', 'Kassasaldo, månatlig burn och runway.', ['runway', 'cash'], () => cardBlock({ kicker: 'CASH RUNWAY', title: '18 Months Runway', body: '• Cash on hand: $1.44M\n• Net monthly burn: $80K\n• Milestone: Break-even M14', accent: '#059669' })],
  ['rf-breakeven', 'revenue-finance', 'Break-Even Threshold Card', 'Nollpunktsanalys', 'Fixed monthly overhead divided by unit contribution.', 'Fasta kostnader delat med täckningsbidrag.', ['breakeven'], () => cardBlock({ kicker: 'BREAK-EVEN POINT', title: '240 Active Customers', body: '• Fixed monthly cost: $28,800\n• Contribution / customer: $120\n• Safety buffer: +20%', accent: '#0891b2' })],
  ['rf-cashflow-pair', 'revenue-finance', 'Monthly Inflow / Outflow', 'In- och utflöde', 'Recurring revenue inflows paired against major expenses.', 'Återkommande intäkter mot stora utgifter.', ['cashflow'], () => pairFlow({ leftTitle: 'Inflows\nMRR + Services\n+$92,000 / mo', rightTitle: 'Outflows\nPayroll + Infra\n-$74,000 / mo', relation: 'Net +$18K', leftFill: '#ecfdf5', leftStroke: '#059669', rightFill: '#fef2f2', rightStroke: '#dc2626' })],
  ['rf-budget-row', 'revenue-finance', 'Quarterly Budget Allocation', 'Kvartalsbudget', 'Three-bucket departmental budget split.', 'Tre-delad budgetfördelning per avdelning.', ['budget'], () => trioRow({ header: 'Quarterly Budget Split', items: ['Product & Eng\n45% · $180K\nCore roadmap', 'Growth & Sales\n35% · $140K\nDemand & pilots', 'Ops & Reserve\n20% · $80K\nBuffer & legal'], accent: '#2563eb' })],
  ['rf-rev-stream', 'revenue-finance', 'Revenue Stream Card', 'Intäktsström', 'Single revenue line with billing cadence and margin.', 'Enskild intäktsström med fakturering och marginal.', ['revenue'], () => cardBlock({ kicker: 'REVENUE STREAM', title: 'Annual Enterprise License', body: '• Billing: Annual upfront\n• Avg contract: $24,000\n• Net retention target: 118%', accent: '#171717' })],

  // 3. Partnerships & Ecosystems (9)
  ['pe-alliance', 'partnerships-ecosystems', 'Strategic Alliance Pair', 'Strategisk allians', 'Two organizations with mutual value exchange.', 'Två parter med ömsesidigt värdeutbyte.', ['alliance'], () => pairFlow({ leftTitle: 'Our Platform\nWorkflow + Users', rightTitle: 'Alliance Partner\nDistribution + Trust', relation: 'Mutual' })],
  ['pe-dist-partner', 'partnerships-ecosystems', 'Distribution Partner Node', 'Distributionspartner', 'Channel partner profile, commission, and enablement.', 'Kanalpartner, provision och stöd.', ['channel'], () => cardBlock({ kicker: 'DISTRIBUTION PARTNER', title: 'Agency / Reseller Tier', body: '• Commission: 20% recurring\n• Co-selling support needed\n• Target: 15 active partners', accent: '#7c3aed' })],
  ['pe-supplier-buyer', 'partnerships-ecosystems', 'Value Chain Link', 'Värdekedjelänk', 'Upstream supplier flowing into downstream delivery.', 'Leverantörsflöde till leverans.', ['supply'], () => pairFlow({ leftTitle: 'Upstream Supplier\nCore Inputs / API', rightTitle: 'End Customer\nFinished Outcome', relation: 'Delivers' })],
  ['pe-ecosystem-hub', 'partnerships-ecosystems', 'Ecosystem Hub & Spoke', 'Ekosystem-nav', 'Central platform surrounded by 4 ecosystem actors.', 'Central plattform omgiven av 4 ekosystemaktörer.', ['ecosystem'], () => hubSpoke({ center: 'Core Platform', spokes: ['Data Partners', 'Integrations', 'Agencies', 'End Customers'] })],
  ['pe-twosided-loop', 'partnerships-ecosystems', 'Two-Sided Marketplace Loop', 'Tvåsidig marknadsplats', 'Supply-side and demand-side liquidity reinforcement.', 'Utbuds- och efterfrågesnurra.', ['marketplace'], () => pairFlow({ leftTitle: 'Supply Side\nCreators / Vendors', rightTitle: 'Demand Side\nBuyers / Teams', relation: 'Liquidity', leftFill: '#f5f3ff', leftStroke: '#7c3aed' })],
  ['pe-comarketing', 'partnerships-ecosystems', 'Co-Marketing Exchange', 'Samskapad marknadsföring', 'Shared webinar, bundle, or audience swap.', 'Gemensam kampanj eller målgruppsutbyte.', ['comarketing'], () => cardBlock({ kicker: 'CO-MARKETING', title: 'Joint Campaign Brief', body: '• Shared asset: Benchmark report\n• Audience overlap: ~35%\n• Lead split rule: Opt-in shared', accent: '#0891b2' })],
  ['pe-api-partner', 'partnerships-ecosystems', 'Integration Partner Card', 'Integrationspartner', 'Technical connector scope and shared customer demand.', 'Teknisk integration och kundbehov.', ['api', 'integration'], () => cardBlock({ kicker: 'INTEGRATION', title: 'Native Connector Scope', body: '• Sync direction: Bi-directional\n• Auth: OAuth 2.0\n• Customer requests: 42', accent: '#2563eb' })],
  ['pe-reseller-chain', 'partnerships-ecosystems', '3-Tier Channel Chain', 'Kanal-kedja i 3 led', 'Vendor → Partner → End Buyer value chain.', 'Leverantör → Partner → Slutkund.', ['reseller'], () => trioRow({ header: 'Indirect Channel Chain', items: ['1. Vendor\nProduct & SLA\n70% net', '2. Regional Partner\nSales & Setup\n30% margin', '3. Enterprise Buyer\nTurnkey adoption\nLocal support'], accent: '#059669' })],
  ['pe-jv-split', 'partnerships-ecosystems', 'Joint Venture Governance', 'Samriskbolag / JV', 'Ownership, IP rights, and operational split.', 'Ägarandel, IP-rättigheter och ansvarsfördelning.', ['jv'], () => cardBlock({ kicker: 'JOINT VENTURE', title: 'Governance & Split', body: '• Ownership: 50 / 50\n• IP ownership: Jointly licensed\n• Exit / buyout clause defined', accent: '#171717' })],

  // 4. Market & Competitors (9)
  ['mc-tam-sam-som', 'market-competitors', 'TAM / SAM / SOM Stack', 'TAM / SAM / SOM-trappa', 'Layered addressable, serviceable, and obtainable market.', 'Skiktad marknadsstorlek från TAM till SOM.', ['market', 'sizing'], () => stackedLayers({ title: 'Market Sizing (TAM / SAM / SOM)', layers: ['TAM · Global Market ($4.2B)', 'SAM · Serviceable Segment ($680M)', 'SOM · 3-Year Obtainable ($28M)'], colors: ['#eff6ff', '#dbeafe', '#bfdbfe'] })],
  ['mc-competitor-card', 'market-competitors', 'Competitor Snapshot Card', 'Konkurrentkort', 'Positioning, pricing, key strength, and main vulnerability.', 'Positionering, pris, styrka och svaghet.', ['competitor'], () => cardBlock({ kicker: 'COMPETITOR PROFILE', title: 'Competitor Name', body: '• Pricing: $29–$99 / seat\n• Strength: Brand & templates\n• Gap: Heavy UI, no local-first option', accent: '#dc2626' })],
  ['mc-parity-row', 'market-competitors', 'Feature Parity Comparison', 'Funktionsjämförelse', 'Three-column Us vs Leader vs Niche comparison.', 'Trekolumnsjämförelse mellan oss och konkurrenter.', ['comparison'], () => trioRow({ header: 'Competitive Comparison', items: ['Our Solution\n• Local-first speed\n• Modular workspace', 'Market Leader\n• Large ecosystem\n• High seat price', 'Niche Player\n• Single use case\n• Limited scale'], accent: '#171717' })],
  ['mc-positioning-2x2', 'market-competitors', 'Positioning 2x2 Map', 'Positioneringskarta 2x2', 'Four-quadrant strategic market positioning map.', 'Fyrfältsmatris för marknadspositionering.', ['positioning'], () => miniMatrix({ title: 'Market Positioning Map', tl: 'Niche Specialists', tr: 'Category Leaders', bl: 'Legacy / Low-Cost', br: 'Broad Commodity', xAxis: 'Breadth of Platform →', yAxis: 'Price' })],
  ['mc-trend-signal', 'market-competitors', 'Market Trend Signal', 'Marknadstrend', 'Macro shift, supporting signal, and timing window.', 'Makrotrend, belägg och tidsfönster.', ['trend'], () => cardBlock({ kicker: 'MARKET SIGNAL', title: 'Observed Industry Shift', body: '• Driver: Privacy & local-first tools\n• Evidence: +40% enterprise RFPs\n• Window: 12–24 months', accent: '#0891b2' })],
  ['mc-entry-barrier', 'market-competitors', 'Entry Barrier Card', 'Inträdesbarriär', 'Capital, regulatory, or distribution hurdle.', 'Kapital-, regelverks- eller distributionshinder.', ['barrier'], () => cardBlock({ kicker: 'BARRIER TO ENTRY', title: 'Compliance & Trust Gate', body: '• Requirement: EU data residency\n• Effort to clear: Medium\n• Advantage once cleared: High', accent: '#d97706' })],
  ['mc-switching-cost', 'market-competitors', 'Switching Cost Block', 'Byteskostnad', 'Migration friction keeping customers on legacy tools.', 'Friktion som hindrar kundbyte.', ['switching'], () => cardBlock({ kicker: 'SWITCHING FRICTION', title: 'Migration & Lock-In Factors', body: '• Data export difficulty\n• Team retraining time\n• How we reduce friction: JSON/Mermaid import', accent: '#7c3aed' })],
  ['mc-substitute', 'market-competitors', 'Substitute Threat Card', 'Substituthot', 'Non-obvious alternative customers currently use.', 'Alternativ kunderna använder idag.', ['substitute'], () => cardBlock({ kicker: 'SUBSTITUTE', title: 'Status Quo Alternative', body: '• Current habit: Spreadsheets + Docs\n• Why they stay: Zero learning curve\n• Trigger to switch: Visual complexity', accent: '#52525b' })],
  ['mc-buyer-persona', 'market-competitors', 'Buyer Persona Card', 'Köparpersona', 'Role, top KPI, daily frustration, and buying criteria.', 'Roll, nyckeltal, frustration och köpkriterier.', ['persona'], () => cardBlock({ kicker: 'BUYER PERSONA', title: 'Head of Operations', body: '• KPI: Delivery predictability\n• Pain: Scattered docs & plans\n• Criteria: Fast adoption, clear ROI', accent: '#2563eb' })],

  // 5. SWOT & PESTLE (10)
  ['sp-strength', 'swot-pestle', 'SWOT · Strength Card', 'SWOT · Styrka', 'Internal strength card ready to cluster.', 'Internt styrkekort för SWOT-analys.', ['swot'], () => cardBlock({ kicker: 'STRENGTH', title: 'Internal Advantage', body: '• What we do better than peers\n• Evidence / customer proof', accent: '#059669', fill: '#ecfdf5', h: 132 })],
  ['sp-weakness', 'swot-pestle', 'SWOT · Weakness Card', 'SWOT · Svaghet', 'Internal gap or bottleneck card.', 'Internt svaghetskort för SWOT-analys.', ['swot'], () => cardBlock({ kicker: 'WEAKNESS', title: 'Internal Gap', body: '• Where we lose time or deals\n• Root cause to address', accent: '#d97706', fill: '#fffbeb', h: 132 })],
  ['sp-opportunity', 'swot-pestle', 'SWOT · Opportunity Card', 'SWOT · Möjlighet', 'External tailwind or underserved niche.', 'Extern möjlighet för SWOT-analys.', ['swot'], () => cardBlock({ kicker: 'OPPORTUNITY', title: 'External Tailwind', body: '• Underserved segment or trend\n• Expected upside if captured', accent: '#2563eb', fill: '#eff6ff', h: 132 })],
  ['sp-threat', 'swot-pestle', 'SWOT · Threat Card', 'SWOT · Hot', 'External risk, competitor move, or macro shift.', 'Externt hot för SWOT-analys.', ['swot'], () => cardBlock({ kicker: 'THREAT', title: 'External Risk', body: '• Competitive or regulatory shift\n• Early warning indicator', accent: '#dc2626', fill: '#fef2f2', h: 132 })],
  ['sp-political', 'swot-pestle', 'PESTLE · Political Factor', 'PESTLE · Politisk faktor', 'Policy, trade, or public procurement factor.', 'Policy, handel eller upphandling.', ['pestle'], () => cardBlock({ kicker: 'PESTLE · POLITICAL', title: 'Policy & Public Sector', body: '• Tax / subsidy shifts\n• Regional trade policy', accent: '#1d4ed8', h: 128 })],
  ['sp-economic', 'swot-pestle', 'PESTLE · Economic Factor', 'PESTLE · Ekonomisk faktor', 'Interest rates, budgets, and macro spending.', 'Räntor, budgetar och konjunktur.', ['pestle'], () => cardBlock({ kicker: 'PESTLE · ECONOMIC', title: 'Macro & Budget Climate', body: '• Enterprise IT spend trend\n• Currency / inflation effect', accent: '#047857', h: 128 })],
  ['sp-social', 'swot-pestle', 'PESTLE · Social Factor', 'PESTLE · Social faktor', 'Workforce habits, demographics, and culture.', 'Arbetsvanor, demografi och kultur.', ['pestle'], () => cardBlock({ kicker: 'PESTLE · SOCIAL', title: 'Work & Culture Shift', body: '• Distributed async collaboration\n• Visual thinking adoption', accent: '#7c3aed', h: 128 })],
  ['sp-tech', 'swot-pestle', 'PESTLE · Technological Factor', 'PESTLE · Teknisk faktor', 'AI, browser APIs, and platform disruption.', 'AI, webbläsar-API:er och teknikskiften.', ['pestle'], () => cardBlock({ kicker: 'PESTLE · TECHNOLOGICAL', title: 'Technology Enabler', body: '• Local-first browser capabilities\n• AI-assisted planning workflows', accent: '#0891b2', h: 128 })],
  ['sp-legal', 'swot-pestle', 'PESTLE · Legal Factor', 'PESTLE · Juridisk faktor', 'GDPR, data residency, and licensing compliance.', 'GDPR, datalagring och licenskrav.', ['pestle'], () => cardBlock({ kicker: 'PESTLE · LEGAL', title: 'Regulatory & Compliance', body: '• GDPR / EU AI Act scope\n• Contractual data ownership', accent: '#b45309', h: 128 })],
  ['sp-env', 'swot-pestle', 'PESTLE · Environmental Factor', 'PESTLE · Miljöfaktor', 'Sustainability, compute footprint, and ESG goals.', 'Hållbarhet, klimatavtryck och ESG.', ['pestle'], () => cardBlock({ kicker: 'PESTLE · ENVIRONMENTAL', title: 'Sustainability & ESG', body: '• Energy efficiency & green hosting\n• Customer ESG reporting needs', accent: '#15803d', h: 128 })],

  // 6. Value Proposition & Customers (8)
  ['vp-jobs', 'value-prop', 'Customer Jobs Card', 'Kundens uppgifter (JTBD)', 'Functional, social, and emotional jobs to be done.', 'Funktionella och emotionella jobb kunden vill lösa.', ['jtbd'], () => cardBlock({ kicker: 'CUSTOMER JOBS', title: 'What They Are Hiring Us For', body: '• Functional: Map complex plans fast\n• Social: Present clearly to leadership\n• Emotional: Feel in control', accent: '#171717' })],
  ['vp-pain', 'value-prop', 'Customer Pain Card', 'Kundsmärta', 'Frequency, severity, and current workaround cost.', 'Frekvens, allvar och nuvarande arbetskostnad.', ['pain'], () => cardBlock({ kicker: 'CUSTOMER PAIN', title: 'High-Severity Friction', body: '• Symptom: Too many disconnected tools\n• Frequency: Daily\n• Cost: 4+ hrs/week lost', accent: '#dc2626', fill: '#fef2f2' })],
  ['vp-gain', 'value-prop', 'Customer Gain Card', 'Kundnytta', 'Desired outcome, speed improvement, or quality lift.', 'Önskat utfall, tidsbesparing eller kvalitetslyft.', ['gain'], () => cardBlock({ kicker: 'CUSTOMER GAIN', title: 'Desired Outcome', body: '• Faster alignment in 1 meeting\n• Single visual source of truth\n• Portable export anytime', accent: '#059669', fill: '#ecfdf5' })],
  ['vp-reliever', 'value-prop', 'Pain Reliever Block', 'Smärtlindrare', 'Specific product capability eliminating a customer pain.', 'Produktfunktion som löser kundsmärtan.', ['reliever'], () => cardBlock({ kicker: 'PAIN RELIEVER', title: 'How We Remove Friction', body: '• Capability: Smart Objects + Docs\n• Eliminates context switching', accent: '#2563eb' })],
  ['vp-creator', 'value-prop', 'Gain Creator Block', 'Värdeskapare', 'Feature that creates measurable upside.', 'Funktion som skapar mätbart mervärde.', ['creator'], () => cardBlock({ kicker: 'GAIN CREATOR', title: 'How We Multiply Value', body: '• Connected boards + AI interchange\n• Reusable organizational knowledge', accent: '#7c3aed' })],
  ['vp-before-after', 'value-prop', 'Before → After Contrast', 'Före → Efter-kontrast', 'Side-by-side transformation story for customer pitch.', 'Jämförelse av nuläge mot önskat läge.', ['story'], () => pairFlow({ leftTitle: 'Before\nFragmented notes\nSlow decisions', rightTitle: 'After\nVisual workspace\nClear ownership', relation: 'Shift', leftFill: '#fef2f2', leftStroke: '#dc2626' })],
  ['vp-differentiator', 'value-prop', 'Core Differentiator Card', 'Kärndifferentierare', 'Only-ness statement distinguishing your offering.', 'Det som gör erbjudandet unikt.', ['diff'], () => cardBlock({ kicker: 'DIFFERENTIATOR', title: 'Why Us & Only Us', body: '• Local-first privacy by design\n• Native workspace module\n• Open JSON interchange', accent: '#0f766e' })],
  ['vp-proof', 'value-prop', 'Customer Proof Card', 'Kundbevis', 'Case outcome, metric, and quote placeholder.', 'Kundresultat, mätetal och citat.', ['proof'], () => cardBlock({ kicker: 'EVIDENCE & PROOF', title: 'Verified Customer Outcome', body: '• Metric: -40% planning cycle time\n• Quote: "Finally one place for strategy."\n• Source: Pilot Team A', accent: '#171717' })],

  // 7. Org & Stakeholders (8)
  ['org-exec', 'org-structures', 'Executive Sponsor Node', 'Sponsor / Ledningsnod', 'Decision authority, expectations, and update cadence.', 'Beslutsrätt, förväntningar och uppdateringstakt.', ['org'], () => cardBlock({ kicker: 'SPONSOR', title: 'Executive Sponsor', body: '• Mandate: Budget & strategic sign-off\n• Cadence: Bi-weekly brief', accent: '#171717', h: 126 })],
  ['org-squad', 'org-structures', 'Cross-Functional Squad', 'Tvärfunktionellt team', 'Lead plus 3 specialist roles connected cleanly.', 'Teamledare med tre specialistroller.', ['team'], () => orgNode({ lead: 'Product Squad Lead', reports: ['Design', 'Engineering', 'Go-To-Market'] })],
  ['org-team-tree', 'org-structures', 'Department Tree Unit', 'Avdelningsträd', 'VP / Director node with 3 direct report boxes.', 'Chef med tre direktrapporterande enheter.', ['hierarchy'], () => orgNode({ lead: 'VP / Department Head', reports: ['Unit A', 'Unit B', 'Unit C'], stroke: '#2563eb' })],
  ['org-raci', 'org-structures', 'RACI Ownership Strip', 'RACI-ansvarsblock', 'Responsible, Accountable, Consulted, Informed.', 'Ansvarig, Beslutande, Rådfrågad, Informerad.', ['raci'], () => trioRow({ header: 'RACI Responsibility Block', items: ['R · Responsible\nExecutes work\nOwner: Lead', 'A · Accountable\nFinal sign-off\nOwner: Sponsor', 'C / I · Consult & Inform\nStakeholders\nWeekly update'], accent: '#171717' })],
  ['org-stakeholder', 'org-structures', 'Stakeholder Map Card', 'Intressentkort', 'Influence level, stance, and engagement plan.', 'Inflytande, inställning och engagemangsplan.', ['stakeholder'], () => cardBlock({ kicker: 'STAKEHOLDER', title: 'Key Stakeholder', body: '• Influence: High · Interest: High\n• Stance: Supportive\n• Action: Involve in design review', accent: '#0891b2' })],
  ['org-advisory', 'org-structures', 'Advisory Role Card', 'Rådgivarroll', 'External advisor domain expertise and focus.', 'Extern rådgivare och expertisområde.', ['advisor'], () => cardBlock({ kicker: 'ADVISOR', title: 'Domain Advisor', body: '• Expertise: Enterprise B2B scaling\n• Cadence: Monthly review', accent: '#7c3aed', h: 126 })],
  ['org-interface', 'org-structures', 'Team Interface Contract', 'Gränssnitt mellan team', 'Explicit handoff inputs and SLA between two teams.', 'Överlämning och SLA mellan två team.', ['handoff'], () => pairFlow({ leftTitle: 'Team A\nDelivers Spec & Assets', rightTitle: 'Team B\nBuilds & Ships', relation: 'SLA 48h' })],
  ['org-governance', 'org-structures', 'Steering Cadence Card', 'Styrgruppstakt', 'Weekly, monthly, and quarterly review rhythm.', 'Vecko-, månads- och kvartalsrytm.', ['cadence'], () => trioRow({ header: 'Operating Cadence', items: ['Weekly\n15m standup\nBlockers & focus', 'Monthly\nKPI & budget\nCourse-correct', 'Quarterly\nOKR reset\nStrategy review'], accent: '#059669' })],

  // 8. Opportunities & Decisions (9)
  ['od-opp-score', 'opportunity-decisions', 'Opportunity Evaluation Card', 'Möjlighetsbedömning', 'Impact, confidence, effort, and strategic fit.', 'Effekt, säkerhet, insats och strategisk passform.', ['opportunity'], () => cardBlock({ kicker: 'OPPORTUNITY SCORE', title: 'New Initiative Idea', body: '• Upside: High · Effort: Medium\n• Confidence: 70%\n• Next step: 2-week discovery', accent: '#059669' })],
  ['od-decision-gate', 'opportunity-decisions', 'Decision Gate Fork', 'Beslutspunkt (Ja/Nej)', 'Diamond decision node branching into Approve or Pivot.', 'Beslutsromb med två tydliga utfall.', ['decision'], () => decisionFork({ question: 'Meets Go\nCriteria?', yesText: 'Approve & Fund\nMove to execution', noText: 'Pause or Pivot\nDocument learnings' })],
  ['od-pros-cons', 'opportunity-decisions', 'Pros & Cons Split', 'För- och nackdelar', 'Balanced two-column option evaluation.', 'Balanserad tvåkolumnsutvärdering.', ['pros', 'cons'], () => pairFlow({ leftTitle: 'Pros\n• Fast time-to-value\n• Low fixed cost', rightTitle: 'Cons\n• Manual setup\n• Narrow initial scope', relation: 'vs', leftFill: '#ecfdf5', leftStroke: '#059669', rightFill: '#fef2f2', rightStroke: '#dc2626' })],
  ['od-tradeoff', 'opportunity-decisions', 'Strategic Trade-Off Card', 'Strategisk avvägning', 'Explicitly choose Option A over Option B and document why.', 'Tydligt vägval med motivering.', ['tradeoff'], () => cardBlock({ kicker: 'STRATEGIC TRADE-OFF', title: 'Depth vs Breadth', body: '• We choose: Workflow depth\n• We consciously defer: Broad integrations\n• Revisit date: Q4', accent: '#7c3aed' })],
  ['od-weighted-row', 'opportunity-decisions', 'Weighted Criteria Block', 'Viktade beslutskriterier', 'Score options across 3 weighted decision dimensions.', 'Poängsätt alternativ mot tre viktade kriterier.', ['matrix'], () => trioRow({ header: 'Decision Criteria Weights', items: ['Customer Impact\nWeight: 45%\nScore: 4 / 5', 'Feasibility\nWeight: 30%\nScore: 5 / 5', 'Strategic Fit\nWeight: 25%\nScore: 4 / 5'], accent: '#2563eb' })],
  ['od-gonogo', 'opportunity-decisions', 'Go / No-Go Checklist Card', 'Go / No-Go-kontroll', 'Mandatory readiness criteria before launch or investment.', 'Obligatoriska krav före beslut eller lansering.', ['launch'], () => cardBlock({ kicker: 'GO / NO-GO GATE', title: 'Launch Readiness Criteria', body: '☐ Customer pilot validated\n☐ Support docs published\n☐ Risk mitigation signed off', accent: '#171717' })],
  ['od-assumption', 'opportunity-decisions', 'Assumption & Validation Pair', 'Antagande & testpar', 'Riskiest assumption linked to cheapest validation experiment.', 'Riskant antagande kopplat till snabbtest.', ['assumption'], () => pairFlow({ leftTitle: 'Riskiest Assumption\nBuyers will pay annually', rightTitle: 'Validation Test\n5 pre-order interviews', relation: 'Test via', leftFill: '#fff7ed', leftStroke: '#d97706' })],
  ['od-scenarios', 'opportunity-decisions', '3-Scenario Forecast Strip', 'Tre-scenarioprognos', 'Conservative, Base, and Upside outcome cases.', 'Försiktigt, bas- och optimistiskt scenario.', ['scenario'], () => trioRow({ header: 'Scenario Modeling', items: ['Conservative\n+15% growth\nProtect cash', 'Base Case\n+40% growth\nPlanned hiring', 'Upside Case\n+85% growth\nAccelerate GTM'], accent: '#0891b2' })],
  ['od-decision-log', 'opportunity-decisions', 'Decision Log Record', 'Beslutslogg-post', 'Date, owner, context, decision, and review trigger.', 'Datum, ägare, kontext, beslut och uppföljning.', ['log'], () => cardBlock({ kicker: 'DECISION RECORD', title: 'ADR / Business Decision #01', body: '• Date: 2026-05-12 · Owner: Team\n• Decision: Adopt modular architecture\n• Rationale: Faster iteration & lower risk', accent: '#171717' })],

  // 9. Strategic Planning (8)
  ['st-north-star', 'strategic-planning', 'North Star Metric Card', 'Ledstjärnemått (North Star)', 'Primary long-term value metric and 3 input levers.', 'Huvudmått och drivande hävstänger.', ['northstar'], () => cardBlock({ kicker: 'NORTH STAR METRIC', title: 'Weekly Active Workspaces', body: '• Input 1: Activation rate\n• Input 2: Templates used / week\n• Input 3: 90-day retention', accent: '#171717', h: 158 })],
  ['st-okr-block', 'strategic-planning', 'OKR Objective + 3 KRs', 'OKR Mål + 3 Nyckelresultat', 'Qualitative objective linked to 3 measurable key results.', 'Kvalitativt mål med tre mätbara nyckelresultat.', ['okr'], () => orgNode({ lead: 'Objective: Win Mid-Market Segment', reports: ['KR1: 40 pilot teams', 'KR2: NPS > 55', 'KR3: <15m onboarding'], stroke: '#2563eb' })],
  ['st-pillar', 'strategic-planning', 'Strategic Pillar Card', 'Strategisk pelare', 'Multi-quarter capability theme with success metric.', 'Strategisk pelare med tydligt framgångsmått.', ['pillar'], () => cardBlock({ kicker: 'STRATEGIC PILLAR', title: 'Operational Excellence', body: '• Focus: Reliability & speed\n• Core initiatives: 3 active\n• Executive sponsor assigned', accent: '#0f766e' })],
  ['st-horizons', 'strategic-planning', 'Three Horizons Stack', 'Tre horisonter (H1/H2/H3)', 'Core business, emerging growth, and future bets.', 'Kärnverksamhet, tillväxt och framtida satsningar.', ['horizons'], () => trioRow({ header: 'McKinsey Three Horizons', items: ['H1 · Core (70%)\nDefend & optimize\nCurrent revenue', 'H2 · Emerging (20%)\nScale proven pilots\nNext 12–24 mo', 'H3 · Future (10%)\nExplore new options\nLong-term bets'], accent: '#171717' })],
  ['st-quarter-theme', 'strategic-planning', 'Quarterly Theme Banner', 'Kvartalstema', 'Focused theme card to anchor a quarterly roadmap.', 'Temakort för kvartalsplanering.', ['quarter'], () => cardBlock({ kicker: 'Q3 FOCUS THEME', title: 'From Adoption to Expansion', body: '• Primary goal: Double multi-board workflows\n• Non-goals: Custom enterprise billing', accent: '#2563eb' })],
  ['st-scope-card', 'strategic-planning', 'Initiative Scope Card', 'Initiativ-omfattning', 'In-scope, out-of-scope, and success definition.', 'Vad som ingår, inte ingår och framgångskriterier.', ['scope'], () => cardBlock({ kicker: 'INITIATIVE SCOPE', title: 'Project Scope Boundary', body: '• In scope: Core workflows & exports\n• Out of scope: External billing sync\n• Definition of done: Verified pilot', accent: '#059669' })],
  ['st-dependency', 'strategic-planning', 'Cross-Team Dependency', 'Beroende mellan initiativ', 'Upstream deliverable connected to downstream blocker.', 'Uppströmsleverans kopplad till nedströmsberoende.', ['dependency'], () => pairFlow({ leftTitle: 'Prerequisite\nSchema v2 finalized', rightTitle: 'Dependent Work\nImport/Export UI', relation: 'Unblocks', leftFill: '#fffbeb', leftStroke: '#d97706' })],
  ['st-bet-card', 'strategic-planning', 'Strategic Bet Card', 'Strategisk satsning', 'Hypothesis, investment cap, and kill criteria.', 'Hypotes, investeringstak och stoppkriterier.', ['bet'], () => cardBlock({ kicker: 'STRATEGIC BET', title: 'Bet: Self-Serve Templates', body: '• Cap: 6 weeks / 2 engineers\n• Upside: 2x organic signups\n• Kill criteria: <10% usage at 60d', accent: '#7c3aed' })],

  // 10. Project & Prioritization (9)
  ['pp-rice', 'project-prioritization', 'RICE Priority Card', 'RICE-prioriteringskort', 'Reach, Impact, Confidence, Effort score card.', 'Räckvidd, effekt, säkerhet och insats.', ['rice'], () => cardBlock({ kicker: 'RICE SCORE · 48', title: 'Feature / Initiative Title', body: '• Reach: 800/qtr · Impact: 2x\n• Confidence: 90% · Effort: 3w\n• Rank: Priority #1', accent: '#2563eb' })],
  ['pp-moscow', 'project-prioritization', 'MoSCoW Priority Lane', 'MoSCoW-prioritering', 'Must, Should, Could, Won’t scope breakdown.', 'Måste, Bör, Kan, Ska inte-indelning.', ['moscow'], () => trioRow({ header: 'MoSCoW Scope Cut', items: ['MUST HAVE\nCore launch items\nNon-negotiable', 'SHOULD / COULD\nHigh value adds\nIf capacity allows', 'WON’T THIS CYCLE\nExplicitly deferred\nNext release'], accent: '#171717' })],
  ['pp-impact-effort', 'project-prioritization', 'Impact vs Effort Matrix', 'Effekt mot insats-matris', 'Quick wins, major projects, fill-ins, and avoid.', 'Snabba vinster, stora projekt, fyllnad och undvik.', ['matrix'], () => miniMatrix({ title: 'Impact vs Effort', tl: 'Quick Wins\nDo First', tr: 'Major Projects\nPlan Carefully', bl: 'Fill-Ins\nLow Priority', br: 'Thankless Tasks\nAvoid / Defer', xAxis: 'Effort →', yAxis: 'Imp' })],
  ['pp-sprint-goal', 'project-prioritization', 'Sprint Goal Header', 'Sprintmål', 'Single crisp sprint objective, dates, and capacity.', 'Sprintmål, datum och teamkapacitet.', ['sprint'], () => cardBlock({ kicker: 'SPRINT 14 GOAL', title: 'Deliver Interactive Workspace v2.1', body: '• Dates: May 12 – May 23\n• Key demo: Smart Objects + Hub\n• Risk buffer: 15%', accent: '#059669' })],
  ['pp-milestone', 'project-prioritization', 'Milestone Gate Marker', 'Milstolpe', 'Diamond milestone with target date and deliverable.', 'Milstolpsmarkör med datum och leverans.', ['milestone'], () => [diamond('ms_d', 60, 0, 110, 96, 'M1\nBeta', { stroke: '#2563eb', fill: '#eff6ff', fontSize: 13 }), txt('ms_t', 0, 104, 230, 36, 'Target: June 15 · Sign-off ready', { size: 12, align: 'center', color: '#52525b' })]],
  ['pp-blocker', 'project-prioritization', 'Risk / Blocker Alert Card', 'Risk- och blockerkort', 'Owner, severity, impact, and mitigation action.', 'Ägare, allvarlighetsgrad och åtgärdsplan.', ['risk', 'blocker'], () => cardBlock({ kicker: 'RISK / BLOCKER', title: 'Mitigation Required', body: '• Severity: High · Owner: Ops\n• Impact: Delays pilot by 1 week\n• Mitigation: Parallel fallback path', accent: '#dc2626', fill: '#fef2f2' })],
  ['pp-acceptance', 'project-prioritization', 'Deliverable Acceptance Card', 'Acceptanskriterier', 'Clear sign-off checklist for a project deliverable.', 'Tydlig checklista för godkännande.', ['deliverable'], () => cardBlock({ kicker: 'ACCEPTANCE CRITERIA', title: 'Definition of Done', body: '☐ Functional tests verified\n☐ EN & SV copy reviewed\n☐ Zero regression on saved data', accent: '#171717' })],
  ['pp-capacity', 'project-prioritization', 'Team Capacity Split', 'Kapacitetsfördelning', 'Roadmap vs maintenance vs discovery allocation.', 'Fördelning mellan roadmap, underhåll och research.', ['capacity'], () => trioRow({ header: 'Weekly Capacity Allocation', items: ['Roadmap Build\n65%\nCore features', 'Bugs & Tech Debt\n20%\nReliability', 'Discovery & Docs\n15%\nNext cycle'], accent: '#0891b2' })],
  ['pp-retro', 'project-prioritization', 'Retro Keep / Drop / Try', 'Retrospektiv (Behåll/Släpp/Testa)', 'Three sticky notes ready for a sprint retro.', 'Tre klisterlappar för snabb retrospektiv.', ['retro'], () => [sticky('rt_1', 0, 0, 168, 130, 'KEEP\nWhat worked well?', '#bbf7d0'), sticky('rt_2', 182, 0, 168, 130, 'DROP\nWhat slowed us down?', '#fecaca'), sticky('rt_3', 364, 0, 168, 130, 'TRY\nOne experiment next sprint', '#bfdbfe')]],

  // 11. Growth & Marketing Funnels (9)
  ['gf-acq-node', 'growth-funnels', 'Acquisition Channel Card', 'Anskaffningskanal', 'Traffic source, cost, and conversion benchmark.', 'Trafikkälla, kostnad och konvertering.', ['acquisition'], () => cardBlock({ kicker: 'ACQUISITION', title: 'Organic Search & Content', body: '• Volume: 12K visits / mo\n• Signup CVR: 3.4%\n• Payback: < 2 months', accent: '#2563eb' })],
  ['gf-funnel-stack', 'growth-funnels', '4-Stage Funnel Block', '4-stegs konverteringstratt', 'Awareness → Consideration → Conversion → Retention.', 'Kännedom → Övervägande → Konvertering → Retention.', ['funnel'], () => stackedLayers({ title: 'Growth Funnel Snapshot', layers: ['1. Awareness · 10,000', '2. Activated Trial · 1,200 (12%)', '3. Paid Customer · 240 (20%)', '4. Retained 90d · 204 (85%)'], colors: ['#eff6ff', '#dbeafe', '#bbf7d0', '#dcfce7'] })],
  ['gf-retention-loop', 'growth-funnels', 'Retention Habit Loop', 'Retentionsloop', 'Trigger → Core Action → Value Reward cycle.', 'Utlösare → Handling → Värdeåterkoppling.', ['retention'], () => trioRow({ header: 'Core Retention Loop', items: ['1. Trigger\nWeekly planning\nTeam review', '2. Core Action\nUpdate board\nAdd findings', '3. Reward\nClarity & export\nShared context'], accent: '#059669' })],
  ['gf-referral', 'growth-funnels', 'Referral Flywheel Node', 'Rekommendationsmotor', 'Organic sharing loop and viral coefficient target.', 'Organisk delning och rekommendation.', ['referral'], () => cardBlock({ kicker: 'REFERRAL LOOP', title: 'Export & Share Catalyst', body: '• Share unit: Board JSON / SVG\n• Incentive: Template showcase\n• Target k-factor: 0.25', accent: '#7c3aed' })],
  ['gf-activation', 'growth-funnels', 'Activation Milestone Card', 'Aktiveringsmilstolpe', 'Aha-moment definition and onboarding checklist.', 'Aha-ögonblick och onboarding-steg.', ['activation'], () => cardBlock({ kicker: 'ACTIVATION AHA-MOMENT', title: 'First Completed Board < 10m', body: '• Step 1: Pick mode or template\n• Step 2: Add 5+ objects\n• Step 3: Save or export', accent: '#0891b2' })],
  ['gf-churn-trigger', 'growth-funnels', 'Churn Risk Signal Card', 'Churn-varningssignal', 'Early warning indicator and save playbook.', 'Tidig varningssignal och räddningsåtgärd.', ['churn'], () => cardBlock({ kicker: 'CHURN SIGNAL', title: 'Low 14-Day Engagement', body: '• Signal: < 2 sessions in 14d\n• Root cause: Setup incomplete\n• Playbook: 1:1 template walkthrough', accent: '#dc2626', fill: '#fef2f2' })],
  ['gf-offer-hyp', 'growth-funnels', 'Messaging & Offer Card', 'Budskap & erbjudande', 'Headline promise, audience fit, and primary proof.', 'Huvudbudskap, målgrupp och bevis.', ['messaging'], () => cardBlock({ kicker: 'POSITIONING MESSAGE', title: 'Core Offer Statement', body: '• For: Strategy & product teams\n• Promise: Visual clarity without lock-in\n• Proof: 250+ frameworks & local data', accent: '#171717' })],
  ['gf-lead-gate', 'growth-funnels', 'Lead Qualification Gate', 'Kvalificeringsgrind', 'Decision fork separating Qualified vs Nurture leads.', 'Beslutsgrind för kvalificerade leads.', ['sales'], () => decisionFork({ question: 'Matches ICP\n& Urgency?', yesText: 'Sales Qualified\nSchedule discovery call', noText: 'Nurture Track\nShare self-serve guide' })],
  ['gf-experiment', 'growth-funnels', 'Growth Experiment Card', 'Tillväxtexperiment', 'Hypothesis, metric, duration, and result field.', 'Hypotes, mätetal, tidsperiod och resultat.', ['experiment'], () => cardBlock({ kicker: 'GROWTH EXPERIMENT', title: 'Test #12 · Template Entry', body: '• Hypothesis: Faster first value\n• Primary metric: Day-7 retention\n• Result: Pending 14-day run', accent: '#d97706' })],

  // 12. Research & Knowledge Workflow (9)
  ['rw-source-card', 'research-workflow', 'Source Card', 'Källkort', 'Author, publication date, source type, and reliability rating.', 'Författare, datum, källtyp och trovärdighet.', ['research', 'source'], () => cardBlock({ kicker: 'SOURCE · PRIMARY', title: 'Source Title / Publication', body: '• Author / Org: [Edit manually]\n• Date: 2026-05 · Reliability: High\n• Key citation / excerpt', accent: '#0891b2', fill: '#ecfeff', h: 160 })],
  ['rw-web-ref', 'research-workflow', 'Website Reference Card', 'Webbreferenskort', 'Manual URL, page title, summary, and captured quote.', 'Manuell URL, sidtitel, sammanfattning och citat.', ['research', 'url'], () => cardBlock({ kicker: 'WEBSITE REFERENCE', title: 'Reference Page Title', body: '• URL: https://example.com/article\n• Summary: Core data point captured\n• Tags: #market #benchmark', accent: '#2563eb', fill: '#eff6ff', h: 160 })],
  ['rw-finding', 'research-workflow', 'Research Finding Card', 'Research-insikt', 'Validated insight, confidence level, and linked evidence.', 'Validerad insikt, säkerhetsnivå och belägg.', ['research', 'insight'], () => cardBlock({ kicker: 'RESEARCH FINDING', title: 'Key Synthesized Insight', body: '• Finding: Teams need visual + doc unity\n• Confidence: High (8/10 interviews)\n• Implication: Prioritize Document Objects', accent: '#059669', fill: '#ecfdf5', h: 160 })],
  ['rw-competitor-intel', 'research-workflow', 'Competitor Intelligence Card', 'Konkurrentanalyskort', 'Product model, pricing notes, strengths, and gaps.', 'Affärsmodell, prissättning, styrkor och luckor.', ['research', 'competitor'], () => cardBlock({ kicker: 'COMPETITOR INTEL', title: 'Competitor A Analysis', body: '• Strengths: Brand & integrations\n• Gaps: Cloud-only, complex tiers\n• Opportunity: Local-first + AI JSON', accent: '#dc2626', fill: '#fef2f2', h: 164 })],
  ['rw-evidence', 'research-workflow', 'Evidence & Observation Note', 'Observation & belägg', 'Raw field observation or verbatim user quote.', 'Rå fältobservation eller direkt kundcitat.', ['research', 'evidence'], () => [sticky('ev_1', 0, 0, 240, 168, 'OBSERVATION / QUOTE\n\n"We spend hours moving diagrams into docs and spreadsheets."\n\n— Interview #4 · #workflow #pain', '#fef08a')]],
  ['rw-opportunity', 'research-workflow', 'Research Opportunity Card', 'Möjlighetskort (Research)', 'Unmet need linked to strategic upside.', 'Ouppfyllt behov kopplat till affärsmöjlighet.', ['research', 'opportunity'], () => cardBlock({ kicker: 'OPPORTUNITY', title: 'Unmet Customer Need', body: '• Need: Visual business + research hub\n• Segment: Consultants & founders\n• Potential impact: High differentiation', accent: '#7c3aed', fill: '#f5f3ff', h: 160 })],
  ['rw-hypothesis', 'research-workflow', 'Question & Hypothesis Card', 'Fråga & Hypotes', 'Open research question paired with a testable hypothesis.', 'Öppen forskningsfråga med testbar hypotes.', ['research', 'hypothesis'], () => cardBlock({ kicker: 'QUESTION & HYPOTHESIS', title: 'Open Research Question', body: '• Question: How do users connect multi-board projects?\n• Hypothesis: Backlinks + tabs cut search time 50%\n• Status: Testing', accent: '#d97706', fill: '#fffbeb', h: 164 })],
  ['rw-tag-cluster', 'research-workflow', 'Research Tag Cluster Frame', 'Tagg-kluster för research', 'Labeled thematic cluster with 3 color-coded evidence notes.', 'Tematiskt kluster med tre färgkodade anteckningar.', ['research', 'tags'], () => [
    rect('tc_f', 0, 0, 420, 210, '', { stroke: '#0891b2', fill: 'rgba(8,145,178,0.04)', radius: 10 }),
    txt('tc_h', 14, 10, 390, 24, 'Theme Cluster · #pricing #onboarding #evidence', { size: 13, weight: '700', color: '#0891b2' }),
    sticky('tc_1', 14, 44, 124, 146, 'Evidence 1\nAdd field note...', '#fef08a'),
    sticky('tc_2', 148, 44, 124, 146, 'Evidence 2\nAdd field note...', '#bfdbfe'),
    sticky('tc_3', 282, 44, 124, 146, 'Synthesis\nCore pattern...', '#bbf7d0'),
  ]],
  ['rw-relation-pair', 'research-workflow', 'Evidence → Finding Link', 'Belägg → Insikt-koppling', 'Connected evidence observation pointing to a research finding.', 'Kopplat belägg som stödjer en research-insikt.', ['research', 'link'], () => pairFlow({ leftTitle: 'Evidence Note\nObserved data point\nSource #1', rightTitle: 'Research Finding\nValidated insight\nConfidence: High', relation: 'Supports', leftFill: '#fef9c3', leftStroke: '#ca8a04', rightFill: '#ecfdf5', rightStroke: '#059669' })],
];

export const BUSINESS_COMPONENTS = Object.freeze(
  SPECS.map(([id, category, enName, svName, enDesc, svDesc, tags, build]) =>
    Object.freeze({
      id,
      category,
      name: Object.freeze({ en: enName, sv: svName }),
      description: Object.freeze({ en: enDesc, sv: svDesc }),
      tags: Object.freeze(tags),
      build,
    })
  )
);

export function getLocalizedComponentName(comp, lang = 'en') {
  return comp?.name?.[lang] || comp?.name?.en || comp?.id || '';
}

export function getLocalizedComponentDesc(comp, lang = 'en') {
  return comp?.description?.[lang] || comp?.description?.en || '';
}

export function instantiateBusinessComponent(comp) {
  if (!comp || typeof comp.build !== 'function') return [];
  const built = comp.build();
  const list = Array.isArray(built) ? built : built ? [built] : [];
  const raw = structuredCloneSafe(list);
  const idMap = new Map();
  for (const item of raw) {
    idMap.set(item.id, generateId('el'));
  }
  return raw.map((item) => {
    const next = { ...item, id: idMap.get(item.id) };
    if (next.startBinding?.elementId && idMap.has(next.startBinding.elementId)) {
      next.startBinding = { ...next.startBinding, elementId: idMap.get(next.startBinding.elementId) };
    }
    if (next.endBinding?.elementId && idMap.has(next.endBinding.elementId)) {
      next.endBinding = { ...next.endBinding, elementId: idMap.get(next.endBinding.elementId) };
    }
    return next;
  });
}

export function searchBusinessComponents({ query = '', category = 'all', favoriteIds = null } = {}) {
  const q = String(query || '').trim().toLowerCase();
  return BUSINESS_COMPONENTS.filter((c) => {
    if (category === 'favorites') {
      if (!favoriteIds || !favoriteIds.includes(c.id)) return false;
    } else if (category && category !== 'all' && c.category !== category) {
      return false;
    }
    if (!q) return true;
    return (
      c.name.en.toLowerCase().includes(q) ||
      c.name.sv.toLowerCase().includes(q) ||
      c.description.en.toLowerCase().includes(q) ||
      c.description.sv.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q) ||
      c.tags.some((t) => t.toLowerCase().includes(q))
    );
  });
}
