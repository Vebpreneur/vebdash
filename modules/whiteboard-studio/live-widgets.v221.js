/**
 * Whiteboard Studio 2.2.1 — Live Workspace Components & Studio Smart Objects
 *
 * Provides 21 real, functional, local-first personal dashboard widgets plus
 * structured Research Studio & Business Opportunity Scoring interactive objects.
 * Zero external APIs, zero simulated metrics, zero eval(), safe DOM rendering.
 */

import { generateId, structuredCloneSafe } from './store.v221.js';
import { isSafeHttpUrl } from './smart-objects.v221.js';

export const LIVE_WIDGET_CATEGORIES = Object.freeze([
  { id: 'all', name: { en: 'All Widgets', sv: 'Alla widgets' } },
  { id: 'navigation', name: { en: 'Launch & Links', sv: 'Snabbstart & Länkar' } },
  { id: 'productivity', name: { en: 'Tasks & Planning', sv: 'Uppgifter & Planering' } },
  { id: 'time', name: { en: 'Clocks & Timers', sv: 'Klockor & Timers' } },
  { id: 'tracking', name: { en: 'Goals & Tracking', sv: 'Mål & Spårning' } },
  { id: 'notes', name: { en: 'Notes & Cards', sv: 'Anteckningar & Kort' } },
  { id: 'research', name: { en: 'Research Studio', sv: 'Research Studio' } },
  { id: 'business', name: { en: 'Business Studio', sv: 'Business Studio' } },
]);

export const LIVE_WIDGET_TYPES = Object.freeze([
  // 21 Live Workspace Components (Calendar reuses enhanced smartType 'calendar')
  { id: 'quick-launch', category: 'navigation', w: 320, h: 210, accent: '#171717', name: { en: 'Quick Launch', sv: 'Snabbstart' }, desc: { en: 'One-click shortcuts to URLs and boards.', sv: 'Snabbknappar till webbadresser och tavlor.' } },
  { id: 'link-collection', category: 'navigation', w: 330, h: 250, accent: '#2563eb', name: { en: 'Link Collection', sv: 'Länksamling' }, desc: { en: 'Grouped bookmarks with instant filter.', sv: 'Grupperade bokmärken med snabbfilter.' } },
  { id: 'task-list', category: 'productivity', w: 320, h: 270, accent: '#059669', name: { en: 'Task List', sv: 'Uppgiftslista' }, desc: { en: 'Tasks with priority, due date and filter.', sv: 'Uppgifter med prioritet, förfallodatum och filter.' } },
  { id: 'daily-planner', category: 'productivity', w: 340, h: 290, accent: '#2563eb', name: { en: 'Daily Planner', sv: 'Dagsplanering' }, desc: { en: 'Time-blocked schedule with connected tasks.', sv: 'Tidsblockerat schema med kopplade uppgifter.' } },
  { id: 'quick-notes', category: 'notes', w: 300, h: 230, accent: '#d97706', name: { en: 'Quick Notes', sv: 'Snabbanteckningar' }, desc: { en: 'Persistent note card for rapid writing.', sv: 'Beständigt anteckningskort för snabbt skrivande.' } },
  { id: 'scratchpad', category: 'notes', w: 290, h: 210, accent: '#52525b', name: { en: 'Scratchpad', sv: 'Kladdblock' }, desc: { en: 'Zero-friction pad with copy and clear.', sv: 'Snabbt kladdblock med kopiera och rensa.' } },
  { id: 'clock', category: 'time', w: 250, h: 160, accent: '#171717', name: { en: 'Clock', sv: 'Klocka' }, desc: { en: 'Live local time with 12h/24h format.', sv: 'Lokal realtidsklocka i 12h/24h-format.' } },
  { id: 'world-clock', category: 'time', w: 310, h: 220, accent: '#0891b2', name: { en: 'World Clock', sv: 'Världsklocka' }, desc: { en: 'Live time across chosen time zones.', sv: 'Realtid för utvalda tidszoner.' } },
  { id: 'focus-timer', category: 'time', w: 280, h: 200, accent: '#dc2626', name: { en: 'Focus Timer', sv: 'Fokustimer' }, desc: { en: 'Focus and break interval timer.', sv: 'Fokus- och pausintervalltimer.' } },
  { id: 'stopwatch', category: 'time', w: 280, h: 210, accent: '#7c3aed', name: { en: 'Stopwatch', sv: 'Stoppur' }, desc: { en: 'Start, pause, lap and reset stopwatch.', sv: 'Starta, pausa, mellantider och återställ.' } },
  { id: 'countdown-timer', category: 'time', w: 280, h: 190, accent: '#ea580c', name: { en: 'Countdown Timer', sv: 'Nedräkningstimer' }, desc: { en: 'Custom duration countdown timer.', sv: 'Anpassningsbar nedräkningstimer.' } },
  { id: 'goal-tracker', category: 'tracking', w: 300, h: 190, accent: '#059669', name: { en: 'Goal Tracker', sv: 'Målspårare' }, desc: { en: 'Track numeric progress toward a target.', sv: 'Spåra numeriska framsteg mot ett mål.' } },
  { id: 'project-progress', category: 'tracking', w: 320, h: 220, accent: '#2563eb', name: { en: 'Project Progress', sv: 'Projektframsteg' }, desc: { en: 'Project status manual or from Kanban.', sv: 'Projektstatus manuellt eller från Kanban.' } },
  { id: 'habit-tracker', category: 'tracking', w: 360, h: 230, accent: '#16a34a', name: { en: 'Habit Tracker', sv: 'Vanespårare' }, desc: { en: '7-day weekly habit grid with streaks.', sv: '7-dagars vanematris med sviter.' } },
  { id: 'calendar', category: 'productivity', w: 360, h: 310, accent: '#2563eb', name: { en: 'Calendar', sv: 'Kalender' }, desc: { en: 'Interactive monthly calendar and events.', sv: 'Interaktiv månadskalender med händelser.' } },
  { id: 'board-navigator', category: 'navigation', w: 300, h: 240, accent: '#171717', name: { en: 'Board Navigator', sv: 'Tavlenavigator' }, desc: { en: 'Navigate directly to pinned boards.', sv: 'Navigera direkt till valda tavlor.' } },
  { id: 'info-card', category: 'notes', w: 300, h: 210, accent: '#0891b2', name: { en: 'Information Card', sv: 'Informationskort' }, desc: { en: 'Structured key-value reference card.', sv: 'Strukturerat faktakort med nyckelvärden.' } },
  { id: 'image-card', category: 'notes', w: 310, h: 250, accent: '#171717', name: { en: 'Image Card', sv: 'Bildkort' }, desc: { en: 'Local uploaded image with caption.', sv: 'Lokalt uppladdad bild med bildtext.' } },
  { id: 'quick-capture', category: 'productivity', w: 320, h: 240, accent: '#7c3aed', name: { en: 'Quick Capture', sv: 'Snabbfångst' }, desc: { en: 'Capture inbox ideas with timestamps.', sv: 'Fånga idéer snabbt med tidsstämpel.' } },
  { id: 'manual-stats', category: 'tracking', w: 280, h: 175, accent: '#2563eb', name: { en: 'Manual Statistics Card', sv: 'Manuellt statistikkort' }, desc: { en: 'Manual KPI or computed from a Table.', sv: 'Manuell KPI eller beräknad från tabell.' } },
  { id: 'income-expense', category: 'tracking', w: 360, h: 280, accent: '#059669', name: { en: 'Income & Expense Tracker', sv: 'Intäkter & Utgifter' }, desc: { en: 'Manual ledger with automatic net total.', sv: 'Manuell kassa med automatisk nettobalans.' } },

  // Research Studio structured interactive objects
  { id: 'research-source', category: 'research', w: 340, h: 250, accent: '#0891b2', name: { en: 'Source Card', sv: 'Källkort' }, desc: { en: 'URL, source type, date, verification & notes.', sv: 'URL, källtyp, datum, verifiering & anteckningar.' } },
  { id: 'research-competitor', category: 'research', w: 340, h: 250, accent: '#dc2626', name: { en: 'Competitor Card', sv: 'Konkurrentkort' }, desc: { en: 'Positioning, pricing, strengths & gaps.', sv: 'Positionering, priser, styrkor & luckor.' } },
  { id: 'research-evidence', category: 'research', w: 320, h: 210, accent: '#d97706', name: { en: 'Evidence Card', sv: 'Beläggskort' }, desc: { en: 'Direct quote, metric or field observation.', sv: 'Direktcitat, datapunkt eller observation.' } },
  { id: 'research-finding', category: 'research', w: 340, h: 230, accent: '#059669', name: { en: 'Research Finding', sv: 'Research-insikt' }, desc: { en: 'Synthesized finding with confidence level.', sv: 'Sammanställd insikt med säkerhetsnivå.' } },
  { id: 'research-opportunity', category: 'research', w: 330, h: 220, accent: '#7c3aed', name: { en: 'Opportunity Card', sv: 'Möjlighetskort' }, desc: { en: 'Unmet need & strategic opportunity.', sv: 'Ouppfyllt behov & strategisk möjlighet.' } },
  { id: 'research-question', category: 'research', w: 330, h: 220, accent: '#2563eb', name: { en: 'Question & Hypothesis', sv: 'Fråga & Hypotes' }, desc: { en: 'Open research question and testable hypothesis.', sv: 'Öppen fråga med testbar hypotes.' } },
  { id: 'research-decision', category: 'research', w: 340, h: 230, accent: '#171717', name: { en: 'Decision Record', sv: 'Beslutslogg' }, desc: { en: 'Decision, rationale, alternatives & owner.', sv: 'Beslut, motivering, alternativ & ägare.' } },
  { id: 'research-inbox', category: 'research', w: 340, h: 260, accent: '#0891b2', name: { en: 'Research Inbox', sv: 'Research-inkorg' }, desc: { en: 'Collect raw links and triage into findings.', sv: 'Samla råa länkar och sortera till insikter.' } },

  // Business Studio interactive objects
  { id: 'opportunity-score', category: 'business', w: 400, h: 280, accent: '#2563eb', name: { en: 'Opportunity Scoring Matrix', sv: 'Möjlighetspoängmatris' }, desc: { en: 'Weighted criteria scoring for business ideas.', sv: 'Viktad kriteriepoängsättning för affärsidéer.' } },
  { id: 'idea-incubator', category: 'business', w: 360, h: 260, accent: '#7c3aed', name: { en: 'Idea Incubator', sv: 'Idéinkubator' }, desc: { en: 'Track ideas from Discovery to Scale.', sv: 'Följ idéer från Upptäckt till Skalning.' } },
]);

