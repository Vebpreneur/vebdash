/**
 * Whiteboard Studio 2.1.0 — AI-Compatible Whiteboard Interchange Format (v1.0)
 * Portable, documented JSON format that external AI tools (ChatGPT, Gemini, Claude, etc.)
 * can generate, inspect, and modify with zero API keys or paid services required.
 */

import { generateId, structuredCloneSafe } from './store.v221.js';
import { createSmartObjectElement } from './smart-objects.v221.js';
import { createDocumentElement } from './documents.v221.js';
import { createLiveWidgetElement, isLiveOrStudioSmartType } from './live-widgets.v221.js';

export const AI_INTERCHANGE_FORMAT = 'whiteboard-studio-ai-interchange';
export const AI_INTERCHANGE_SCHEMA_VERSION = '2.2';

const KNOWN_TYPES = new Set([
  'rect',
  'ellipse',
  'diamond',
  'triangle',
  'sticky',
  'text',
  'frame',
  'line',
  'arrow',
  'pen',
  'highlighter',
  'icon',
  'smart',
  'document',
  'board-link',
  'image',
]);

export const AI_INTERCHANGE_SCHEMA = Object.freeze({
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  title: 'Whiteboard Studio AI Interchange Format',
  type: 'object',
  required: ['format', 'schemaVersion', 'board', 'objects'],
  properties: {
    format: { const: AI_INTERCHANGE_FORMAT },
    schemaVersion: { type: 'string', enum: ['1.0', '2.2'] },
    board: {
      type: 'object',
      required: ['name'],
      properties: {
        name: { type: 'string' },
        description: { type: 'string' },
        workspaceMode: { type: 'string', enum: ['creative', 'business', 'research', 'mindmap', 'planning'] },
        interactionMode: { type: 'string', enum: ['design', 'interactive'] },
        theme: { type: 'string', enum: ['light', 'dark'] },
        background: { type: 'string', enum: ['dots', 'grid', 'plain'] },
        tags: { type: 'array', items: { type: 'string' } },
      },
    },
    objects: {
      type: 'array',
      description: 'Editable whiteboard objects with unique IDs and coordinates.',
      items: {
        type: 'object',
        required: ['id', 'type', 'x', 'y'],
        properties: {
          id: { type: 'string' },
          type: { type: 'string', enum: ['rect', 'ellipse', 'diamond', 'triangle', 'sticky', 'text', 'frame', 'smart', 'document', 'board-link', 'icon'] },
          x: { type: 'number' },
          y: { type: 'number' },
          width: { type: 'number' },
          height: { type: 'number' },
          text: { type: 'string' },
          title: { type: 'string' },
          fill: { type: 'string' },
          stroke: { type: 'string' },
          smartType: { type: 'string' },
          data: { type: 'object' },
          blocks: { type: 'array' },
          mindmapRole: { type: 'string' },
          mindmapParentId: { type: 'string' },
        },
      },
    },
    connections: {
      type: 'array',
      description: 'Directional visual connectors referencing object IDs in objects[].',
      items: {
        type: 'object',
        required: ['id', 'from', 'to'],
        properties: {
          id: { type: 'string' },
          from: { type: 'string' },
          to: { type: 'string' },
          fromAnchor: { type: 'string', enum: ['top', 'right', 'bottom', 'left'] },
          toAnchor: { type: 'string', enum: ['top', 'right', 'bottom', 'left'] },
          label: { type: 'string' },
          dashed: { type: 'boolean' },
          stroke: { type: 'string' },
        },
      },
    },
    dataConnections: {
      type: 'array',
      description: 'Live data bindings between smart objects (e.g., checklist -> progress, kanban -> progress, table -> chart).',
      items: {
        type: 'object',
        required: ['id', 'sourceId', 'targetId', 'ruleId'],
        properties: {
          id: { type: 'string' },
          sourceId: { type: 'string' },
          targetId: { type: 'string' },
          ruleId: { type: 'string' },
          enabled: { type: 'boolean' },
        },
      },
    },
  },
});

