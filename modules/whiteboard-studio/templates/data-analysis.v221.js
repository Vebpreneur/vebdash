/**
 * Category: Data and Analysis (15 distinct templates)
 */

export const CATEGORY_ID = 'data-analysis';

export const TEMPLATES = [
  {
    id: 'da-kpi-metric-tree',
    category: CATEGORY_ID,
    subcategory: 'Metrics',
    featured: true,
    name: { en: 'KPI Driver & Metric Decomposition Tree', sv: 'KPI- och drivkraftsträd' },
    description: {
      en: 'Break top-level revenue or retention KPIs down into actionable operational input metrics.',
      sv: 'Bryt ner övergripande affärsmätetal i konkreta påverkbara delmått.',
    },
    tags: ['kpi', 'metrics', 'driver tree', 'analytics'],
    layout: 'tree',
    config: {
      root: 'Net Recurring Revenue (NRR)',
      palette: 'blue',
      children: [
        { title: 'New Activation', leaves: ['Visitor → Trial %', 'Trial → Activated %'], color: 'blue' },
        { title: 'Expansion Rate', leaves: ['Seat growth', 'Pro tier upgrade %'], color: 'emerald' },
        { title: 'Logo Retention', leaves: ['Weekly active rate', 'Support resolution time'], color: 'violet' },
      ],
    },
  },
  {
    id: 'da-cohort-retention-grid',
    category: CATEGORY_ID,
    subcategory: 'Retention',
    featured: true,
    name: { en: 'Cohort Retention Analysis Table', sv: 'Kohortanalys (Retention)' },
    description: {
      en: 'Compare Month 0 through Month 6 retention cohorts and annotate product releases that moved the curve.',
      sv: 'Jämför användarkohorter över tid och markera produktförändringar som lyfte kvarhållningen.',
    },
    tags: ['cohort', 'retention', 'analytics', 'saas'],
    layout: 'table',
    config: {
      headers: ['Cohort', 'Size', 'Month 1', 'Month 3', 'Month 6'],
      rows: [
        ['Jan 2026', '420', '64%', '48%', '41%'],
        ['Feb 2026', '510', '68%', '53%', '46%'],
        ['Mar 2026 (Hub v2)', '690', '76%', '63%', 'Tracking'],
        ['Apr 2026 (Templates)', '840', '81%', 'Tracking', 'Tracking'],
      ],
    },
  },
  {
    id: 'da-ab-test-design',
    category: CATEGORY_ID,
    subcategory: 'Experimentation',
    name: { en: 'A/B Experiment Specification & Readout', sv: 'A/B-test — Design & utvärdering' },
    description: {
      en: 'Document control vs. treatment, sample size, guardrail metrics, statistical significance, and ship decision.',
      sv: 'Dokumentera kontroll- och testgrupp, urvalsstorlek, skyddsmått, signifikans och beslut.',
    },
    tags: ['ab test', 'statistics', 'experiment', 'data'],
    layout: 'split',
    config: {
      sections: [
        { title: 'Hypothesis & Variants', note: 'Control: Blank canvas · Treatment: Featured template strip', color: 'blue' },
        { title: 'Primary & Guardrail Metrics', note: 'Primary: D7 board creation · Guardrail: Load time < 400ms', color: 'cyan' },
        { title: 'Sample & Power', note: 'n = 2,400/arm · 95% confidence · MDE +6%', color: 'violet' },
        { title: 'Readout & Decision', note: '+11.4% lift (p = 0.008) → Roll out to 100%', color: 'emerald' },
      ],
    },
  },
  {
    id: 'da-etl-data-pipeline',
    category: CATEGORY_ID,
    subcategory: 'Data Engineering',
    name: { en: 'Modern ELT / Data Warehouse Pipeline', sv: 'ELT- och datapipeline-arkitektur' },
    description: {
      en: 'Map data sources, ingestion connectors, staging/dbt transformations, warehouse marts, and BI dashboards.',
      sv: 'Kartlägg datakällor, inhämtning, transformationer (dbt), datalager och BI-rapporter.',
    },
    tags: ['etl', 'elt', 'data engineering', 'warehouse', 'dbt'],
    layout: 'architecture',
    config: {
      tiers: [
        { name: 'Operational Sources', nodes: ['App Postgres DB', 'Billing Events', 'Product Telemetry'], color: 'blue' },
        { name: 'Ingestion & Raw Lake', nodes: ['CDC / Batch Sync', 'Raw Bronze Tables'], color: 'cyan' },
        { name: 'Transformation (dbt)', nodes: ['Cleaned Silver Models', 'Tested Gold Data Marts'], color: 'violet' },
        { name: 'Analytics & Consumers', nodes: ['Executive BI Dashboards', 'Reverse ETL Alerts'], color: 'emerald' },
      ],
    },
  },
  {
    id: 'da-funnel-dropoff-diagnosis',
    category: CATEGORY_ID,
    subcategory: 'Conversion',
    name: { en: 'Funnel Drop-Off Diagnosis', sv: 'Tratt- och bortfallsanalys' },
    description: {
      en: 'Pinpoint exact step-by-step drop-off percentages, qualitative friction reasons, and prioritized fixes.',
      sv: 'Identifiera bortfall i varje steg, bakomliggande orsaker och prioriterade förbättringar.',
    },
    tags: ['funnel', 'dropoff', 'analytics', 'conversion'],
    layout: 'funnel',
    config: {
      stages: [
        { name: '1. App Opened (100%)', metric: '10,000 sessions · Baseline', color: 'blue' },
        { name: '2. Created First Object (74%)', metric: '26% drop — improve tool hints', color: 'cyan' },
        { name: '3. Saved & Named Board (58%)', metric: '16% drop — streamline board bar', color: 'amber' },
        { name: '4. Returned Within 7 Days (44%)', metric: 'Target: >55% via Hub favorites', color: 'emerald' },
      ],
    },
  },
  {
    id: 'da-data-quality-scorecard',
    category: CATEGORY_ID,
    subcategory: 'Data Governance',
    name: { en: 'Data Quality & Governance Scorecard', sv: 'Datakvalitet & styrning' },
    description: {
      en: 'Audit dataset Completeness, Accuracy, Freshness, Uniqueness, and Schema Validity.',
      sv: 'Granska datamängders fullständighet, riktighet, aktualitet, unikhet och schemavalidering.',
    },
    tags: ['data quality', 'governance', 'audit', 'schema'],
    layout: 'table',
    config: {
      headers: ['Dataset', 'Completeness', 'Freshness SLA', 'Owner', 'Health'],
      rows: [
        ['dim_users', '99.9%', '< 15 min', 'Platform Data', 'Healthy'],
        ['fct_board_events', '99.4%', '< 1 hour', 'Product Analytics', 'Healthy'],
        ['dim_templates', '100%', 'On release', 'Studio Eng', 'Healthy'],
        ['fct_billing_mrr', '100%', 'Daily 06:00', 'Finance Ops', 'Healthy'],
      ],
    },
  },
  {
    id: 'da-dashboard-requirements',
    category: CATEGORY_ID,
    subcategory: 'BI Design',
    name: { en: 'Executive Dashboard Requirements Canvas', sv: 'Kravbild för analysdashboard' },
    description: {
      en: 'Define target audience decisions, required KPIs, drill-down filters, and refresh cadence before building BI.',
      sv: 'Definiera beslutsbehov, nyckeltal, filter och uppdateringsfrekvens innan ni bygger rapporter.',
    },
    tags: ['bi', 'dashboard', 'requirements', 'reporting'],
    layout: 'split',
    config: {
      sections: [
        { title: 'Who Uses This & Weekly Decisions', note: 'Product & Ops leads deciding weekly priorities', color: 'blue' },
        { title: 'Headline KPIs (Max 5)', note: 'Active Teams · Boards Created · Retention · Storage', color: 'emerald' },
        { title: 'Required Filters & Slices', note: 'Date range, Workspace, Template category', color: 'violet' },
        { title: 'Data Source & Refresh Cadence', note: 'Gold mart refreshed hourly · Zero manual CSVs', color: 'amber' },
      ],
    },
  },
  {
    id: 'da-customer-segmentation',
    category: CATEGORY_ID,
    subcategory: 'Segmentation',
    name: { en: 'RFM Customer Segmentation Matrix', sv: 'Kundsegmentering (RFM-matris)' },
    description: {
      en: 'Segment users by Recency, Frequency, and Engagement Depth to tailor retention and expansion plays.',
      sv: 'Segmentera användare utifrån aktualitet, frekvens och engagemang för riktade insatser.',
    },
    tags: ['rfm', 'segmentation', 'customers', 'analytics'],
    layout: 'matrix2x2',
    config: {
      xAxis: 'Usage Frequency  (Occasional → Daily)',
      yAxis: 'Recency &\nDepth',
      quadrants: [
        { title: 'Power Champions', hint: 'Recent + Daily use', notes: ['Invite to template beta & CAB'], color: 'emerald' },
        { title: 'Promising Newcomers', hint: 'Recent + Low frequency', notes: ['Surface Hub & starter kits'], color: 'blue' },
        { title: 'At-Risk Veterans', hint: 'Lapsing + Historically active', notes: ['Send v2.0 upgrade highlights'], color: 'amber' },
        { title: 'Dormant', hint: 'Inactive > 60 days', notes: ['Light win-back digest'], color: 'neutral' },
      ],
    },
  },
  {
    id: 'da-event-tracking-plan',
    category: CATEGORY_ID,
    subcategory: 'Product Analytics',
    name: { en: 'Analytics Event Tracking Taxonomy', sv: 'Händelsespårning & datataxonomi' },
    description: {
      en: 'Standardize Object-Action event naming, typed properties, triggers, and PII exclusion rules.',
      sv: 'Standardisera händelsenamn, egenskaper, triggers och regler mot känslig persondata.',
    },
    tags: ['tracking plan', 'events', 'taxonomy', 'analytics'],
    layout: 'table',
    config: {
      headers: ['Event Name', 'Trigger', 'Required Properties', 'PII Check'],
      rows: [
        ['board_created', 'New board saved', 'source (blank/template), template_id', 'No PII'],
        ['template_inserted', 'Inserted into board', 'category, grouped (bool)', 'No PII'],
        ['backup_exported', 'Export JSON clicked', 'board_count, asset_count', 'No PII'],
        ['snapshot_restored', 'User restores version', 'snapshot_age_hours', 'No PII'],
      ],
    },
  },
  {
    id: 'da-root-cause-metric-drop',
    category: CATEGORY_ID,
    subcategory: 'Investigation',
    name: { en: 'Metric Anomaly & Drop Investigation', sv: 'Utredning av KPI-avvikelse' },
    description: {
      en: 'Systematically isolate tracking bugs, seasonality, segment shifts, and product regressions.',
      sv: 'Isolera mätfel, säsongsvariation, segmentskiften och produktbuggar vid plötsliga tapp.',
    },
    tags: ['anomaly', 'metric drop', 'investigation', 'analytics'],
    layout: 'flowchart',
    config: {
      steps: [
        { label: 'KPI Alert\nDetected', shape: 'ellipse', color: 'rose' },
        { label: 'Data Pipeline or\nTracking Bug?', shape: 'diamond', branch: 'Fix Ingestion & Backfill', color: 'amber' },
        { label: 'Slice by Region,\nBrowser & Version', shape: 'rect', color: 'blue' },
        { label: 'Correlate With\nRecent Deploys', shape: 'rect', color: 'violet' },
        { label: 'Root Cause &\nAction Owner', shape: 'ellipse', color: 'emerald' },
      ],
    },
  },
  {
    id: 'da-survey-research-analysis',
    category: CATEGORY_ID,
    subcategory: 'Research',
    name: { en: 'Survey Results & NPS Synthesis', sv: 'Enkätsammanställning & NPS-analys' },
    description: {
      en: 'Pair quantitative NPS/CSAT breakdown with coded open-text themes from Promoters, Passives, and Detractors.',
      sv: 'Kombinera NPS/CSAT-resultat med tematiserade frisvar från ambassadörer och kritiker.',
    },
    tags: ['nps', 'survey', 'csat', 'analysis'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Promoters (9–10)', items: ['Love 60fps smoothness', 'Love zero cloud lock-in'], color: 'emerald' },
        { title: 'Passives (7–8)', items: ['Want more built-in templates', 'Need board folders'], color: 'amber' },
        { title: 'Detractors (0–6)', items: ['Reported T text bug', 'Height clipped in host'], color: 'rose' },
        { title: 'Priority Actions', items: ['Ship v2.0 fixes + Hub'], color: 'blue' },
      ],
    },
  },
  {
    id: 'da-financial-forecast-model',
    category: CATEGORY_ID,
    subcategory: 'Financial Analysis',
    name: { en: '3-Scenario Financial Forecast', sv: 'Finansiell prognos (3 scenarier)' },
    description: {
      en: 'Compare Conservative, Base, and Upside quarterly revenue, gross margin, and runway assumptions.',
      sv: 'Jämför försiktigt, bas- och tillväxtscenario för intäkter, marginal och kassaflöde.',
    },
    tags: ['forecast', 'finance', 'scenarios', 'modeling'],
    layout: 'table',
    config: {
      headers: ['Scenario', 'Growth Rate', 'Annual Revenue', 'Gross Margin', 'Key Assumption'],
      rows: [
        ['Conservative', '+40% YoY', '$420K', '84%', 'Organic only'],
        ['Base Case', '+85% YoY', '$555K', '86%', 'Hub v2 + SEO templates'],
        ['Upside Case', '+140% YoY', '$720K', '88%', 'Partner channel boost'],
      ],
    },
  },
  {
    id: 'da-ml-model-lifecycle',
    category: CATEGORY_ID,
    subcategory: 'Data Science',
    name: { en: 'Applied Analytics / ML Workflow', sv: 'Analys- och ML-arbetsflöde' },
    description: {
      en: 'Track problem framing, dataset curation, feature engineering, offline evaluation, and drift monitoring.',
      sv: 'Följ problemformulering, datakurering, feature engineering, utvärdering och driftövervakning.',
    },
    tags: ['machine learning', 'data science', 'mlops', 'evaluation'],
    layout: 'flowchart',
    config: {
      steps: [
        { label: 'Frame Target &\nBaseline', shape: 'ellipse', color: 'blue' },
        { label: 'Clean Dataset &\nFeature Split', shape: 'rect', color: 'cyan' },
        { label: 'Offline Eval\nBeats Baseline?', shape: 'diamond', branch: 'Iterate Features & Labels', color: 'amber' },
        { label: 'Shadow Deploy &\nLatency Check', shape: 'rect', color: 'violet' },
        { label: 'Monitor Drift &\nRetrain', shape: 'ellipse', color: 'emerald' },
      ],
    },
  },
  {
    id: 'da-competitive-benchmark-data',
    category: CATEGORY_ID,
    subcategory: 'Benchmarking',
    name: { en: 'Performance & Latency Benchmark Sheet', sv: 'Prestanda- och latensjämförelse' },
    description: {
      en: 'Record repeatable performance benchmarks across startup time, 5,000-path FPS, search latency, and bundle size.',
      sv: 'Mät och jämför starttid, 60fps-prestanda med tusentals banor, söklatens och paketstorlek.',
    },
    tags: ['benchmark', 'performance', 'fps', 'latency'],
    layout: 'table',
    config: {
      headers: ['Benchmark Metric', 'Target Budget', 'Measured v2.0', 'Test Condition'],
      rows: [
        ['Canvas Pan/Zoom FPS', '>= 60 fps', '60 fps', '3,000 vector paths'],
        ['Initial Module Mount', '< 150 ms', '~45 ms', 'Cold browser load'],
        ['Template Search Filter', '< 30 ms', '~4 ms', '250 templates indexed'],
        ['Native Module Footprint', '< 1 MB', '< 400 KB', 'Uncompressed ESM + CSS'],
      ],
    },
  },
  {
    id: 'da-quarterly-business-review',
    category: CATEGORY_ID,
    subcategory: 'Executive Reporting',
    name: { en: 'Quarterly Business Review (QBR) Data Board', sv: 'Kvartalsgenomgång (QBR)' },
    description: {
      en: 'Synthesize quarterly KPI results, variance explanations, customer highlights, and next-quarter commitments.',
      sv: 'Sammanfatta kvartalets nyckeltal, avvikelseanalys, kundhöjdpunkter och nästa kvartals mål.',
    },
    tags: ['qbr', 'executive', 'review', 'kpi'],
    layout: 'split',
    config: {
      sections: [
        { title: 'Scorecard vs. Plan', note: 'Green: Adoption, Quality · Amber: Partner pipeline', color: 'emerald' },
        { title: 'What Drove the Numbers', note: 'Top 3 verified growth drivers & bottlenecks', color: 'blue' },
        { title: 'Customer Highlights', note: 'Key case studies & qualitative themes', color: 'violet' },
        { title: 'Next Quarter Commitments', note: 'Top 3 measurable targets & owners', color: 'amber' },
      ],
    },
  },
];