export const LIVE_WIDGET_ID_SET = new Set(LIVE_WIDGET_TYPES.map((w) => w.id));

export function isLiveOrStudioSmartType(smartType) {
  return LIVE_WIDGET_ID_SET.has(smartType) && smartType !== 'calendar';
}

export function isResearchSmartType(smartType) {
  return typeof smartType === 'string' && smartType.startsWith('research-');
}

export function isBusinessSmartType(smartType) {
  return smartType === 'opportunity-score' || smartType === 'idea-incubator';
}

export function getLiveWidgetMeta(id) {
  return LIVE_WIDGET_TYPES.find((w) => w.id === id) || null;
}

export function createLiveWidgetElement(widgetType, { x = 120, y = 120, title } = {}) {
  const meta = getLiveWidgetMeta(widgetType) || LIVE_WIDGET_TYPES[0];
  const today = new Date().toISOString().slice(0, 10);
  const base = {
    id: generateId('sm'),
    type: 'smart',
    smartType: meta.id,
    title: title || meta.name.en,
    name: title || meta.name.en,
    x: Math.round(x),
    y: Math.round(y),
    width: meta.w,
    height: meta.h,
    rotation: 0,
    opacity: 1,
    locked: false,
    hidden: false,
    groupId: null,
    accentColor: meta.accent,
    bgColor: null,
    fontSize: 13,
    data: {},
  };

  switch (meta.id) {
    case 'quick-launch':
      base.data = {
        items: [
          { id: generateId('ql'), label: 'Documentation', url: 'https://developer.mozilla.org', targetBoardId: '' },
          { id: generateId('ql'), label: 'GitHub', url: 'https://github.com', targetBoardId: '' },
        ],
      };
      break;
    case 'link-collection':
      base.data = {
        links: [
          { id: generateId('lk'), title: 'MDN Web Docs', url: 'https://developer.mozilla.org', group: 'Reference' },
          { id: generateId('lk'), title: 'Simple Icons', url: 'https://simpleicons.org', group: 'Design' },
        ],
      };
      break;
    case 'task-list':
      base.data = {
        filter: 'all',
        items: [
          { id: generateId('tk'), text: 'Review Q3 strategy priorities', done: false, priority: 'high', due: today },
          { id: generateId('tk'), text: 'Prepare customer interview notes', done: false, priority: 'medium', due: '' },
          { id: generateId('tk'), text: 'Archive completed sprint board', done: true, priority: 'low', due: '' },
        ],
      };
      break;
    case 'daily-planner':
      base.data = {
        date: today,
        slots: [
          { id: generateId('sl'), time: '09:00', text: 'Deep work block', done: false },
          { id: generateId('sl'), time: '11:00', text: 'Research synthesis', done: false },
          { id: generateId('sl'), time: '14:00', text: 'Planning & review', done: false },
        ],
        syncedTasks: [],
      };
      break;
    case 'quick-notes':
      base.data = {
        content: 'Write quick ideas, meeting summaries, or reminders here.\nEverything saves automatically to local storage.',
        updatedAt: Date.now(),
      };
      break;
    case 'scratchpad':
      base.data = {
        content: '',
        placeholder: 'Type temporary notes, calculations, or drafts...',
      };
      break;
    case 'clock':
      base.data = {
        hour12: false,
        showSeconds: true,
        showDate: true,
        label: 'Local Time',
      };
      break;
    case 'world-clock':
      base.data = {
        hour12: false,
        zones: [
          { id: generateId('tz'), label: 'Stockholm', timeZone: 'Europe/Stockholm' },
          { id: generateId('tz'), label: 'London', timeZone: 'Europe/London' },
          { id: generateId('tz'), label: 'New York', timeZone: 'America/New_York' },
          { id: generateId('tz'), label: 'Tokyo', timeZone: 'Asia/Tokyo' },
        ],
      };
      break;
    case 'focus-timer':
      base.data = {
        focusMinutes: 25,
        breakMinutes: 5,
        mode: 'focus', // 'focus' | 'break'
        remainingSec: 25 * 60,
        running: false,
        startedAt: null,
        completedSessions: 0,
      };
      break;
    case 'stopwatch':
      base.data = {
        elapsedMs: 0,
        running: false,
        startedAt: null,
        laps: [],
      };
      break;
    case 'countdown-timer':
      base.data = {
        durationSec: 10 * 60,
        remainingSec: 10 * 60,
        running: false,
        startedAt: null,
        label: 'Session timer',
      };
      break;
    case 'goal-tracker':
      base.data = {
        current: 4,
        target: 10,
        step: 1,
        unit: 'interviews',
        note: 'Customer validation target',
      };
      break;
    case 'project-progress':
      base.data = {
        progress: 45,
        status: 'On Track',
        sourceLabel: '',
        milestones: [
          { id: generateId('pm'), label: 'Discovery', done: true },
          { id: generateId('pm'), label: 'Prototype', done: true },
          { id: generateId('pm'), label: 'Pilot Launch', done: false },
        ],
      };
      break;
    case 'habit-tracker':
      base.data = {
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        habits: [
          { id: generateId('hb'), name: 'Deep Work (90m)', checks: [true, true, true, false, false, false, false] },
          { id: generateId('hb'), name: 'Daily Review', checks: [true, true, false, false, false, false, false] },
          { id: generateId('hb'), name: 'Reading / Research', checks: [true, false, true, false, false, false, false] },
        ],
      };
      break;
    case 'board-navigator':
      base.data = {
        boardIds: [],
        showAllActive: true,
      };
      break;
    case 'info-card':
      base.data = {
        kicker: 'Reference',
        summary: 'Key facts and manual operational notes.',
        rows: [
          { id: generateId('ir'), label: 'Owner', value: 'Workspace Lead' },
          { id: generateId('ir'), label: 'Cycle', value: 'Q3 2026' },
          { id: generateId('ir'), label: 'Status', value: 'Active' },
        ],
      };
      break;
    case 'image-card':
      base.data = {
        dataUrl: '',
        caption: 'Add a local image to display here',
        fit: 'cover',
      };
      break;
    case 'quick-capture':
      base.data = {
        entries: [
          { id: generateId('qc'), text: 'Follow up with design partner on onboarding flow', createdAt: Date.now() },
        ],
      };
      break;
    case 'manual-stats':
      base.data = {
        value: '24',
        unit: '',
        label: 'Active Milestones',
        delta: '+3 this week',
        note: 'Manual metric (or connect to a Table)',
        sourceLabel: '',
      };
      break;
    case 'income-expense':
      base.data = {
        currency: 'USD',
        entries: [
          { id: generateId('ie'), type: 'income', label: 'Consulting Retainer', amount: 4200, date: today },
          { id: generateId('ie'), type: 'expense', label: 'Software Subscriptions', amount: 185, date: today },
          { id: generateId('ie'), type: 'expense', label: 'Research Participant Stipends', amount: 350, date: today },
        ],
      };
      break;
    case 'research-source':
      base.data = {
        url: 'https://example.com/report',
        description: 'Primary source summary and context.',
        sourceType: 'Article', // Article | Paper | Interview | Report | Dataset | Website
        tags: ['market', 'primary'],
        dateRecorded: today,
        verificationStatus: 'verified', // 'verified' | 'observation' | 'hypothesis'
        notes: 'Key quotes and citations recorded manually.',
      };
      break;
    case 'research-competitor':
      base.data = {
        url: 'https://example.com',
        positioning: 'Cloud collaborative whiteboard',
        pricing: 'Per-seat subscription',
        strengths: 'Ecosystem integrations',
        gaps: 'No local-first storage or offline ownership',
        verificationStatus: 'observation',
        tags: ['competitor'],
      };
      break;
    case 'research-evidence':
      base.data = {
        quote: 'We want our planning widgets and diagrams in one persistent place without losing edits.',
        sourceRef: 'Interview #4',
        dateRecorded: today,
        verificationStatus: 'verified',
        tags: ['interview', 'evidence'],
      };
      break;
    case 'research-finding':
      base.data = {
        summary: 'Users switch frequently between brainstorming and operational tracking.',
        confidence: 'High',
        implication: 'Separate Design Mode from Interactive Mode cleanly.',
        verificationStatus: 'verified',
        tags: ['finding', 'workflow'],
      };
      break;
    case 'research-opportunity':
      base.data = {
        need: 'Unified visual dashboard + knowledge workspace',
        segment: 'Founders, researchers, consultants',
        upside: 'High daily retention',
        verificationStatus: 'hypothesis',
        tags: ['opportunity'],
      };
      break;
    case 'research-question':
      base.data = {
        question: 'Which connected widgets save the most weekly review time?',
        hypothesis: 'Connecting Checklists, Tables and Kanban directly to Progress and Charts removes manual updates.',
        status: 'Open',
        verificationStatus: 'hypothesis',
        tags: ['question'],
      };
      break;
    case 'research-decision':
      base.data = {
        decision: 'Store all workspace data locally in IndexedDB with JSON interchange.',
        rationale: 'Guarantees instant offline performance and full user data ownership.',
        alternatives: 'Cloud sync service (deferred)',
        owner: 'Product Lead',
        dateRecorded: today,
        verificationStatus: 'verified',
        tags: ['decision'],
      };
      break;
    case 'research-inbox':
      base.data = {
        verificationStatus: 'observation',
        items: [
          { id: generateId('ri'), text: 'Compare local-first knowledge workspaces', url: '', tag: 'triage', done: false },
          { id: generateId('ri'), text: 'Log pricing notes from customer call', url: '', tag: 'pricing', done: false },
        ],
      };
      break;
    case 'opportunity-score':
      base.data = {
        criteria: [
          { id: 'c1', name: 'Impact', weight: 40 },
          { id: 'c2', name: 'Confidence', weight: 30 },
          { id: 'c3', name: 'Ease', weight: 30 },
        ],
        opportunities: [
          { id: generateId('op'), name: 'Interactive Workspace Mode', stage: 'Validation', scores: { c1: 9, c2: 8, c3: 7 } },
          { id: generateId('op'), name: 'Connected Smart Objects', stage: 'Discovery', scores: { c1: 8, c2: 7, c3: 8 } },
          { id: generateId('op'), name: 'Personal Widget Builder', stage: 'Pilot', scores: { c1: 9, c2: 8, c3: 6 } },
        ],
      };
      break;
    case 'idea-incubator':
      base.data = {
        stages: ['Discovery', 'Validation', 'Pilot', 'Scale'],
        items: [
          { id: generateId('idb'), title: 'Consultant Research Kit', stage: 'Validation', owner: 'Lead', score: 82 },
          { id: generateId('idb'), title: 'Executive Weekly Dashboard', stage: 'Pilot', owner: 'Ops', score: 88 },
          { id: generateId('idb'), title: 'Ecosystem Partner Map', stage: 'Discovery', owner: 'Strategy', score: 71 },
        ],
      };
      break;
    default:
      break;
  }

  return base;
}

