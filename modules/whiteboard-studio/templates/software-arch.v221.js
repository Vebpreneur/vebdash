/**
 * Category: Software Development and Architecture (25 distinct templates)
 */

export const CATEGORY_ID = 'software-architecture';

export const TEMPLATES = [
  {
    id: 'sw-microservice-architecture',
    category: CATEGORY_ID,
    subcategory: 'Distributed Systems',
    featured: true,
    name: { en: 'Microservices Architecture', sv: 'Mikrotjänstarkitektur' },
    description: {
      en: 'Layered architecture mapping clients, API Gateway, domain services, message broker, and data stores.',
      sv: 'Skiktad arkitektur med klienter, API-gateway, domäntjänster, meddelandekö och databaser.',
    },
    tags: ['microservices', 'architecture', 'backend', 'distributed'],
    layout: 'architecture',
    config: {
      tiers: [
        { name: 'Clients & Edge', nodes: ['Web SPA', 'Mobile App', 'Public Webhook'], color: 'blue' },
        { name: 'Edge & Routing', nodes: ['CDN / WAF', 'API Gateway (Auth & Rate Limit)'], color: 'cyan' },
        { name: 'Domain Services', nodes: ['Identity Service', 'Workspace Service', 'Billing Service'], color: 'emerald' },
        { name: 'Async & Data Tier', nodes: ['PostgreSQL Cluster', 'Redis Cache', 'Kafka Event Bus'], color: 'violet' },
      ],
    },
  },
  {
    id: 'sw-database-er-schema',
    category: CATEGORY_ID,
    subcategory: 'Databases',
    featured: true,
    name: { en: 'Relational Database ER Schema', sv: 'Databasschema (ER-diagram)' },
    description: {
      en: 'Entity-Relationship diagram with primary keys, foreign keys, typed columns, and bound relationships.',
      sv: 'ER-diagram med primärnycklar, främmande nycklar, datatyper och kopplade relationer.',
    },
    tags: ['database', 'er diagram', 'sql', 'schema'],
    layout: 'erSchema',
    config: {
      tables: [
        { name: 'users', fields: ['PK  id: uuid', '    email: text UNIQUE', '    name: text', '    created_at: timestamp'], color: 'blue' },
        { name: 'workspaces', fields: ['PK  id: uuid', 'FK  owner_id -> users.id', '    name: text', '    color: text'], color: 'emerald' },
        { name: 'projects', fields: ['PK  id: uuid', 'FK  workspace_id -> workspaces.id', '    status: enum', '    name: text'], color: 'violet' },
        { name: 'boards', fields: ['PK  id: uuid', 'FK  project_id -> projects.id', '    elements: jsonb', '    updated_at: timestamp'], color: 'amber' },
      ],
      relations: [
        [0, 1],
        [1, 2],
        [2, 3],
      ],
    },
  },
  {
    id: 'sw-api-architecture',
    category: CATEGORY_ID,
    subcategory: 'APIs',
    featured: true,
    name: { en: 'REST / GraphQL API Architecture', sv: 'API-arkitektur (REST / GraphQL)' },
    description: {
      en: 'Map API contract layers, validation middleware, auth guards, resolvers, caching, and upstream DBs.',
      sv: 'Kartlägg API-kontrakt, validering, autentisering, resolvers, cache och databaser.',
    },
    tags: ['api', 'rest', 'graphql', 'backend'],
    layout: 'architecture',
    config: {
      tiers: [
        { name: 'Consumers', nodes: ['Web Client', 'CLI / SDK', 'Third-Party Partners'], color: 'blue' },
        { name: 'API Middleware', nodes: ['JWT / OAuth2 Guard', 'Schema Validator', 'Rate Limiter'], color: 'amber' },
        { name: 'Application Layer', nodes: ['Controllers / Resolvers', 'Domain Use Cases', 'DTO Serializer'], color: 'emerald' },
        { name: 'Persistence', nodes: ['Read Replica', 'Primary Write DB', 'Object Storage'], color: 'violet' },
      ],
    },
  },
  {
    id: 'sw-cicd-pipeline',
    category: CATEGORY_ID,
    subcategory: 'DevOps',
    featured: true,
    name: { en: 'CI/CD Deployment Pipeline', sv: 'CI/CD-leveranspipeline' },
    description: {
      en: 'Automate commit linting, unit/integration tests, artifact build, staging smoke test, and canary rollout.',
      sv: 'Automatisera lint, tester, bygge, staging-verifiering och kontrollerad driftsättning.',
    },
    tags: ['cicd', 'devops', 'deployment', 'pipeline'],
    layout: 'flowchart',
    config: {
      steps: [
        { label: 'Git Push /\nPull Request', shape: 'ellipse', color: 'blue' },
        { label: 'Lint, Typecheck\n& Unit Tests', shape: 'rect', color: 'cyan' },
        { label: 'Quality Gate\nPassed?', shape: 'diamond', branch: 'Block Merge & Notify Author', color: 'amber' },
        { label: 'Build Artifact &\nDeploy Staging', shape: 'rect', color: 'violet' },
        { label: 'Canary → Prod\nRelease', shape: 'ellipse', color: 'emerald' },
      ],
    },
  },
  {
    id: 'sw-cloud-infrastructure',
    category: CATEGORY_ID,
    subcategory: 'Cloud',
    featured: true,
    name: { en: 'Cloud Infrastructure Topology', sv: 'Molninfrastruktur (Topologi)' },
    description: {
      en: 'Production cloud setup spanning DNS, CDN, VPC Load Balancer, autoscaling compute, and managed DB.',
      sv: 'Produktionsmiljö med DNS, CDN, lastbalanserare, autoskalning och hanterade databaser.',
    },
    tags: ['cloud', 'aws', 'gcp', 'infrastructure', 'vpc'],
    layout: 'architecture',
    config: {
      tiers: [
        { name: 'Global Edge', nodes: ['Cloud DNS', 'Global CDN', 'DDoS / WAF'], color: 'blue' },
        { name: 'Public Subnet (VPC)', nodes: ['HTTPS Load Balancer', 'NAT Gateway'], color: 'cyan' },
        { name: 'Private Compute Subnet', nodes: ['App Container Pod A', 'App Container Pod B', 'Background Workers'], color: 'emerald' },
        { name: 'Private Data Subnet', nodes: ['Managed Postgres (HA)', 'Memorystore Redis', 'Encrypted Backups'], color: 'violet' },
      ],
    },
  },
  {
    id: 'sw-system-context-c4',
    category: CATEGORY_ID,
    subcategory: 'C4 Model',
    name: { en: 'C4 System Context Diagram', sv: 'C4-systemkontextdiagram' },
    description: {
      en: 'High-level C4 Level 1 view showing personas, the core software system, and external dependencies.',
      sv: 'Övergripande C4-vy med användare, kärnsystem och angränsande externa system.',
    },
    tags: ['c4', 'context', 'system design', 'architecture'],
    layout: 'mindmap',
    config: {
      center: 'Whiteboard Studio\n(Native Module)',
      palette: 'blue',
      branches: [
        { title: 'End User (Browser)', children: ['Draws on Canvas', 'Organizes in Hub'], color: 'emerald' },
        { title: 'Host Shell (Vebdash)', children: ['Provides container', 'Passes user & locale'], color: 'violet' },
        { title: 'Browser IndexedDB', children: ['User-scoped boards', 'Binary image assets'], color: 'amber' },
        { title: 'File System Export', children: ['PNG / SVG / JSON', 'Backup ZIP / Restore'], color: 'cyan' },
      ],
    },
  },
  {
    id: 'sw-event-driven-cqrs',
    category: CATEGORY_ID,
    subcategory: 'Distributed Systems',
    name: { en: 'Event-Driven & CQRS Flow', sv: 'Händelsestyrd arkitektur (CQRS)' },
    description: {
      en: 'Separate command writes from materialized read projections via an immutable domain event log.',
      sv: 'Separera skrivkommandon från läsvyer via en händelseström (Event Bus).',
    },
    tags: ['cqrs', 'event driven', 'kafka', 'architecture'],
    layout: 'architecture',
    config: {
      tiers: [
        { name: 'Command & Query API', nodes: ['Command Handler (Write)', 'Query API (Read)'], color: 'blue' },
        { name: 'Domain Event Stream', nodes: ['Append-Only Event Store', 'Event Broker / Topics'], color: 'amber' },
        { name: 'Projections & Stores', nodes: ['Search Index Projection', 'Materialized Read Views', 'Audit Log Sink'], color: 'emerald' },
      ],
    },
  },
  {
    id: 'sw-oauth2-sequence',
    category: CATEGORY_ID,
    subcategory: 'Security',
    name: { en: 'OAuth 2.0 / PKCE Authentication Flow', sv: 'OAuth 2.0 / PKCE-autentiseringsflöde' },
    description: {
      en: 'Trace authorization code + PKCE verifier exchange, token validation, and refresh rotation.',
      sv: 'Spåra auktoriseringskod, PKCE-verifiering, tokenvalidering och förnyelserotation.',
    },
    tags: ['oauth2', 'pkce', 'security', 'auth'],
    layout: 'flowchart',
    config: {
      steps: [
        { label: 'Client Generates\nPKCE Verifier', shape: 'ellipse', color: 'blue' },
        { label: 'Redirect to\nAuth Server', shape: 'rect', color: 'cyan' },
        { label: 'Consent &\nState Valid?', shape: 'diamond', branch: 'Abort & Log CSRF Error', color: 'rose' },
        { label: 'Exchange Code +\nVerifier for Token', shape: 'rect', color: 'violet' },
        { label: 'Establish\nSession', shape: 'ellipse', color: 'emerald' },
      ],
    },
  },
  {
    id: 'sw-frontend-module-architecture',
    category: CATEGORY_ID,
    subcategory: 'Frontend',
    name: { en: 'Modular Frontend Architecture', sv: 'Modulär frontend-arkitektur' },
    description: {
      en: 'Clean separation between UI views, state store, rendering engine, template registry, and persistence.',
      sv: 'Tydlig uppdelning mellan UI-vyer, tillstånd, renderingsmotor, mallregister och lagring.',
    },
    tags: ['frontend', 'modules', 'clean architecture', 'esm'],
    layout: 'architecture',
    config: {
      tiers: [
        { name: 'Entrypoints & Shell', nodes: ['index.js (Orchestrator)', 'settings.js (Host Settings)'], color: 'blue' },
        { name: 'Feature Environments', nodes: ['editor.js (Canvas UI)', 'hub.js (Management Hub)'], color: 'emerald' },
        { name: 'Core Engines & Libraries', nodes: ['engine.js (60fps Canvas)', 'templates/ (250+ Specs)', 'assets/library.js'], color: 'violet' },
        { name: 'Persistence & Utilities', nodes: ['store.js (IndexedDB v2)', 'thumbnails.js (LRU)', 'locales/ (EN & SV)'], color: 'amber' },
      ],
    },
  },
  {
    id: 'sw-incident-response-runbook',
    category: CATEGORY_ID,
    subcategory: 'SRE',
    name: { en: 'Production Incident Response Flow', sv: 'Incidenthanteringsflöde (SRE)' },
    description: {
      en: 'Step-by-step on-call workflow from alert paging and severity triage to mitigation and postmortem.',
      sv: 'Steg-för-steg-flöde för jourteamet från larm och triage till åtgärd och efteranalys.',
    },
    tags: ['sre', 'incident', 'on-call', 'runbook'],
    layout: 'flowchart',
    config: {
      steps: [
        { label: 'Alert Triggered', shape: 'ellipse', color: 'rose' },
        { label: 'Assign Incident\nCommander', shape: 'rect', color: 'amber' },
        { label: 'Customer Impact\nActive?', shape: 'diamond', branch: 'Status Page Update + Rollback', color: 'rose' },
        { label: 'Verify Metrics\nRecovered', shape: 'rect', color: 'cyan' },
        { label: 'Schedule Blameless\nPostmortem', shape: 'ellipse', color: 'emerald' },
      ],
    },
  },
  {
    id: 'sw-kubernetes-cluster',
    category: CATEGORY_ID,
    subcategory: 'DevOps',
    name: { en: 'Kubernetes Cluster Topology', sv: 'Kubernetes-klusterarkitektur' },
    description: {
      en: 'Visualize Ingress controller, Services, Deployments, HPA autoscaling, ConfigMaps, and StatefulSets.',
      sv: 'Visualisera Ingress, Services, Deployments, HPA-autoskalning och StatefulSets.',
    },
    tags: ['kubernetes', 'k8s', 'containers', 'devops'],
    layout: 'architecture',
    config: {
      tiers: [
        { name: 'Cluster Ingress', nodes: ['TLS Ingress Controller', 'Cert-Manager'], color: 'blue' },
        { name: 'Stateless Workloads (HPA)', nodes: ['Web Pods (x3)', 'API Pods (x4)', 'Worker Pods (x2)'], color: 'emerald' },
        { name: 'Config & State', nodes: ['Secrets / ConfigMaps', 'Persistent Volumes', 'Prometheus + Logs'], color: 'violet' },
      ],
    },
  },
  {
    id: 'sw-adr-decision-record',
    category: CATEGORY_ID,
    subcategory: 'Documentation',
    name: { en: 'Architecture Decision Record (ADR)', sv: 'Arkitekturbeslut (ADR)' },
    description: {
      en: 'Document context, considered options, chosen architecture, and known trade-offs clearly.',
      sv: 'Dokumentera bakgrund, övervägda alternativ, valt arkitekturbeslut och konsekvenser.',
    },
    tags: ['adr', 'architecture', 'decision', 'rfc'],
    layout: 'split',
    config: {
      sections: [
        { title: 'Context & Problem', note: 'Need zero-dependency native ESM module under size limits', color: 'blue' },
        { title: 'Options Considered', note: 'A: Bundled React · B: Vanilla ES Modules + Canvas 2D', color: 'amber' },
        { title: 'Decision', note: 'Adopt pure ES Modules + data-driven template builders', color: 'emerald' },
        { title: 'Consequences & Mitigations', note: 'Tiny footprint & instant load; validate via Node tests', color: 'violet' },
      ],
    },
  },
  {
    id: 'sw-threat-modeling-stride',
    category: CATEGORY_ID,
    subcategory: 'Security',
    name: { en: 'STRIDE Security Threat Model', sv: 'Säkerhetsanalys (STRIDE)' },
    description: {
      en: 'Evaluate Spoofing, Tampering, Repudiation, Information Disclosure, DoS, and Elevation of Privilege.',
      sv: 'Utvärdera hot enligt STRIDE: förfalskning, manipulering, dataläckage, överbelastning och behörighet.',
    },
    tags: ['stride', 'security', 'threat model', 'appsec'],
    layout: 'table',
    config: {
      headers: ['STRIDE Threat', 'Attack Surface', 'Risk', 'Implemented Mitigation'],
      rows: [
        ['Spoofing / Isolation', 'Multi-user browser', 'Medium', 'Strict userId IndexedDB key prefix'],
        ['Tampering / XSS', 'Imported JSON / SVG', 'High', 'textContent + XML escape, no raw SVG DOM'],
        ['Info Disclosure', 'External CDNs', 'Medium', 'Zero external scripts or telemetry'],
        ['Denial of Service', 'Huge JSON import', 'Medium', 'Payload validation & retention limits'],
      ],
    },
  },
  {
    id: 'sw-testing-pyramid',
    category: CATEGORY_ID,
    subcategory: 'QA & Testing',
    name: { en: 'Automated Testing Strategy Pyramid', sv: 'Teststrategi & testpyramid' },
    description: {
      en: 'Balance fast unit tests, schema/migration integration tests, and simulated host E2E checks.',
      sv: 'Balansera enhetstester, integrations- och migreringstester samt E2E-verifiering.',
    },
    tags: ['testing', 'qa', 'pyramid', 'automation'],
    layout: 'funnel',
    config: {
      stages: [
        { name: 'Unit & Schema Tests (70%)', metric: 'All 250 templates, geometry math, ID remapping', color: 'emerald' },
        { name: 'Integration & Storage Tests (20%)', metric: 'IndexedDB v1→v2 migration, backup conflict resolution', color: 'blue' },
        { name: 'Host Environment Tests (10%)', metric: 'Simulated host shortcuts, T text tool, ResizeObserver', color: 'violet' },
      ],
    },
  },
  {
    id: 'sw-git-branching-workflow',
    category: CATEGORY_ID,
    subcategory: 'Engineering Process',
    name: { en: 'Trunk-Based / Release Branch Workflow', sv: 'Git-flöde & releasehantering' },
    description: {
      en: 'Standardize feature branches, PR reviews, release tagging, hotfixes, and semantic versioning.',
      sv: 'Standardisera feature-grenar, kodgranskning, releasetaggar, snabbkorrigeringar och SemVer.',
    },
    tags: ['git', 'branching', 'workflow', 'release'],
    layout: 'flowchart',
    config: {
      steps: [
        { label: 'Cut Short-Lived\nFeature Branch', shape: 'ellipse', color: 'blue' },
        { label: 'Commit + Self\nTest Locally', shape: 'rect', color: 'cyan' },
        { label: 'PR Approved &\nCI Green?', shape: 'diamond', branch: 'Address Review Comments', color: 'amber' },
        { label: 'Squash Merge\nto main', shape: 'rect', color: 'violet' },
        { label: 'Tag v2.0.0 &\nBuild ZIP', shape: 'ellipse', color: 'emerald' },
      ],
    },
  },
  {
    id: 'sw-data-migration-plan',
    category: CATEGORY_ID,
    subcategory: 'Databases',
    name: { en: 'Zero-Downtime Schema Migration Plan', sv: 'Datamigreringsplan utan dataförlust' },
    description: {
      en: 'Plan pre-migration backup, non-destructive additive schema upgrade, backfill, and rollback verification.',
      sv: 'Planera säkerhetskopia, icke-destruktiv schemauppgradering, datanormalisering och verifiering.',
    },
    tags: ['migration', 'database', 'indexeddb', 'safety'],
    layout: 'flowchart',
    config: {
      steps: [
        { label: 'Detect v1 DB\nSchema', shape: 'ellipse', color: 'blue' },
        { label: 'Create v2 Stores\nAdditive Only', shape: 'rect', color: 'cyan' },
        { label: 'Preserve All v1\nBoards & Assets', shape: 'rect', color: 'emerald' },
        { label: 'Lazy Normalize\nFields on Read', shape: 'rect', color: 'violet' },
        { label: 'Verify Zero\nData Loss', shape: 'ellipse', color: 'emerald' },
      ],
    },
  },
  {
    id: 'sw-caching-strategy',
    category: CATEGORY_ID,
    subcategory: 'Performance',
    name: { en: 'Multi-Layer Caching Architecture', sv: 'Flerskikts-cachearkitektur' },
    description: {
      en: 'Design browser memory cache, LRU thumbnail cache, Path2D geometry cache, and cache invalidation.',
      sv: 'Utforma minnescache, LRU-miniatyrcache, Path2D-geometrichache och cache-invalidering.',
    },
    tags: ['caching', 'performance', 'lru', '60fps'],
    layout: 'architecture',
    config: {
      tiers: [
        { name: 'L1 In-Memory Hot Cache', nodes: ['WeakMap Path2D Strokes', 'Decoded Image Map'], color: 'emerald' },
        { name: 'L2 Bounded LRU Cache', nodes: ['Board Thumbnail DataURLs', 'Template Preview Cache'], color: 'blue' },
        { name: 'L3 Durable Local Storage', nodes: ['IndexedDB Boards Store', 'IndexedDB Binary Assets'], color: 'violet' },
      ],
    },
  },
  {
    id: 'sw-observability-stack',
    category: CATEGORY_ID,
    subcategory: 'SRE',
    name: { en: 'Observability: Logs, Metrics & Traces', sv: 'Observability — Loggar, mätetal & spårning' },
    description: {
      en: 'Connect structured application telemetry, SLO alerts, distributed tracing, and dashboard runbooks.',
      sv: 'Koppla strukturerade loggar, SLO-larm, distribuerad spårning och driftpaneler.',
    },
    tags: ['observability', 'metrics', 'tracing', 'sre'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Metrics (SLOs)', items: ['p95 latency < 120ms', 'Error budget 99.9%'], color: 'blue' },
        { title: 'Structured Logs', items: ['JSON correlation IDs', 'Zero PII leakage'], color: 'cyan' },
        { title: 'Distributed Traces', items: ['Gateway → Service → DB', 'Slow query spans'], color: 'violet' },
        { title: 'Alerting & Dashboards', items: ['Actionable pages only', 'Linked runbooks'], color: 'amber' },
      ],
    },
  },
  {
    id: 'sw-state-machine-diagram',
    category: CATEGORY_ID,
    subcategory: 'System Design',
    name: { en: 'Interactive Editor State Machine', sv: 'Tillståndsmaskin för redigerare' },
    description: {
      en: 'Model Idle, Creating, Moving, Resizing, Rotating, Inline-Editing, and Panning pointer states.',
      sv: 'Modellera pointer-tillstånd för viloläge, ritande, flytt, skalning, rotation och textredigering.',
    },
    tags: ['state machine', 'fsm', 'canvas', 'engineering'],
    layout: 'cycle',
    config: {
      center: 'Idle / Ready',
      steps: ['Selecting / Marquee', 'Drawing Freehand', 'Moving / Snapping', 'Inline Text Editing', 'Panning / Zooming'],
    },
  },
  {
    id: 'sw-monolith-to-modular',
    category: CATEGORY_ID,
    subcategory: 'Refactoring',
    name: { en: 'Monolith to Modular Strangler Plan', sv: 'Refaktoreringsplan (Strangler Pattern)' },
    description: {
      en: 'Incrementally extract cohesive domain modules behind clean interfaces without breaking production.',
      sv: 'Extrahera sammanhållna domänmoduler stegvis bakom tydliga gränssnitt utan driftstopp.',
    },
    tags: ['refactoring', 'modular', 'strangler', 'architecture'],
    layout: 'timeline',
    config: {
      phases: ['Phase 1: Seams', 'Phase 2: Extract Data', 'Phase 3: Extract UI', 'Phase 4: Cutover'],
      lanes: ['Storage & Schema', 'Template Registry', 'Editor & Hub Views'],
    },
  },
  {
    id: 'sw-graphql-schema-graph',
    category: CATEGORY_ID,
    subcategory: 'APIs',
    name: { en: 'Domain Object Graph (GraphQL / Types)', sv: 'Domänmodell & objektgraf' },
    description: {
      en: 'Define domain types, relationships, mutations, and pagination connections across your data graph.',
      sv: 'Definiera domäntyper, relationer, mutationer och paginering i objektgrafen.',
    },
    tags: ['graphql', 'domain model', 'types', 'schema'],
    layout: 'erSchema',
    config: {
      tables: [
        { name: 'Workspace', fields: ['id: ID!', 'name: String!', 'projects: [Project!]!', 'boards: [Board!]!'], color: 'blue' },
        { name: 'Collection', fields: ['id: ID!', 'name: String!', 'boardRefs: [ID!]!', 'templateRefs: [ID!]!'], color: 'violet' },
        { name: 'Template', fields: ['id: ID!', 'category: String!', 'elements: [Element!]!', 'isPersonal: Boolean!'], color: 'emerald' },
      ],
      relations: [
        [0, 1],
        [1, 2],
      ],
    },
  },
  {
    id: 'sw-disaster-recovery-plan',
    category: CATEGORY_ID,
    subcategory: 'SRE',
    name: { en: 'Backup & Disaster Recovery Plan', sv: 'Säkerhetskopiering & återställningsplan' },
    description: {
      en: 'Specify RPO/RTO targets, export validation, conflict resolution, and restore drill verification.',
      sv: 'Definiera RPO/RTO-mål, backupvalidering, konflikthantering och återställningstest.',
    },
    tags: ['backup', 'disaster recovery', 'rpo', 'rto'],
    layout: 'columns',
    config: {
      cardStyle: 'rect',
      columns: [
        { title: 'Prevention', items: ['Debounced autosave', 'Auto flush on pagehide'], color: 'blue' },
        { title: 'Local Recovery', items: ['Board version snapshots', 'Soft-delete Trash bin'], color: 'emerald' },
        { title: 'Portable Backups', items: ['Full library JSON export', 'Workspace JSON export'], color: 'violet' },
        { title: 'Safe Restore', items: ['Schema validation', 'Skip / Duplicate / Overwrite'], color: 'amber' },
      ],
    },
  },
  {
    id: 'sw-code-review-checklist',
    category: CATEGORY_ID,
    subcategory: 'Engineering Process',
    name: { en: 'Engineering Code Review Checklist', sv: 'Checklista för kodgranskning' },
    description: {
      en: 'Standardize PR checks across correctness, memory/listener cleanup, security, and maintainability.',
      sv: 'Standardisera kodgranskning för korrekthet, minnesstädning, säkerhet och läsbarhet.',
    },
    tags: ['code review', 'engineering', 'quality', 'checklist'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Correctness & Edge Cases', items: ['Null & empty states handled', 'Undo/redo preserved'], color: 'blue' },
        { title: 'Lifecycle & Memory', items: ['AbortSignal cleans listeners', 'ResizeObserver disconnected'], color: 'emerald' },
        { title: 'Security & Scoping', items: ['No unsanitized innerHTML', 'All CSS scoped to .wbs-*'], color: 'rose' },
        { title: 'Performance', items: ['No synchronous heavy loops', 'Lazy thumbnail rendering'], color: 'amber' },
      ],
    },
  },
  {
    id: 'sw-webhook-integration-flow',
    category: CATEGORY_ID,
    subcategory: 'APIs',
    name: { en: 'Reliable Webhook Delivery & Retry Flow', sv: 'Webhook-leverans & återförsöksflöde' },
    description: {
      en: 'Design HMAC signature verification, idempotency keys, exponential backoff, and dead-letter queues.',
      sv: 'Designa HMAC-signering, idempotensnycklar, exponentiell backoff och dead-letter-kö.',
    },
    tags: ['webhooks', 'retries', 'idempotency', 'integration'],
    layout: 'flowchart',
    config: {
      steps: [
        { label: 'Domain Event\nEmitted', shape: 'ellipse', color: 'blue' },
        { label: 'Sign Payload\n(HMAC-SHA256)', shape: 'rect', color: 'cyan' },
        { label: '2xx Response\nReceived?', shape: 'diamond', branch: 'Exponential Backoff → DLQ', color: 'amber' },
        { label: 'Mark Delivered\n& Log Latency', shape: 'ellipse', color: 'emerald' },
      ],
    },
  },
  {
    id: 'sw-tech-rfc-design-doc',
    category: CATEGORY_ID,
    subcategory: 'Documentation',
    name: { en: 'Technical RFC / Design Doc Canvas', sv: 'Teknisk RFC / Designspecifikation' },
    description: {
      en: 'Collaborative engineering design brief covering Goals, Architecture, Data Model, Rollout, and Risks.',
      sv: 'Teknisk designspecifikation med mål, arkitektur, datamodell, utrullning och risker.',
    },
    tags: ['rfc', 'design doc', 'engineering', 'spec'],
    layout: 'split',
    config: {
      sections: [
        { title: 'Goals & Non-Goals', note: 'Clear boundaries before writing code', color: 'blue' },
        { title: 'Proposed Architecture', note: 'Module responsibilities & data flow', color: 'emerald' },
        { title: 'Storage & API Contracts', note: 'IndexedDB object stores & JSON schemas', color: 'violet' },
        { title: 'Testing & Rollout Plan', note: 'Validation suite + staged upgrade', color: 'amber' },
      ],
    },
  },
];