export const AI_INSTRUCTIONS_PROMPT = `Generate a valid Whiteboard Studio 2.2 AI Interchange JSON file following this exact specification:

1. Output ONLY valid JSON (no markdown commentary outside the JSON block).
2. Required top-level structure:
{
  "format": "whiteboard-studio-ai-interchange",
  "schemaVersion": "2.2",
  "board": {
    "name": "Board Title",
    "description": "Short description",
    "workspaceMode": "business",
    "interactionMode": "interactive",
    "theme": "light",
    "background": "dots",
    "tags": ["strategy"]
  },
  "objects": [
    { "id": "obj_1", "type": "frame", "x": 40, "y": 40, "width": 720, "height": 420, "title": "Section Title" },
    { "id": "obj_2", "type": "rect", "x": 80, "y": 110, "width": 220, "height": 90, "text": "Primary Concept", "fill": "#eff6ff", "stroke": "#2563eb" },
    { "id": "obj_3", "type": "smart", "smartType": "checklist", "title": "Next Steps", "x": 80, "y": 240, "width": 260, "height": 180, "data": { "items": [{ "id": "c1", "text": "Validate with 5 users", "done": false }] } },
    { "id": "obj_4", "type": "smart", "smartType": "progress", "title": "Completion", "x": 380, "y": 240, "width": 260, "height": 130, "data": { "mode": "manual", "value": 0 } }
  ],
  "connections": [
    { "id": "conn_1", "from": "obj_2", "to": "obj_3", "fromAnchor": "bottom", "toAnchor": "top", "label": "informs" }
  ],
  "dataConnections": [
    { "id": "dconn_1", "sourceId": "obj_3", "targetId": "obj_4", "ruleId": "checklist_to_progress", "enabled": true }
  ]
}

3. Rules:
- Every object, visual connection, and dataConnection MUST have a unique string "id".
- Supported smartType values: checklist, kanban, table, calculator, progress, countdown, bookmark, code, markdown, chart, timeline, calendar, quick-launch, link-collection, task-list, daily-planner, quick-notes, scratchpad, clock, world-clock, focus-timer, stopwatch, countdown-timer, goal-tracker, project-progress, habit-tracker, board-navigator, info-card, image-card, quick-capture, manual-stats, income-expense, research-source, research-competitor, research-evidence, research-finding, research-opportunity, research-question, research-decision, research-inbox, opportunity-score, idea-incubator, custom-widget.
- Supported dataConnections ruleId values: checklist_to_progress, kanban_to_progress, table_to_chart, tasklist_to_goal, calculator_to_stats, income_expense_to_stats.
- Space objects generously (at least 40px gap) so nothing overlaps.`;

