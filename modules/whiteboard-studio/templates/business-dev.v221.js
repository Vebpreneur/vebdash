/**
 * Category: Business Development (25 distinct templates)
 */

export const CATEGORY_ID = 'business-development';

export const TEMPLATES = [
  {
    id: 'bd-business-model-canvas',
    category: CATEGORY_ID,
    subcategory: 'Business Models',
    featured: true,
    name: { en: 'Business Model Canvas', sv: 'Affärsmodellcanvas (BMC)' },
    description: {
      en: 'Nine-block strategic canvas mapping partners, activities, value propositions, customer segments, costs, and revenue.',
      sv: 'Nioblocks-canvas för nyckelpartner, aktiviteter, värdeerbjudanden, kundsegment, kostnader och intäkter.',
    },
    tags: ['bmc', 'business model', 'strategy', 'canvas', 'revenue'],
    layout: 'canvasGrid',
    config: {
      cells: [
        { col: 0, row: 0, rowSpan: 2, title: 'Key Partners', hint: 'Suppliers & alliances', note: 'Cloud & distribution partners', color: 'blue' },
        { col: 1, row: 0, title: 'Key Activities', hint: 'Core operations', note: 'Product R&D & customer onboarding', color: 'cyan' },
        { col: 1, row: 1, title: 'Key Resources', hint: 'Critical assets', note: 'Engineering team & IP', color: 'cyan' },
        { col: 2, row: 0, rowSpan: 2, title: 'Value Propositions', hint: 'Problems solved', note: 'Faster workflow with lower operational cost', color: 'emerald' },
        { col: 3, row: 0, title: 'Customer Relationships', hint: 'Acquisition & retention', note: 'Self-serve + dedicated CSM', color: 'violet' },
        { col: 3, row: 1, title: 'Channels', hint: 'Delivery paths', note: 'Direct web & partner marketplace', color: 'violet' },
        { col: 4, row: 0, rowSpan: 2, title: 'Customer Segments', hint: 'Target buyers', note: 'Mid-market operations teams', color: 'amber' },
        { col: 0, row: 2, colSpan: 2, title: 'Cost Structure', hint: 'Fixed & variable costs', note: 'Infrastructure, R&D payroll, acquisition', color: 'rose' },
        { col: 2, row: 2, colSpan: 3, title: 'Revenue Streams', hint: 'Pricing & monetization', note: 'Annual SaaS seats + usage tiers', color: 'emerald' },
      ],
    },
  },
  {
    id: 'bd-lean-canvas',
    category: CATEGORY_ID,
    subcategory: 'Startups',
    featured: true,
    name: { en: 'Lean Canvas', sv: 'Lean Canvas' },
    description: {
      en: 'One-page startup business plan focused on problem-solution fit, unfair advantage, key metrics, and channels.',
      sv: 'Ensidig startup-plan med fokus på problem, lösning, nyckeltal, konkurrensfördel och kanaler.',
    },
    tags: ['lean', 'startup', 'mvp', 'validation'],
    layout: 'canvasGrid',
    config: {
      cells: [
        { col: 0, row: 0, rowSpan: 2, title: 'Problem', hint: 'Top 3 customer pains', note: 'Fragmented tools & manual handoffs', color: 'rose' },
        { col: 1, row: 0, title: 'Solution', hint: 'Top 3 MVP features', note: 'Unified self-serve workspace', color: 'emerald' },
        { col: 1, row: 1, title: 'Key Metrics', hint: 'Activation & retention', note: 'Weekly active teams & D30 retention', color: 'cyan' },
        { col: 2, row: 0, rowSpan: 2, title: 'Unique Value Proposition', hint: 'Clear single message', note: 'Cut coordination time in half', color: 'blue' },
        { col: 3, row: 0, title: 'Unfair Advantage', hint: 'Hard to copy', note: 'Proprietary workflow templates & network', color: 'violet' },
        { col: 3, row: 1, title: 'Channels', hint: 'Path to early adopters', note: 'Organic search & community referrals', color: 'violet' },
        { col: 4, row: 0, rowSpan: 2, title: 'Customer Segments', hint: 'Early adopters', note: 'Remote product studios (10–50 people)', color: 'amber' },
        { col: 0, row: 2, colSpan: 2, title: 'Cost Structure', hint: 'Monthly burn drivers', note: 'Hosting, engineering, customer acquisition', color: 'neutral' },
        { col: 2, row: 2, colSpan: 3, title: 'Revenue Streams', hint: 'Pricing model', note: 'Freemium + Pro $15/seat/month', color: 'emerald' },
      ],
    },
  },
  {
    id: 'bd-value-proposition-canvas',
    category: CATEGORY_ID,
    subcategory: 'Value Design',
    featured: true,
    name: { en: 'Value Proposition Canvas', sv: 'Värdeerbjudandecanvas' },
    description: {
      en: 'Align product pain relievers and gain creators directly with customer jobs, pains, and desired gains.',
      sv: 'Matcha produktens smärtlindrare och värdeskapare mot kundens uppgifter, problem och vinster.',
    },
    tags: ['value proposition', 'customer jobs', 'product-market fit'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Products & Services', items: ['Core platform', 'Template ecosystem', 'Export & integrations'], color: 'blue' },
        { title: 'Pain Relievers', items: ['Zero setup friction', 'Eliminates version confusion'], color: 'emerald' },
        { title: 'Gain Creators', items: ['Reusable visual kits', 'Instant executive summaries'], color: 'cyan' },
        { title: 'Customer Jobs', items: ['Align stakeholders', 'Document architecture clearly'], color: 'amber' },
        { title: 'Pains & Gains', items: ['Pain: Slow meetings', 'Gain: Faster sign-off'], color: 'rose' },
      ],
    },
  },
  {
    id: 'bd-opportunity-mapping',
    category: CATEGORY_ID,
    subcategory: 'Discovery',
    name: { en: 'Opportunity Solution Tree', sv: 'Möjlighets- och lösningsträd' },
    description: {
      en: 'Connect a measurable business outcome to discovered customer opportunities, solution ideas, and experiments.',
      sv: 'Koppla ett mätbart affärsmål till kundmöjligheter, lösningsidéer och experiment.',
    },
    tags: ['opportunity', 'discovery', 'outcomes', 'experiments'],
    layout: 'tree',
    config: {
      root: 'Outcome: Increase Annual Expansion +25%',
      palette: 'emerald',
      children: [
        { title: 'Opp 1: Faster Onboarding', leaves: ['Guided starter kit', 'Role-based checklist', 'Interactive tour'], color: 'blue' },
        { title: 'Opp 2: Team Adoption', leaves: ['Shared workspace hubs', 'Template library', 'Project folders'], color: 'emerald' },
        { title: 'Opp 3: Reporting Value', leaves: ['Executive PDF/PNG export', 'Weekly snapshot diff', 'KPI summary block'], color: 'violet' },
      ],
    },
  },
  {
    id: 'bd-market-research-board',
    category: CATEGORY_ID,
    subcategory: 'Research',
    name: { en: 'Market Research Synthesis', sv: 'Marknadsundersökning' },
    description: {
      en: 'Organize TAM/SAM/SOM sizing, buyer interviews, emerging trends, and unmet market gaps.',
      sv: 'Samla marknadsstorlek (TAM/SAM/SOM), kundintervjuer, trender och marknadsgap.',
    },
    tags: ['market research', 'tam', 'trends', 'insights'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Market Sizing (TAM/SAM/SOM)', items: ['TAM: $12B global', 'SAM: $1.8B regional', 'SOM: $45M 3-year target'], color: 'blue' },
        { title: 'Macro Trends', items: ['Shift to async collaboration', 'Local-first privacy demand'], color: 'cyan' },
        { title: 'Buyer Interviews', items: ['Need faster board organization', 'Want zero seat friction'], color: 'emerald' },
        { title: 'Unmet Gaps', items: ['Offline reliability', 'Structured project hierarchy'], color: 'amber' },
      ],
    },
  },
  {
    id: 'bd-competitor-matrix',
    category: CATEGORY_ID,
    subcategory: 'Competition',
    name: { en: 'Competitor Feature Matrix', sv: 'Konkurrentanalysmatris' },
    description: {
      en: 'Side-by-side structured comparison of pricing, target ICP, strengths, weaknesses, and differentiation.',
      sv: 'Strukturerad jämförelse av prismodell, målgrupp, styrkor, svagheter och differentiering.',
    },
    tags: ['competitor', 'benchmark', 'pricing', 'positioning'],
    layout: 'table',
    config: {
      headers: ['Dimension', 'Our Offer', 'Competitor A', 'Competitor B', 'Differentiator'],
      rows: [
        ['Target Segment', 'Self-hosted & SMB', 'Enterprise', 'Indie Creators', 'Full privacy + speed'],
        ['Pricing Model', 'Flat / Local', '$16/seat/mo', '$10/seat/mo', 'Zero recurring lock-in'],
        ['Template Library', '250+ Editable', '300+ Cloud', '40 Basic', 'Offline-ready vectors'],
        ['Customization', 'Modular Plugin', 'Closed SaaS', 'Limited', 'Open native architecture'],
      ],
    },
  },
  {
    id: 'bd-business-plan-onepager',
    category: CATEGORY_ID,
    subcategory: 'Planning',
    name: { en: 'One-Page Business Plan', sv: 'Ensidig affärsplan' },
    description: {
      en: 'Executive summary covering vision, target market, revenue model, go-to-market plan, and 12-month milestones.',
      sv: 'Sammanfattning av vision, målgrupp, affärsmodell, go-to-market och 12-månaders milstolpar.',
    },
    tags: ['business plan', 'executive', 'milestones'],
    layout: 'split',
    config: {
      sections: [
        { title: 'Vision & Mission', note: 'Empower independent teams with fast visual thinking.', color: 'blue' },
        { title: 'Target Customer', note: 'Operations, product, and engineering teams.', color: 'cyan' },
        { title: 'Offer & Pricing', note: 'Core platform + specialized domain packs.', color: 'emerald' },
        { title: 'Go-To-Market', note: 'SEO templates, partner ecosystem, referrals.', color: 'violet' },
        { title: '12-Month Targets', note: 'Q1 Launch · Q2 500 Teams · Q4 Break-even', color: 'amber' },
        { title: 'Key Risks & Mitigations', note: 'Onboarding clarity → guided templates', color: 'rose' },
      ],
    },
  },
  {
    id: 'bd-partnership-ecosystem',
    category: CATEGORY_ID,
    subcategory: 'Partnerships',
    name: { en: 'Partnership Ecosystem Map', sv: 'Partner- och ekosystemkarta' },
    description: {
      en: 'Map channel resellers, technology integrations, referral partners, and co-marketing alliances.',
      sv: 'Kartlägg återförsäljare, teknikpartner, rekommendationspartner och samarbetsallianser.',
    },
    tags: ['partnerships', 'ecosystem', 'alliances', 'channels'],
    layout: 'mindmap',
    config: {
      center: 'Partner Ecosystem',
      palette: 'violet',
      branches: [
        { title: 'Tech Integrations', children: ['Auth & SSO', 'Storage Plugins'], color: 'blue' },
        { title: 'Channel Resellers', children: ['Regional MSPs', 'Consultancies'], color: 'emerald' },
        { title: 'Co-Marketing', children: ['Joint Webinars', 'Template Bundles'], color: 'amber' },
        { title: 'Community Affiliates', children: ['Educators', 'Creator Advocates'], color: 'rose' },
      ],
    },
  },
  {
    id: 'bd-pricing-strategy',
    category: CATEGORY_ID,
    subcategory: 'Monetization',
    name: { en: 'Pricing & Packaging Canvas', sv: 'Pris- och paketeringsstrategi' },
    description: {
      en: 'Design value metrics, tier boundaries, feature gates, and willingness-to-pay experiments.',
      sv: 'Utforma prisnivåer, värdemått, paketering och betalningsvilje-experiment.',
    },
    tags: ['pricing', 'tiers', 'packaging', 'saas'],
    layout: 'columns',
    config: {
      cardStyle: 'rect',
      columns: [
        { title: 'Starter (Free)', items: ['Up to 5 boards', 'Core drawing tools', 'PNG export'], color: 'neutral' },
        { title: 'Pro ($15 / mo)', items: ['Unlimited boards & projects', '250+ Templates & SVG', 'Local backup & snapshots'], color: 'blue' },
        { title: 'Team ($39 / mo)', items: ['Shared workspaces', 'Brand asset kits', 'Priority onboarding'], color: 'emerald' },
        { title: 'Enterprise (Custom)', items: ['Self-hosted deployment', 'Custom SLA', 'Dedicated training'], color: 'violet' },
      ],
    },
  },
  {
    id: 'bd-tam-sam-som',
    category: CATEGORY_ID,
    subcategory: 'Market Sizing',
    name: { en: 'TAM / SAM / SOM Funnel', sv: 'TAM / SAM / SOM-tratt' },
    description: {
      en: 'Quantify total addressable, serviceable available, and serviceable obtainable market with assumptions.',
      sv: 'Beräkna total, adresserbar och nåbar marknad med tydliga antaganden.',
    },
    tags: ['tam', 'sam', 'som', 'market sizing', 'investors'],
    layout: 'funnel',
    config: {
      stages: [
        { name: 'TAM — Total Addressable Market', metric: '18M global knowledge teams · $14B/yr', color: 'blue' },
        { name: 'SAM — Serviceable Available Market', metric: '2.4M European & NA SMB teams · $2.1B/yr', color: 'cyan' },
        { name: 'SOM — Serviceable Obtainable (3 Yr)', metric: '45,000 active teams · $28M ARR target', color: 'emerald' },
        { name: 'Year 1 Beachhead Segment', metric: '3,500 self-hosted & studio teams', color: 'amber' },
      ],
    },
  },
  {
    id: 'bd-deal-qualification',
    category: CATEGORY_ID,
    subcategory: 'Enterprise BD',
    name: { en: 'Enterprise Deal Qualification (MEDDPICC)', sv: 'Affärskvalificering (MEDDPICC)' },
    description: {
      en: 'Evaluate Metrics, Economic Buyer, Decision Criteria, Process, Pain, Champion, and Competition.',
      sv: 'Utvärdera nyckeltal, beslutsfattare, beslutskriterier, process, smärtpunkt och champion.',
    },
    tags: ['meddpicc', 'b2b', 'qualification', 'enterprise'],
    layout: 'split',
    config: {
      sections: [
        { title: 'Metrics & ROI', note: 'Target: save 6 hrs/week per squad', color: 'emerald' },
        { title: 'Economic Buyer', note: 'VP of Operations — budget approved Q3', color: 'blue' },
        { title: 'Decision Criteria', note: 'Local data residency + 60fps usability', color: 'violet' },
        { title: 'Identified Pain', note: 'Current tools too slow for workshops', color: 'rose' },
        { title: 'Internal Champion', note: 'Head of Design Systems', color: 'amber' },
        { title: 'Paper Process & Competition', note: 'Security review 2 wks · vs Legacy Tool', color: 'cyan' },
      ],
    },
  },
  {
    id: 'bd-expansion-playbook',
    category: CATEGORY_ID,
    subcategory: 'Growth',
    name: { en: 'Market Expansion Playbook', sv: 'Marknadsexpansionsplan' },
    description: {
      en: 'Plan geographic or vertical expansion across localization, compliance, pricing, and launch partners.',
      sv: 'Planera geografisk eller vertikal expansion över lokalisering, regelefterlevnad och lansering.',
    },
    tags: ['expansion', 'localization', 'international', 'growth'],
    layout: 'flowchart',
    config: {
      steps: [
        { label: 'Select Target Region', shape: 'ellipse', color: 'blue' },
        { label: 'Localize Product & Copy', shape: 'rect', color: 'cyan' },
        { label: 'Legal & Pricing Ready?', shape: 'diamond', branch: 'Adjust VAT & Terms', color: 'amber' },
        { label: 'Partner Soft Launch', shape: 'rect', color: 'violet' },
        { label: 'Scale Acquisition', shape: 'ellipse', color: 'emerald' },
      ],
    },
  },
  {
    id: 'bd-investor-pitch-storyboard',
    category: CATEGORY_ID,
    subcategory: 'Fundraising',
    name: { en: 'Investor Pitch Storyboard', sv: 'Investerarpitch-storyboard' },
    description: {
      en: 'Structure a compelling 10-slide narrative from problem hook and traction to moat and fundraising ask.',
      sv: 'Strukturera en 10-bilders pitch från problem och traction till vallgrav och kapitalbehov.',
    },
    tags: ['pitch deck', 'fundraising', 'investors', 'narrative'],
    layout: 'columns',
    config: {
      cardStyle: 'rect',
      columns: [
        { title: '1. Hook & Problem', items: ['Market shift & pain', 'Why now?'], color: 'rose' },
        { title: '2. Solution & Demo', items: ['Product breakthrough', 'Customer proof'], color: 'blue' },
        { title: '3. Market & Business Model', items: ['Bottom-up TAM', 'Unit economics (LTV/CAC)'], color: 'emerald' },
        { title: '4. Traction & Ask', items: ['Growth trajectory', '18-month use of funds'], color: 'amber' },
      ],
    },
  },
  {
    id: 'bd-unit-economics',
    category: CATEGORY_ID,
    subcategory: 'Finance',
    name: { en: 'Unit Economics Breakdown', sv: 'Enhetsekonomi (CAC / LTV)' },
    description: {
      en: 'Visualize CAC, ARPU, gross margin, churn, payback period, and LTV:CAC sensitivity levers.',
      sv: 'Visualisera CAC, ARPU, bruttomarginal, churn, återbetalningstid och LTV/CAC-hävstänger.',
    },
    tags: ['unit economics', 'cac', 'ltv', 'saas metrics'],
    layout: 'table',
    config: {
      headers: ['Metric', 'Current', '6-Month Goal', 'Primary Lever', 'Owner'],
      rows: [
        ['CAC (Blended)', '$420', '$310', 'Organic template SEO', 'Growth'],
        ['Monthly ARPU', '$85', '$115', 'Team tier upsell', 'Product'],
        ['Gross Margin', '86%', '88%', 'Local-first storage', 'Engineering'],
        ['CAC Payback', '5.8 mo', '3.1 mo', 'Annual prepay discount', 'Sales'],
      ],
    },
  },
  {
    id: 'bd-ma-due-diligence',
    category: CATEGORY_ID,
    subcategory: 'Corporate Dev',
    name: { en: 'M&A Due Diligence Checklist', sv: 'Due Diligence-översikt' },
    description: {
      en: 'Track commercial, technical, legal, financial, and cultural integration diligence workstreams.',
      sv: 'Följ upp kommersiell, teknisk, juridisk, finansiell och organisatorisk due diligence.',
    },
    tags: ['m&a', 'due diligence', 'corporate', 'acquisition'],
    layout: 'columns',
    config: {
      cardStyle: 'rect',
      columns: [
        { title: 'Commercial', items: ['Customer concentration', 'Net dollar retention'], color: 'blue' },
        { title: 'Financial & Tax', items: ['Audited P&L review', 'Working capital'], color: 'emerald' },
        { title: 'Technical & IP', items: ['Code ownership audit', 'Security posture'], color: 'violet' },
        { title: 'Legal & People', items: ['Key employee retention', 'Contract assignability'], color: 'amber' },
      ],
    },
  },
  {
    id: 'bd-customer-discovery-script',
    category: CATEGORY_ID,
    subcategory: 'Discovery',
    name: { en: 'Customer Discovery Interview Map', sv: 'Kundintervjukarta' },
    description: {
      en: 'Structure Mom-Test style discovery questions, behavioral evidence, and follow-up validation.',
      sv: 'Strukturera intervjufrågor, faktiska beteenden och validering av kundproblem.',
    },
    tags: ['customer discovery', 'interviews', 'validation'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Context Questions', items: ['Walk me through last week', 'Which tools were open?'], color: 'blue' },
        { title: 'Pain Exploration', items: ['What broke or slowed you down?', 'How did you work around it?'], color: 'rose' },
        { title: 'Budget & Urgency', items: ['Have you paid to solve this?', 'Who else is affected?'], color: 'amber' },
        { title: 'Verified Evidence', items: ['Quotes & artifacts', 'Next commitment'], color: 'emerald' },
      ],
    },
  },
  {
    id: 'bd-channel-partner-onboarding',
    category: CATEGORY_ID,
    subcategory: 'Partnerships',
    name: { en: 'Channel Partner Onboarding Flow', sv: 'Onboarding för återförsäljare' },
    description: {
      en: 'Step-by-step partner enablement journey from agreement signing to first co-sold customer.',
      sv: 'Steg-för-steg-flöde för partneraktivering från avtal till första gemensamma kund.',
    },
    tags: ['channel', 'partner', 'onboarding', 'enablement'],
    layout: 'flowchart',
    config: {
      steps: [
        { label: 'Partner Agreement', shape: 'ellipse', color: 'blue' },
        { label: 'Sandbox & Portal Setup', shape: 'rect', color: 'cyan' },
        { label: 'Certification Passed?', shape: 'diamond', branch: '1:1 Enablement Clinic', color: 'amber' },
        { label: 'Joint Pipeline Plan', shape: 'rect', color: 'violet' },
        { label: 'First Closed Deal', shape: 'ellipse', color: 'emerald' },
      ],
    },
  },
  {
    id: 'bd-account-growth-plan',
    category: CATEGORY_ID,
    subcategory: 'Account Management',
    name: { en: 'Key Account Growth Plan', sv: 'Tillväxtplan för nyckelkund' },
    description: {
      en: 'Map executive sponsors, current adoption footprint, whitespace departments, and renewal milestones.',
      sv: 'Kartlägg beslutsfattare, nuvarande användning, nya avdelningar och förnyelsemilstolpar.',
    },
    tags: ['account plan', 'expansion', 'key account', 'qbr'],
    layout: 'split',
    config: {
      sections: [
        { title: 'Account Snapshot', note: 'Current ARR, renewal date, health score', color: 'blue' },
        { title: 'Executive Stakeholders', note: 'Sponsor, Champion, Technical Evaluator', color: 'violet' },
        { title: 'Whitespace Opportunities', note: 'Expand from Design to Engineering & Ops', color: 'emerald' },
        { title: '90-Day Action Plan', note: 'Workshop + QBR + multi-year proposal', color: 'amber' },
      ],
    },
  },
  {
    id: 'bd-revenue-diversification',
    category: CATEGORY_ID,
    subcategory: 'Monetization',
    name: { en: 'Revenue Diversification Matrix', sv: 'Intäktsdiversifieringsmatris' },
    description: {
      en: 'Evaluate new monetization streams across implementation effort and recurring revenue potential.',
      sv: 'Utvärdera nya intäktsströmmar utifrån arbetsinsats och återkommande intäktspotential.',
    },
    tags: ['revenue', 'diversification', 'monetization', 'matrix'],
    layout: 'matrix2x2',
    config: {
      xAxis: 'Implementation Effort  (Low → High)',
      yAxis: 'Revenue\nImpact',
      quadrants: [
        { title: 'Quick Revenue Wins', hint: 'High impact, low effort', notes: ['Annual plan incentive', 'Pro template packs'], color: 'emerald' },
        { title: 'Strategic Growth Bets', hint: 'High impact, high effort', notes: ['Enterprise self-host license', 'Managed partner tier'], color: 'blue' },
        { title: 'Tactical Add-ons', hint: 'Moderate impact, low effort', notes: ['Onboarding workshops'], color: 'amber' },
        { title: 'Avoid / Defer', hint: 'Low impact, high effort', notes: ['One-off custom services'], color: 'rose' },
      ],
    },
  },
  {
    id: 'bd-new-venture-validation',
    category: CATEGORY_ID,
    subcategory: 'Startups',
    name: { en: 'New Venture Validation Loop', sv: 'Valideringsloop för nya affärer' },
    description: {
      en: 'Iterative venture building loop covering hypothesis, landing test, concierge MVP, and scale signal.',
      sv: 'Iterativ valideringsloop från hypotes och test till concierge-MVP och skalningssignal.',
    },
    tags: ['venture', 'validation', 'hypothesis', 'mvp'],
    layout: 'cycle',
    config: {
      center: 'Venture Fit',
      steps: ['1. Define Hypothesis', '2. Smoke Test Demand', '3. Concierge MVP', '4. Measure Retention', '5. Pivot or Scale'],
    },
  },
  {
    id: 'bd-rfp-response-board',
    category: CATEGORY_ID,
    subcategory: 'Enterprise BD',
    name: { en: 'RFP / Bid Response Command Board', sv: 'Anbuds- och RFP-tavla' },
    description: {
      en: 'Coordinate bid/no-bid review, technical responses, security questionnaires, and pricing sign-off.',
      sv: 'Samordna anbudsbeslut, tekniska svar, säkerhetsfrågor och prisgodkännande.',
    },
    tags: ['rfp', 'bid', 'proposal', 'enterprise'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Requirements & Scope', items: ['Extract mandatory criteria', 'Check submission deadline'], color: 'blue' },
        { title: 'Technical & Security', items: ['Architecture diagram', 'Data privacy statement'], color: 'violet' },
        { title: 'Commercial & Pricing', items: ['License schedule', 'Implementation plan'], color: 'amber' },
        { title: 'Final Red-Team Review', items: ['Executive summary polish', 'Legal sign-off'], color: 'emerald' },
      ],
    },
  },
  {
    id: 'bd-franchise-scaling-model',
    category: CATEGORY_ID,
    subcategory: 'Operations',
    name: { en: 'Playbook & Replication Blueprint', sv: 'Skalnings- och replikeringsritning' },
    description: {
      en: 'Document repeatable SOPs, brand standards, training, and QA checkpoints to replicate business units.',
      sv: 'Dokumentera arbetssätt, varumärkesstandarder, utbildning och kvalitetskontroller för skalning.',
    },
    tags: ['replication', 'scaling', 'sop', 'operations'],
    layout: 'timeline',
    config: {
      phases: ['Month 1: Standardize', 'Month 2: Pilot', 'Month 3: Train', 'Month 4: Rollout'],
      lanes: ['Operations SOP', 'Brand & QA', 'Enablement'],
    },
  },
  {
    id: 'bd-customer-advisory-board',
    category: CATEGORY_ID,
    subcategory: 'Account Management',
    name: { en: 'Customer Advisory Board Agenda', sv: 'Kundråd — Agenda & insikter' },
    description: {
      en: 'Facilitate executive customer feedback sessions on product direction, industry trends, and roadmap priorities.',
      sv: 'Facilitera kundrådsmöten kring produktriktning, branschtrender och prioriteringar.',
    },
    tags: ['cab', 'advisory', 'customers', 'feedback'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Industry Pulse', items: ['Top 2026 priorities', 'Budget shifts'], color: 'blue' },
        { title: 'Product Feedback', items: ['What delights teams', 'Biggest workflow gaps'], color: 'amber' },
        { title: 'Roadmap Preview', items: ['Vote on Q3 initiatives', 'Beta volunteer list'], color: 'violet' },
        { title: 'Commitments', items: ['Follow-up briefs', 'Next session date'], color: 'emerald' },
      ],
    },
  },
  {
    id: 'bd-business-case-roi',
    category: CATEGORY_ID,
    subcategory: 'Finance',
    name: { en: 'Business Case & ROI Summary', sv: 'Business Case & ROI-kalkyl' },
    description: {
      en: 'Present problem cost, investment breakdown, expected efficiency gains, payback timeline, and risks.',
      sv: 'Presentera kostnad för nuläget, investering, effektivitetsvinster, återbetalningstid och risker.',
    },
    tags: ['roi', 'business case', 'finance', 'approval'],
    layout: 'table',
    config: {
      headers: ['Category', 'Year 1', 'Year 2', 'Year 3', 'Assumptions'],
      rows: [
        ['Implementation Cost', '-$25,000', '-$5,000', '-$5,000', 'Setup + training'],
        ['Productivity Savings', '+$48,000', '+$72,000', '+$90,000', '3.5 hrs saved/user/wk'],
        ['Tool Consolidation', '+$18,000', '+$22,000', '+$24,000', 'Retire redundant licenses'],
        ['Net Impact', '+$41,000', '+$89,000', '+$109,000', 'Payback in 5.2 months'],
      ],
    },
  },
  {
    id: 'bd-stakeholder-alignment-map',
    category: CATEGORY_ID,
    subcategory: 'Corporate Dev',
    name: { en: 'Stakeholder Influence & Interest Map', sv: 'Intressentanalys (Makt / Intresse)' },
    description: {
      en: 'Plot internal and external stakeholders by decision authority and interest to tailor communication.',
      sv: 'Placera interna och externa intressenter efter inflytande och intresse för riktad kommunikation.',
    },
    tags: ['stakeholders', 'influence', 'change management', 'matrix'],
    layout: 'matrix2x2',
    config: {
      xAxis: 'Interest Level  (Low → High)',
      yAxis: 'Decision\nPower',
      quadrants: [
        { title: 'Keep Satisfied', hint: 'High power, lower day-to-day interest', notes: ['Executive Sponsor', 'Finance Director'], color: 'amber' },
        { title: 'Manage Closely', hint: 'High power, high interest', notes: ['Product VP', 'Engineering Lead'], color: 'blue' },
        { title: 'Monitor', hint: 'Low power, low interest', notes: ['Adjacent regional teams'], color: 'neutral' },
        { title: 'Keep Informed', hint: 'Low power, high interest', notes: ['Power users', 'Support team'], color: 'emerald' },
      ],
    },
  },
];
