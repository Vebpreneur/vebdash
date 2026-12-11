/**
 * Whiteboard Studio 2.1.0 — Specialized Workspace Modes
 * Five optional modes sharing the same infinite-canvas drawing engine.
 * Switching modes NEVER removes objects or restricts drawing tools.
 */

export const WORKSPACE_MODES = Object.freeze([
  {
    id: 'creative',
    name: { en: 'Creative', sv: 'Kreativ' },
    short: { en: 'Creative', sv: 'Kreativ' },
    desc: {
      en: 'Freehand drawing, brainstorming, sticky clusters, and visual ideation.',
      sv: 'Frihandsteckning, brainstorming, klisterlappar och visuell idégenerering.',
    },
    quickTools: ['pen', 'highlighter', 'sticky', 'rect', 'arrow', 'text'],
    suggestedSmartTypes: ['checklist', 'markdown', 'bookmark', 'chart'],
    suggestedComponentCategories: ['brainstorming', 'value-prop', 'growth-funnels'],
    suggestedTemplateCategories: ['brainstorming', 'ux-ui-web', 'mindmaps-diagrams'],
    accent: '#7c3aed',
  },
  {
    id: 'business',
    name: { en: 'Business', sv: 'Affär' },
    short: { en: 'Business', sv: 'Affär' },
    desc: {
      en: 'Business models, revenue design, SWOT/PESTLE, market analysis, and opportunities.',
      sv: 'Affärsmodeller, intäktsmodeller, SWOT/PESTLE, marknadsanalys och möjligheter.',
    },
    quickTools: ['rect', 'sticky', 'arrow', 'frame', 'text'],
    suggestedSmartTypes: ['table', 'calculator', 'chart', 'progress'],
    suggestedComponentCategories: [
      'business-models',
      'revenue-finance',
      'swot-pestle',
      'market-competitors',
      'partnerships-ecosystems',
      'opportunity-decisions',
    ],
    suggestedTemplateCategories: ['business-development', 'business-strategy', 'marketing-sales'],
    accent: '#171717',
  },
  {
    id: 'research',
    name: { en: 'Research', sv: 'Research' },
    short: { en: 'Research', sv: 'Research' },
    desc: {
      en: 'Sources, website references, competitors, evidence notes, findings, and documents.',
      sv: 'Källor, webbreferenser, konkurrenter, observationer, insikter och dokument.',
    },
    quickTools: ['sticky', 'text', 'arrow', 'frame'],
    suggestedSmartTypes: ['bookmark', 'markdown', 'table', 'checklist'],
    suggestedComponentCategories: ['research-workflow', 'market-competitors', 'opportunity-decisions'],
    suggestedTemplateCategories: ['data-analysis', 'business-strategy', 'product-development'],
    accent: '#0891b2',
  },
  {
    id: 'mindmap',
    name: { en: 'Mindmap', sv: 'Tankekarta' },
    short: { en: 'Mindmap', sv: 'Tankekarta' },
    desc: {
      en: 'Knowledge networks, mindmaps, connected boards, and business ecosystems.',
      sv: 'Kunskapsnätverk, tankekartor, kopplade tavlor och affärsekosystem.',
    },
    quickTools: ['rect', 'ellipse', 'diamond', 'arrow', 'text'],
    suggestedSmartTypes: ['markdown', 'bookmark', 'code', 'checklist'],
    suggestedComponentCategories: ['partnerships-ecosystems', 'org-structures', 'strategic-planning'],
    suggestedTemplateCategories: ['mindmaps-diagrams', 'software-architecture', 'education-learning'],
    accent: '#059669',
  },
  {
    id: 'planning',
    name: { en: 'Planning', sv: 'Planering' },
    short: { en: 'Planning', sv: 'Planering' },
    desc: {
      en: 'Project timelines, milestones, kanban boards, calendars, tasks, and priorities.',
      sv: 'Projektplaner, tidslinjer, kanban, kalendrar, uppgifter och prioriteringar.',
    },
    quickTools: ['frame', 'rect', 'sticky', 'arrow', 'text'],
    suggestedSmartTypes: ['kanban', 'timeline', 'calendar', 'checklist', 'progress', 'countdown'],
    suggestedComponentCategories: ['project-prioritization', 'strategic-planning', 'risk-governance'],
    suggestedTemplateCategories: ['project-management', 'personal-productivity', 'product-development'],
    accent: '#2563eb',
  },
]);

export function getWorkspaceMode(modeId) {
  return WORKSPACE_MODES.find((m) => m.id === modeId) || WORKSPACE_MODES[0];
}