export const AI_INTERCHANGE_EXAMPLES = Object.freeze([
  {
    id: 'business-model',
    name: { en: 'SaaS Business Model Map', sv: 'SaaS Affärsmodellkarta' },
    desc: { en: 'Value prop, segments, revenue model, unit economics, and checklist.', sv: 'Värdeerbjudande, segment, intäktsmodell och checklista.' },
    payload: {
      format: AI_INTERCHANGE_FORMAT,
      schemaVersion: AI_INTERCHANGE_SCHEMA_VERSION,
      board: { name: 'SaaS Business Model Map', description: 'AI Interchange example for business model design', workspaceMode: 'business', theme: 'light', background: 'dots', tags: ['business-model', 'saas'] },
      objects: [
        { id: 'f_core', type: 'frame', x: 20, y: 20, width: 960, height: 480, title: 'Business Model Overview' },
        { id: 'n_icp', type: 'rect', x: 60, y: 80, width: 230, height: 110, text: 'Customer Segment\nMid-market Product & Strategy Teams', fill: '#eff6ff', stroke: '#2563eb' },
        { id: 'n_vp', type: 'rect', x: 360, y: 80, width: 250, height: 110, text: 'Value Proposition\nLocal-first visual strategy + documents', fill: '#ecfdf5', stroke: '#059669' },
        { id: 'n_rev', type: 'rect', x: 680, y: 80, width: 240, height: 110, text: 'Revenue Model\n$29/seat/mo · Annual Team Plan', fill: '#fffbeb', stroke: '#d97706' },
        { id: 's_tbl', type: 'smart', smartType: 'table', title: 'Unit Economics', x: 60, y: 240, width: 420, height: 210, data: { headers: ['Metric', 'Current', 'Target'], rows: [['ARPU', '$29', '$42'], ['Gross Margin', '84%', '88%'], ['LTV:CAC', '3.8x', '5.0x']] } },
        { id: 's_chk', type: 'smart', smartType: 'checklist', title: 'Validation Checklist', x: 520, y: 240, width: 400, height: 210, data: { items: [{ id: 'c1', text: 'Interview 10 strategy leads', done: true }, { id: 'c2', text: 'Test annual pricing page', done: false }, { id: 'c3', text: 'Launch 3 partner templates', done: false }] } },
      ],
      connections: [
        { id: 'e1', from: 'n_icp', to: 'n_vp', fromAnchor: 'right', toAnchor: 'left', label: 'hires' },
        { id: 'e2', from: 'n_vp', to: 'n_rev', fromAnchor: 'right', toAnchor: 'left', label: 'monetizes via' },
      ],
    },
  },
  {
    id: 'research-map',
    name: { en: 'Market Research Knowledge Map', sv: 'Marknadsresearch Kunskapskarta' },
    desc: { en: 'Sources, competitor intel, evidence notes, findings, and synthesis doc.', sv: 'Källor, konkurrenter, belägg, insikter och dokument.' },
    payload: {
      format: AI_INTERCHANGE_FORMAT,
      schemaVersion: AI_INTERCHANGE_SCHEMA_VERSION,
      board: { name: 'Market Research Knowledge Map', description: 'AI Interchange example for research synthesis', workspaceMode: 'research', theme: 'light', background: 'dots', tags: ['research', 'competitors'] },
      objects: [
        { id: 'r_src', type: 'smart', smartType: 'bookmark', title: 'Primary Industry Benchmark', x: 40, y: 60, width: 290, height: 150, data: { bookmarkTitle: '2026 Visual Collaboration Report', url: 'https://example.com/research-2026', category: 'Primary Source', description: 'Survey of 600 distributed product teams.' } },
        { id: 'r_ev1', type: 'sticky', x: 40, y: 250, width: 260, height: 140, text: 'EVIDENCE #1\n"Switching between whiteboard and docs slows every workshop."', fill: '#fef08a' },
        { id: 'r_find', type: 'rect', x: 390, y: 120, width: 250, height: 120, text: 'FINDING\nUnified visual canvas + rich documents is top unmet demand.', fill: '#ecfdf5', stroke: '#059669' },
        { id: 'r_doc', type: 'document', title: 'Synthesis Brief', x: 700, y: 60, width: 320, height: 260, blocks: [{ id: 'b1', type: 'heading', level: 2, text: 'Executive Summary' }, { id: 'b2', type: 'paragraph', text: 'Teams want local-first speed, Mermaid imports, and structured research cards.' }] },
      ],
      connections: [
        { id: 'rc1', from: 'r_src', to: 'r_find', fromAnchor: 'right', toAnchor: 'left', label: 'supports' },
        { id: 'rc2', from: 'r_ev1', to: 'r_find', fromAnchor: 'right', toAnchor: 'bottom', label: 'evidences' },
        { id: 'rc3', from: 'r_find', to: 'r_doc', fromAnchor: 'right', toAnchor: 'left', label: 'synthesized in' },
      ],
    },
  },
  {
    id: 'project-plan',
    name: { en: 'Q3 Launch Project Plan', sv: 'Q3 Lanseringsplan' },
    desc: { en: 'Timeline milestones, Kanban tasks, countdown, and progress bar.', sv: 'Tidslinje, Kanban, nedräkning och förloppsindikator.' },
    payload: {
      format: AI_INTERCHANGE_FORMAT,
      schemaVersion: AI_INTERCHANGE_SCHEMA_VERSION,
      board: { name: 'Q3 Launch Project Plan', description: 'AI Interchange example for project execution', workspaceMode: 'planning', theme: 'light', background: 'grid', tags: ['planning', 'q3'] },
      objects: [
        { id: 'p_tl', type: 'smart', smartType: 'timeline', title: 'Launch Milestones', x: 40, y: 40, width: 620, height: 170, data: { milestones: [{ id: 'm1', date: '2026-07-01', label: 'Spec Lock', done: true }, { id: 'm2', date: '2026-08-01', label: 'Private Beta', done: false }, { id: 'm3', date: '2026-09-15', label: 'GA Release', done: false }] } },
        { id: 'p_cd', type: 'smart', smartType: 'countdown', title: 'Release Countdown', x: 700, y: 40, width: 260, height: 170, data: { eventLabel: 'GA Release Target', targetDate: '2026-09-15T09:00' } },
        { id: 'p_kb', type: 'smart', smartType: 'kanban', title: 'Launch Workstreams', x: 40, y: 240, width: 620, height: 250, data: { columns: [{ id: 'k1', title: 'To Do', cards: [{ id: 'c1', title: 'Write migration guide' }] }, { id: 'k2', title: 'In Progress', cards: [{ id: 'c2', title: 'QA regression suite' }] }, { id: 'k3', title: 'Done', cards: [{ id: 'c3', title: 'Finalize package format' }] }] } },
        { id: 'p_pr', type: 'smart', smartType: 'progress', title: 'Overall Readiness', x: 700, y: 240, width: 260, height: 150, data: { mode: 'manual', value: 62, label: 'Launch readiness 62%' } },
      ],
      connections: [
        { id: 'pc1', from: 'p_tl', to: 'p_kb', fromAnchor: 'bottom', toAnchor: 'top', label: 'drives' },
      ],
    },
  },
  {
    id: 'business-ecosystem',
    name: { en: 'Partner & Business Ecosystem', sv: 'Partner- och affärsekosystem' },
    desc: { en: 'Central platform connected to partners, channels, and customer segments.', sv: 'Central plattform kopplad till partners och kundsegment.' },
    payload: {
      format: AI_INTERCHANGE_FORMAT,
      schemaVersion: AI_INTERCHANGE_SCHEMA_VERSION,
      board: { name: 'Partner & Business Ecosystem', description: 'AI Interchange example for ecosystem mapping', workspaceMode: 'mindmap', theme: 'light', background: 'dots', tags: ['ecosystem', 'partners'] },
      objects: [
        { id: 'eco_core', type: 'ellipse', x: 350, y: 180, width: 210, height: 100, text: 'Core Platform\nWhiteboard Workspace', fill: '#171717', stroke: '#171717', textColor: '#ffffff' },
        { id: 'eco_p1', type: 'rect', x: 40, y: 60, width: 210, height: 84, text: 'Consulting Agencies\nCustom Frameworks', fill: '#eff6ff', stroke: '#2563eb' },
        { id: 'eco_p2', type: 'rect', x: 660, y: 60, width: 210, height: 84, text: 'AI Assistants\nJSON Interchange', fill: '#f5f3ff', stroke: '#7c3aed' },
        { id: 'eco_p3', type: 'rect', x: 40, y: 310, width: 210, height: 84, text: 'Enterprise Teams\nStrategy & Planning', fill: '#ecfdf5', stroke: '#059669' },
        { id: 'eco_p4', type: 'rect', x: 660, y: 310, width: 210, height: 84, text: 'Open Ecosystem\nLocal-First Modules', fill: '#fffbeb', stroke: '#d97706' },
      ],
      connections: [
        { id: 'ec1', from: 'eco_p1', to: 'eco_core', fromAnchor: 'right', toAnchor: 'left', label: 'templates' },
        { id: 'ec2', from: 'eco_p2', to: 'eco_core', fromAnchor: 'left', toAnchor: 'right', label: 'boards JSON' },
        { id: 'ec3', from: 'eco_core', to: 'eco_p3', fromAnchor: 'left', toAnchor: 'right', label: 'clarity' },
        { id: 'ec4', from: 'eco_core', to: 'eco_p4', fromAnchor: 'right', toAnchor: 'left', label: 'extends' },
      ],
    },
  },
  {
    id: 'mindmap-strategy',
    name: { en: 'Product Strategy Mindmap', sv: 'Produktstrategi Mindmap' },
    desc: { en: 'Structured mindmap root with branches and collapsible sub-topics.', sv: 'Strukturerad mindmap-rot med grenar och delämnen.' },
    payload: {
      format: AI_INTERCHANGE_FORMAT,
      schemaVersion: AI_INTERCHANGE_SCHEMA_VERSION,
      board: { name: 'Product Strategy Mindmap', description: 'AI Interchange example for Mindmap Studio', workspaceMode: 'mindmap', interactionMode: 'design', theme: 'light', background: 'dots', tags: ['mindmap', 'strategy'] },
      objects: [
        { id: 'mm_root', type: 'rect', x: 60, y: 200, width: 210, height: 68, text: 'Whiteboard Workspace', fill: '#171717', stroke: '#171717', textColor: '#ffffff', mindmapRole: 'root' },
        { id: 'mm_b1', type: 'rect', x: 340, y: 80, width: 200, height: 56, text: 'Interactive Widgets', fill: '#eff6ff', stroke: '#2563eb', mindmapRole: 'branch', mindmapParentId: 'mm_root' },
        { id: 'mm_b2', type: 'rect', x: 340, y: 206, width: 200, height: 56, text: 'Research & Evidence', fill: '#ecfdf5', stroke: '#059669', mindmapRole: 'branch', mindmapParentId: 'mm_root' },
        { id: 'mm_b3', type: 'rect', x: 340, y: 332, width: 200, height: 56, text: 'Local-First Storage', fill: '#fffbeb', stroke: '#d97706', mindmapRole: 'branch', mindmapParentId: 'mm_root' },
        { id: 'mm_c1', type: 'rect', x: 610, y: 40, width: 190, height: 48, text: 'Live Clocks & Timers', fill: '#ffffff', stroke: '#2563eb', mindmapRole: 'leaf', mindmapParentId: 'mm_b1' },
        { id: 'mm_c2', type: 'rect', x: 610, y: 112, width: 190, height: 48, text: 'Connected Objects', fill: '#ffffff', stroke: '#2563eb', mindmapRole: 'leaf', mindmapParentId: 'mm_b1' },
      ],
      connections: [
        { id: 'mc1', from: 'mm_root', to: 'mm_b1', fromAnchor: 'right', toAnchor: 'left' },
        { id: 'mc2', from: 'mm_root', to: 'mm_b2', fromAnchor: 'right', toAnchor: 'left' },
        { id: 'mc3', from: 'mm_root', to: 'mm_b3', fromAnchor: 'right', toAnchor: 'left' },
        { id: 'mc4', from: 'mm_b1', to: 'mm_c1', fromAnchor: 'right', toAnchor: 'left' },
        { id: 'mc5', from: 'mm_b1', to: 'mm_c2', fromAnchor: 'right', toAnchor: 'left' },
      ],
    },
  },
  {
    id: 'personal-dashboard',
    name: { en: 'Personal Daily Dashboard', sv: 'Personlig Daglig Dashboard' },
    desc: { en: 'Live clock, focus timer, daily planner, habits, quick launch, and notes.', sv: 'Live-klocka, fokustimer, dagsplanering, vanor och snabblänkar.' },
    payload: {
      format: AI_INTERCHANGE_FORMAT,
      schemaVersion: AI_INTERCHANGE_SCHEMA_VERSION,
      board: { name: 'Personal Daily Dashboard', description: 'Interactive daily personal workspace', workspaceMode: 'planning', interactionMode: 'interactive', theme: 'light', background: 'plain', tags: ['dashboard', 'personal'] },
      objects: [
        { id: 'pd_clk', type: 'smart', smartType: 'clock', title: 'Local Time', x: 40, y: 40, width: 240, height: 130, data: { format: '24h', showSeconds: true, showDate: true } },
        { id: 'pd_tmr', type: 'smart', smartType: 'focus-timer', title: 'Deep Work Sprint', x: 300, y: 40, width: 250, height: 170, data: { focusMinutes: 25, breakMinutes: 5, remainingSec: 1500, running: false, mode: 'focus' } },
        { id: 'pd_pln', type: 'smart', smartType: 'daily-planner', title: 'Today Schedule', x: 40, y: 200, width: 240, height: 260, data: { dateLabel: 'Today', blocks: [{ id: 'b1', time: '09:00', text: 'Deep work sprint', done: true }, { id: 'b2', time: '11:30', text: 'Research synthesis', done: false }, { id: 'b3', time: '14:00', text: 'Planning review', done: false }] } },
        { id: 'pd_hab', type: 'smart', smartType: 'habit-tracker', title: 'Weekly Habits', x: 300, y: 230, width: 340, height: 230, data: { habits: [{ id: 'h1', name: 'Deep Work 2h', days: [true, true, true, false, false, false, false] }, { id: 'h2', name: 'Read 30m', days: [true, false, true, true, false, false, false] }] } },
        { id: 'pd_lnk', type: 'smart', smartType: 'quick-launch', title: 'Quick Launch', x: 580, y: 40, width: 260, height: 170, data: { links: [{ id: 'l1', label: 'Documentation', url: 'https://developer.mozilla.org' }, { id: 'l2', label: 'GitHub', url: 'https://github.com' }] } },
        { id: 'pd_note', type: 'smart', smartType: 'quick-notes', title: 'Scratch Notes', x: 660, y: 230, width: 260, height: 230, data: { text: 'Top priorities today:\n- Ship v2.2 interactive widgets\n- Review competitor scores' } },
      ],
      connections: [],
    },
  },
  {
    id: 'interactive-workspace',
    name: { en: 'Connected Interactive Workspace', sv: 'Kopplad Interaktiv Arbetsyta' },
    desc: { en: 'Live checklist -> progress bar, table -> chart, and income/expense -> stats.', sv: 'Live checklista -> förlopp, tabell -> diagram och budget -> nyckeltal.' },
    payload: {
      format: AI_INTERCHANGE_FORMAT,
      schemaVersion: AI_INTERCHANGE_SCHEMA_VERSION,
      board: { name: 'Connected Interactive Workspace', description: 'Live connected widgets updating automatically', workspaceMode: 'business', interactionMode: 'interactive', theme: 'light', background: 'dots', tags: ['interactive', 'connected'] },
      objects: [
        { id: 'iw_chk', type: 'smart', smartType: 'checklist', title: 'Release Tasks', x: 40, y: 40, width: 280, height: 220, data: { items: [{ id: 't1', text: 'Finalize widget builder', done: true }, { id: 't2', text: 'Verify local persistence', done: true }, { id: 't3', text: 'Publish release notes', done: false }] } },
        { id: 'iw_prg', type: 'smart', smartType: 'progress', title: 'Auto Release Progress', x: 370, y: 40, width: 260, height: 140, data: { mode: 'manual', value: 67, label: 'Connected to Release Tasks' } },
        { id: 'iw_tbl', type: 'smart', smartType: 'table', title: 'Quarterly Revenue', x: 40, y: 290, width: 320, height: 200, data: { headers: ['Quarter', 'Revenue'], rows: [['Q1', '28'], ['Q2', '42'], ['Q3', '56'], ['Q4', '74']] } },
        { id: 'iw_cht', type: 'smart', smartType: 'chart', title: 'Revenue Chart (Linked)', x: 410, y: 260, width: 320, height: 230, data: { chartType: 'bar', points: [{ label: 'Q1', value: 28 }, { label: 'Q2', value: 42 }, { label: 'Q3', value: 56 }, { label: 'Q4', value: 74 }] } },
        { id: 'iw_ie', type: 'smart', smartType: 'income-expense', title: 'Monthly Budget', x: 770, y: 40, width: 300, height: 240, data: { currency: 'USD', entries: [{ id: 'e1', type: 'income', label: 'Subscriptions', amount: 4200 }, { id: 'e2', type: 'expense', label: 'Infrastructure', amount: 650 }] } },
        { id: 'iw_st', type: 'smart', smartType: 'manual-stats', title: 'Financial Summary', x: 770, y: 310, width: 300, height: 180, data: { metrics: [{ id: 'm1', label: 'Income', value: '4,200 USD' }, { id: 'm2', label: 'Expense', value: '650 USD' }, { id: 'm3', label: 'Net', value: '3,550 USD' }] } },
      ],
      connections: [],
      dataConnections: [
        { id: 'dc_1', sourceId: 'iw_chk', targetId: 'iw_prg', ruleId: 'checklist_to_progress', enabled: true },
        { id: 'dc_2', sourceId: 'iw_tbl', targetId: 'iw_cht', ruleId: 'table_to_chart', enabled: true },
        { id: 'dc_3', sourceId: 'iw_ie', targetId: 'iw_st', ruleId: 'income_expense_to_stats', enabled: true },
      ],
    },
  },
]);