export function computeOpportunityWeightedScore(criteria = [], scores = {}) {
  const totalWeight = criteria.reduce((acc, c) => acc + (Number(c.weight) || 0), 0);
  if (!totalWeight) return 0;
  let sum = 0;
  for (const c of criteria) {
    const w = Number(c.weight) || 0;
    const s = Number(scores?.[c.id]) || 0;
    sum += (s * w) / totalWeight;
  }
  return Math.round(sum * 10) / 10;
}

export function computeIncomeExpenseTotals(entries = []) {
  let income = 0;
  let expense = 0;
  for (const e of entries || []) {
    const amt = Number(e?.amount) || 0;
    if (e?.type === 'income') income += amt;
    else expense += amt;
  }
  return {
    income: Math.round(income * 100) / 100,
    expense: Math.round(expense * 100) / 100,
    net: Math.round((income - expense) * 100) / 100,
  };
}

export function formatTimerSeconds(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(rem)}` : `${pad(mins)}:${pad(rem)}`;
}

export function formatStopwatchMs(ms) {
  const total = Math.max(0, Math.floor(Number(ms) || 0));
  const mins = Math.floor(total / 60000);
  const secs = Math.floor((total % 60000) / 1000);
  const tenths = Math.floor((total % 1000) / 100);
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(mins)}:${pad(secs)}.${tenths}`;
}

function elNode(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'className') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
    else if (v !== undefined && v !== null && v !== false) node.setAttribute(k, v === true ? '' : String(v));
  }
  for (const c of Array.isArray(children) ? children : [children]) {
    if (c == null || c === false) continue;
    node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
  }
  return node;
}

/**
 * Configuration Editor Modal body for all 21 Live Workspace Components and Research/Business objects.
 * Supports Save/Cancel contract via onUpdate, onChange, onDirtyChange, and getDraft().
 */
