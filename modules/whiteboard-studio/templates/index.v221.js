/**
 * Whiteboard Studio 2.0 — Structured Template Registry (250+ built-in templates).
 * Lazy per-category loading with cached element compilation so startup stays fast.
 */

import { buildTemplateElements, instantiateElements, validateElementsSchema } from './builders.v221.js';

export const TEMPLATE_CATEGORIES = [
  {
    id: 'business-development',
    module: './business-dev.v221.js',
    count: 25,
    popular: true,
    color: '#2563eb',
    name: { en: 'Business Development', sv: 'Affärsutveckling' },
    description: {
      en: 'Business Model Canvas, Lean Canvas, market sizing, partnerships, and growth plans.',
      sv: 'Affärsmodellcanvas, Lean Canvas, marknadsanalys, partnerskap och tillväxtplaner.',
    },
  },
  {
    id: 'business-strategy',
    module: './business-strategy.v221.js',
    count: 20,
    popular: true,
    color: '#7c3aed',
    name: { en: 'Business Strategy', sv: 'Affärsstrategi' },
    description: {
      en: 'SWOT, PESTLE, OKRs, strategic roadmaps, Porter, Ansoff, and decision matrices.',
      sv: 'SWOT, PESTLE, OKR, strategiska färdplaner, Porter, Ansoff och beslutsmatriser.',
    },
  },
  {
    id: 'project-management',
    module: './project-management.v221.js',
    count: 25,
    popular: true,
    color: '#059669',
    name: { en: 'Project Management', sv: 'Projektledning' },
    description: {
      en: 'Kanban, Scrum planning, retrospectives, Gantt timelines, RACI, RAID, and Eisenhower.',
      sv: 'Kanban, Scrum, retrospektiv, Gantt-tidplaner, RACI, RAID och Eisenhower.',
    },
  },
  {
    id: 'brainstorming',
    module: './brainstorming.v221.js',
    count: 20,
    popular: true,
    color: '#d97706',
    name: { en: 'Brainstorming & Creativity', sv: 'Brainstorming & kreativitet' },
    description: {
      en: 'Design Thinking, Crazy 8s, HMW, SCAMPER, Six Thinking Hats, and Affinity walls.',
      sv: 'Design Thinking, Crazy 8s, HMW, SCAMPER, Sex tänkehattar och affinitetskartor.',
    },
  },
  {
    id: 'product-development',
    module: './product-dev.v221.js',
    count: 20,
    popular: true,
    color: '#0891b2',
    name: { en: 'Product Development', sv: 'Produktutveckling' },
    description: {
      en: 'Product roadmaps, RICE prioritization, User Story Mapping, JTBD, Kano, and PRDs.',
      sv: 'Produktfärdplaner, RICE-prioritering, User Story Mapping, JTBD, Kano och PRD.',
    },
  },
  {
    id: 'ux-ui-web',
    module: './ux-ui-web.v221.js',
    count: 25,
    popular: true,
    color: '#e11d48',
    name: { en: 'UX/UI & Web Design', sv: 'UX/UI & webbdesign' },
    description: {
      en: 'Personas, customer journeys, empathy maps, sitemaps, wireframes, and service blueprints.',
      sv: 'Personas, kundresor, empatikartor, webbplatskartor, wireframes och service blueprints.',
    },
  },
  {
    id: 'software-architecture',
    module: './software-arch.v221.js',
    count: 25,
    popular: true,
    color: '#171717',
    name: { en: 'Software & Architecture', sv: 'Systemutveckling & arkitektur' },
    description: {
      en: 'Microservices, ER schemas, API architecture, CI/CD pipelines, cloud infra, and C4.',
      sv: 'Mikrotjänster, ER-scheman, API-arkitektur, CI/CD, molninfrastruktur och C4.',
    },
  },
  {
    id: 'marketing-sales',
    module: './marketing-sales.v221.js',
    count: 25,
    popular: false,
    color: '#ea580c',
    name: { en: 'Marketing & Sales', sv: 'Marknadsföring & försäljning' },
    description: {
      en: 'Sales funnels, campaign plans, editorial calendars, SEO clusters, affiliate, and e-commerce.',
      sv: 'Försäljningstrattar, kampanjplaner, innehållskalendrar, SEO, affiliate och e-handel.',
    },
  },
  {
    id: 'mindmaps-diagrams',
    module: './mindmaps-diagrams.v221.js',
    count: 20,
    popular: false,
    color: '#4f46e5',
    name: { en: 'Mind Maps & Diagrams', sv: 'Tankekartor & diagram' },
    description: {
      en: 'Radial mind maps, flowcharts, decision trees, org charts, fishbone, and swimlanes.',
      sv: 'Tankekartor, flödesscheman, beslutsträd, organisationsscheman, fiskben och simbanor.',
    },
  },
  {
    id: 'education-learning',
    module: './education.v221.js',
    count: 15,
    popular: false,
    color: '#0d9488',
    name: { en: 'Education & Learning', sv: 'Utbildning & lärande' },
    description: {
      en: 'Study planners, knowledge maps, Cornell notes, lesson plans, and Feynman boards.',
      sv: 'Studieplanering, kunskapskartor, Cornell-anteckningar, lektionsplaner och Feynman.',
    },
  },
  {
    id: 'personal-productivity',
    module: './personal-productivity.v221.js',
    count: 15,
    popular: false,
    color: '#65a30d',
    name: { en: 'Personal Productivity', sv: 'Personlig produktivitet' },
    description: {
      en: 'Weekly time-blocking, personal Kanban, habit matrices, annual reviews, and GTD.',
      sv: 'Veckoplanering, personlig Kanban, vanematriser, årsreflektion och GTD.',
    },
  },
  {
    id: 'data-analysis',
    module: './data-analysis.v221.js',
    count: 15,
    popular: false,
    color: '#0284c7',
    name: { en: 'Data & Analysis', sv: 'Data & analys' },
    description: {
      en: 'KPI driver trees, cohort grids, A/B tests, ELT pipelines, tracking plans, and QBRs.',
      sv: 'KPI-träd, kohortanalys, A/B-tester, ELT-pipelines, mätplaner och QBR.',
    },
  },
];