export function exportBoardToAiInterchange(board, { selectedIds = null } = {}) {
  const objects = [];
  const connections = [];
  const filterSet = Array.isArray(selectedIds) && selectedIds.length ? new Set(selectedIds) : null;
  const includedIds = new Set();

  for (const el of board?.elements || []) {
    if (filterSet && !filterSet.has(el.id)) continue;
    if (el.type === 'arrow' || el.type === 'line') {
      if (
        el.startBinding?.elementId &&
        el.endBinding?.elementId &&
        (!filterSet || (filterSet.has(el.startBinding.elementId) && filterSet.has(el.endBinding.elementId)))
      ) {
        connections.push({
          id: el.id,
          from: el.startBinding.elementId,
          to: el.endBinding.elementId,
          fromAnchor: el.startBinding.anchor || 'right',
          toAnchor: el.endBinding.anchor || 'left',
          dashed: el.strokeStyle === 'dashed',
          stroke: el.stroke || '#52525b',
        });
      } else {
        objects.push(structuredCloneSafe(el));
        includedIds.add(el.id);
      }
    } else {
      objects.push(structuredCloneSafe(el));
      includedIds.add(el.id);
    }
  }

  const dataConnections = Array.isArray(board?.connections)
    ? structuredCloneSafe(
        board.connections.filter((c) => !filterSet || (includedIds.has(c.sourceId) && includedIds.has(c.targetId)))
      )
    : [];

  return {
    format: AI_INTERCHANGE_FORMAT,
    schemaVersion: AI_INTERCHANGE_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    board: {
      name: board?.name || 'Untitled Board',
      description: board?.description || '',
      workspaceMode: board?.workspaceMode || 'creative',
      interactionMode: board?.interactionMode || 'design',
      theme: board?.settings?.theme || 'light',
      background: board?.settings?.background || 'dots',
      tags: Array.isArray(board?.tags) ? board.tags : [],
    },
    objects,
    connections,
    dataConnections,
  };
}

