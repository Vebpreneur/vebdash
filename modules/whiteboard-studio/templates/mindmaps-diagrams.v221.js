/**
 * Category: Mind Maps and Diagrams (20 distinct templates)
 */

export const CATEGORY_ID = 'mindmaps-diagrams';

export const TEMPLATES = [
  {
    id: 'md-classic-mind-map',
    category: CATEGORY_ID,
    subcategory: 'Mind Maps',
    featured: true,
    name: { en: 'Classic Radial Mind Map', sv: 'Klassisk tankekarta (Mind Map)' },
    description: {
      en: 'Explore a central concept radially across four color-coded primary branches and editable sub-nodes.',
      sv: 'Utforska ett centralt ämne radiellt med färgkodade huvudgrenar och undernoder.',
    },
    tags: ['mind map', 'brainstorm', 'hierarchy', 'radial'],
    layout: 'mindmap',
    config: {
      center: 'Central Topic',
      palette: 'blue',
      branches: [
        { title: 'Branch 1: Core Idea', children: ['Key Detail A', 'Key Detail B'], color: 'blue' },
        { title: 'Branch 2: Audience', children: ['Primary User', 'Secondary User'], color: 'emerald' },
        { title: 'Branch 3: Execution', children: ['Milestone 1', 'Milestone 2'], color: 'violet' },
        { title: 'Branch 4: Risks', children: ['Constraint', 'Mitigation'], color: 'amber' },
      ],
    },
  },
  {
    id: 'md-process-flowchart',
    category: CATEGORY_ID,
    subcategory: 'Flowcharts',
    featured: true,
    name: { en: 'Standard Process Flowchart', sv: 'Processflödesschema' },
    description: {
      en: 'End-to-end operational flowchart with start/end terminals, action steps, decision diamonds, and exception paths.',
      sv: 'Flödesschema med start/slut, processteg, beslutspunkter och avvikelsevägar.',
    },
    tags: ['flowchart', 'process', 'decision', 'workflow'],
    layout: 'flowchart',
    config: {
      steps: [
        { label: 'Start Request', shape: 'ellipse', color: 'blue' },
        { label: 'Validate Input\n& Scope', shape: 'rect', color: 'cyan' },
        { label: 'Criteria\nSatisfied?', shape: 'diamond', branch: 'Request Clarification', color: 'amber' },
        { label: 'Execute Core\nProcess', shape: 'rect', color: 'violet' },
        { label: 'Complete &\nArchive', shape: 'ellipse', color: 'emerald' },
      ],
    },
  },
  {
    id: 'md-concept-map',
    category: CATEGORY_ID,
    subcategory: 'Knowledge',
    name: { en: 'Concept Relationship Map', sv: 'Begreppskarta' },
    description: {
      en: 'Connect abstract concepts and domain relationships to build shared mental models.',
      sv: 'Koppla samman begrepp och relationer för en gemensam mental modell.',
    },
    tags: ['concept map', 'knowledge', 'relationships', 'systems'],
    layout: 'tree',
    config: {
      root: 'Visual Knowledge System',
      palette: 'violet',
      children: [
        { title: 'Spatial Thinking', leaves: ['Infinite Canvas', 'Frames & Grouping'], color: 'blue' },
        { title: 'Organization', leaves: ['Workspaces', 'Projects & Tags'], color: 'emerald' },
        { title: 'Reuse', leaves: ['Templates', 'Component Library'], color: 'amber' },
      ],
    },
  },
  {
    id: 'md-decision-tree',
    category: CATEGORY_ID,
    subcategory: 'Decision Making',
    name: { en: 'Branching Decision Tree', sv: 'Beslutsträd' },
    description: {
      en: 'Evaluate multi-stage choices, conditional criteria, and downstream outcomes visually.',
      sv: 'Utvärdera val i flera steg, villkor och förväntade utfall visuellt.',
    },
    tags: ['decision tree', 'logic', 'choices', 'diagram'],
    layout: 'tree',
    config: {
      root: 'Decision: Build vs. Buy vs. Modularize?',
      palette: 'blue',
      children: [
        { title: 'Build Native Module', leaves: ['Full control', 'Zero SaaS cost', 'Fast 60fps UX'], color: 'emerald' },
        { title: 'Buy External SaaS', leaves: ['Monthly seat fee', 'Data outside host', 'Fast start'], color: 'amber' },
        { title: 'Hybrid Embed', leaves: ['Iframe friction', 'Auth mismatch', 'Medium cost'], color: 'rose' },
      ],
    },
  },
  {
    id: 'md-org-chart',
    category: CATEGORY_ID,
    subcategory: 'Organization',
    name: { en: 'Organization Structure Chart', sv: 'Organisationsschema' },
    description: {
      en: 'Visualize leadership reporting lines, functional departments, and cross-functional squads.',
      sv: 'Visualisera ledningsstruktur, avdelningar och tvärfunktionella team.',
    },
    tags: ['org chart', 'hierarchy', 'teams', 'structure'],
    layout: 'tree',
    config: {
      root: 'Chief Executive Officer (CEO)',
      palette: 'neutral',
      children: [
        { title: 'VP Product', leaves: ['Product Managers', 'Design Systems', 'UX Research'], color: 'blue' },
        { title: 'CTO / Engineering', leaves: ['Core Platform', 'Canvas Engine', 'QA & Infra'], color: 'emerald' },
        { title: 'VP Operations', leaves: ['Customer Success', 'Finance & Legal', 'People Ops'], color: 'amber' },
      ],
    },
  },
  {
    id: 'md-fishbone-ishikawa',
    category: CATEGORY_ID,
    subcategory: 'Root Cause',
    name: { en: 'Fishbone (Ishikawa) Root Cause Diagram', sv: 'Fiskbensdiagram (Ishikawa)' },
    description: {
      en: 'Investigate defect root causes across People, Process, Technology, Environment, and Materials.',
      sv: 'Analysera grundorsaker inom Människor, Process, Teknik, Miljö och Verktyg.',
    },
    tags: ['fishbone', 'ishikawa', 'root cause', 'quality'],
    layout: 'mindmap',
    config: {
      center: 'Observed Problem\n(Effect)',
      palette: 'rose',
      branches: [
        { title: 'People & Skills', children: ['Unclear ownership', 'Training gap'], color: 'blue' },
        { title: 'Process & Workflow', children: ['Missing QA step', 'Handoff delay'], color: 'amber' },
        { title: 'Technology & Code', children: ['Pointer capture race', 'Unresolved CSS height'], color: 'rose' },
        { title: 'Environment', children: ['Host global shortcuts', 'Viewport resize'], color: 'violet' },
      ],
    },
  },
  {
    id: 'md-swimlane-process',
    category: CATEGORY_ID,
    subcategory: 'Flowcharts',
    name: { en: 'Cross-Functional Swimlane Diagram', sv: 'Simbanediagram (Swimlane)' },
    description: {
      en: 'Clarify exactly which team owns each step and handoff across a multi-department workflow.',
      sv: 'Tydliggör vilket team som äger varje steg och överlämning över flera avdelningar.',
    },
    tags: ['swimlane', 'cross-functional', 'process', 'handoff'],
    layout: 'journey',
    config: {
      stages: ['Intake', 'Design', 'Build', 'Verify', 'Release'],
      lanes: ['Customer / Requester', 'Product & Design', 'Engineering', 'Operations'],
      samples: [
        ['Submits need', 'Reviews mockup', 'Tests preview', 'Approves UAT', 'Adopts release'],
        ['Scopes brief', 'Crafts prototype', 'Reviews polish', 'Writes guide', 'Announces update'],
        ['Estimates effort', 'Reviews feasibility', 'Implements code', 'Fixes regressions', 'Packages ZIP'],
        ['Logs ticket', 'Prepares sandbox', 'Monitors build', 'Runs checklist', 'Publishes release'],
      ],
    },
  },
  {
    id: 'md-systems-feedback-loop',
    category: CATEGORY_ID,
    subcategory: 'Systems Thinking',
    name: { en: 'Causal Loop & Systems Diagram', sv: 'Systemtänkande & återkopplingsloop' },
    description: {
      en: 'Model reinforcing and balancing feedback loops to spot unintended system dynamics.',
      sv: 'Modellera förstärkande och balanserande återkopplingsloopar i komplexa system.',
    },
    tags: ['causal loop', 'systems thinking', 'feedback', 'dynamics'],
    layout: 'cycle',
    config: {
      center: 'Reinforcing\nLoop (+)',
      steps: ['Better Templates', 'Faster Team Setup', 'More Active Boards', 'Rich Shared Assets', 'Higher Daily Value'],
    },
  },
  {
    id: 'md-five-whys',
    category: CATEGORY_ID,
    subcategory: 'Root Cause',
    name: { en: '5 Whys Root Cause Chain', sv: '5 Varför — Grundorsaksanalys' },
    description: {
      en: 'Drill past surface symptoms through five sequential "Why?" links to the true systemic fix.',
      sv: 'Borra förbi symptomen genom fem på varandra följande "Varför?" till den verkliga grundorsaken.',
    },
    tags: ['5 whys', 'root cause', 'problem solving'],
    layout: 'flowchart',
    config: {
      steps: [
        { label: 'Problem:\nT tool closes fast', shape: 'ellipse', color: 'rose' },
        { label: 'Why 1?\nTextarea blurred', shape: 'rect', color: 'amber' },
        { label: 'Why 2?\nPointer capture active', shape: 'rect', color: 'amber' },
        { label: 'Why 3?\nMounted on down', shape: 'rect', color: 'blue' },
        { label: 'Root Fix:\nMount cleanly on up', shape: 'ellipse', color: 'emerald' },
      ],
    },
  },
  {
    id: 'md-venn-3circle',
    category: CATEGORY_ID,
    subcategory: 'Analysis',
    name: { en: 'Three-Factor Overlap Diagram', sv: 'Tre-faktor-överlappning (Venn)' },
    description: {
      en: 'Find the sweet spot where Desirability, Feasibility, and Viability intersect.',
      sv: 'Hitta skärningspunkten där användarvärde, teknisk genomförbarhet och affärsnytta möts.',
    },
    tags: ['venn', 'overlap', 'product', 'sweet spot'],
    layout: 'mindmap',
    config: {
      center: 'Sweet Spot\n(All 3 Aligned)',
      palette: 'emerald',
      branches: [
        { title: 'Desirable (User)', children: ['Intuitive UX', 'Real time saver'], color: 'blue' },
        { title: 'Feasible (Tech)', children: ['Zero runtime deps', '60fps Canvas 2D'], color: 'emerald' },
        { title: 'Viable (Business)', children: ['Low support load', 'High retention'], color: 'violet' },
      ],
    },
  },
  {
    id: 'md-pdca-cycle',
    category: CATEGORY_ID,
    subcategory: 'Continuous Improvement',
    name: { en: 'PDCA Continuous Improvement Cycle', sv: 'PDCA-förbättringscykel' },
    description: {
      en: 'Iterate operational excellence continuously across Plan, Do, Check, and Act phases.',
      sv: 'Driv ständiga förbättringar genom Planera, Gör, Kontrollera och Agera.',
    },
    tags: ['pdca', 'lean', 'kaizen', 'quality'],
    layout: 'cycle',
    config: {
      center: 'Kaizen\nImprovement',
      steps: ['Plan\nDefine target & method', 'Do\nRun small controlled test', 'Check\nMeasure real results', 'Act\nStandardize & scale'],
    },
  },
  {
    id: 'md-hierarchy-taxonomy',
    category: CATEGORY_ID,
    subcategory: 'Taxonomy',
    name: { en: 'Workspace & Taxonomy Hierarchy', sv: 'Hierarki- och taxonomikarta' },
    description: {
      en: 'Structure multi-level taxonomies such as Workspace → Project → Folder → Board cleanly.',
      sv: 'Strukturera flernivå-hierarkier som Arbetsyta → Projekt → Mapp → Tavla.',
    },
    tags: ['hierarchy', 'taxonomy', 'folders', 'structure'],
    layout: 'tree',
    config: {
      root: 'Workspace',
      palette: 'blue',
      children: [
        { title: 'Project Alpha', leaves: ['Folder: Research', 'Folder: Architecture', 'Board: Roadmap'], color: 'blue' },
        { title: 'Project Beta', leaves: ['Folder: Wireframes', 'Board: Launch Plan'], color: 'emerald' },
        { title: 'Direct Boards', leaves: ['Quick Sketchpad', 'Team Retro'], color: 'amber' },
      ],
    },
  },
  {
    id: 'md-network-topology',
    category: CATEGORY_ID,
    subcategory: 'Diagrams',
    name: { en: 'Network & Connectivity Topology', sv: 'Nätverkstopologi' },
    description: {
      en: 'Map routers, firewalls, switches, VLAN segments, and endpoint workstations.',
      sv: 'Kartlägg routrar, brandväggar, switchar, VLAN-segment och anslutna enheter.',
    },
    tags: ['network', 'topology', 'it', 'diagram'],
    layout: 'architecture',
    config: {
      tiers: [
        { name: 'Perimeter Security', nodes: ['ISP Fiber Uplink', 'Edge Firewall / VPN'], color: 'rose' },
        { name: 'Core Switching', nodes: ['Core L3 Switch', 'Wi-Fi Controller'], color: 'blue' },
        { name: 'Segmented VLANs', nodes: ['VLAN 10: Staff', 'VLAN 20: Servers', 'VLAN 30: Guest'], color: 'emerald' },
      ],
    },
  },
  {
    id: 'md-value-stream-map',
    category: CATEGORY_ID,
    subcategory: 'Lean',
    name: { en: 'Lean Value Stream Map', sv: 'Värdeflödeskarta (VSM)' },
    description: {
      en: 'Measure process time vs. wait time across every stage to eliminate bottlenecks and waste.',
      sv: 'Mät processtid mot väntetid i varje steg för att eliminera flaskhalsar och slöseri.',
    },
    tags: ['vsm', 'lean', 'bottlenecks', 'lead time'],
    layout: 'flowchart',
    config: {
      steps: [
        { label: 'Idea Intake\nPT: 1h · Wait: 2d', shape: 'rect', color: 'blue' },
        { label: 'Spec & Design\nPT: 6h · Wait: 1d', shape: 'rect', color: 'cyan' },
        { label: 'Implementation\nPT: 16h · Wait: 4h', shape: 'rect', color: 'violet' },
        { label: 'QA & Verification\nPT: 3h · Wait: 2h', shape: 'rect', color: 'amber' },
        { label: 'Delivered Value\nTotal Lead: 4.5d', shape: 'ellipse', color: 'emerald' },
      ],
    },
  },
  {
    id: 'md-pros-cons-tradeoff',
    category: CATEGORY_ID,
    subcategory: 'Decision Making',
    name: { en: 'Pros, Cons & Mitigations Map', sv: 'För- och nackdelsanalys' },
    description: {
      en: 'Weigh upsides, downsides, open questions, and concrete risk mitigations side by side.',
      sv: 'Väg fördelar, nackdelar, öppna frågor och riskåtgärder sida vid sida.',
    },
    tags: ['pros cons', 'tradeoffs', 'decision', 'comparison'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Pros (Benefits)', items: ['Fast zero-latency UX', 'Full user ownership'], color: 'emerald' },
        { title: 'Cons (Trade-offs)', items: ['No automatic multi-device sync'], color: 'rose' },
        { title: 'Mitigations', items: ['One-click full JSON backup & restore'], color: 'blue' },
        { title: 'Final Verdict', items: ['Proceed with clear storage transparency'], color: 'violet' },
      ],
    },
  },
  {
    id: 'md-timeline-chronology',
    category: CATEGORY_ID,
    subcategory: 'History & Planning',
    name: { en: 'Chronological Event Timeline', sv: 'Kronologisk tidslinje' },
    description: {
      en: 'Plot historical events, company milestones, or multi-stage project evolutions cleanly in sequence.',
      sv: 'Visualisera historiska händelser, milstolpar eller etapper i kronologisk ordning.',
    },
    tags: ['timeline', 'chronology', 'history', 'milestones'],
    layout: 'flowchart',
    config: {
      steps: [
        { label: '2024 Q4\nInitial Concept', shape: 'ellipse', color: 'neutral' },
        { label: '2025 Q2\nv1.0 Canvas Engine', shape: 'rect', color: 'blue' },
        { label: '2025 Q4\nHost Integration QA', shape: 'rect', color: 'amber' },
        { label: '2026 Q2\nv2.0 Hub & 250 Kits', shape: 'ellipse', color: 'emerald' },
      ],
    },
  },
  {
    id: 'md-context-impact-ripple',
    category: CATEGORY_ID,
    subcategory: 'Systems Thinking',
    name: { en: 'Consequence & Second-Order Effects Map', sv: 'Konsekvens- och ringar-på-vattnet-karta' },
    description: {
      en: 'Trace first-order, second-order, and third-order consequences of a major decision.',
      sv: 'Spåra direkta effekter och följdeffekter i andra och tredje led av ett stort beslut.',
    },
    tags: ['second order', 'consequences', 'systems', 'strategy'],
    layout: 'mindmap',
    config: {
      center: 'Core Change /\nDecision',
      palette: 'violet',
      branches: [
        { title: '1st Order: Immediate', children: ['Faster board lookup', 'Higher engagement'], color: 'blue' },
        { title: '2nd Order: Behavioral', children: ['Teams store 100+ boards', 'Need bulk actions'], color: 'emerald' },
        { title: '3rd Order: Ecosystem', children: ['Shared JSON template packs', 'Custom asset kits'], color: 'amber' },
      ],
    },
  },
  {
    id: 'md-force-field-analysis',
    category: CATEGORY_ID,
    subcategory: 'Change Analysis',
    name: { en: 'Lewin Force Field Analysis', sv: 'Kraftfältsanalys (Lewin)' },
    description: {
      en: 'Balance driving forces pushing for change against restraining forces resisting it.',
      sv: 'Ställ drivande krafter för förändring mot hindrande krafter och planera åtgärder.',
    },
    tags: ['force field', 'change', 'analysis', 'lewin'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Driving Forces (+)', items: ['Need better board organization (+4)', '250 templates save hours (+5)'], color: 'emerald' },
        { title: 'Proposed Change', items: ['Upgrade to Whiteboard Studio 2.0'], color: 'blue' },
        { title: 'Restraining Forces (-)', items: ['Fear of losing v1 boards (-3)', 'Learning new Hub nav (-2)'], color: 'rose' },
        { title: 'Action Plan', items: ['Non-destructive migration + quick switch'], color: 'amber' },
      ],
    },
  },
  {
    id: 'md-entity-relationship-concept',
    category: CATEGORY_ID,
    subcategory: 'Diagrams',
    name: { en: 'Information Flow & Data Lineage', sv: 'Informationsflöde & dataursprung' },
    description: {
      en: 'Trace where data enters, how it transforms, where it persists, and how users export it.',
      sv: 'Spåra var data skapas, hur den bearbetas, var den lagras och hur den exporteras.',
    },
    tags: ['data flow', 'lineage', 'dfd', 'diagram'],
    layout: 'flowchart',
    config: {
      steps: [
        { label: 'User Input\n(Canvas / Hub)', shape: 'ellipse', color: 'blue' },
        { label: 'Validation &\nNormalization', shape: 'rect', color: 'cyan' },
        { label: 'User-Scoped\nIndexedDB Store', shape: 'rect', color: 'violet' },
        { label: 'Thumbnail Cache\n& Snapshots', shape: 'rect', color: 'amber' },
        { label: 'PNG / SVG / JSON\nExport', shape: 'ellipse', color: 'emerald' },
      ],
    },
  },
  {
    id: 'md-comparison-quadrant',
    category: CATEGORY_ID,
    subcategory: 'Analysis',
    name: { en: 'General 2x2 Quadrant Comparison', sv: 'Generell 2x2-jämförelsematris' },
    description: {
      en: 'Clean customizable four-quadrant canvas for comparing options along any two axes.',
      sv: 'Ren, anpassningsbar fyrfältsmatris för att jämföra alternativ längs två valfria axlar.',
    },
    tags: ['quadrant', '2x2', 'comparison', 'matrix'],
    layout: 'matrix2x2',
    config: {
      xAxis: 'Horizontal Axis  (Low → High)',
      yAxis: 'Vertical\nAxis',
      quadrants: [
        { title: 'Top-Left Quadrant', hint: 'High Y · Low X', notes: ['Option 1'], color: 'blue' },
        { title: 'Top-Right Quadrant', hint: 'High Y · High X', notes: ['Top Performer'], color: 'emerald' },
        { title: 'Bottom-Left Quadrant', hint: 'Low Y · Low X', notes: ['Baseline'], color: 'neutral' },
        { title: 'Bottom-Right Quadrant', hint: 'Low Y · High X', notes: ['Specialist'], color: 'amber' },
      ],
    },
  },
];
