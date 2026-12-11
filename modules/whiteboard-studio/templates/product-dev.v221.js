/**
 * Category: Product Development (20 distinct templates)
 */

export const CATEGORY_ID = 'product-development';

export const TEMPLATES = [
  {
    id: 'pd-product-roadmap',
    category: CATEGORY_ID,
    subcategory: 'Roadmaps',
    featured: true,
    name: { en: 'Now / Next / Later Product Roadmap', sv: 'Produktfärdplan (Nu / Nästa / Senare)' },
    description: {
      en: 'Outcome-driven product roadmap organizing validated bets into Now, Next, and Later horizons.',
      sv: 'Resultatdriven produktfärdplan uppdelad i Nu, Nästa och Senare.',
    },
    tags: ['roadmap', 'product', 'now next later', 'outcomes'],
    layout: 'columns',
    config: {
      cardStyle: 'rect',
      columns: [
        { title: 'Now (In Delivery)', items: ['Whiteboard Hub v2', 'Direct text creation fix', 'IndexedDB backup & restore'], color: 'emerald' },
        { title: 'Next (In Discovery)', items: ['Template search filters', 'Presentation frame mode', 'Custom asset folders'], color: 'blue' },
        { title: 'Later (Exploring)', items: ['Custom shortcut profiles', 'Vector snap connectors', 'Export preset themes'], color: 'violet' },
      ],
    },
  },
  {
    id: 'pd-feature-prioritization-rice',
    category: CATEGORY_ID,
    subcategory: 'Prioritization',
    featured: true,
    name: { en: 'RICE Feature Prioritization', sv: 'RICE-prioritering av funktioner' },
    description: {
      en: 'Rank backlog candidates systematically using Reach, Impact, Confidence, and Effort.',
      sv: 'Rangordna produktfunktioner systematiskt utifrån Räckvidd, Effekt, Säkerhet och Insats.',
    },
    tags: ['rice', 'prioritization', 'backlog', 'scoring'],
    layout: 'table',
    config: {
      headers: ['Feature', 'Reach', 'Impact', 'Confidence', 'Effort (wks)'],
      rows: [
        ['Whiteboard Hub', '100%', '3x (Massive)', '95%', '2.0'],
        ['250 Templates', '85%', '2x (High)', '90%', '1.5'],
        ['Asset Library', '70%', '2x (High)', '85%', '1.0'],
        ['Focus Mode', '50%', '1x (Medium)', '95%', '0.5'],
      ],
    },
  },
  {
    id: 'pd-user-story-mapping',
    category: CATEGORY_ID,
    subcategory: 'Agile Product',
    featured: true,
    name: { en: 'User Story Mapping', sv: 'User Story Mapping' },
    description: {
      en: 'Map end-to-end user activities across the backbone and slice stories into MVP and future releases.',
      sv: 'Kartlägg användarens aktiviteter längs ryggraden och dela upp i MVP och framtida releaser.',
    },
    tags: ['story mapping', 'mvp', 'backbone', 'releases'],
    layout: 'journey',
    config: {
      stages: ['Discover Hub', 'Create Board', 'Sketch & Diagram', 'Organize', 'Export & Backup'],
      lanes: ['User Tasks', 'Release 1 (MVP)', 'Release 2 (Pro)'],
      samples: [
        ['Browse workspace', 'Pick template', 'Draw & connect', 'Tag & move', 'Export PNG/JSON'],
        ['Search & filter', '250 templates', 'Direct T text', 'Project folders', 'Full backup'],
        ['Saved views', 'Personal templates', 'Presentation mode', 'Collections', 'Version snapshots'],
      ],
    },
  },
  {
    id: 'pd-product-vision-board',
    category: CATEGORY_ID,
    subcategory: 'Strategy',
    name: { en: 'Product Vision Board', sv: 'Produktvisionstavla' },
    description: {
      en: 'Capture overarching vision, target group, core needs, defining product capabilities, and business goals.',
      sv: 'Sammanfatta produktvision, målgrupp, behov, nyckelförmågor och affärsmål.',
    },
    tags: ['product vision', 'strategy', 'pichler'],
    layout: 'canvasGrid',
    config: {
      cells: [
        { col: 0, row: 0, colSpan: 4, title: 'Vision', hint: 'Ultimate purpose', note: 'The fastest browser-local visual workspace for modern teams', color: 'blue' },
        { col: 0, row: 1, title: 'Target Group', note: 'Product, design & eng squads', color: 'cyan' },
        { col: 1, row: 1, title: 'Needs', note: 'Speed, structure & local ownership', color: 'amber' },
        { col: 2, row: 1, title: 'Product', note: 'Infinite canvas + Hub + 250 templates', color: 'emerald' },
        { col: 3, row: 1, title: 'Business Goals', note: 'High weekly engagement & zero churn', color: 'violet' },
      ],
    },
  },
  {
    id: 'pd-prd-canvas',
    category: CATEGORY_ID,
    subcategory: 'Specification',
    name: { en: 'One-Page PRD Canvas', sv: 'Ensidig produktkravspecifikation (PRD)' },
    description: {
      en: 'Summarize problem statement, target users, functional requirements, edge cases, and success metrics.',
      sv: 'Sammanfatta problemformulering, användare, funktionskrav, kantfall och mätetal.',
    },
    tags: ['prd', 'requirements', 'spec', 'product'],
    layout: 'split',
    config: {
      sections: [
        { title: 'Problem & Opportunity', note: 'Why solve this now? Evidence from users', color: 'rose' },
        { title: 'Proposed Solution', note: 'Core user flows & acceptance criteria', color: 'blue' },
        { title: 'Non-Goals & Constraints', note: 'Zero external CDN or React runtime deps', color: 'amber' },
        { title: 'Success Metrics & Rollout', note: 'Adoption rate, error rate, migration check', color: 'emerald' },
      ],
    },
  },
  {
    id: 'pd-kano-model',
    category: CATEGORY_ID,
    subcategory: 'Prioritization',
    name: { en: 'Kano Customer Delight Model', sv: 'Kanomodellen' },
    description: {
      en: 'Classify features into Basic Expectations, Performance Drivers, Delighters, and Indifferent.',
      sv: 'Kategorisera funktioner i Basbehov, Prestandakrav, Överraskningsfaktorer och Neutrala.',
    },
    tags: ['kano', 'delight', 'prioritization', 'ux'],
    layout: 'matrix2x2',
    config: {
      xAxis: 'Implementation Completeness  (None → Best-in-Class)',
      yAxis: 'Customer\nSatisfaction',
      quadrants: [
        { title: 'Delighters (Exciters)', hint: 'Unexpected wow moments', notes: ['250 editable templates', 'Presentation frame mode'], color: 'violet' },
        { title: 'Performance Drivers', hint: 'More is linearly better', notes: ['60fps canvas speed', 'Instant global search'], color: 'emerald' },
        { title: 'Must-Be Basics', hint: 'Expected — breaks trust if missing', notes: ['Reliable T text tool', 'Autosave & undo'], color: 'blue' },
        { title: 'Indifferent / Avoid', hint: 'Little impact on satisfaction', notes: ['Decorative gimmicks'], color: 'neutral' },
      ],
    },
  },
  {
    id: 'pd-moscow-prioritization',
    category: CATEGORY_ID,
    subcategory: 'Prioritization',
    name: { en: 'MoSCoW Scope Prioritization', sv: 'MoSCoW-prioritering' },
    description: {
      en: 'Partition release scope strictly into Must Have, Should Have, Could Have, and Won’t Have.',
      sv: 'Dela in leveransens omfattning i Måste ha, Bör ha, Kan ha och Inte nu.',
    },
    tags: ['moscow', 'scope', 'release', 'prioritization'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Must Have', items: ['Fix T text & height', 'Whiteboard Hub', 'Safe IndexedDB v2'], color: 'rose' },
        { title: 'Should Have', items: ['250+ templates', 'Reusable asset library', 'Snapshots'], color: 'blue' },
        { title: 'Could Have', items: ['Focus mode', 'Presentation mode', 'Command palette'], color: 'emerald' },
        { title: "Won't Have (This Release)", items: ['Cloud sync server', 'Real-time multiplayer'], color: 'neutral' },
      ],
    },
  },
  {
    id: 'pd-hypothesis-experiment-board',
    category: CATEGORY_ID,
    subcategory: 'Experimentation',
    name: { en: 'Product Experiment & Hypothesis Tracker', sv: 'Hypotes- och experimenttavla' },
    description: {
      en: 'Track falsifiable product hypotheses, experiment design, primary metrics, and ship/iterate calls.',
      sv: 'Dokumentera produkthypoteser, testupplägg, mätetal och beslut att lansera eller iterera.',
    },
    tags: ['experiment', 'ab test', 'hypothesis', 'learning'],
    layout: 'table',
    config: {
      headers: ['Hypothesis', 'Test Design', 'Success Metric', 'Result', 'Decision'],
      rows: [
        ['Templates boost activation', 'Show featured gallery', '+25% boards created', 'Pending', 'Run 2 wks'],
        ['Cmd+K speeds navigation', 'Add shortcut hint', '30% weekly usage', 'Validated', 'Ship'],
        ['Grid default improves scan', 'Compare grid vs list', 'Faster board open', 'Validated', 'Default Grid'],
      ],
    },
  },
  {
    id: 'pd-jtbd-canvas',
    category: CATEGORY_ID,
    subcategory: 'Discovery',
    name: { en: 'Jobs-to-be-Done (JTBD) Canvas', sv: 'Jobs-to-be-Done (JTBD)' },
    description: {
      en: 'Uncover situational triggers, functional/emotional/social jobs, hiring forces, and anxieties.',
      sv: 'Kartlägg utlösande situationer, funktionella och emotionella jobb samt byteströsklar.',
    },
    tags: ['jtbd', 'jobs to be done', 'discovery', 'customer'],
    layout: 'split',
    config: {
      sections: [
        { title: 'When... (Trigger Situation)', note: 'Starting a new cross-functional initiative', color: 'blue' },
        { title: 'I Want To... (Core Job)', note: 'Map architecture and align stakeholders visually', color: 'emerald' },
        { title: 'So I Can... (Desired Outcome)', note: 'Move into build with zero ambiguity', color: 'violet' },
        { title: 'Anxieties & Habits (Friction)', note: 'Fear of messy boards or losing data', color: 'rose' },
      ],
    },
  },
  {
    id: 'pd-feature-launch-gtm',
    category: CATEGORY_ID,
    subcategory: 'Launch',
    name: { en: 'Feature Launch Readiness Plan', sv: 'Lanseringsplan för ny funktion' },
    description: {
      en: 'Align product, engineering, documentation, changelog, and customer education for a smooth launch.',
      sv: 'Samordna produkt, teknik, dokumentation, ändringslogg och kommunikation inför lansering.',
    },
    tags: ['launch', 'gtm', 'release', 'product marketing'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Product & QA', items: ['Regression checklist', 'Migration dry run'], color: 'blue' },
        { title: 'Docs & Help', items: ['Update README', 'Shortcut cheat sheet'], color: 'cyan' },
        { title: 'Enablement', items: ['Demo video / screenshots', 'Template highlights'], color: 'violet' },
        { title: 'Post-Launch', items: ['Gather first-week feedback', 'Triage quick fixes'], color: 'emerald' },
      ],
    },
  },
  {
    id: 'pd-product-teardown',
    category: CATEGORY_ID,
    subcategory: 'Research',
    name: { en: 'Competitive Product Teardown', sv: 'Produktanalys (Teardown)' },
    description: {
      en: 'Deconstruct onboarding, core loop, navigation IA, visual polish, and monetization of a benchmark product.',
      sv: 'Analysera onboarding, kärnflöde, navigering, designkvalitet och affärsmodell hos en referensprodukt.',
    },
    tags: ['teardown', 'ux audit', 'benchmark', 'product'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'First 60 Seconds', items: ['Time to first action', 'Starter content quality'], color: 'blue' },
        { title: 'Core Loop & Craft', items: ['Canvas responsiveness', 'Keyboard ergonomics'], color: 'emerald' },
        { title: 'Navigation & Scale', items: ['Handling 100+ boards', 'Search & collections'], color: 'violet' },
        { title: 'Lessons for Us', items: ['Adopt crisp minimalism', 'Avoid modal fatigue'], color: 'amber' },
      ],
    },
  },
  {
    id: 'pd-beta-feedback-triage',
    category: CATEGORY_ID,
    subcategory: 'Feedback',
    name: { en: 'Beta Feedback Triage Board', sv: 'Triage för betafeedback' },
    description: {
      en: 'Sort incoming beta reports into Critical Bugs, UX Polish, Feature Requests, and Won’t Fix.',
      sv: 'Sortera betafeedback i Kritiska buggar, UX-puts, Funktionsönskemål och Avvakta.',
    },
    tags: ['beta', 'feedback', 'triage', 'bugs'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'P0 / Critical Bugs', items: ['Direct T text creation', 'Dynamic host height'], color: 'rose' },
        { title: 'UX Friction', items: ['Faster template preview', 'Drag-drop board move'], color: 'amber' },
        { title: 'Feature Requests', items: ['Personal template library', 'Version snapshots'], color: 'blue' },
        { title: 'Verified Fixed', items: ['Scoped CSS isolation'], color: 'emerald' },
      ],
    },
  },
  {
    id: 'pd-north-star-loops',
    category: CATEGORY_ID,
    subcategory: 'Growth',
    name: { en: 'Product Growth & Habit Loop', sv: 'Produktens tillväxt- och vaneloop' },
    description: {
      en: 'Design self-reinforcing loops linking trigger, core creation action, shareable artifact, and return visit.',
      sv: 'Designa självförstärkande loopar från trigger och skapande till delat resultat och återbesök.',
    },
    tags: ['growth loop', 'retention', 'habits', 'plg'],
    layout: 'cycle',
    config: {
      center: 'Habit Loop',
      steps: ['1. Planning Trigger', '2. Open Template in Hub', '3. Create Visual Artifact', '4. Present or Export', '5. Save as Reusable Kit'],
    },
  },
  {
    id: 'pd-pricing-experiment-matrix',
    category: CATEGORY_ID,
    subcategory: 'Monetization',
    name: { en: 'Feature Packaging & Tier Matrix', sv: 'Funktionspaketering per nivå' },
    description: {
      en: 'Map capabilities across user personas and packaging tiers to ensure clear upgrade paths.',
      sv: 'Kartlägg funktioner mot målgrupper och paketnivåer för tydligt mervärde.',
    },
    tags: ['packaging', 'tiers', 'monetization'],
    layout: 'table',
    config: {
      headers: ['Capability', 'Individual', 'Team', 'Organization'],
      rows: [
        ['Infinite Canvas Editor', 'Included', 'Included', 'Included'],
        ['Workspaces & Projects', 'Up to 3', 'Unlimited', 'Unlimited'],
        ['Built-in Templates', '250+', '250+', '250+ & Custom'],
        ['Backup & Snapshots', 'Manual JSON', 'Auto Snapshots', 'Policy Retention'],
      ],
    },
  },
  {
    id: 'pd-onboarding-activation-flow',
    category: CATEGORY_ID,
    subcategory: 'Activation',
    name: { en: 'User Onboarding & Aha-Moment Flow', sv: 'Onboarding & Aha-upplevelse' },
    description: {
      en: 'Design the zero-to-one user journey from first load to their first saved visual board.',
      sv: 'Utforma förstagångsupplevelsen från första öppning till första sparade whiteboard.',
    },
    tags: ['onboarding', 'activation', 'aha moment', 'ux'],
    layout: 'flowchart',
    config: {
      steps: [
        { label: 'First Module\nOpen', shape: 'ellipse', color: 'blue' },
        { label: 'Editable Starter\nBoard Loaded', shape: 'rect', color: 'cyan' },
        { label: 'Explores Hub or\nDraws First Shape?', shape: 'diamond', branch: 'Pick 1 of 250 Templates', color: 'amber' },
        { label: 'Autosaved to\nIndexedDB', shape: 'rect', color: 'violet' },
        { label: 'Activated User', shape: 'ellipse', color: 'emerald' },
      ],
    },
  },
  {
    id: 'pd-assumption-mapping',
    category: CATEGORY_ID,
    subcategory: 'Discovery',
    name: { en: 'Riskiest Assumption Map', sv: 'Antagandekarta (Osäkerhet / Risk)' },
    description: {
      en: 'Plot product assumptions by Importance and Evidence to prioritize what to test before building.',
      sv: 'Placera produktantaganden efter betydelse och evidens för att testa rätt saker först.',
    },
    tags: ['assumptions', 'risk', 'discovery', 'lean'],
    layout: 'matrix2x2',
    config: {
      xAxis: 'Existing Evidence  (Known ← → Unknown)',
      yAxis: 'Business\nImportance',
      quadrants: [
        { title: 'Known & Important', hint: 'Build with confidence', notes: ['Users need fast text & shapes'], color: 'emerald' },
        { title: 'Test Immediately!', hint: 'Important + Unknown evidence', notes: ['Hub hierarchy depth preference'], color: 'rose' },
        { title: 'Monitor Lightly', hint: 'Known + Lower impact', notes: ['Grid spacing defaults'], color: 'neutral' },
        { title: 'Defer Testing', hint: 'Unknown + Lower impact', notes: ['Niche export formats'], color: 'amber' },
      ],
    },
  },
  {
    id: 'pd-release-notes-planner',
    category: CATEGORY_ID,
    subcategory: 'Launch',
    name: { en: 'Release Changelog & Comms Planner', sv: 'Release Notes & kommunikationsplan' },
    description: {
      en: 'Organize headline features, critical fixes, migration steps, and customer-facing messaging.',
      sv: 'Strukturera huvudnyheter, viktiga buggfixar, migreringssteg och kundbudskap.',
    },
    tags: ['changelog', 'release notes', 'launch', 'comms'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Headline Features', items: ['Whiteboard Hub', '250 Built-in Templates', 'Reusable Asset Library'], color: 'blue' },
        { title: 'Critical Fixes', items: ['Direct T text editor', 'Dynamic workspace height'], color: 'emerald' },
        { title: 'Migration Notes', items: ['Automatic IndexedDB v1→v2', 'Zero data loss'], color: 'amber' },
        { title: 'Channels', items: ['GitHub Release', 'In-app Changelog'], color: 'violet' },
      ],
    },
  },
  {
    id: 'pd-product-discovery-dual-track',
    category: CATEGORY_ID,
    subcategory: 'Agile Product',
    name: { en: 'Dual-Track Discovery & Delivery', sv: 'Dual-Track Discovery & Delivery' },
    description: {
      en: 'Visualize continuous user discovery running one sprint ahead of engineering delivery.',
      sv: 'Visualisera kontinuerlig produktutforskning parallellt med pågående utveckling.',
    },
    tags: ['dual track', 'discovery', 'delivery', 'agile'],
    layout: 'timeline',
    config: {
      phases: ['Sprint 1', 'Sprint 2', 'Sprint 3', 'Sprint 4'],
      lanes: ['Discovery Track', 'Design & Prototyping', 'Engineering Delivery'],
      bars: [
        { lane: 0, start: 0, span: 1, label: 'User Interviews & Spec' },
        { lane: 0, start: 1.5, span: 1.2, label: 'Validate Next Epic' },
        { lane: 1, start: 0.7, span: 1.2, label: 'Interactive Prototype' },
        { lane: 2, start: 1.8, span: 2, label: 'Build, QA & Ship' },
      ],
    },
  },
  {
    id: 'pd-tech-debt-vs-feature-balance',
    category: CATEGORY_ID,
    subcategory: 'Planning',
    name: { en: 'Feature vs. Quality Investment Mix', sv: 'Balans mellan nyutveckling och kvalitet' },
    description: {
      en: 'Plan quarterly engineering allocation across New Features, UX Craft, Performance, and Tech Debt.',
      sv: 'Planera kvartalets fördelning mellan nya funktioner, UX-kvalitet, prestanda och teknisk skuld.',
    },
    tags: ['allocation', 'tech debt', 'planning', 'engineering'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'New Capabilities (50%)', items: ['Hub & Workspaces', 'Template Gallery'], color: 'blue' },
        { title: 'UX Craft & Bugs (25%)', items: ['Direct text tool fix', 'Keyboard polish'], color: 'emerald' },
        { title: 'Performance (15%)', items: ['Lazy thumbnails', 'Path2D caching'], color: 'cyan' },
        { title: 'Architecture & Tests (10%)', items: ['Template validator', 'Migration checks'], color: 'amber' },
      ],
    },
  },
  {
    id: 'pd-customer-feedback-loop',
    category: CATEGORY_ID,
    subcategory: 'Feedback',
    name: { en: 'Continuous Customer Feedback Loop', sv: 'Kontinuerlig kundfeedback-loop' },
    description: {
      en: 'Close the loop from incoming user feedback through synthesis, roadmap decision, and customer notification.',
      sv: 'Slut cirkeln från inkommande feedback via analys och utveckling tillbaka till användaren.',
    },
    tags: ['feedback loop', 'customers', 'product ops'],
    layout: 'cycle',
    config: {
      center: 'Voice of User',
      steps: ['1. Capture Feedback', '2. Tag & Cluster', '3. Prioritize in Hub', '4. Ship Improvement', '5. Close the Loop'],
    },
  },
];