function anchorPointOf(el, anchor) {
  const x = Number(el.x) || 0;
  const y = Number(el.y) || 0;
  const w = Number(el.width) || 180;
  const h = Number(el.height) || 80;
  if (anchor === 'top') return { x: x + w / 2, y };
  if (anchor === 'bottom') return { x: x + w / 2, y: y + h };
  if (anchor === 'left') return { x, y: y + h / 2 };
  return { x: x + w, y: y + h / 2 };
}

export function validateAiInterchange(rawInput) {
  let parsed = rawInput;
  if (typeof rawInput === 'string') {
    const cleaned = rawInput.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
    try {
      parsed = JSON.parse(cleaned);
    } catch (err) {
      return { valid: false, ok: false, errors: [`Invalid JSON syntax: ${err.message}`], warnings: [], elements: [], boardMeta: null, board: null };
    }
  }

  const errors = [];
  const warnings = [];
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { valid: false, ok: false, errors: ['Root JSON must be an object.'], warnings: [], elements: [], boardMeta: null, board: null };
  }

  if (parsed.format !== AI_INTERCHANGE_FORMAT) {
    errors.push(`Expected "format": "${AI_INTERCHANGE_FORMAT}", got "${String(parsed.format || 'missing')}".`);
  }
  if (!parsed.schemaVersion) {
    warnings.push('Missing "schemaVersion"; assuming "2.2".');
  } else if (!['1.0', '2.2'].includes(String(parsed.schemaVersion))) {
    warnings.push(`Schema version "${parsed.schemaVersion}" differs from 2.2; importing with best-effort compatibility.`);
  }
  if (!Array.isArray(parsed.objects)) {
    errors.push('Missing required "objects" array.');
  }
  if (errors.length) {
    return { valid: false, ok: false, errors, warnings, elements: [], dataConnections: [], boardMeta: null, board: null };
  }

  const seenIds = new Set();
  const elements = [];
  const byId = new Map();
  let convertedUnknown = 0;

  parsed.objects.forEach((rawObj, idx) => {
    if (!rawObj || typeof rawObj !== 'object') {
      errors.push(`objects[${idx}] is not a valid object.`);
      return;
    }
    let id = String(rawObj.id || '').trim();
    if (!id) {
      id = generateId('ai_obj');
      warnings.push(`objects[${idx}] missing id; generated "${id}".`);
    } else if (seenIds.has(id)) {
      const nextId = `${id}_${idx}`;
      warnings.push(`Duplicate object id "${id}" renamed to "${nextId}".`);
      id = nextId;
    }
    seenIds.add(id);

    const x = Number.isFinite(Number(rawObj.x)) ? Number(rawObj.x) : idx * 40;
    const y = Number.isFinite(Number(rawObj.y)) ? Number(rawObj.y) : idx * 30;
    const rawType = String(rawObj.type || 'rect');

    let normalized;
    if (!KNOWN_TYPES.has(rawType)) {
      convertedUnknown++;
      warnings.push(`Object "${id}" has unknown type "${rawType}"; safely converted to an editable card.`);
      normalized = {
        id,
        type: 'rect',
        x,
        y,
        width: Number(rawObj.width) || 240,
        height: Number(rawObj.height) || 110,
        rotation: 0,
        fill: '#f4f4f5',
        stroke: '#71717a',
        strokeWidth: 1.5,
        strokeStyle: 'dashed',
        opacity: 1,
        cornerRadius: 10,
        text: `${rawObj.title || rawObj.text || rawType}\n(Converted from "${rawType}")`,
        textColor: '#171717',
        fontFamily: 'sans',
        fontSize: 13,
        fontWeight: '500',
        fontStyle: 'normal',
        textAlign: 'left',
        locked: false,
        groupId: null,
      };
    } else if (rawType === 'smart') {
      const st = rawObj.smartType || 'checklist';
      const base = isLiveOrStudioSmartType(st)
        ? createLiveWidgetElement(st, { x, y, title: rawObj.title })
        : createSmartObjectElement(st, { x, y, title: rawObj.title });
      normalized = {
        ...base,
        ...rawObj,
        id,
        x,
        y,
        width: Number(rawObj.width) || base.width,
        height: Number(rawObj.height) || base.height,
        data: rawObj.data && typeof rawObj.data === 'object' ? structuredCloneSafe(rawObj.data) : base.data,
      };
    } else if (rawType === 'document') {
      const base = createDocumentElement({ x, y, title: rawObj.title || 'Document' });
      normalized = {
        ...base,
        ...rawObj,
        id,
        x,
        y,
        width: Number(rawObj.width) || base.width,
        height: Number(rawObj.height) || base.height,
        blocks: Array.isArray(rawObj.blocks) ? structuredCloneSafe(rawObj.blocks) : base.blocks,
      };
    } else {
      normalized = {
        rotation: 0,
        opacity: 1,
        stroke: '#171717',
        fill: rawType === 'sticky' ? '#fef08a' : '#ffffff',
        strokeWidth: 1.75,
        strokeStyle: 'solid',
        cornerRadius: 10,
        fontFamily: 'sans',
        fontSize: 14,
        fontWeight: '500',
        fontStyle: 'normal',
        textAlign: rawType === 'sticky' || rawType === 'text' ? 'left' : 'center',
        textColor: '#171717',
        locked: false,
        groupId: null,
        width: rawType === 'frame' ? 520 : 210,
        height: rawType === 'frame' ? 340 : 96,
        ...rawObj,
        id,
        type: rawType,
        x,
        y,
      };
    }

    byId.set(id, normalized);
    elements.push(normalized);
  });

  // Validate connections
  const connections = Array.isArray(parsed.connections) ? parsed.connections : [];
  connections.forEach((c, idx) => {
    if (!c || !c.from || !c.to) {
      warnings.push(`connections[${idx}] missing "from" or "to"; skipped.`);
      return;
    }
    const src = byId.get(c.from);
    const dst = byId.get(c.to);
    if (!src || !dst) {
      warnings.push(`connections[${idx}] references missing object (${c.from} -> ${c.to}); skipped.`);
      return;
    }
    const fa = c.fromAnchor || 'right';
    const ta = c.toAnchor || 'left';
    const sp = anchorPointOf(src, fa);
    const ep = anchorPointOf(dst, ta);
    let cid = String(c.id || generateId('ai_conn'));
    if (seenIds.has(cid)) cid = `${cid}_${idx}`;
    seenIds.add(cid);

    elements.push({
      id: cid,
      type: 'arrow',
      x: sp.x,
      y: sp.y,
      x2: ep.x,
      y2: ep.y,
      rotation: 0,
      stroke: c.stroke || '#52525b',
      strokeWidth: 1.75,
      strokeStyle: c.dashed ? 'dashed' : 'solid',
      opacity: 1,
      arrowStart: false,
      arrowEnd: true,
      startBinding: { elementId: src.id, anchor: fa },
      endBinding: { elementId: dst.id, anchor: ta },
      locked: false,
      groupId: null,
    });
    if (c.label) {
      elements.push({
        id: generateId('ai_lbl'),
        type: 'text',
        x: Math.round((sp.x + ep.x) / 2 - 48),
        y: Math.round((sp.y + ep.y) / 2 - 14),
        width: 96,
        height: 22,
        rotation: 0,
        text: String(c.label),
        textColor: '#52525b',
        fontFamily: 'sans',
        fontSize: 11.5,
        fontWeight: '600',
        fontStyle: 'normal',
        textAlign: 'center',
        opacity: 1,
        locked: false,
        groupId: null,
      });
    }
  });

  // Validate v2.2 Smart Object dataConnections
  const dataConnections = [];
  const rawDataConns = Array.isArray(parsed.dataConnections) ? parsed.dataConnections : [];
  rawDataConns.forEach((dc, idx) => {
    if (!dc || !dc.sourceId || !dc.targetId || !dc.ruleId) {
      warnings.push(`dataConnections[${idx}] missing sourceId/targetId/ruleId; skipped.`);
      return;
    }
    if (!byId.has(dc.sourceId) || !byId.has(dc.targetId)) {
      warnings.push(`dataConnections[${idx}] references missing object; skipped.`);
      return;
    }
    dataConnections.push({
      id: String(dc.id || generateId('dconn')),
      sourceId: dc.sourceId,
      targetId: dc.targetId,
      ruleId: String(dc.ruleId),
      enabled: dc.enabled !== false,
    });
  });

  const boardMeta = {
    name: String(parsed.board?.name || parsed.board?.title || 'AI Imported Board'),
    description: String(parsed.board?.description || ''),
    workspaceMode: parsed.board?.workspaceMode || 'business',
    interactionMode: parsed.board?.interactionMode === 'interactive' ? 'interactive' : 'design',
    theme: parsed.board?.theme === 'dark' ? 'dark' : 'light',
    background: ['dots', 'grid', 'plain'].includes(parsed.board?.background) ? parsed.board.background : 'dots',
    tags: Array.isArray(parsed.board?.tags) ? parsed.board.tags.map(String) : [],
  };

  const valid = errors.length === 0;
  const board = valid
    ? {
        name: boardMeta.name,
        description: boardMeta.description || '',
        workspaceMode: boardMeta.workspaceMode || 'creative',
        interactionMode: boardMeta.interactionMode || 'design',
        elements,
        connections: dataConnections,
        settings: {
          theme: boardMeta.theme || 'light',
          background: boardMeta.background || 'dots',
          gridSize: 16,
          snapToGrid: false,
          snapGuides: true,
        },
      }
    : null;
  return { valid, ok: valid, errors, warnings, elements, dataConnections, boardMeta, board, convertedUnknown };
}

