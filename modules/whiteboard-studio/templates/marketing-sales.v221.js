/**
 * Category: Marketing and Sales (25 distinct templates)
 */

export const CATEGORY_ID = 'marketing-sales';

export const TEMPLATES = [
  {
    id: 'ms-sales-funnel',
    category: CATEGORY_ID,
    subcategory: 'Sales',
    featured: true,
    name: { en: 'B2B Sales Funnel & Conversion Rates', sv: 'Försäljningstratt (B2B Sales Funnel)' },
    description: {
      en: 'Track leads from Visitor and MQL through SQL, Demo, Proposal, and Closed-Won with stage conversion targets.',
      sv: 'Följ affärer från besökare och MQL via SQL, demo och offert till vunnen affär.',
    },
    tags: ['sales funnel', 'pipeline', 'conversion', 'b2b'],
    layout: 'funnel',
    config: {
      stages: [
        { name: 'Awareness / Visitors', metric: '25,000 / mo · Organic SEO + Referrals', color: 'blue' },
        { name: 'Marketing Qualified (MQL)', metric: '1,250 / mo · 5% conversion (Template download)', color: 'cyan' },
        { name: 'Sales Qualified (SQL)', metric: '350 / mo · 28% qualification rate', color: 'violet' },
        { name: 'Proposal & Pilot', metric: '120 / mo · Security & ROI sign-off', color: 'amber' },
        { name: 'Closed-Won Customers', metric: '42 / mo · 35% close rate', color: 'emerald' },
      ],
    },
  },
  {
    id: 'ms-marketing-campaign-plan',
    category: CATEGORY_ID,
    subcategory: 'Campaigns',
    featured: true,
    name: { en: 'Integrated Marketing Campaign Plan', sv: 'Kampanjplan för marknadsföring' },
    description: {
      en: 'Coordinate campaign messaging, paid/organic channels, creative assets, launch timeline, and KPIs.',
      sv: 'Samordna budskap, kanaler, kreativt material, tidplan och mätetal för en kampanj.',
    },
    tags: ['campaign', 'marketing', 'launch', 'channels'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Objective & Audience', items: ['Goal: 500 new installs', 'ICP: Product & Eng Leads'], color: 'blue' },
        { title: 'Core Narrative', items: ['Angle: Zero lock-in visual hub', 'Proof: Live 60fps demo'], color: 'violet' },
        { title: 'Channel Mix', items: ['SEO template pages', 'Newsletter & GitHub', 'Short walkthrough video'], color: 'amber' },
        { title: 'KPIs & Budget', items: ['CTR > 3.2%', 'CAC < $120', 'Attribution UTM tags'], color: 'emerald' },
      ],
    },
  },
  {
    id: 'ms-content-calendar',
    category: CATEGORY_ID,
    subcategory: 'Content Marketing',
    featured: true,
    name: { en: 'Editorial Content Planning Board', sv: 'Innehållskalender & redaktionell plan' },
    description: {
      en: 'Plan monthly editorial themes across Blog, Video, Guides, Newsletter, and Social distribution.',
      sv: 'Planera månadens innehåll över blogg, video, guider, nyhetsbrev och sociala kanaler.',
    },
    tags: ['content', 'editorial', 'calendar', 'social'],
    layout: 'timeline',
    config: {
      phases: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
      lanes: ['Long-Form Guides', 'Video & Demos', 'Newsletter & Social'],
      bars: [
        { lane: 0, start: 0, span: 1.5, label: 'Whiteboard Hub Guide' },
        { lane: 0, start: 2, span: 1.8, label: '250 Templates Roundup' },
        { lane: 1, start: 0.8, span: 1.2, label: '2-Min Feature Walkthrough' },
        { lane: 2, start: 1.5, span: 2.2, label: 'Weekly Tips & Case Study Thread' },
      ],
    },
  },
  {
    id: 'ms-seo-topic-cluster',
    category: CATEGORY_ID,
    subcategory: 'SEO',
    featured: true,
    name: { en: 'SEO Pillar & Topic Cluster Map', sv: 'SEO-pelare & ämneskluster' },
    description: {
      en: 'Organize high-intent pillar pages, supporting long-tail cluster articles, and internal link flows.',
      sv: 'Strukturera pelarsidor, stödjande long-tail-artiklar och intern länkstrategi.',
    },
    tags: ['seo', 'keywords', 'topic cluster', 'organic'],
    layout: 'mindmap',
    config: {
      center: 'Pillar Page:\nVisual Workspace Guide',
      palette: 'emerald',
      branches: [
        { title: 'Templates Cluster', children: ['SWOT Template Guide', 'BMC Workshop Tips'], color: 'blue' },
        { title: 'Architecture Cluster', children: ['ER Diagram Best Practices', 'Microservices Diagrams'], color: 'violet' },
        { title: 'Agile Cluster', children: ['Remote Retrospectives', 'Kanban vs Scrum'], color: 'amber' },
        { title: 'Self-Hosted Cluster', children: ['Privacy-First Whiteboards', 'Local-First Storage'], color: 'cyan' },
      ],
    },
  },
  {
    id: 'ms-affiliate-strategy',
    category: CATEGORY_ID,
    subcategory: 'Partnerships',
    name: { en: 'Affiliate & Creator Program Strategy', sv: 'Affiliate- och kreatörsstrategi' },
    description: {
      en: 'Design commission tiers, partner recruitment, swipe copy kits, attribution tracking, and payouts.',
      sv: 'Utforma provisionsnivåer, partnerrekrytering, marknadsmaterial, spårning och utbetalningar.',
    },
    tags: ['affiliate', 'creators', 'partners', 'growth'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Ideal Partners', items: ['Agile coaches', 'Tech YouTubers', 'Productivity writers'], color: 'blue' },
        { title: 'Commission Structure', items: ['25% recurring (12 mo)', 'Bonus at 25 referrals'], color: 'emerald' },
        { title: 'Enablement Kit', items: ['Branded visuals & demos', 'Custom template links'], color: 'violet' },
        { title: 'Tracking & Review', items: ['60-day cookie window', 'Monthly partner digest'], color: 'amber' },
      ],
    },
  },
  {
    id: 'ms-ecommerce-growth-plan',
    category: CATEGORY_ID,
    subcategory: 'E-Commerce',
    name: { en: 'E-Commerce Conversion & Retention Plan', sv: 'E-handelsstrategi (Konvertering & lojalitet)' },
    description: {
      en: 'Optimize traffic acquisition, product page conversion, average order value (AOV), and repeat purchase.',
      sv: 'Optimera trafik, produktsidor, genomsnittligt ordervärde (AOV) och återkommande köp.',
    },
    tags: ['ecommerce', 'cro', 'aov', 'retention'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Traffic & Acquisition', items: ['Shopping feed SEO', 'Creator unboxing reels'], color: 'blue' },
        { title: 'PDP & Checkout CRO', items: ['Clear shipping ETA', '1-page express checkout'], color: 'emerald' },
        { title: 'AOV Uplift', items: ['Curated bundles', 'Free shipping threshold'], color: 'amber' },
        { title: 'Repeat Purchases', items: ['Post-purchase care flow', 'VIP early access'], color: 'violet' },
      ],
    },
  },
  {
    id: 'ms-icp-buyer-persona',
    category: CATEGORY_ID,
    subcategory: 'Positioning',
    name: { en: 'Ideal Customer Profile (ICP) Canvas', sv: 'Idealkundprofil (ICP)' },
    description: {
      en: 'Define firmographics, buying triggers, budget authority, objections, and disqualifying red flags.',
      sv: 'Definiera företagsprofil, köputlösare, budgetansvar, invändningar och diskvalificerare.',
    },
    tags: ['icp', 'b2b', 'targeting', 'sales'],
    layout: 'split',
    config: {
      sections: [
        { title: 'Firmographics', note: '20–250 employees · Tech, Agency, or Ops teams', color: 'blue' },
        { title: 'Buying Triggers', note: 'Tool consolidation, privacy audit, or new PM hire', color: 'emerald' },
        { title: 'Common Objections', note: 'Migration effort · Learning curve for non-designers', color: 'amber' },
        { title: 'Disqualifiers', note: 'Requires legacy IE or mandatory proprietary cloud', color: 'rose' },
      ],
    },
  },
  {
    id: 'ms-messaging-positioning',
    category: CATEGORY_ID,
    subcategory: 'Positioning',
    name: { en: 'Product Positioning & Messaging House', sv: 'Positionering & budskapshus' },
    description: {
      en: 'Align category frame, value pillars, proof points, and competitive counter-positioning.',
      sv: 'Samla kategori, värdepelare, bevispunkter och konkurrenspositionering.',
    },
    tags: ['positioning', 'messaging', 'brand', 'copywriting'],
    layout: 'tree',
    config: {
      root: 'Core Promise: Fast, Private Visual Workspace Inside Your Platform',
      palette: 'blue',
      children: [
        { title: 'Pillar 1: Speed & Craft', leaves: ['60fps canvas engine', 'Zero external bloat'], color: 'blue' },
        { title: 'Pillar 2: Ready Structure', leaves: ['Whiteboard Hub', '250+ Editable Templates'], color: 'emerald' },
        { title: 'Pillar 3: Data Ownership', leaves: ['Browser-local IndexedDB', 'Portable JSON backups'], color: 'violet' },
      ],
    },
  },
  {
    id: 'ms-gtm-launch-matrix',
    category: CATEGORY_ID,
    subcategory: 'Go-To-Market',
    name: { en: 'Go-To-Market (GTM) Launch Matrix', sv: 'Go-To-Market-lanseringsmatris' },
    description: {
      en: 'Synchronize product marketing, sales enablement, PR, community, and launch-day timeline.',
      sv: 'Synkronisera produktmarknadsföring, säljmaterial, PR, community och lanseringsdag.',
    },
    tags: ['gtm', 'launch', 'marketing', 'sales'],
    layout: 'timeline',
    config: {
      phases: ['Pre-Launch (T-3w)', 'Soft Launch (T-1w)', 'Launch Day', 'Post-Launch (+2w)'],
      lanes: ['Product Marketing', 'Sales & Partners', 'Community & Docs'],
    },
  },
  {
    id: 'ms-email-lifecycle-flow',
    category: CATEGORY_ID,
    subcategory: 'Lifecycle',
    name: { en: 'Email Lifecycle & Nurture Flow', sv: 'E-postflöde & kundresa' },
    description: {
      en: 'Automate welcome series, activation nudges, case studies, and re-engagement campaigns.',
      sv: 'Automatisera välkomstmejl, aktiveringstips, kundcase och återaktivering.',
    },
    tags: ['email', 'lifecycle', 'automation', 'nurture'],
    layout: 'flowchart',
    config: {
      steps: [
        { label: 'Day 0: Welcome\n& Starter Tips', shape: 'ellipse', color: 'blue' },
        { label: 'Day 2: Top 5\nTemplates Guide', shape: 'rect', color: 'cyan' },
        { label: 'Created 2+\nBoards?', shape: 'diamond', branch: 'Send 90s Quickstart Video', color: 'amber' },
        { label: 'Day 7: Hub &\nBackup Pro Tips', shape: 'rect', color: 'violet' },
        { label: 'Day 14: Case\nStudy & Check-in', shape: 'ellipse', color: 'emerald' },
      ],
    },
  },
  {
    id: 'ms-paid-ads-testing',
    category: CATEGORY_ID,
    subcategory: 'Performance Marketing',
    name: { en: 'Paid Acquisition Creative Testing Grid', sv: 'Testmatris för betalda annonser' },
    description: {
      en: 'Test hooks, visual formats, landing pages, and target audiences systematically to lower CPA.',
      sv: 'Testa budskap, format, landningssidor och målgrupper systematiskt för lägre CPA.',
    },
    tags: ['paid ads', 'ppc', 'creative testing', 'cpa'],
    layout: 'table',
    config: {
      headers: ['Variant', 'Hook Angle', 'Visual Format', 'Landing Page', 'Target CPA'],
      rows: [
        ['Ad A1', '250 Ready Templates', '15s Canvas Demo', '/templates', '< $35'],
        ['Ad A2', 'Local-First Privacy', 'Clean Split Card', '/privacy', '< $40'],
        ['Ad B1', 'Miro-Style Hub', 'Carousel Walkthrough', '/hub', '< $32'],
        ['Ad B2', '60fps Engineering', 'Diagram Speed Clip', '/developers', '< $38'],
      ],
    },
  },
  {
    id: 'ms-sales-playbook-objections',
    category: CATEGORY_ID,
    subcategory: 'Sales',
    name: { en: 'Sales Objection Handling Playbook', sv: 'Säljguide för invändningshantering' },
    description: {
      en: 'Equip reps with empathetic responses, proof points, and follow-up questions for top objections.',
      sv: 'Utrusta säljare med tydliga svar, bevis och följdfrågor för vanliga invändningar.',
    },
    tags: ['sales playbook', 'objections', 'enablement'],
    layout: 'table',
    config: {
      headers: ['Objection', 'Underlying Concern', 'Recommended Response', 'Proof Point'],
      rows: [
        ['"We already use slides"', 'Switching friction', 'Import ideas faster, export crisp PNG/SVG', 'Live 2-min demo'],
        ['"Is our data safe?"', 'Compliance & privacy', '100% browser-local IndexedDB, zero telemetry', 'Architecture spec'],
        ['"Will team adopt it?"', 'Learning curve', '250 templates & familiar keyboard shortcuts', 'EN & SV UI'],
        ['"Can we back up?"', 'Lock-in fear', '1-click full library JSON backup & restore', 'Backup test'],
      ],
    },
  },
  {
    id: 'ms-brand-architecture',
    category: CATEGORY_ID,
    subcategory: 'Branding',
    name: { en: 'Brand Identity & Voice Canvas', sv: 'Varumärkesplattform & tonalitet' },
    description: {
      en: 'Define brand personality, voice dos & don’ts, visual principles, and audience promise.',
      sv: 'Definiera varumärkespersonlighet, tonalitet, visuella principer och kundlöfte.',
    },
    tags: ['brand', 'tone of voice', 'identity', 'marketing'],
    layout: 'split',
    config: {
      sections: [
        { title: 'Brand Archetype & Promise', note: 'Precise craftsperson — calm, capable, transparent', color: 'neutral' },
        { title: 'Voice: We Are / We Are Not', note: 'Clear & direct · Never hype-filled or pushy', color: 'blue' },
        { title: 'Visual Signature', note: 'Geist monochrome frame + expressive canvas colors', color: 'violet' },
        { title: 'Proof Stories', note: 'Real performance, honest local storage, native fit', color: 'emerald' },
      ],
    },
  },
  {
    id: 'ms-webinar-funnel',
    category: CATEGORY_ID,
    subcategory: 'Demand Gen',
    name: { en: 'Webinar & Live Demo Funnel', sv: 'Webbinarie- och demotratt' },
    description: {
      en: 'Plan registration promo, reminder cadence, live workshop agenda, and post-event sales follow-up.',
      sv: 'Planera anmälan, påminnelser, körschema och uppföljning efter webbinarium.',
    },
    tags: ['webinar', 'demo', 'demand gen', 'leads'],
    layout: 'flowchart',
    config: {
      steps: [
        { label: 'Promo & Landing\nRegistration', shape: 'ellipse', color: 'blue' },
        { label: 'T-24h & T-1h\nReminders', shape: 'rect', color: 'cyan' },
        { label: 'Attended Live\nSession?', shape: 'diamond', branch: 'Send Replay + Template Pack', color: 'amber' },
        { label: 'Interactive Q&A\n& Offer', shape: 'rect', color: 'violet' },
        { label: 'Booked Follow-up\n/ Install', shape: 'ellipse', color: 'emerald' },
      ],
    },
  },
  {
    id: 'ms-social-media-pillars',
    category: CATEGORY_ID,
    subcategory: 'Social Media',
    name: { en: 'Social Media Content Pillars', sv: 'Innehållspelare för sociala medier' },
    description: {
      en: 'Balance Educational, Product Demo, Behind-the-Build, and Community Spotlight posts every week.',
      sv: 'Balansera utbildande inlägg, produktdemos, byggresan och community-exempel varje vecka.',
    },
    tags: ['social media', 'pillars', 'linkedin', 'content'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Education (40%)', items: ['How to run a crisp retro', 'ER diagram tips'], color: 'blue' },
        { title: 'Product Demos (25%)', items: ['60fps canvas clips', 'Template spotlight'], color: 'emerald' },
        { title: 'Build in Public (20%)', items: ['Engineering deep dives', 'UX before & after'], color: 'violet' },
        { title: 'Community (15%)', items: ['User board showcases', 'Q&A polls'], color: 'amber' },
      ],
    },
  },
  {
    id: 'ms-customer-case-study',
    category: CATEGORY_ID,
    subcategory: 'Sales Enablement',
    name: { en: 'Customer Case Study Blueprint', sv: 'Kundcase-struktur' },
    description: {
      en: 'Structure persuasive customer stories: Context, Challenge, Implementation, Quantified Results, and Quote.',
      sv: 'Strukturera kundberättelser med nuläge, utmaning, lösning, mätbara resultat och citat.',
    },
    tags: ['case study', 'social proof', 'b2b', 'marketing'],
    layout: 'columns',
    config: {
      columns: [
        { title: '1. Customer & Challenge', items: ['35-person product org', 'Scattered workshop artifacts'], color: 'rose' },
        { title: '2. Why They Chose Us', items: ['Native Vebdash module', 'Browser-local privacy'], color: 'blue' },
        { title: '3. Measured Impact', items: ['40% faster sprint planning', '120+ organized boards'], color: 'emerald' },
        { title: '4. Executive Quote', items: ['Attributable quote + role'], color: 'amber' },
      ],
    },
  },
  {
    id: 'ms-outbound-sequence',
    category: CATEGORY_ID,
    subcategory: 'Sales',
    name: { en: 'Multi-Touch Outbound Sales Sequence', sv: 'Utgående säljsekvens (Outbound)' },
    description: {
      en: 'Coordinate personalized email, social touchpoints, value-add template shares, and breakup notes.',
      sv: 'Samordna personliga mejl, sociala kontakter och värdeskapande uppföljningar.',
    },
    tags: ['outbound', 'sdr', 'cold email', 'sales'],
    layout: 'timeline',
    config: {
      phases: ['Day 1', 'Day 4', 'Day 8', 'Day 14'],
      lanes: ['Email Track', 'LinkedIn / Social', 'Value Asset Shared'],
    },
  },
  {
    id: 'ms-referral-program',
    category: CATEGORY_ID,
    subcategory: 'Growth',
    name: { en: 'Customer Referral Program Design', sv: 'Rekommendationsprogram (Referral)' },
    description: {
      en: 'Design double-sided incentives, in-product share moments, landing experience, and fraud safeguards.',
      sv: 'Utforma incitament, delningstillfällen, mottagarsida och uppföljning för rekommendationer.',
    },
    tags: ['referral', 'viral', 'growth', 'word of mouth'],
    layout: 'cycle',
    config: {
      center: 'Referral Loop',
      steps: ['1. Delight Moment', '2. Share Board / Link', '3. Friend Previews Value', '4. Installs Module', '5. Creates & Shares'],
    },
  },
  {
    id: 'ms-abm-campaign',
    category: CATEGORY_ID,
    subcategory: 'Enterprise Marketing',
    name: { en: 'Account-Based Marketing (ABM) Play', sv: 'Account-Based Marketing (ABM)' },
    description: {
      en: 'Align sales and marketing on Tier-1 target accounts, buying committee personas, and bespoke plays.',
      sv: 'Synkronisera sälj och marknad kring nyckelkonton, beslutsfattare och skräddarsydda aktiviteter.',
    },
    tags: ['abm', 'enterprise', 'b2b', 'accounts'],
    layout: 'table',
    config: {
      headers: ['Target Account', 'Buying Committee', 'Custom Play', 'Sales Owner', 'Stage'],
      rows: [
        ['Nordic FinTech AB', 'CTO, Head of Design', 'Private workshop kit', 'AE 1', 'Engaged'],
        ['CloudOps Group', 'VP Eng, PMO Lead', 'Architecture demo', 'AE 2', 'Qualified'],
        ['Studio Collective', 'Managing Partner', 'Agency template pack', 'AE 1', 'Proposal'],
      ],
    },
  },
  {
    id: 'ms-pr-press-launch',
    category: CATEGORY_ID,
    subcategory: 'PR & Comms',
    name: { en: 'PR & Press Release Planner', sv: 'PR- och pressmeddelandeplan' },
    description: {
      en: 'Draft headline angle, embargo schedule, journalist target list, press kit assets, and spokesperson Q&A.',
      sv: 'Planera nyhetsvinkel, utskicksschema, journalistlista, presskit och frågor & svar.',
    },
    tags: ['pr', 'press', 'comms', 'launch'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'News Hook', items: ['Whiteboard Studio 2.0 release', '250+ open editable templates'], color: 'blue' },
        { title: 'Media & Community List', items: ['Self-hosted newsletters', 'Design systems blogs'], color: 'violet' },
        { title: 'Press Kit Assets', items: ['High-res screenshots', 'Founder bio & FAQ'], color: 'amber' },
        { title: 'Launch Day Schedule', items: ['09:00 Publish', '11:00 Live AMA'], color: 'emerald' },
      ],
    },
  },
  {
    id: 'ms-seasonal-promo-calendar',
    category: CATEGORY_ID,
    subcategory: 'E-Commerce',
    name: { en: 'Quarterly Promotional Calendar', sv: 'Kvartalsvis kampanjkalender' },
    description: {
      en: 'Map seasonal peaks, offer mechanics, inventory/capacity prep, and email/ad flight dates.',
      sv: 'Planera säsongstoppar, erbjudanden, förberedelser och annonsering över kvartalet.',
    },
    tags: ['promotions', 'seasonal', 'retail', 'calendar'],
    layout: 'timeline',
    config: {
      phases: ['Month 1', 'Month 2', 'Month 3', 'Wrap-Up'],
      lanes: ['Hero Campaign', 'Email & CRM', 'Paid & Organic'],
    },
  },
  {
    id: 'ms-cro-landing-audit',
    category: CATEGORY_ID,
    subcategory: 'Conversion',
    name: { en: 'Landing Page CRO Audit', sv: 'Konverteringsanalys av landningssida' },
    description: {
      en: 'Evaluate above-the-fold clarity, social proof placement, friction points, and CTA hierarchy.',
      sv: 'Granska budskap ovanför vecket, bevis, friktionspunkter och CTA-hierarki.',
    },
    tags: ['cro', 'landing page', 'conversion', 'audit'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Above the Fold', items: ['Clear 5-second value prop', 'Single dominant CTA'], color: 'blue' },
        { title: 'Trust & Proof', items: ['Interactive live preview', 'Honest privacy statement'], color: 'emerald' },
        { title: 'Friction Reducers', items: ['Zero signup preview', 'Instant ZIP download'], color: 'amber' },
        { title: 'A/B Test Ideas', items: ['Test demo CTA copy'], color: 'violet' },
      ],
    },
  },
  {
    id: 'ms-sales-territory-plan',
    category: CATEGORY_ID,
    subcategory: 'Sales Operations',
    name: { en: 'Sales Territory & Quota Plan', sv: 'Säljdistrikt & kvotplanering' },
    description: {
      en: 'Balance regional account coverage, quarterly quota targets, pipeline coverage ratio, and hiring.',
      sv: 'Fördela regioner, kvartalskvoter, pipeline-täckning och säljkapacitet.',
    },
    tags: ['territory', 'quota', 'sales ops', 'revenue'],
    layout: 'table',
    config: {
      headers: ['Region', 'Target Accounts', 'Quarterly Quota', 'Pipeline Coverage', 'Focus Segment'],
      rows: [
        ['Nordics', '420', '$180K', '3.5x', 'Tech & Public Sector'],
        ['DACH', '510', '$240K', '3.2x', 'Engineering & Agencies'],
        ['UK & Benelux', '390', '$190K', '3.4x', 'Product Studios'],
        ['North America', '680', '$320K', '4.0x', 'Mid-Market SaaS'],
      ],
    },
  },
  {
    id: 'ms-churn-winback-playbook',
    category: CATEGORY_ID,
    subcategory: 'Retention',
    name: { en: 'Churn Diagnosis & Win-Back Playbook', sv: 'Analys av kundbortfall & återvinning' },
    description: {
      en: 'Categorize churn reasons, early health warning signals, save offers, and 90-day win-back outreach.',
      sv: 'Kategorisera orsaker till avhopp, tidiga varningssignaler och återvinningsinsatser.',
    },
    tags: ['churn', 'retention', 'winback', 'customer success'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Early Risk Signals', items: ['30 days zero board opens', 'Champion left company'], color: 'rose' },
        { title: 'Root Churn Drivers', items: ['Onboarding incomplete', 'Missing workflow template'], color: 'amber' },
        { title: 'Save Intervention', items: ['1:1 template setup call', 'Share Hub organization guide'], color: 'blue' },
        { title: '90-Day Win-Back', items: ['Share v2.0 upgrade highlights'], color: 'emerald' },
      ],
    },
  },
  {
    id: 'ms-marketing-attribution-map',
    category: CATEGORY_ID,
    subcategory: 'Analytics',
    name: { en: 'Marketing Attribution & Funnel Metrics', sv: 'Marknadsattribution & mätkarta' },
    description: {
      en: 'Connect first-touch, assisted touches, conversion events, and cohort payback without vanity metrics.',
      sv: 'Koppla första kontakt, assisterande kanaler, konvertering och kohortåterbetalning.',
    },
    tags: ['attribution', 'marketing analytics', 'utm', 'roi'],
    layout: 'architecture',
    config: {
      tiers: [
        { name: 'Acquisition Sources (UTMs)', nodes: ['Organic SEO', 'GitHub / Community', 'Partner Referrals', 'Paid Search'], color: 'blue' },
        { name: 'Conversion Milestones', nodes: ['Preview Engaged', 'ZIP Downloaded', 'Activated User'], color: 'emerald' },
        { name: 'Executive Reporting', nodes: ['Channel CAC', '90-Day Retention', 'Blended Payback'], color: 'violet' },
      ],
    },
  },
];