const loadedCategoryMap = new Map();
const compiledElementsCache = new Map();
let allLoadedPromise = null;

export async function loadCategoryTemplates(categoryId) {
  if (loadedCategoryMap.has(categoryId)) {
    return loadedCategoryMap.get(categoryId);
  }
  const cat = TEMPLATE_CATEGORIES.find((c) => c.id === categoryId);
  if (!cat) return [];
  const mod = await import(cat.module);
  const list = mod.TEMPLATES || [];
  loadedCategoryMap.set(categoryId, list);
  return list;
}

export async function loadAllBuiltInTemplates() {
  if (!allLoadedPromise) {
    allLoadedPromise = Promise.all(TEMPLATE_CATEGORIES.map((c) => loadCategoryTemplates(c.id))).then(
      (chunks) => chunks.flat()
    );
  }
  return allLoadedPromise;
}

export function getTemplateElements(template) {
  if (!template) return [];
  if (Array.isArray(template.elements) && template.elements.length > 0) {
    return template.elements;
  }
  if (compiledElementsCache.has(template.id)) {
    return compiledElementsCache.get(template.id);
  }
  const built = buildTemplateElements(template);
  compiledElementsCache.set(template.id, built);
  return built;
}

export function instantiateTemplate(template, options = {}) {
  const source = getTemplateElements(template);
  return instantiateElements(source, options);
}

export function getLocalizedTemplateName(template, lang = 'en') {
  if (!template) return '';
  if (typeof template.name === 'string') return template.name;
  return template.name?.[lang] || template.name?.en || template.id;
}

export function getLocalizedTemplateDesc(template, lang = 'en') {
  if (!template) return '';
  if (typeof template.description === 'string') return template.description;
  return template.description?.[lang] || template.description?.en || '';
}

export function getLocalizedCategoryName(categoryId, lang = 'en') {
  const cat = TEMPLATE_CATEGORIES.find((c) => c.id === categoryId);
  if (!cat) return categoryId;
  return cat.name[lang] || cat.name.en;
}

export { validateElementsSchema, instantiateElements };