export function previewMergeIntoBoard(existingBoard, incomingInput) {
  const existing = Array.isArray(existingBoard?.elements) ? existingBoard.elements : [];
  const existingIds = new Set(existing.map((e) => e.id));
  const incoming = Array.isArray(incomingInput?.elements) ? incomingInput.elements : [];
  const existingConns = Array.isArray(existingBoard?.connections) ? existingBoard.connections : [];
  const incomingConns = Array.isArray(incomingInput?.connections)
    ? incomingInput.connections
    : Array.isArray(incomingInput?.dataConnections)
    ? incomingInput.dataConnections
    : [];

  // Compute safe non-overlapping horizontal offset to the right of existing board content
  let offsetX = 0;
  if (existing.length > 0 && incoming.length > 0) {
    let maxExistingX = -Infinity;
    for (const el of existing) {
      const right = (Number(el.x) || 0) + (Number(el.width) || 0);
      if (right > maxExistingX) maxExistingX = right;
    }
    let minIncomingX = Infinity;
    for (const el of incoming) {
      const left = Number(el.x) || 0;
      if (left < minIncomingX) minIncomingX = left;
    }
    if (Number.isFinite(maxExistingX) && Number.isFinite(minIncomingX)) {
      offsetX = Math.round(maxExistingX - minIncomingX + 120);
    }
  }

  // Re-key any colliding IDs while preserving internal arrow bindings & dataConnections
  const idMap = new Map();
  for (const inc of incoming) {
    idMap.set(inc.id, existingIds.has(inc.id) ? generateId('el') : inc.id);
  }

  const shiftedElements = incoming.map((inc) => {
    const cloned = structuredCloneSafe(inc);
    cloned.id = idMap.get(inc.id) || cloned.id;
    cloned.x = Math.round((Number(cloned.x) || 0) + offsetX);
    if (cloned.x2 != null) cloned.x2 = Math.round(Number(cloned.x2) + offsetX);
    if (Array.isArray(cloned.points)) {
      cloned.points = cloned.points.map((pt) => ({ ...pt, x: Math.round((Number(pt.x) || 0) + offsetX) }));
    }
    if (cloned.startBinding?.elementId && idMap.has(cloned.startBinding.elementId)) {
      cloned.startBinding = { ...cloned.startBinding, elementId: idMap.get(cloned.startBinding.elementId) };
    }
    if (cloned.endBinding?.elementId && idMap.has(cloned.endBinding.elementId)) {
      cloned.endBinding = { ...cloned.endBinding, elementId: idMap.get(cloned.endBinding.elementId) };
    }
    if (cloned.mindmapParentId && idMap.has(cloned.mindmapParentId)) {
      cloned.mindmapParentId = idMap.get(cloned.mindmapParentId);
    }
    return cloned;
  });

  const remappedDataConnections = incomingConns.map((dc) => ({
    ...structuredCloneSafe(dc),
    id: generateId('dconn'),
    sourceId: idMap.get(dc.sourceId) || dc.sourceId,
    targetId: idMap.get(dc.targetId) || dc.targetId,
  }));

  const mergedElements = [...existing.map((e) => structuredCloneSafe(e)), ...shiftedElements];
  const mergedConnections = [...structuredCloneSafe(existingConns), ...remappedDataConnections];
  const added = shiftedElements.length;

  return {
    existingCount: existing.length,
    added,
    addedCount: added,
    updated: 0,
    updatedCount: 0,
    totalAfter: mergedElements.length,
    totalCount: mergedElements.length,
    shiftedElements,
    mergedElements,
    remappedDataConnections,
    mergedConnections,
    warnings: incomingInput?.warnings || [],
  };
}