export function renderLiveWidgetConfigEditor(
  targetContainer,
  element,
  { boards = [], t, onUpdate, onChange, onDirtyChange } = {}
) {
  targetContainer.innerHTML = '';
  const draft = structuredCloneSafe(element);
  if (!draft.data) draft.data = {};
  const initialJson = JSON.stringify(draft);
  let dirty = false;

  const commit = () => {
    draft.name = draft.title || draft.smartType;
    const snap = structuredCloneSafe(draft);
    const nextDirty = JSON.stringify(snap) !== initialJson;
    if (nextDirty !== dirty) {
      dirty = nextDirty;
      onDirtyChange?.(dirty);
    }
    onUpdate?.(snap);
    onChange?.(snap);
  };

  // Shared customization controls: title, accent color, surface background, font size
  const styleRow = elNode('div', { className: 'wbs-row-gap', style: 'flex-wrap:wrap;align-items:flex-end;' }, [
    elNode('label', { className: 'wbs-field', style: 'flex:1;min-width:160px;' }, [
      elNode('span', { text: t ? t('hub.name') : 'Title' }),
      elNode('input', {
        className: 'wbs-input',
        value: draft.title || '',
        onInput: (e) => {
          draft.title = e.target.value;
          commit();
        },
      }),
    ]),
    elNode('label', { className: 'wbs-field' }, [
      elNode('span', { text: 'Accent' }),
      elNode('input', {
        type: 'color',
        className: 'wbs-color-native',
        value: draft.accentColor || '#2563eb',
        onInput: (e) => {
          draft.accentColor = e.target.value;
          commit();
        },
      }),
    ]),
    elNode('label', { className: 'wbs-field', style: 'min-width:120px;' }, [
      elNode('span', { text: 'Surface' }),
      elNode(
        'select',
        {
          className: 'wbs-select',
          onChange: (e) => {
            draft.bgColor = e.target.value || null;
            commit();
          },
        },
        [
          ['', 'Auto (Theme)'],
          ['#ffffff', 'White'],
          ['#fafafa', 'Soft Gray'],
          ['#eff6ff', 'Blue Tint'],
          ['#ecfdf5', 'Green Tint'],
          ['#fffbeb', 'Amber Tint'],
          ['#fef2f2', 'Red Tint'],
          ['#18181b', 'Dark Surface'],
        ].map(([val, lbl]) => elNode('option', { value: val, text: lbl, selected: (draft.bgColor || '') === val }))
      ),
    ]),
    elNode('label', { className: 'wbs-field' }, [
      elNode('span', { text: 'px' }),
      elNode('input', {
        type: 'number',
        className: 'wbs-input',
        style: 'width:70px;',
        min: '10',
        max: '22',
        value: String(draft.fontSize || 13),
        onInput: (e) => {
          draft.fontSize = Math.max(10, Math.min(22, Number(e.target.value) || 13));
          commit();
        },
      }),
    ]),
  ]);

  const body = elNode('div', { className: 'wbs-form-stack' });
  targetContainer.appendChild(elNode('div', { className: 'wbs-form-stack' }, [styleRow, body]));

  const st = draft.smartType;
  const d = draft.data;

  if (st === 'quick-launch') {
    const renderItems = () => {
      body.innerHTML = '';
      d.items = Array.isArray(d.items) ? d.items : [];
      d.items.forEach((it, idx) => {
        body.appendChild(
          elNode('div', { className: 'wbs-row-gap', style: 'flex-wrap:wrap;' }, [
            elNode('input', {
              className: 'wbs-input',
              style: 'flex:1;min-width:110px;',
              value: it.label || '',
              placeholder: 'Button label',
              onInput: (e) => {
                it.label = e.target.value;
                commit();
              },
            }),
            elNode('input', {
              className: 'wbs-input',
              style: 'flex:1.4;min-width:150px;',
              value: it.url || '',
              placeholder: 'https://... (optional)',
              onInput: (e) => {
                it.url = e.target.value;
                commit();
              },
            }),
            elNode(
              'select',
              {
                className: 'wbs-select',
                style: 'min-width:120px;',
                onChange: (e) => {
                  it.targetBoardId = e.target.value;
                  commit();
                },
              },
              [
                elNode('option', { value: '', text: 'Or open board...', selected: !it.targetBoardId }),
                ...boards
                  .filter((b) => !b.trashedAt)
                  .map((b) => elNode('option', { value: b.id, text: b.name, selected: it.targetBoardId === b.id })),
              ]
            ),
            elNode('button', {
              type: 'button',
              className: 'wbs-btn wbs-btn-sm wbs-btn-danger',
              text: '×',
              onClick: () => {
                d.items.splice(idx, 1);
                commit();
                renderItems();
              },
            }),
          ])
        );
      });
      body.appendChild(
        elNode('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
          text: '+ Add shortcut',
          onClick: () => {
            d.items.push({ id: generateId('ql'), label: 'New Shortcut', url: 'https://', targetBoardId: '' });
            commit();
            renderItems();
          },
        })
      );
    };
    renderItems();
  } else if (st === 'link-collection') {
    const renderLinks = () => {
      body.innerHTML = '';
      d.links = Array.isArray(d.links) ? d.links : [];
      d.links.forEach((lk, idx) => {
        body.appendChild(
          elNode('div', { className: 'wbs-row-gap', style: 'flex-wrap:wrap;' }, [
            elNode('input', {
              className: 'wbs-input',
              style: 'flex:1;',
              value: lk.title || '',
              placeholder: 'Title',
              onInput: (e) => {
                lk.title = e.target.value;
                commit();
              },
            }),
            elNode('input', {
              className: 'wbs-input',
              style: 'flex:1.4;',
              value: lk.url || '',
              placeholder: 'https://...',
              onInput: (e) => {
                lk.url = e.target.value;
                commit();
              },
            }),
            elNode('input', {
              className: 'wbs-input',
              style: 'width:100px;',
              value: lk.group || '',
              placeholder: 'Group',
              onInput: (e) => {
                lk.group = e.target.value;
                commit();
              },
            }),
            elNode('button', {
              type: 'button',
              className: 'wbs-btn wbs-btn-sm wbs-btn-danger',
              text: '×',
              onClick: () => {
                d.links.splice(idx, 1);
                commit();
                renderLinks();
              },
            }),
          ])
        );
      });
      body.appendChild(
        elNode('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
          text: '+ Add link',
          onClick: () => {
            d.links.push({ id: generateId('lk'), title: 'New Link', url: 'https://example.com', group: 'General' });
            commit();
            renderLinks();
          },
        })
      );
    };
    renderLinks();
  } else if (st === 'task-list') {
    const renderTasks = () => {
      body.innerHTML = '';
      d.items = Array.isArray(d.items) ? d.items : [];
      d.items.forEach((it, idx) => {
        body.appendChild(
          elNode('div', { className: 'wbs-row-gap' }, [
            elNode('input', {
              type: 'checkbox',
              className: 'wbs-checkbox',
              checked: Boolean(it.done),
              onChange: (e) => {
                it.done = e.target.checked;
                commit();
              },
            }),
            elNode('input', {
              className: 'wbs-input',
              style: 'flex:1;',
              value: it.text || '',
              onInput: (e) => {
                it.text = e.target.value;
                commit();
              },
            }),
            elNode(
              'select',
              {
                className: 'wbs-select',
                style: 'width:92px;',
                onChange: (e) => {
                  it.priority = e.target.value;
                  commit();
                },
              },
              ['high', 'medium', 'low'].map((p) => elNode('option', { value: p, text: p, selected: (it.priority || 'medium') === p }))
            ),
            elNode('input', {
              type: 'date',
              className: 'wbs-input',
              style: 'width:130px;',
              value: it.due || '',
              onChange: (e) => {
                it.due = e.target.value;
                commit();
              },
            }),
            elNode('button', {
              type: 'button',
              className: 'wbs-btn wbs-btn-sm wbs-btn-danger',
              text: '×',
              onClick: () => {
                d.items.splice(idx, 1);
                commit();
                renderTasks();
              },
            }),
          ])
        );
      });
      body.appendChild(
        elNode('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
          text: '+ Add task',
          onClick: () => {
            d.items.push({ id: generateId('tk'), text: 'New task', done: false, priority: 'medium', due: '' });
            commit();
            renderTasks();
          },
        })
      );
    };
    renderTasks();
  } else if (st === 'daily-planner') {
    const renderPlanner = () => {
      body.innerHTML = '';
      d.slots = Array.isArray(d.slots) ? d.slots : [];
      body.appendChild(
        elNode('label', { className: 'wbs-field' }, [
          elNode('span', { text: 'Date' }),
          elNode('input', {
            type: 'date',
            className: 'wbs-input',
            value: d.date || new Date().toISOString().slice(0, 10),
            onChange: (e) => {
              d.date = e.target.value;
              commit();
            },
          }),
        ])
      );
      d.slots.forEach((sl, idx) => {
        body.appendChild(
          elNode('div', { className: 'wbs-row-gap' }, [
            elNode('input', {
              type: 'checkbox',
              className: 'wbs-checkbox',
              checked: Boolean(sl.done),
              onChange: (e) => {
                sl.done = e.target.checked;
                commit();
              },
            }),
            elNode('input', {
              className: 'wbs-input',
              style: 'width:80px;',
              value: sl.time || '',
              placeholder: '09:00',
              onInput: (e) => {
                sl.time = e.target.value;
                commit();
              },
            }),
            elNode('input', {
              className: 'wbs-input',
              style: 'flex:1;',
              value: sl.text || '',
              onInput: (e) => {
                sl.text = e.target.value;
                commit();
              },
            }),
            elNode('button', {
              type: 'button',
              className: 'wbs-btn wbs-btn-sm wbs-btn-danger',
              text: '×',
              onClick: () => {
                d.slots.splice(idx, 1);
                commit();
                renderPlanner();
              },
            }),
          ])
        );
      });
      body.appendChild(
        elNode('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
          text: '+ Add time block',
          onClick: () => {
            d.slots.push({ id: generateId('sl'), time: '16:00', text: 'Focus block', done: false });
            commit();
            renderPlanner();
          },
        })
      );
    };
    renderPlanner();
  } else if (st === 'quick-notes' || st === 'scratchpad') {
    const ta = elNode('textarea', {
      className: 'wbs-textarea',
      rows: 8,
      placeholder: d.placeholder || 'Write notes...',
      onInput: (e) => {
        d.content = e.target.value;
        d.updatedAt = Date.now();
        commit();
      },
    });
    ta.value = d.content || '';
    body.appendChild(ta);
  } else if (st === 'clock') {
    body.append(
      elNode('label', { className: 'wbs-field' }, [
        elNode('span', { text: 'Subtitle / Label' }),
        elNode('input', {
          className: 'wbs-input',
          value: d.label || 'Local Time',
          onInput: (e) => {
            d.label = e.target.value;
            commit();
          },
        }),
      ]),
      elNode('label', { className: 'wbs-row-gap' }, [
        elNode('input', {
          type: 'checkbox',
          className: 'wbs-checkbox',
          checked: Boolean(d.hour12),
          onChange: (e) => {
            d.hour12 = e.target.checked;
            commit();
          },
        }),
        elNode('span', { text: 'Use 12-hour format (AM/PM)' }),
      ]),
      elNode('label', { className: 'wbs-row-gap' }, [
        elNode('input', {
          type: 'checkbox',
          className: 'wbs-checkbox',
          checked: d.showSeconds !== false,
          onChange: (e) => {
            d.showSeconds = e.target.checked;
            commit();
          },
        }),
        elNode('span', { text: 'Show seconds' }),
      ])
    );
  } else if (st === 'world-clock') {
    const commonZones = [
      ['Europe/Stockholm', 'Stockholm'],
      ['Europe/London', 'London'],
      ['Europe/Berlin', 'Berlin'],
      ['America/New_York', 'New York'],
      ['America/Los_Angeles', 'San Francisco'],
      ['Asia/Tokyo', 'Tokyo'],
      ['Asia/Singapore', 'Singapore'],
      ['Australia/Sydney', 'Sydney'],
      ['UTC', 'UTC'],
    ];
    const renderZones = () => {
      body.innerHTML = '';
      d.zones = Array.isArray(d.zones) ? d.zones : [];
      d.zones.forEach((z, idx) => {
        body.appendChild(
          elNode('div', { className: 'wbs-row-gap' }, [
            elNode('input', {
              className: 'wbs-input',
              style: 'flex:1;',
              value: z.label || '',
              placeholder: 'City label',
              onInput: (e) => {
                z.label = e.target.value;
                commit();
              },
            }),
            elNode(
              'select',
              {
                className: 'wbs-select',
                style: 'flex:1;',
                onChange: (e) => {
                  z.timeZone = e.target.value;
                  commit();
                },
              },
              commonZones.map(([tz, name]) => elNode('option', { value: tz, text: `${name} (${tz})`, selected: z.timeZone === tz }))
            ),
            elNode('button', {
              type: 'button',
              className: 'wbs-btn wbs-btn-sm wbs-btn-danger',
              text: '×',
              onClick: () => {
                d.zones.splice(idx, 1);
                commit();
                renderZones();
              },
            }),
          ])
        );
      });
      body.appendChild(
        elNode('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
          text: '+ Add city',
          onClick: () => {
            d.zones.push({ id: generateId('tz'), label: 'UTC', timeZone: 'UTC' });
            commit();
            renderZones();
          },
        })
      );
    };
    renderZones();
  } else if (st === 'focus-timer') {
    body.append(
      elNode('div', { className: 'wbs-row-gap' }, [
        elNode('label', { className: 'wbs-field', style: 'flex:1;' }, [
          elNode('span', { text: 'Focus minutes' }),
          elNode('input', {
            type: 'number',
            className: 'wbs-input',
            min: '1',
            max: '180',
            value: String(d.focusMinutes || 25),
            onInput: (e) => {
              d.focusMinutes = Math.max(1, Number(e.target.value) || 25);
              if (!d.running && d.mode === 'focus') d.remainingSec = d.focusMinutes * 60;
              commit();
            },
          }),
        ]),
        elNode('label', { className: 'wbs-field', style: 'flex:1;' }, [
          elNode('span', { text: 'Break minutes' }),
          elNode('input', {
            type: 'number',
            className: 'wbs-input',
            min: '1',
            max: '60',
            value: String(d.breakMinutes || 5),
            onInput: (e) => {
              d.breakMinutes = Math.max(1, Number(e.target.value) || 5);
              if (!d.running && d.mode === 'break') d.remainingSec = d.breakMinutes * 60;
              commit();
            },
          }),
        ]),
      ])
    );
  } else if (st === 'countdown-timer') {
    body.append(
      elNode('label', { className: 'wbs-field' }, [
        elNode('span', { text: 'Timer label' }),
        elNode('input', {
          className: 'wbs-input',
          value: d.label || 'Session timer',
          onInput: (e) => {
            d.label = e.target.value;
            commit();
          },
        }),
      ]),
      elNode('label', { className: 'wbs-field' }, [
        elNode('span', { text: 'Duration (minutes)' }),
        elNode('input', {
          type: 'number',
          className: 'wbs-input',
          min: '1',
          max: '600',
          value: String(Math.max(1, Math.round((d.durationSec || 600) / 60))),
          onInput: (e) => {
            const mins = Math.max(1, Number(e.target.value) || 10);
            d.durationSec = mins * 60;
            if (!d.running) d.remainingSec = mins * 60;
            commit();
          },
        }),
      ])
    );
  } else if (st === 'stopwatch') {
    body.appendChild(
      elNode('div', { className: 'wbs-text-subtle', text: `Recorded laps: ${(d.laps || []).length}. Operate Start, Pause, Lap, and Reset directly in Interactive Mode.` })
    );
  } else if (st === 'goal-tracker') {
    body.append(
      elNode('div', { className: 'wbs-row-gap' }, [
        elNode('label', { className: 'wbs-field', style: 'flex:1;' }, [
          elNode('span', { text: 'Current' }),
          elNode('input', {
            type: 'number',
            className: 'wbs-input',
            value: String(d.current ?? 0),
            onInput: (e) => {
              d.current = Number(e.target.value) || 0;
              commit();
            },
          }),
        ]),
        elNode('label', { className: 'wbs-field', style: 'flex:1;' }, [
          elNode('span', { text: 'Target' }),
          elNode('input', {
            type: 'number',
            className: 'wbs-input',
            value: String(d.target ?? 10),
            onInput: (e) => {
              d.target = Math.max(1, Number(e.target.value) || 1);
              commit();
            },
          }),
        ]),
        elNode('label', { className: 'wbs-field', style: 'flex:1;' }, [
          elNode('span', { text: 'Unit' }),
          elNode('input', {
            className: 'wbs-input',
            value: d.unit || '',
            onInput: (e) => {
              d.unit = e.target.value;
              commit();
            },
          }),
        ]),
      ]),
      elNode('label', { className: 'wbs-field' }, [
        elNode('span', { text: 'Note' }),
        elNode('input', {
          className: 'wbs-input',
          value: d.note || '',
          onInput: (e) => {
            d.note = e.target.value;
            commit();
          },
        }),
      ])
    );
  } else if (st === 'project-progress') {
    const renderMilestones = () => {
      body.innerHTML = '';
      d.milestones = Array.isArray(d.milestones) ? d.milestones : [];
      body.appendChild(
        elNode('div', { className: 'wbs-row-gap' }, [
          elNode('label', { className: 'wbs-field', style: 'flex:1;' }, [
            elNode('span', { text: 'Progress % (manual if unconnected)' }),
            elNode('input', {
              type: 'number',
              className: 'wbs-input',
              min: '0',
              max: '100',
              value: String(d.progress ?? 0),
              onInput: (e) => {
                d.progress = Math.max(0, Math.min(100, Number(e.target.value) || 0));
                commit();
              },
            }),
          ]),
          elNode('label', { className: 'wbs-field', style: 'flex:1;' }, [
            elNode('span', { text: 'Status' }),
            elNode('input', {
              className: 'wbs-input',
              value: d.status || 'On Track',
              onInput: (e) => {
                d.status = e.target.value;
                commit();
              },
            }),
          ]),
        ])
      );
      d.milestones.forEach((ms, idx) => {
        body.appendChild(
          elNode('div', { className: 'wbs-row-gap' }, [
            elNode('input', {
              type: 'checkbox',
              className: 'wbs-checkbox',
              checked: Boolean(ms.done),
              onChange: (e) => {
                ms.done = e.target.checked;
                commit();
              },
            }),
            elNode('input', {
              className: 'wbs-input',
              style: 'flex:1;',
              value: ms.label || '',
              onInput: (e) => {
                ms.label = e.target.value;
                commit();
              },
            }),
            elNode('button', {
              type: 'button',
              className: 'wbs-btn wbs-btn-sm wbs-btn-danger',
              text: '×',
              onClick: () => {
                d.milestones.splice(idx, 1);
                commit();
                renderMilestones();
              },
            }),
          ])
        );
      });
      body.appendChild(
        elNode('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
          text: '+ Add stage',
          onClick: () => {
            d.milestones.push({ id: generateId('pm'), label: 'New Stage', done: false });
            commit();
            renderMilestones();
          },
        })
      );
    };
    renderMilestones();
  } else if (st === 'habit-tracker') {
    const renderHabits = () => {
      body.innerHTML = '';
      d.habits = Array.isArray(d.habits) ? d.habits : [];
      d.habits.forEach((hb, idx) => {
        body.appendChild(
          elNode('div', { className: 'wbs-row-gap' }, [
            elNode('input', {
              className: 'wbs-input',
              style: 'flex:1;',
              value: hb.name || '',
              onInput: (e) => {
                hb.name = e.target.value;
                commit();
              },
            }),
            elNode('button', {
              type: 'button',
              className: 'wbs-btn wbs-btn-sm wbs-btn-danger',
              text: '×',
              onClick: () => {
                d.habits.splice(idx, 1);
                commit();
                renderHabits();
              },
            }),
          ])
        );
      });
      body.appendChild(
        elNode('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
          text: '+ Add habit',
          onClick: () => {
            d.habits.push({ id: generateId('hb'), name: 'New habit', checks: [false, false, false, false, false, false, false] });
            commit();
            renderHabits();
          },
        })
      );
    };
    renderHabits();
  } else if (st === 'board-navigator') {
    d.boardIds = Array.isArray(d.boardIds) ? d.boardIds : [];
    body.appendChild(
      elNode('label', { className: 'wbs-row-gap' }, [
        elNode('input', {
          type: 'checkbox',
          className: 'wbs-checkbox',
          checked: d.showAllActive !== false,
          onChange: (e) => {
            d.showAllActive = e.target.checked;
            commit();
          },
        }),
        elNode('span', { text: 'Show all active boards automatically' }),
      ])
    );
    const list = elNode('div', { className: 'wbs-form-stack', style: 'max-height:200px;overflow:auto;' });
    for (const b of boards.filter((x) => !x.trashedAt)) {
      list.appendChild(
        elNode('label', { className: 'wbs-row-gap' }, [
          elNode('input', {
            type: 'checkbox',
            className: 'wbs-checkbox',
            checked: d.boardIds.includes(b.id),
            onChange: (e) => {
              if (e.target.checked) {
                if (!d.boardIds.includes(b.id)) d.boardIds.push(b.id);
              } else {
                d.boardIds = d.boardIds.filter((id) => id !== b.id);
              }
              d.showAllActive = false;
              commit();
            },
          }),
          elNode('span', { text: b.name }),
        ])
      );
    }
    body.appendChild(list);
  } else if (st === 'info-card') {
    const renderRows = () => {
      body.innerHTML = '';
      d.rows = Array.isArray(d.rows) ? d.rows : [];
      body.append(
        elNode('label', { className: 'wbs-field' }, [
          elNode('span', { text: 'Kicker' }),
          elNode('input', {
            className: 'wbs-input',
            value: d.kicker || '',
            onInput: (e) => {
              d.kicker = e.target.value;
              commit();
            },
          }),
        ]),
        elNode('label', { className: 'wbs-field' }, [
          elNode('span', { text: 'Summary' }),
          elNode('input', {
            className: 'wbs-input',
            value: d.summary || '',
            onInput: (e) => {
              d.summary = e.target.value;
              commit();
            },
          }),
        ])
      );
      d.rows.forEach((r, idx) => {
        body.appendChild(
          elNode('div', { className: 'wbs-row-gap' }, [
            elNode('input', {
              className: 'wbs-input',
              style: 'width:130px;',
              value: r.label || '',
              placeholder: 'Label',
              onInput: (e) => {
                r.label = e.target.value;
                commit();
              },
            }),
            elNode('input', {
              className: 'wbs-input',
              style: 'flex:1;',
              value: r.value || '',
              placeholder: 'Value',
              onInput: (e) => {
                r.value = e.target.value;
                commit();
              },
            }),
            elNode('button', {
              type: 'button',
              className: 'wbs-btn wbs-btn-sm wbs-btn-danger',
              text: '×',
              onClick: () => {
                d.rows.splice(idx, 1);
                commit();
                renderRows();
              },
            }),
          ])
        );
      });
      body.appendChild(
        elNode('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
          text: '+ Add field',
          onClick: () => {
            d.rows.push({ id: generateId('ir'), label: 'Field', value: 'Value' });
            commit();
            renderRows();
          },
        })
      );
    };
    renderRows();
  } else if (st === 'image-card') {
    const fileInput = elNode('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp,image/gif,image/svg+xml', hidden: true });
    const preview = elNode('img', {
      className: 'wbs-doc-img',
      alt: d.caption || 'Card image',
      style: d.dataUrl ? '' : 'display:none;',
    });
    if (d.dataUrl) preview.src = d.dataUrl;
    fileInput.onchange = () => {
      const f = fileInput.files?.[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        const res = String(reader.result || '');
        if (res.startsWith('data:image/')) {
          d.dataUrl = res;
          preview.src = res;
          preview.style.display = '';
          commit();
        }
      };
      reader.readAsDataURL(f);
    };
    body.append(
      fileInput,
      elNode('div', { className: 'wbs-row-gap' }, [
        elNode('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
          text: 'Upload local image',
          onClick: () => {
            fileInput.value = '';
            fileInput.click();
          },
        }),
        elNode(
          'select',
          {
            className: 'wbs-select',
            onChange: (e) => {
              d.fit = e.target.value;
              commit();
            },
          },
          [
            elNode('option', { value: 'cover', text: 'Cover', selected: (d.fit || 'cover') === 'cover' }),
            elNode('option', { value: 'contain', text: 'Contain', selected: d.fit === 'contain' }),
          ]
        ),
      ]),
      preview,
      elNode('label', { className: 'wbs-field' }, [
        elNode('span', { text: 'Caption' }),
        elNode('input', {
          className: 'wbs-input',
          value: d.caption || '',
          onInput: (e) => {
            d.caption = e.target.value;
            commit();
          },
        }),
      ])
    );
  } else if (st === 'quick-capture') {
    const renderCap = () => {
      body.innerHTML = '';
      d.entries = Array.isArray(d.entries) ? d.entries : [];
      d.entries.forEach((en, idx) => {
        body.appendChild(
          elNode('div', { className: 'wbs-row-gap' }, [
            elNode('input', {
              className: 'wbs-input',
              style: 'flex:1;',
              value: en.text || '',
              onInput: (e) => {
                en.text = e.target.value;
                commit();
              },
            }),
            elNode('button', {
              type: 'button',
              className: 'wbs-btn wbs-btn-sm wbs-btn-danger',
              text: '×',
              onClick: () => {
                d.entries.splice(idx, 1);
                commit();
                renderCap();
              },
            }),
          ])
        );
      });
      body.appendChild(
        elNode('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
          text: '+ Add entry',
          onClick: () => {
            d.entries.unshift({ id: generateId('qc'), text: 'Captured thought', createdAt: Date.now() });
            commit();
            renderCap();
          },
        })
      );
    };
    renderCap();
  } else if (st === 'manual-stats') {
    body.append(
      elNode('div', { className: 'wbs-row-gap' }, [
        elNode('label', { className: 'wbs-field', style: 'flex:1;' }, [
          elNode('span', { text: 'Value' }),
          elNode('input', {
            className: 'wbs-input',
            value: String(d.value ?? ''),
            onInput: (e) => {
              d.value = e.target.value;
              commit();
            },
          }),
        ]),
        elNode('label', { className: 'wbs-field', style: 'width:90px;' }, [
          elNode('span', { text: 'Unit' }),
          elNode('input', {
            className: 'wbs-input',
            value: d.unit || '',
            onInput: (e) => {
              d.unit = e.target.value;
              commit();
            },
          }),
        ]),
      ]),
      elNode('label', { className: 'wbs-field' }, [
        elNode('span', { text: 'Metric label' }),
        elNode('input', {
          className: 'wbs-input',
          value: d.label || '',
          onInput: (e) => {
            d.label = e.target.value;
            commit();
          },
        }),
      ]),
      elNode('label', { className: 'wbs-field' }, [
        elNode('span', { text: 'Delta / Subtitle' }),
        elNode('input', {
          className: 'wbs-input',
          value: d.delta || '',
          onInput: (e) => {
            d.delta = e.target.value;
            commit();
          },
        }),
      ])
    );
  } else if (st === 'income-expense') {
    const renderLedger = () => {
      body.innerHTML = '';
      d.entries = Array.isArray(d.entries) ? d.entries : [];
      const totals = computeIncomeExpenseTotals(d.entries);
      body.appendChild(
        elNode('div', { className: 'wbs-row-gap', style: 'justify-content:space-between;' }, [
          elNode('span', { className: 'wbs-text-subtle', text: `Income: ${totals.income} · Expenses: ${totals.expense} · Net: ${totals.net}` }),
          elNode('input', {
            className: 'wbs-input',
            style: 'width:80px;',
            value: d.currency || 'USD',
            placeholder: 'USD',
            onInput: (e) => {
              d.currency = e.target.value.slice(0, 6);
              commit();
            },
          }),
        ])
      );
      d.entries.forEach((en, idx) => {
        body.appendChild(
          elNode('div', { className: 'wbs-row-gap' }, [
            elNode(
              'select',
              {
                className: 'wbs-select',
                style: 'width:98px;',
                onChange: (e) => {
                  en.type = e.target.value;
                  commit();
                  renderLedger();
                },
              },
              [
                elNode('option', { value: 'income', text: 'Income', selected: en.type === 'income' }),
                elNode('option', { value: 'expense', text: 'Expense', selected: en.type !== 'income' }),
              ]
            ),
            elNode('input', {
              className: 'wbs-input',
              style: 'flex:1;',
              value: en.label || '',
              onInput: (e) => {
                en.label = e.target.value;
                commit();
              },
            }),
            elNode('input', {
              type: 'number',
              className: 'wbs-input',
              style: 'width:100px;',
              value: String(en.amount ?? 0),
              onInput: (e) => {
                en.amount = Number(e.target.value) || 0;
                commit();
              },
            }),
            elNode('button', {
              type: 'button',
              className: 'wbs-btn wbs-btn-sm wbs-btn-danger',
              text: '×',
              onClick: () => {
                d.entries.splice(idx, 1);
                commit();
                renderLedger();
              },
            }),
          ])
        );
      });
      body.appendChild(
        elNode('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
          text: '+ Add transaction',
          onClick: () => {
            d.entries.push({ id: generateId('ie'), type: 'expense', label: 'New item', amount: 0, date: new Date().toISOString().slice(0, 10) });
            commit();
            renderLedger();
          },
        })
      );
    };
    renderLedger();
  } else if (isResearchSmartType(st)) {
    const verSelect = elNode(
      'select',
      {
        className: 'wbs-select',
        onChange: (e) => {
          d.verificationStatus = e.target.value;
          commit();
        },
      },
      [
        ['verified', 'Verified'],
        ['observation', 'Observation'],
        ['hypothesis', 'Hypothesis'],
      ].map(([v, l]) => elNode('option', { value: v, text: l, selected: (d.verificationStatus || 'observation') === v }))
    );

    body.appendChild(
      elNode('div', { className: 'wbs-row-gap' }, [
        elNode('label', { className: 'wbs-field', style: 'flex:1;' }, [elNode('span', { text: 'Verification Status' }), verSelect]),
        elNode('label', { className: 'wbs-field', style: 'flex:1;' }, [
          elNode('span', { text: 'Tags (comma-separated)' }),
          elNode('input', {
            className: 'wbs-input',
            value: Array.isArray(d.tags) ? d.tags.join(', ') : '',
            onInput: (e) => {
              d.tags = e.target.value.split(',').map((s) => s.trim()).filter(Boolean);
              commit();
            },
          }),
        ]),
      ])
    );

    if (st === 'research-source' || st === 'research-competitor') {
      const urlHint = elNode('span', { className: 'wbs-text-subtle', text: '' });
      body.appendChild(
        elNode('label', { className: 'wbs-field' }, [
          elNode('span', { text: 'URL (http/https)' }),
          elNode('input', {
            className: 'wbs-input',
            value: d.url || '',
            placeholder: 'https://...',
            onInput: (e) => {
              d.url = e.target.value;
              urlHint.textContent = d.url && !isSafeHttpUrl(d.url) ? 'Use http:// or https://' : '';
              commit();
            },
          }),
          urlHint,
        ])
      );
    }

    if (st === 'research-source') {
      body.append(
        elNode('div', { className: 'wbs-row-gap' }, [
          elNode('label', { className: 'wbs-field', style: 'flex:1;' }, [
            elNode('span', { text: 'Source Type' }),
            elNode(
              'select',
              {
                className: 'wbs-select',
                onChange: (e) => {
                  d.sourceType = e.target.value;
                  commit();
                },
              },
              ['Article', 'Paper', 'Interview', 'Report', 'Dataset', 'Website'].map((tOpt) =>
                elNode('option', { value: tOpt, text: tOpt, selected: (d.sourceType || 'Article') === tOpt })
              )
            ),
          ]),
          elNode('label', { className: 'wbs-field', style: 'flex:1;' }, [
            elNode('span', { text: 'Date Recorded' }),
            elNode('input', {
              type: 'date',
              className: 'wbs-input',
              value: d.dateRecorded || new Date().toISOString().slice(0, 10),
              onChange: (e) => {
                d.dateRecorded = e.target.value;
                commit();
              },
            }),
          ]),
        ]),
        elNode('label', { className: 'wbs-field' }, [
          elNode('span', { text: 'Description' }),
          elNode('input', {
            className: 'wbs-input',
            value: d.description || '',
            onInput: (e) => {
              d.description = e.target.value;
              commit();
            },
          }),
        ])
      );
      const notesTa = elNode('textarea', {
        className: 'wbs-textarea',
        rows: 4,
        onInput: (e) => {
          d.notes = e.target.value;
          commit();
        },
      });
      notesTa.value = d.notes || '';
      body.appendChild(elNode('label', { className: 'wbs-field' }, [elNode('span', { text: 'Notes & Citations' }), notesTa]));
    } else if (st === 'research-inbox') {
      const renderInbox = () => {
        // Keep verification row at top, replace items container
        let listWrap = body.querySelector('.wbs-inbox-list-edit');
        if (!listWrap) {
          listWrap = elNode('div', { className: 'wbs-form-stack wbs-inbox-list-edit' });
          body.appendChild(listWrap);
        }
        listWrap.innerHTML = '';
        d.items = Array.isArray(d.items) ? d.items : [];
        d.items.forEach((it, idx) => {
          listWrap.appendChild(
            elNode('div', { className: 'wbs-row-gap' }, [
              elNode('input', {
                className: 'wbs-input',
                style: 'flex:1;',
                value: it.text || '',
                placeholder: 'Note or finding...',
                onInput: (e) => {
                  it.text = e.target.value;
                  commit();
                },
              }),
              elNode('input', {
                className: 'wbs-input',
                style: 'width:150px;',
                value: it.url || '',
                placeholder: 'https://...',
                onInput: (e) => {
                  it.url = e.target.value;
                  commit();
                },
              }),
              elNode('button', {
                type: 'button',
                className: 'wbs-btn wbs-btn-sm wbs-btn-danger',
                text: '×',
                onClick: () => {
                  d.items.splice(idx, 1);
                  commit();
                  renderInbox();
                },
              }),
            ])
          );
        });
        listWrap.appendChild(
          elNode('button', {
            type: 'button',
            className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
            text: '+ Add inbox item',
            onClick: () => {
              d.items.push({ id: generateId('ri'), text: '', url: '', tag: 'inbox', done: false });
              commit();
              renderInbox();
            },
          })
        );
      };
      renderInbox();
    } else {
      const fieldsByType = {
        'research-competitor': [
          ['positioning', 'Positioning'],
          ['pricing', 'Pricing Model'],
          ['strengths', 'Strengths'],
          ['gaps', 'Gaps & Weaknesses'],
        ],
        'research-evidence': [
          ['quote', 'Quote / Observation'],
          ['sourceRef', 'Source Reference'],
          ['dateRecorded', 'Date'],
        ],
        'research-finding': [
          ['summary', 'Key Finding'],
          ['confidence', 'Confidence (Low/Medium/High)'],
          ['implication', 'Strategic Implication'],
        ],
        'research-opportunity': [
          ['need', 'Unmet Need'],
          ['segment', 'Target Segment'],
          ['upside', 'Potential Upside'],
        ],
        'research-question': [
          ['question', 'Research Question'],
          ['hypothesis', 'Testable Hypothesis'],
          ['status', 'Status (Open/Testing/Answered)'],
        ],
        'research-decision': [
          ['decision', 'Decision'],
          ['rationale', 'Rationale'],
          ['alternatives', 'Alternatives Considered'],
          ['owner', 'Decision Owner'],
        ],
      };
      for (const [key, label] of fieldsByType[st] || []) {
        const ta = elNode('textarea', {
          className: 'wbs-textarea',
          rows: 2,
          onInput: (e) => {
            d[key] = e.target.value;
            commit();
          },
        });
        ta.value = d[key] || '';
        body.appendChild(elNode('label', { className: 'wbs-field' }, [elNode('span', { text: label }), ta]));
      }
    }
  } else if (st === 'opportunity-score') {
    const renderScoreEditor = () => {
      body.innerHTML = '';
      d.criteria = Array.isArray(d.criteria) ? d.criteria : [];
      d.opportunities = Array.isArray(d.opportunities) ? d.opportunities : [];

      body.appendChild(elNode('div', { className: 'wbs-field-label', text: 'Criteria & Weights' }));
      d.criteria.forEach((c, idx) => {
        body.appendChild(
          elNode('div', { className: 'wbs-row-gap' }, [
            elNode('input', {
              className: 'wbs-input',
              style: 'flex:1;',
              value: c.name || '',
              onInput: (e) => {
                c.name = e.target.value;
                commit();
              },
            }),
            elNode('input', {
              type: 'number',
              className: 'wbs-input',
              style: 'width:80px;',
              value: String(c.weight ?? 25),
              onInput: (e) => {
                c.weight = Math.max(0, Number(e.target.value) || 0);
                commit();
              },
            }),
            elNode('button', {
              type: 'button',
              className: 'wbs-btn wbs-btn-sm wbs-btn-danger',
              text: '×',
              onClick: () => {
                d.criteria.splice(idx, 1);
                commit();
                renderScoreEditor();
              },
            }),
          ])
        );
      });
      body.appendChild(
        elNode('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
          text: '+ Add criterion',
          onClick: () => {
            d.criteria.push({ id: generateId('cr'), name: 'Criterion', weight: 20 });
            commit();
            renderScoreEditor();
          },
        })
      );

      body.appendChild(elNode('div', { className: 'wbs-field-label', style: 'margin-top:8px;', text: 'Opportunities (1–10 per criterion)' }));
      d.opportunities.forEach((op, idx) => {
        const row = elNode('div', { className: 'wbs-row-gap', style: 'flex-wrap:wrap;' }, [
          elNode('input', {
            className: 'wbs-input',
            style: 'flex:1;min-width:130px;',
            value: op.name || '',
            onInput: (e) => {
              op.name = e.target.value;
              commit();
            },
          }),
          ...d.criteria.map((c) =>
            elNode('input', {
              type: 'number',
              className: 'wbs-input',
              style: 'width:58px;',
              min: '0',
              max: '10',
              title: c.name,
              value: String(op.scores?.[c.id] ?? 5),
              onInput: (e) => {
                if (!op.scores) op.scores = {};
                op.scores[c.id] = Math.max(0, Math.min(10, Number(e.target.value) || 0));
                commit();
              },
            })
          ),
          elNode('span', {
            className: 'wbs-prop-value',
            text: `${computeOpportunityWeightedScore(d.criteria, op.scores)}/10`,
          }),
          elNode('button', {
            type: 'button',
            className: 'wbs-btn wbs-btn-sm wbs-btn-danger',
            text: '×',
            onClick: () => {
              d.opportunities.splice(idx, 1);
              commit();
              renderScoreEditor();
            },
          }),
        ]);
        body.appendChild(row);
      });
      body.appendChild(
        elNode('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
          text: '+ Add opportunity',
          onClick: () => {
            const scores = {};
            for (const c of d.criteria) scores[c.id] = 6;
            d.opportunities.push({ id: generateId('op'), name: 'New Idea', stage: 'Discovery', scores });
            commit();
            renderScoreEditor();
          },
        })
      );
    };
    renderScoreEditor();
  } else if (st === 'idea-incubator') {
    const renderInc = () => {
      body.innerHTML = '';
      d.items = Array.isArray(d.items) ? d.items : [];
      const stages = d.stages || ['Discovery', 'Validation', 'Pilot', 'Scale'];
      d.items.forEach((it, idx) => {
        body.appendChild(
          elNode('div', { className: 'wbs-row-gap' }, [
            elNode('input', {
              className: 'wbs-input',
              style: 'flex:1;',
              value: it.title || '',
              onInput: (e) => {
                it.title = e.target.value;
                commit();
              },
            }),
            elNode(
              'select',
              {
                className: 'wbs-select',
                onChange: (e) => {
                  it.stage = e.target.value;
                  commit();
                },
              },
              stages.map((sg) => elNode('option', { value: sg, text: sg, selected: it.stage === sg }))
            ),
            elNode('button', {
              type: 'button',
              className: 'wbs-btn wbs-btn-sm wbs-btn-danger',
              text: '×',
              onClick: () => {
                d.items.splice(idx, 1);
                commit();
                renderInc();
              },
            }),
          ])
        );
      });
      body.appendChild(
        elNode('button', {
          type: 'button',
          className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
          text: '+ Add idea',
          onClick: () => {
            d.items.push({ id: generateId('idb'), title: 'New Business Idea', stage: 'Discovery', owner: '', score: 70 });
            commit();
            renderInc();
          },
        })
      );
    };
    renderInc();
  }

  return {
    getDraft: () => structuredCloneSafe(draft),
    isDirty: () => dirty,
  };
}
