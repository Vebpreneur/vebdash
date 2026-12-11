/**
 * Category: Business Strategy (20 distinct templates)
 */

export const CATEGORY_ID = 'business-strategy';

export const TEMPLATES = [
  {
    id: 'bs-swot-analysis',
    category: CATEGORY_ID,
    subcategory: 'Analysis',
    featured: true,
    name: { en: 'SWOT Analysis', sv: 'SWOT-analys' },
    description: {
      en: 'Evaluate internal Strengths and Weaknesses alongside external Opportunities and Threats.',
      sv: 'Analysera interna styrkor och svagheter samt externa möjligheter och hot.',
    },
    tags: ['swot', 'strategy', 'strengths', 'threats'],
    layout: 'matrix2x2',
    config: {
      xAxis: 'Helpful  ←  Strategic Factor  →  Harmful',
      yAxis: 'Internal /\nExternal',
      quadrants: [
        { title: 'Strengths (Internal)', hint: 'What gives us an edge?', notes: ['Fast 60fps local engine', 'Zero vendor lock-in'], color: 'emerald' },
        { title: 'Weaknesses (Internal)', hint: 'Where are we vulnerable?', notes: ['Brand awareness outside niche'], color: 'rose' },
        { title: 'Opportunities (External)', hint: 'Favorable market shifts', notes: ['Growing privacy-first demand', 'Self-hosted suites'], color: 'blue' },
        { title: 'Threats (External)', hint: 'External risks', notes: ['Bundled enterprise suites'], color: 'amber' },
      ],
    },
  },
  {
    id: 'bs-pestle-analysis',
    category: CATEGORY_ID,
    subcategory: 'Macro Environment',
    featured: true,
    name: { en: 'PESTLE Analysis', sv: 'PESTLE-analys' },
    description: {
      en: 'Scan Political, Economic, Social, Technological, Legal, and Environmental macro-forces.',
      sv: 'Kartlägg politiska, ekonomiska, sociala, tekniska, juridiska och miljömässiga omvärldsfaktorer.',
    },
    tags: ['pestle', 'macro', 'risk', 'environment'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Political', items: ['Digital sovereignty policies', 'Public sector tenders'], color: 'blue' },
        { title: 'Economic', items: ['SaaS spend consolidation', 'ROI scrutiny'], color: 'emerald' },
        { title: 'Social', items: ['Hybrid & remote teams', 'Visual async habits'], color: 'violet' },
        { title: 'Technological', items: ['Fast browser APIs', 'Local-first IndexedDB'], color: 'cyan' },
        { title: 'Legal', items: ['GDPR & data residency', 'Accessibility laws'], color: 'amber' },
        { title: 'Environmental', items: ['Low-compute green IT', 'Less business travel'], color: 'rose' },
      ],
    },
  },
  {
    id: 'bs-okr-planning',
    category: CATEGORY_ID,
    subcategory: 'Goal Setting',
    featured: true,
    name: { en: 'Quarterly OKR Alignment', sv: 'Kvartals-OKR-planering' },
    description: {
      en: 'Connect company Objectives to measurable Key Results and weekly supporting initiatives.',
      sv: 'Koppla företagets Objectives till mätbara Key Results och veckovisa initiativ.',
    },
    tags: ['okr', 'objectives', 'key results', 'alignment'],
    layout: 'tree',
    config: {
      root: 'Company Objective: Become the #1 Visual Workspace',
      palette: 'blue',
      children: [
        { title: 'KR1: 90% Weekly Retention', leaves: ['Ship Hub search', 'Add 250 templates', 'Sub-50ms load'], color: 'emerald' },
        { title: 'KR2: 4.8+ Usability Score', leaves: ['Direct text fix', 'Dynamic height', 'Keyboard shortcuts'], color: 'violet' },
        { title: 'KR3: 100% Data Portability', leaves: ['Full JSON backup', 'Conflict resolution', 'Board snapshots'], color: 'amber' },
      ],
    },
  },
  {
    id: 'bs-strategic-roadmap',
    category: CATEGORY_ID,
    subcategory: 'Roadmaps',
    featured: true,
    name: { en: 'Annual Strategic Roadmap', sv: 'Årlig strategisk färdplan' },
    description: {
      en: 'Map multi-quarter strategic pillars across Product, Growth, Operations, and Platform.',
      sv: 'Planera strategiska pelare över fyra kvartal för produkt, tillväxt, drift och plattform.',
    },
    tags: ['roadmap', 'strategy', 'quarters', 'vision'],
    layout: 'timeline',
    config: {
      phases: ['Q1 Foundation', 'Q2 Expansion', 'Q3 Scale', 'Q4 Optimization'],
      lanes: ['Product Core', 'Ecosystem & Templates', 'Market Growth', 'Operational Excellence'],
      bars: [
        { lane: 0, start: 0, span: 1.5, label: 'Whiteboard Hub & Workspaces' },
        { lane: 0, start: 2, span: 1.8, label: 'Presentation & Focus Workflows' },
        { lane: 1, start: 0.5, span: 2, label: '250+ Templates & Asset Library' },
        { lane: 2, start: 1, span: 2.5, label: 'Self-Hosted Community Launch' },
        { lane: 3, start: 2, span: 2, label: 'Backup Automation & Telemetry Audit' },
      ],
    },
  },
  {
    id: 'bs-ansoff-matrix',
    category: CATEGORY_ID,
    subcategory: 'Growth Strategy',
    name: { en: 'Ansoff Growth Matrix', sv: 'Ansoffs tillväxtmatris' },
    description: {
      en: 'Weigh Market Penetration, Product Development, Market Development, and Diversification bets.',
      sv: 'Jämför marknadspenetration, produktutveckling, marknadsutveckling och diversifiering.',
    },
    tags: ['ansoff', 'growth', 'strategy', 'matrix'],
    layout: 'matrix2x2',
    config: {
      xAxis: 'Products  (Existing → New)',
      yAxis: 'Markets\n(Existing / New)',
      quadrants: [
        { title: 'Market Penetration', hint: 'Existing product + Existing market', notes: ['Improve onboarding activation'], color: 'emerald' },
        { title: 'Product Development', hint: 'New product + Existing market', notes: ['Add Hub & Asset Library'], color: 'blue' },
        { title: 'Market Development', hint: 'Existing product + New market', notes: ['Expand to education & agencies'], color: 'amber' },
        { title: 'Diversification', hint: 'New product + New market', notes: ['Adjacent workshop suite'], color: 'violet' },
      ],
    },
  },
  {
    id: 'bs-porters-five-forces',
    category: CATEGORY_ID,
    subcategory: 'Industry Analysis',
    name: { en: "Porter's Five Forces", sv: 'Porters femkraftsmodell' },
    description: {
      en: 'Analyze competitive rivalry, supplier power, buyer power, threat of substitutes, and new entrants.',
      sv: 'Analysera branschrivalitet, leverantörsmakt, köparmakt, substitut och nya aktörer.',
    },
    tags: ['porter', 'five forces', 'competition', 'industry'],
    layout: 'mindmap',
    config: {
      center: 'Competitive Rivalry\n(High)',
      palette: 'rose',
      branches: [
        { title: 'Threat of New Entrants', children: ['Low web barrier', 'High UX bar'], color: 'amber' },
        { title: 'Bargaining Power of Buyers', children: ['Easy export switches', 'Price sensitivity'], color: 'blue' },
        { title: 'Bargaining Power of Suppliers', children: ['Zero external APIs', 'Low dependency'], color: 'emerald' },
        { title: 'Threat of Substitutes', children: ['Slide decks', 'Physical whiteboards'], color: 'violet' },
      ],
    },
  },
  {
    id: 'bs-bcg-portfolio-matrix',
    category: CATEGORY_ID,
    subcategory: 'Portfolio',
    name: { en: 'BCG Portfolio Matrix', sv: 'BCG-matris (Portföljanalys)' },
    description: {
      en: 'Classify products or initiatives into Stars, Cash Cows, Question Marks, and Dogs.',
      sv: 'Klassificera produkter i Stjärnor, Kassakor, Frågetecken och Hundar.',
    },
    tags: ['bcg', 'portfolio', 'allocation', 'matrix'],
    layout: 'matrix2x2',
    config: {
      xAxis: 'Relative Market Share  (High → Low)',
      yAxis: 'Market\nGrowth',
      quadrants: [
        { title: 'Stars', hint: 'High growth, high share — Invest', notes: ['Core Visual Platform'], color: 'emerald' },
        { title: 'Question Marks', hint: 'High growth, low share — Evaluate', notes: ['Education Pack'], color: 'violet' },
        { title: 'Cash Cows', hint: 'Low growth, high share — Sustain', notes: ['Standard Diagram Kit'], color: 'blue' },
        { title: 'Dogs', hint: 'Low growth, low share — Sunset', notes: ['Legacy Print Exports'], color: 'neutral' },
      ],
    },
  },
  {
    id: 'bs-north-star-framework',
    category: CATEGORY_ID,
    subcategory: 'Metrics',
    name: { en: 'North Star Metric Tree', sv: 'North Star-mätetalsträd' },
    description: {
      en: 'Break down your single North Star metric into breadth, depth, frequency, and efficiency inputs.',
      sv: 'Bryt ner ert North Star-mätetal i bredd, djup, frekvens och effektivitet.',
    },
    tags: ['north star', 'metrics', 'growth', 'kpi'],
    layout: 'tree',
    config: {
      root: 'North Star: Weekly Collaborative Decisions Made',
      palette: 'violet',
      children: [
        { title: 'Breadth (Active Users)', leaves: ['New installs', 'Team invitations'], color: 'blue' },
        { title: 'Depth (Boards Used)', leaves: ['Templates applied', 'Assets reused'], color: 'emerald' },
        { title: 'Frequency (Weekly Visits)', leaves: ['Project Hub habits', 'Quick search'], color: 'amber' },
      ],
    },
  },
  {
    id: 'bs-blue-ocean-errc',
    category: CATEGORY_ID,
    subcategory: 'Differentiation',
    name: { en: 'Blue Ocean ERRC Grid', sv: 'Blue Ocean ERRC-matris' },
    description: {
      en: 'Decide which industry factors to Eliminate, Reduce, Raise, and Create for uncontested market space.',
      sv: 'Definiera faktorer att eliminera, reducera, höja och skapa för en egen marknadsposition.',
    },
    tags: ['blue ocean', 'errc', 'innovation', 'strategy'],
    layout: 'matrix2x2',
    config: {
      xAxis: 'Cost Reduction  ←  Value Innovation  →  Buyer Value',
      yAxis: 'Action\nType',
      quadrants: [
        { title: 'Eliminate', hint: 'Remove friction taken for granted', notes: ['Mandatory cloud lock-in', 'Complex seat licensing'], color: 'rose' },
        { title: 'Raise', hint: 'Push well above industry standard', notes: ['Canvas 60fps speed', 'Offline reliability'], color: 'emerald' },
        { title: 'Reduce', hint: 'Simplify below industry standard', notes: ['UI chrome clutter', 'Onboarding time'], color: 'amber' },
        { title: 'Create', hint: 'Introduce factors never offered', notes: ['Native modular Hub', 'Local snapshot history'], color: 'blue' },
      ],
    },
  },
  {
    id: 'bs-balanced-scorecard',
    category: CATEGORY_ID,
    subcategory: 'Governance',
    name: { en: 'Balanced Scorecard', sv: 'Balanserat styrkort' },
    description: {
      en: 'Track strategic objectives across Financial, Customer, Internal Process, and Learning perspectives.',
      sv: 'Följ upp mål inom finansiellt, kund-, process- och lärandeperspektiv.',
    },
    tags: ['scorecard', 'kpi', 'governance', 'executive'],
    layout: 'table',
    config: {
      headers: ['Perspective', 'Objective', 'Measure', 'Target', 'Initiative'],
      rows: [
        ['Financial', 'Sustainable margin', 'Operating margin', '> 25%', 'Lean infrastructure'],
        ['Customer', 'High satisfaction', 'NPS Score', '> 60', 'Frictionless editor UX'],
        ['Internal Process', 'Fast release cycle', 'Lead time', '< 1 week', 'Modular architecture'],
        ['Learning & Growth', 'Skill mastery', 'Training hours', '40h/yr', 'Design systems guild'],
      ],
    },
  },
  {
    id: 'bs-scenario-planning',
    category: CATEGORY_ID,
    subcategory: 'Foresight',
    name: { en: 'Scenario Planning 2x2', sv: 'Scenarioplanering 2x2' },
    description: {
      en: 'Explore four plausible future worlds built from two critical high-impact uncertainties.',
      sv: 'Utforska fyra möjliga framtidsscenarier baserade på två avgörande osäkerhetsfaktorer.',
    },
    tags: ['scenarios', 'foresight', 'uncertainty', 'planning'],
    layout: 'matrix2x2',
    config: {
      xAxis: 'Uncertainty A: Regulation  (Light → Strict)',
      yAxis: 'Uncertainty B:\nAdoption',
      quadrants: [
        { title: 'Scenario 1: Open Boom', hint: 'Fast adoption + Light regulation', notes: ['Focus on rapid ecosystem growth'], color: 'emerald' },
        { title: 'Scenario 2: Sovereign Standard', hint: 'Fast adoption + Strict privacy', notes: ['Local-first wins big'], color: 'blue' },
        { title: 'Scenario 3: Niche Craft', hint: 'Slow adoption + Light regulation', notes: ['Win loyal power users'], color: 'amber' },
        { title: 'Scenario 4: Compliance Gate', hint: 'Slow adoption + Strict rules', notes: ['Lead with auditability'], color: 'violet' },
      ],
    },
  },
  {
    id: 'bs-v2mom-framework',
    category: CATEGORY_ID,
    subcategory: 'Alignment',
    name: { en: 'V2MOM Alignment Board', sv: 'V2MOM-strategitavla' },
    description: {
      en: 'Align teams around Vision, Values, Methods, Obstacles, and Measures on one structured board.',
      sv: 'Samla teamet kring Vision, Värderingar, Metoder, Hinder och Mätetal.',
    },
    tags: ['v2mom', 'vision', 'alignment', 'leadership'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Vision', items: ['What do we want to achieve?'], color: 'blue' },
        { title: 'Values', items: ['Speed & craft', 'User data ownership'], color: 'violet' },
        { title: 'Methods', items: ['Ship Whiteboard Hub', 'Expand 250 templates'], color: 'emerald' },
        { title: 'Obstacles', items: ['Host CSS quirks', 'Browser storage quotas'], color: 'rose' },
        { title: 'Measures', items: ['Zero critical bugs', '60fps rendering'], color: 'amber' },
      ],
    },
  },
  {
    id: 'bs-three-horizons',
    category: CATEGORY_ID,
    subcategory: 'Innovation',
    name: { en: 'McKinsey Three Horizons', sv: 'Tre horisonter för tillväxt' },
    description: {
      en: 'Balance investments between Horizon 1 (core), Horizon 2 (emerging), and Horizon 3 (future bets).',
      sv: 'Balansera investeringar mellan kärnaffär (H1), tillväxtinitiativ (H2) och framtidsidéer (H3).',
    },
    tags: ['three horizons', 'innovation', 'portfolio'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Horizon 1: Core (70%)', items: ['Optimize drawing precision', 'Expand board search & speed'], color: 'blue' },
        { title: 'Horizon 2: Emerging (20%)', items: ['Workspaces & project hubs', 'Reusable component kits'], color: 'emerald' },
        { title: 'Horizon 3: Transformational (10%)', items: ['Domain plugin ecosystem', 'Cross-module automation'], color: 'violet' },
      ],
    },
  },
  {
    id: 'bs-wardley-value-chain',
    category: CATEGORY_ID,
    subcategory: 'Architecture Strategy',
    name: { en: 'Value Chain & Evolution Map', sv: 'Värdekedje- och mognadskarta' },
    description: {
      en: 'Map user-visible capabilities from Genesis and Custom-Built through Product to Commodity.',
      sv: 'Kartlägg användarförmågor från innovation och egenutveckling till produkt och standard.',
    },
    tags: ['wardley', 'value chain', 'evolution', 'strategy'],
    layout: 'timeline',
    config: {
      phases: ['I. Genesis', 'II. Custom Built', 'III. Product (+Rental)', 'IV. Commodity'],
      lanes: ['User Experience', 'Workspace Management', 'Rendering Engine', 'Browser Storage'],
      bars: [
        { lane: 0, start: 1, span: 1.5, label: 'Whiteboard Hub & Templates' },
        { lane: 1, start: 1.5, span: 1.2, label: 'Workspaces & Collections' },
        { lane: 2, start: 2, span: 1, label: 'Canvas 2D Vector Engine' },
        { lane: 3, start: 3, span: 1, label: 'IndexedDB & ES Modules' },
      ],
    },
  },
  {
    id: 'bs-vision-mission-values',
    category: CATEGORY_ID,
    subcategory: 'Identity',
    name: { en: 'Vision, Mission & Core Values', sv: 'Vision, mission & värderingar' },
    description: {
      en: 'Articulate long-term company purpose, guiding principles, and concrete behavioral examples.',
      sv: 'Formulera långsiktigt syfte, vägledande principer och konkreta beteenden.',
    },
    tags: ['vision', 'mission', 'culture', 'values'],
    layout: 'split',
    config: {
      sections: [
        { title: 'Long-Term Vision', note: 'Where we aim to be in 5 years', color: 'blue' },
        { title: 'Daily Mission', note: 'Who we serve and how we create value', color: 'emerald' },
        { title: 'Core Value 1: Craft', note: 'Sweat every interaction detail', color: 'violet' },
        { title: 'Core Value 2: Clarity', note: 'Prefer simple systems over noise', color: 'amber' },
      ],
    },
  },
  {
    id: 'bs-decision-matrix-weighted',
    category: CATEGORY_ID,
    subcategory: 'Decision Making',
    name: { en: 'Weighted Strategic Decision Matrix', sv: 'Viktad beslutsmatris' },
    description: {
      en: 'Score competing strategic options transparently against weighted business criteria.',
      sv: 'Poängsätt strategiska alternativ mot viktade affärskriterier.',
    },
    tags: ['decision matrix', 'scoring', 'tradeoffs', 'strategy'],
    layout: 'table',
    config: {
      headers: ['Criterion (Weight)', 'Option A', 'Option B', 'Option C', 'Rationale'],
      rows: [
        ['Customer Impact (35%)', '9', '7', '8', 'Direct daily value'],
        ['Time to Value (25%)', '8', '5', '9', 'Ships in 1 quarter'],
        ['Cost Efficiency (20%)', '9', '6', '7', 'Zero external infra'],
        ['Strategic Moat (20%)', '8', '9', '6', 'Defensible workflow'],
      ],
    },
  },
  {
    id: 'bs-change-management-adkar',
    category: CATEGORY_ID,
    subcategory: 'Transformation',
    name: { en: 'Change Management (ADKAR)', sv: 'Förändringsledning (ADKAR)' },
    description: {
      en: 'Plan organizational rollouts through Awareness, Desire, Knowledge, Ability, and Reinforcement.',
      sv: 'Planera förändringsresor genom Medvetenhet, Vilja, Kunskap, Förmåga och Förstärkning.',
    },
    tags: ['adkar', 'change management', 'transformation'],
    layout: 'flowchart',
    config: {
      steps: [
        { label: 'Awareness\nWhy change now?', shape: 'rect', color: 'blue' },
        { label: 'Desire\nWIIFM & sponsors', shape: 'rect', color: 'cyan' },
        { label: 'Knowledge\nTraining & guides', shape: 'rect', color: 'violet' },
        { label: 'Ability\nHands-on coaching', shape: 'rect', color: 'amber' },
        { label: 'Reinforcement\nCelebrate wins', shape: 'ellipse', color: 'emerald' },
      ],
    },
  },
  {
    id: 'bs-strategic-offsite-agenda',
    category: CATEGORY_ID,
    subcategory: 'Workshops',
    name: { en: 'Leadership Offsite Canvas', sv: 'Ledningsgruppsworkshop' },
    description: {
      en: 'Two-day executive workshop template covering review, hard choices, bets, and commitments.',
      sv: 'Tvådagars ledningsworkshop för tillbakablick, vägval, satsningar och åtaganden.',
    },
    tags: ['offsite', 'leadership', 'workshop', 'planning'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Look Back (Wins & Misses)', items: ['What exceeded plan?', 'Where did we stall?'], color: 'neutral' },
        { title: 'Hard Strategic Choices', items: ['What we will stop doing', 'Where to double down'], color: 'rose' },
        { title: 'Top 3 Annual Bets', items: ['Bet 1: Platform Hub', 'Bet 2: Template Ecosystem'], color: 'blue' },
        { title: 'Owners & Checkpoints', items: ['DRI per bet', 'Monthly review cadence'], color: 'emerald' },
      ],
    },
  },
  {
    id: 'bs-capability-gap-analysis',
    category: CATEGORY_ID,
    subcategory: 'Operations',
    name: { en: 'Capability Gap Analysis', sv: 'Kapacitets- och gapanalys' },
    description: {
      en: 'Compare current organizational maturity against target state and map closing initiatives.',
      sv: 'Jämför nuvarande mognadsnivå med önskat målläge och definiera åtgärder.',
    },
    tags: ['gap analysis', 'maturity', 'capabilities'],
    layout: 'table',
    config: {
      headers: ['Capability', 'Current State', 'Target State', 'Gap Severity', 'Closing Action'],
      rows: [
        ['Design Systems', 'Level 2 (Ad-hoc)', 'Level 4 (Reusable)', 'High', 'Build Asset Library'],
        ['Data Governance', 'Level 3 (Local)', 'Level 4 (Backed up)', 'Medium', 'Automated JSON snapshots'],
        ['Delivery Speed', 'Level 3 (Biweekly)', 'Level 4 (Continuous)', 'Low', 'Modular releases'],
        ['Onboarding', 'Level 2 (Manual)', 'Level 4 (Guided)', 'High', 'Starter templates'],
      ],
    },
  },
  {
    id: 'bs-mckinsey-7s',
    category: CATEGORY_ID,
    subcategory: 'Organization',
    name: { en: 'McKinsey 7-S Alignment', sv: 'McKinsey 7-S-modell' },
    description: {
      en: 'Align Strategy, Structure, Systems, Shared Values, Style, Staff, and Skills across the organization.',
      sv: 'Synkronisera strategi, struktur, system, värderingar, ledarstil, personal och kompetens.',
    },
    tags: ['7s', 'organization', 'alignment', 'strategy'],
    layout: 'mindmap',
    config: {
      center: 'Shared Values',
      palette: 'blue',
      branches: [
        { title: 'Strategy', children: ['Differentiation', 'Focus'], color: 'blue' },
        { title: 'Structure', children: ['Autonomous pods', 'Clear ownership'], color: 'cyan' },
        { title: 'Systems', children: ['OKR rhythm', 'Visual Hub'], color: 'emerald' },
        { title: 'Style & Staff', children: ['Servant leadership', 'T-shaped hires'], color: 'violet' },
        { title: 'Skills', children: ['Product craft', 'Systems thinking'], color: 'amber' },
      ],
    },
  },
];
