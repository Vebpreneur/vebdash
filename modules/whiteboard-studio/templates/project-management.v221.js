/**
 * Category: Project Management (25 distinct templates)
 */

export const CATEGORY_ID = 'project-management';

export const TEMPLATES = [
  {
    id: 'pm-kanban-board',
    category: CATEGORY_ID,
    subcategory: 'Agile',
    featured: true,
    name: { en: 'Kanban Board', sv: 'Kanban-tavla' },
    description: {
      en: 'Visualize workflow across Backlog, To Do, In Progress, Review, and Done with WIP discipline.',
      sv: 'Visualisera arbetsflödet över Backlog, Att göra, Pågår, Granskning och Klart.',
    },
    tags: ['kanban', 'agile', 'workflow', 'tasks'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Backlog', items: ['Audit keyboard shortcuts', 'Add export presets'], color: 'neutral' },
        { title: 'To Do', items: ['Finalize template specs', 'Review Swedish copy'], color: 'blue' },
        { title: 'In Progress (WIP: 3)', items: ['Build Whiteboard Hub', 'Fix direct text editor'], color: 'amber' },
        { title: 'In Review', items: ['Dynamic workspace height'], color: 'violet' },
        { title: 'Done', items: ['IndexedDB v2 migration'], color: 'emerald' },
      ],
    },
  },
  {
    id: 'pm-scrum-sprint-planning',
    category: CATEGORY_ID,
    subcategory: 'Scrum',
    featured: true,
    name: { en: 'Scrum Sprint Planning', sv: 'Sprintplanering (Scrum)' },
    description: {
      en: 'Set sprint goal, team capacity, prioritized user stories, dependencies, and Definition of Done.',
      sv: 'Definiera sprintmål, kapacitet, prioriterade user stories, beroenden och Definition of Done.',
    },
    tags: ['scrum', 'sprint', 'planning', 'stories'],
    layout: 'columns',
    config: {
      cardStyle: 'rect',
      columns: [
        { title: 'Sprint Goal & Capacity', items: ['Goal: Launch Hub MVP', 'Capacity: 42 story points'], color: 'blue' },
        { title: 'Committed Stories', items: ['[8pt] Workspace hierarchy', '[5pt] Board thumbnails', '[5pt] Backup & restore'], color: 'emerald' },
        { title: 'Dependencies & Risks', items: ['Host CSS scoping check', 'Large image memory test'], color: 'rose' },
        { title: 'Definition of Done', items: ['Tests pass (EN + SV)', 'Zero console errors'], color: 'violet' },
      ],
    },
  },
  {
    id: 'pm-sprint-retrospective',
    category: CATEGORY_ID,
    subcategory: 'Scrum',
    featured: true,
    name: { en: 'Sprint Retrospective (Start / Stop / Continue)', sv: 'Sprintretrospektiv (Starta / Sluta / Fortsätt)' },
    description: {
      en: 'Run structured team retrospectives capturing wins, blockers, and concrete action items with owners.',
      sv: 'Genomför retrospektiv med vad som fungerade, vad vi bör sluta med och konkreta åtgärder.',
    },
    tags: ['retrospective', 'retro', 'agile', 'team'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Start Doing', items: ['Test inside host shell early', 'Share short demo clips'], color: 'emerald' },
        { title: 'Stop Doing', items: ['Late scope creep', 'Skipping edge-case checks'], color: 'rose' },
        { title: 'Continue Doing', items: ['Modular code reviews', 'Async design feedback'], color: 'blue' },
        { title: 'Action Items & Owners', items: ['Automate template checks (@Eng)'], color: 'amber' },
      ],
    },
  },
  {
    id: 'pm-gantt-timeline',
    category: CATEGORY_ID,
    subcategory: 'Scheduling',
    featured: true,
    name: { en: 'Gantt Project Schedule', sv: 'Gantt-tidplan' },
    description: {
      en: 'Plan multi-week workstreams, overlapping task bars, handoffs, and delivery milestones.',
      sv: 'Planera arbetsströmmar, tidslinjer, beroenden och leveransmilstolpar vecka för vecka.',
    },
    tags: ['gantt', 'timeline', 'schedule', 'milestones'],
    layout: 'timeline',
    config: {
      phases: ['Week 1–2', 'Week 3–4', 'Week 5–6', 'Week 7–8'],
      lanes: ['Discovery & Spec', 'Design & Prototyping', 'Engineering Build', 'QA & Rollout'],
      bars: [
        { lane: 0, start: 0, span: 1.1, label: 'Requirements & Scope Sign-off' },
        { lane: 1, start: 0.7, span: 1.3, label: 'UI System & Flows' },
        { lane: 2, start: 1.5, span: 1.8, label: 'Core Implementation' },
        { lane: 3, start: 3, span: 1, label: 'Regression & Release' },
      ],
    },
  },
  {
    id: 'pm-raci-matrix',
    category: CATEGORY_ID,
    subcategory: 'Governance',
    featured: true,
    name: { en: 'RACI Responsibility Matrix', sv: 'RACI-ansvarsmatris' },
    description: {
      en: 'Clarify who is Responsible, Accountable, Consulted, and Informed for every key deliverable.',
      sv: 'Förtydliga vem som är Responsible, Accountable, Consulted och Informed för varje leverans.',
    },
    tags: ['raci', 'roles', 'governance', 'ownership'],
    layout: 'table',
    config: {
      headers: ['Deliverable', 'Product Lead', 'Tech Lead', 'Designer', 'Stakeholder'],
      rows: [
        ['Project Charter', 'A / R', 'C', 'C', 'I'],
        ['Architecture Spec', 'C', 'A / R', 'I', 'I'],
        ['UX Prototype', 'A', 'C', 'R', 'C'],
        ['Go-Live Approval', 'R', 'R', 'C', 'A'],
      ],
    },
  },
  {
    id: 'pm-risk-management-matrix',
    category: CATEGORY_ID,
    subcategory: 'Risk',
    name: { en: 'Risk Assessment Matrix', sv: 'Riskhanteringsmatris' },
    description: {
      en: 'Plot project risks by likelihood and impact with clear mitigation and contingency owners.',
      sv: 'Kartlägg projektrisker efter sannolikhet och konsekvens med tydliga åtgärder.',
    },
    tags: ['risk', 'mitigation', 'matrix', 'raid'],
    layout: 'matrix2x2',
    config: {
      xAxis: 'Likelihood  (Low → High)',
      yAxis: 'Impact\nSeverity',
      quadrants: [
        { title: 'Contingency Ready', hint: 'High impact, low probability', notes: ['Browser quota exceeded → export prompt'], color: 'amber' },
        { title: 'Critical — Mitigate Now', hint: 'High impact, high probability', notes: ['Host shortcut collision → isolate inputs'], color: 'rose' },
        { title: 'Accept & Log', hint: 'Low impact, low probability', notes: ['Minor font fallback'], color: 'neutral' },
        { title: 'Monitor & Reduce', hint: 'Low impact, high probability', notes: ['Large board thumb lag → lazy observer'], color: 'blue' },
      ],
    },
  },
  {
    id: 'pm-eisenhower-matrix',
    category: CATEGORY_ID,
    subcategory: 'Prioritization',
    featured: true,
    name: { en: 'Eisenhower Priority Matrix', sv: 'Eisenhower-matris' },
    description: {
      en: 'Triage tasks across Urgent vs. Important quadrants: Do First, Schedule, Delegate, or Eliminate.',
      sv: 'Prioritera uppgifter efter brådskande och viktigt: Gör nu, Planera, Delegera eller Ta bort.',
    },
    tags: ['eisenhower', 'prioritization', 'urgent', 'important'],
    layout: 'matrix2x2',
    config: {
      xAxis: 'Urgency  (Urgent ← → Not Urgent)',
      yAxis: 'Importance\nLevel',
      quadrants: [
        { title: 'Do Immediately', hint: 'Urgent & Important', notes: ['Resolve critical blocker', 'Client launch prep'], color: 'rose' },
        { title: 'Schedule & Protect', hint: 'Important, Not Urgent', notes: ['Architecture refactor', 'Quarterly roadmap'], color: 'blue' },
        { title: 'Delegate', hint: 'Urgent, Not Important', notes: ['Routine status formatting'], color: 'amber' },
        { title: 'Eliminate', hint: 'Neither Urgent nor Important', notes: ['Unneeded status meetings'], color: 'neutral' },
      ],
    },
  },
  {
    id: 'pm-project-kickoff',
    category: CATEGORY_ID,
    subcategory: 'Initiation',
    name: { en: 'Project Kickoff Canvas', sv: 'Projektstart-canvas' },
    description: {
      en: 'Align on goals, in-scope vs. out-of-scope boundaries, team roles, communication cadence, and success metrics.',
      sv: 'Samla projektmål, avgränsningar, roller, kommunikationsrutiner och framgångskriterier.',
    },
    tags: ['kickoff', 'charter', 'scope', 'alignment'],
    layout: 'split',
    config: {
      sections: [
        { title: 'Project Purpose & Goals', note: 'What problem does this project solve?', color: 'blue' },
        { title: 'In Scope', note: 'Core deliverables included in Phase 1', color: 'emerald' },
        { title: 'Out of Scope', note: 'Explicitly deferred to keep focus', color: 'rose' },
        { title: 'Team & Rituals', note: 'Weekly sync Tue 10:00 · Async updates Fri', color: 'violet' },
        { title: 'Key Milestones', note: 'Alpha W3 · Beta W6 · Launch W8', color: 'amber' },
        { title: 'Success Criteria', note: 'Measurable adoption & quality gates', color: 'cyan' },
      ],
    },
  },
  {
    id: 'pm-raid-log',
    category: CATEGORY_ID,
    subcategory: 'Tracking',
    name: { en: 'RAID Log (Risks, Assumptions, Issues, Dependencies)', sv: 'RAID-logg' },
    description: {
      en: 'Centralize Risks, Assumptions, Issues, and Dependencies with status and mitigation owners.',
      sv: 'Samla risker, antaganden, problem och beroenden med ansvariga och status.',
    },
    tags: ['raid', 'risks', 'dependencies', 'issues'],
    layout: 'columns',
    config: {
      cardStyle: 'rect',
      columns: [
        { title: 'Risks', items: ['Third-party API delay', 'Holiday capacity dip'], color: 'rose' },
        { title: 'Assumptions', items: ['Users run modern browsers', 'Local IndexedDB enabled'], color: 'blue' },
        { title: 'Issues', items: ['Mobile toolbar spacing', 'Pending copy review'], color: 'amber' },
        { title: 'Dependencies', items: ['Host shell layout release', 'Brand icon set'], color: 'violet' },
      ],
    },
  },
  {
    id: 'pm-wbs-tree',
    category: CATEGORY_ID,
    subcategory: 'Planning',
    name: { en: 'Work Breakdown Structure (WBS)', sv: 'Arbetsnedbrytningsstruktur (WBS)' },
    description: {
      en: 'Decompose a complex project into hierarchical deliverables and discrete work packages.',
      sv: 'Bryt ner ett stort projekt i hierarkiska leverabler och konkreta arbetspaket.',
    },
    tags: ['wbs', 'decomposition', 'deliverables', 'planning'],
    layout: 'tree',
    config: {
      root: 'Program Delivery: Platform 2.0',
      palette: 'blue',
      children: [
        { title: '1.0 Research & Spec', leaves: ['1.1 Audit', '1.2 Wireframes', '1.3 Sign-off'], color: 'cyan' },
        { title: '2.0 Core Build', leaves: ['2.1 Storage Layer', '2.2 UI Views', '2.3 Localization'], color: 'emerald' },
        { title: '3.0 QA & Launch', leaves: ['3.1 Regression Suite', '3.2 Docs', '3.3 Release'], color: 'amber' },
      ],
    },
  },
  {
    id: 'pm-sailboat-retro',
    category: CATEGORY_ID,
    subcategory: 'Scrum',
    name: { en: 'Sailboat Retrospective', sv: 'Segelbåtsretrospektiv' },
    description: {
      en: 'Reflect on team momentum using Wind (accelerators), Anchors (drag), Rocks (risks), and Island (goal).',
      sv: 'Reflektera över vind i seglen, ankare som bromsar, klippor (risker) och målet vid horisonten.',
    },
    tags: ['sailboat', 'retrospective', 'agile', 'workshop'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Wind (Pushing Us Forward)', items: ['Clear module boundaries', 'Fast test feedback'], color: 'cyan' },
        { title: 'Anchors (Holding Us Back)', items: ['Unclear edge cases', 'Manual QA steps'], color: 'amber' },
        { title: 'Rocks (Risks Ahead)', items: ['Large dataset performance'], color: 'rose' },
        { title: 'Island (Our Goal)', items: ['Effortless 2.0 launch'], color: 'emerald' },
      ],
    },
  },
  {
    id: 'pm-pi-planning-board',
    category: CATEGORY_ID,
    subcategory: 'Scaled Agile',
    name: { en: 'PI Planning Program Board', sv: 'PI-planeringstavla' },
    description: {
      en: 'Coordinate multi-team features, iteration milestones, and cross-squad dependency lines.',
      sv: 'Samordna funktioner, iterationer och beroenden mellan flera utvecklingsteam.',
    },
    tags: ['pi planning', 'safe', 'dependencies', 'multi-team'],
    layout: 'timeline',
    config: {
      phases: ['Iteration 1', 'Iteration 2', 'Iteration 3', 'IP Sprint'],
      lanes: ['Squad Alpha', 'Squad Beta', 'Platform Team'],
    },
  },
  {
    id: 'pm-daily-standup',
    category: CATEGORY_ID,
    subcategory: 'Scrum',
    name: { en: 'Async Daily Standup Board', sv: 'Asynkron daglig standup' },
    description: {
      en: 'Quick daily sync covering Yesterday, Today, Blockers, and Parking Lot follow-ups.',
      sv: 'Snabb daglig avstämning för Igår, Idag, Hinder och Parkeringsplats.',
    },
    tags: ['standup', 'daily', 'scrum', 'async'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Completed Yesterday', items: ['Finished schema migration', 'Verified EN/SV strings'], color: 'emerald' },
        { title: 'Focus Today', items: ['Build Hub dashboard', 'Test template insertion'], color: 'blue' },
        { title: 'Blockers / Help Needed', items: ['Need review on icon set'], color: 'rose' },
        { title: 'Parking Lot', items: ['Discuss keyboard customization'], color: 'neutral' },
      ],
    },
  },
  {
    id: 'pm-dependency-mapping',
    category: CATEGORY_ID,
    subcategory: 'Planning',
    name: { en: 'Cross-Team Dependency Map', sv: 'Beroendekarta mellan team' },
    description: {
      en: 'Visualize upstream and downstream handoffs between Product, Design, Engineering, and Marketing.',
      sv: 'Visualisera beroenden och överlämningar mellan produkt, design, teknik och marknad.',
    },
    tags: ['dependencies', 'handoffs', 'coordination'],
    layout: 'flowchart',
    config: {
      steps: [
        { label: 'Product Spec\nReady', shape: 'ellipse', color: 'blue' },
        { label: 'UX & Asset Kit\nDelivered', shape: 'rect', color: 'violet' },
        { label: 'API / Schema\nFrozen?', shape: 'diamond', branch: 'Align Breaking Changes', color: 'amber' },
        { label: 'Engineering\nIntegration', shape: 'rect', color: 'cyan' },
        { label: 'GTM Launch\nReady', shape: 'ellipse', color: 'emerald' },
      ],
    },
  },
  {
    id: 'pm-postmortem-blameless',
    category: CATEGORY_ID,
    subcategory: 'Operations',
    name: { en: 'Blameless Postmortem', sv: 'Incident- och läranderapport' },
    description: {
      en: 'Document incident timeline, contributing factors, root causes, and preventive follow-up actions.',
      sv: 'Dokumentera händelseförlopp, bidragande faktorer, grundorsaker och förebyggande åtgärder.',
    },
    tags: ['postmortem', 'incident', 'retrospective', 'reliability'],
    layout: 'split',
    config: {
      sections: [
        { title: 'Incident Summary & Impact', note: 'Duration, affected users, severity', color: 'rose' },
        { title: 'Chronological Timeline', note: 'Detection → Triage → Mitigation → Resolution', color: 'blue' },
        { title: 'Root Causes & Contributing Factors', note: 'Systemic gaps, not individual blame', color: 'amber' },
        { title: 'Preventive Action Items', note: 'Automated regression check + alert', color: 'emerald' },
      ],
    },
  },
  {
    id: 'pm-capacity-resource-plan',
    category: CATEGORY_ID,
    subcategory: 'Resources',
    name: { en: 'Team Capacity & Allocation Table', sv: 'Resurs- och kapacitetsplan' },
    description: {
      en: 'Balance engineering and design bandwidth across projects, PTO, and maintenance buffers.',
      sv: 'Balansera teamets kapacitet över projekt, ledighet och förvaltning.',
    },
    tags: ['capacity', 'resources', 'allocation', 'workload'],
    layout: 'table',
    config: {
      headers: ['Team Member', 'Primary Project', 'Allocation', 'Maintenance', 'Availability'],
      rows: [
        ['Lead Engineer', 'Whiteboard Hub', '70%', '20%', '90% (0.5d PTO)'],
        ['Frontend Dev', 'Template Engine', '80%', '10%', '100%'],
        ['Product Designer', 'Asset Library', '75%', '15%', '100%'],
        ['QA Specialist', 'Regression Suite', '80%', '20%', '100%'],
      ],
    },
  },
  {
    id: 'pm-change-request-flow',
    category: CATEGORY_ID,
    subcategory: 'Governance',
    name: { en: 'Change Request Approval Workflow', sv: 'Ändringshanteringsflöde' },
    description: {
      en: 'Evaluate scope change requests for impact on budget, schedule, and quality before approval.',
      sv: 'Bedöm ändringsbegäran utifrån kostnad, tidplan och kvalitet innan beslut.',
    },
    tags: ['change request', 'scope', 'approval', 'workflow'],
    layout: 'flowchart',
    config: {
      steps: [
        { label: 'Submit Change\nRequest', shape: 'ellipse', color: 'blue' },
        { label: 'Impact Analysis\n(Time & Cost)', shape: 'rect', color: 'cyan' },
        { label: 'Approved by\nCCB?', shape: 'diamond', branch: 'Log Rejected & Notify', color: 'amber' },
        { label: 'Update Baseline\nSchedule', shape: 'rect', color: 'violet' },
        { label: 'Execute &\nVerify', shape: 'ellipse', color: 'emerald' },
      ],
    },
  },
  {
    id: 'pm-milestone-tracker',
    category: CATEGORY_ID,
    subcategory: 'Tracking',
    name: { en: 'Executive Milestone Tracker', sv: 'Milstolpespårning' },
    description: {
      en: 'High-level status report of key milestones, target dates, confidence level, and escalations.',
      sv: 'Översikt av projektets milstolpar, måldatum, status och eventuella eskaleringar.',
    },
    tags: ['milestones', 'status', 'executive', 'reporting'],
    layout: 'table',
    config: {
      headers: ['Milestone', 'Target Date', 'Owner', 'Confidence', 'Notes'],
      rows: [
        ['M1: Architecture Freeze', 'May 10', 'Tech Lead', 'On Track', 'Completed'],
        ['M2: Hub Alpha', 'May 24', 'Frontend', 'On Track', 'Internal demo ready'],
        ['M3: 250 Templates QA', 'June 07', 'Product', 'At Risk', 'Reviewing SV translations'],
        ['M4: v2.0.0 GA', 'June 18', 'PM', 'On Track', 'Package validation queued'],
      ],
    },
  },
  {
    id: 'pm-4ls-retrospective',
    category: CATEGORY_ID,
    subcategory: 'Scrum',
    name: { en: '4Ls Retrospective (Liked, Learned, Lacked, Longed For)', sv: '4Ls-retrospektiv' },
    description: {
      en: 'Encourage balanced team reflection across Liked, Learned, Lacked, and Longed For.',
      sv: 'Skapa balanserad reflektion kring Gillade, Lärde, Saknade och Önskade.',
    },
    tags: ['4ls', 'retrospective', 'learning', 'team'],
    layout: 'matrix2x2',
    config: {
      xAxis: 'Positive Insights  ← →  Improvement Areas',
      yAxis: 'Past /\nFuture',
      quadrants: [
        { title: 'Liked', hint: 'Highlights of the sprint', notes: ['Smooth pairing sessions'], color: 'emerald' },
        { title: 'Learned', hint: 'New discoveries', notes: ['Pointer capture timing matters'], color: 'blue' },
        { title: 'Lacked', hint: 'Missing tools or info', notes: ['Earlier host testing'], color: 'amber' },
        { title: 'Longed For', hint: 'Wishes for future sprints', notes: ['Automated UI smoke tests'], color: 'violet' },
      ],
    },
  },
  {
    id: 'pm-project-closure',
    category: CATEGORY_ID,
    subcategory: 'Closure',
    name: { en: 'Project Closure & Handover', sv: 'Projektavslut & överlämning' },
    description: {
      en: 'Verify final deliverables, operational handover docs, lessons learned, and archive checklist.',
      sv: 'Säkerställ slutleverans, överlämningsdokumentation, lärdomar och arkivering.',
    },
    tags: ['closure', 'handover', 'lessons learned'],
    layout: 'columns',
    config: {
      cardStyle: 'rect',
      columns: [
        { title: 'Deliverables Sign-Off', items: ['All acceptance criteria met', 'Stakeholder approval'], color: 'emerald' },
        { title: 'Operational Handover', items: ['Runbook published', 'Support team briefed'], color: 'blue' },
        { title: 'Lessons Learned', items: ['Top 3 process wins', 'Top 3 things to improve'], color: 'amber' },
        { title: 'Archive & Celebrate', items: ['Export final backup JSON', 'Team recognition'], color: 'violet' },
      ],
    },
  },
  {
    id: 'pm-release-readiness',
    category: CATEGORY_ID,
    subcategory: 'Release',
    name: { en: 'Go / No-Go Release Readiness Board', sv: 'Go / No-Go-lanseringschecklista' },
    description: {
      en: 'Verify engineering, QA, documentation, localization, and rollback readiness before launch.',
      sv: 'Kontrollera teknik, kvalitetssäkring, dokumentation, lokalisering och återställningsplan.',
    },
    tags: ['release', 'launch', 'go-no-go', 'checklist'],
    layout: 'table',
    config: {
      headers: ['Gate', 'Verification Criteria', 'Owner', 'Status', 'Sign-Off'],
      rows: [
        ['Functional QA', 'All critical flows pass', 'QA', 'Green', 'Approved'],
        ['Data Migration', 'v1 boards load intact', 'Eng', 'Green', 'Approved'],
        ['Localization', 'EN & SV verified', 'Product', 'Green', 'Approved'],
        ['Rollback Plan', 'Backup restore tested', 'Ops', 'Green', 'Approved'],
      ],
    },
  },
  {
    id: 'pm-vendor-evaluation',
    category: CATEGORY_ID,
    subcategory: 'Procurement',
    name: { en: 'Vendor Selection Scorecard', sv: 'Leverantörsutvärdering' },
    description: {
      en: 'Compare shortlisted vendors on capability fit, security, total cost of ownership, and support.',
      sv: 'Jämför leverantörer utifrån funktionalitet, säkerhet, totalkostnad och support.',
    },
    tags: ['vendor', 'procurement', 'scorecard', 'evaluation'],
    layout: 'table',
    config: {
      headers: ['Criteria', 'Weight', 'Vendor A', 'Vendor B', 'Vendor C'],
      rows: [
        ['Functional Fit', '35%', '9 / 10', '7 / 10', '8 / 10'],
        ['Security & Privacy', '25%', '9 / 10', '8 / 10', '6 / 10'],
        ['Total Cost (3 Yr)', '25%', '8 / 10', '6 / 10', '9 / 10'],
        ['Support & SLA', '15%', '8 / 10', '9 / 10', '7 / 10'],
      ],
    },
  },
  {
    id: 'pm-meeting-agenda-notes',
    category: CATEGORY_ID,
    subcategory: 'Meetings',
    name: { en: 'Structured Meeting & Decisions Board', sv: 'Mötesagenda & beslutstavla' },
    description: {
      en: 'Capture meeting goals, timed agenda topics, key decisions made, and assigned next actions.',
      sv: 'Fånga mötesmål, tidsatt agenda, fattade beslut och tilldelade åtgärder.',
    },
    tags: ['meeting', 'agenda', 'decisions', 'minutes'],
    layout: 'split',
    config: {
      sections: [
        { title: 'Objective & Attendees', note: 'Goal: Finalize Q3 scope · 45 min', color: 'blue' },
        { title: 'Agenda Topics', note: '1. Status (10m)\n2. Tradeoffs (20m)\n3. Next steps (15m)', color: 'cyan' },
        { title: 'Decisions Recorded', note: 'Agreed on local-first snapshots', color: 'emerald' },
        { title: 'Action Items (Who / By When)', note: 'Prepare demo — Friday 14:00', color: 'amber' },
      ],
    },
  },
  {
    id: 'pm-event-production-plan',
    category: CATEGORY_ID,
    subcategory: 'Events',
    name: { en: 'Event & Workshop Production Plan', sv: 'Event- och workshopplanering' },
    description: {
      en: 'Coordinate venue/platform, speakers, promotion, run-of-show timing, and post-event follow-up.',
      sv: 'Samordna lokal/plattform, talare, marknadsföring, körschema och uppföljning.',
    },
    tags: ['event', 'workshop', 'run of show', 'logistics'],
    layout: 'timeline',
    config: {
      phases: ['T-4 Weeks', 'T-2 Weeks', 'Event Day', 'Post-Event'],
      lanes: ['Content & Speakers', 'Logistics & Tech', 'Invites & Comms'],
    },
  },
  {
    id: 'pm-budget-burn-overview',
    category: CATEGORY_ID,
    subcategory: 'Finance',
    name: { en: 'Project Budget & Variance Tracker', sv: 'Projektbudget & avvikelse' },
    description: {
      en: 'Monitor planned vs. actual spend across personnel, tooling, contractors, and contingency reserve.',
      sv: 'Följ planerad mot faktisk kostnad för team, verktyg, konsulter och buffert.',
    },
    tags: ['budget', 'finance', 'variance', 'tracking'],
    layout: 'table',
    config: {
      headers: ['Cost Line', 'Budgeted', 'Actual YTD', 'Forecast', 'Variance'],
      rows: [
        ['Core Team', '$120,000', '$58,000', '$118,000', '+$2,000'],
        ['External Specialists', '$25,000', '$12,500', '$24,000', '+$1,000'],
        ['Tooling & Infra', '$8,000', '$3,200', '$7,400', '+$600'],
        ['Contingency (10%)', '$15,000', '$0', '$5,000', '+$10,000'],
      ],
    },
  },
];
