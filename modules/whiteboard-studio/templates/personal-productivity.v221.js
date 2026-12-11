/**
 * Category: Personal Productivity (15 distinct templates)
 */

export const CATEGORY_ID = 'personal-productivity';

export const TEMPLATES = [
  {
    id: 'pp-weekly-planner',
    category: CATEGORY_ID,
    subcategory: 'Planning',
    featured: true,
    name: { en: 'Weekly Focus & Time-Block Planner', sv: 'Veckoplanering & tidsblockering' },
    description: {
      en: 'Plan your top 3 weekly outcomes alongside focused daily blocks from Monday through Friday.',
      sv: 'Planera veckans tre viktigaste mål tillsammans med dagliga fokusblock måndag–fredag.',
    },
    tags: ['weekly planner', 'time blocking', 'productivity', 'focus'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Top 3 Weekly Outcomes', items: ['Outcome 1 (Must finish)', 'Outcome 2', 'Outcome 3'], color: 'blue' },
        { title: 'Mon – Tue', items: ['Deep work block 09–11', 'Admin & reviews'], color: 'emerald' },
        { title: 'Wed – Thu', items: ['Creative build block', '1:1 syncs'], color: 'violet' },
        { title: 'Fri Review & Reset', items: ['Clear inbox', 'Preview next week'], color: 'amber' },
      ],
    },
  },
  {
    id: 'pp-personal-kanban',
    category: CATEGORY_ID,
    subcategory: 'Task Management',
    featured: true,
    name: { en: 'Personal Kanban (Limit WIP = 2)', sv: 'Personlig Kanban-tavla' },
    description: {
      en: 'Keep calm personal momentum across Inbox, This Week, Doing Now (max 2), Waiting, and Done.',
      sv: 'Håll fokus med Inkorg, Denna vecka, Pågår nu (max 2), Väntar på svar och Klart.',
    },
    tags: ['personal kanban', 'gtd', 'tasks', 'wip'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Inbox / Capture', items: ['Idea to explore', 'Errand to schedule'], color: 'neutral' },
        { title: 'This Week', items: ['Finish draft', 'Book appointment'], color: 'blue' },
        { title: 'Doing Now (Max 2)', items: ['Primary focus task'], color: 'amber' },
        { title: 'Done', items: ['Completed win!'], color: 'emerald' },
      ],
    },
  },
  {
    id: 'pp-quarterly-life-goals',
    category: CATEGORY_ID,
    subcategory: 'Goals',
    name: { en: 'Quarterly Personal Goals & Habits', sv: 'Kvartalsmål & vanor' },
    description: {
      en: 'Balance 90-day goals across Career/Craft, Health/Energy, Relationships, and Personal Projects.',
      sv: 'Balansera 90-dagarsmål inom arbete, hälsa, relationer och personliga projekt.',
    },
    tags: ['goals', '90 day', 'habits', 'life planning'],
    layout: 'split',
    config: {
      sections: [
        { title: 'Career & Craft', note: 'One meaningful skill or milestone to ship', color: 'blue' },
        { title: 'Health & Energy', note: 'Sleep rhythm, movement 3x/wk, outdoor walks', color: 'emerald' },
        { title: 'Family & Friends', note: 'Intentional quality time & trips', color: 'rose' },
        { title: 'Personal Curiosity', note: 'Books to read, creative hobby projects', color: 'violet' },
      ],
    },
  },
  {
    id: 'pp-daily-priority-sheet',
    category: CATEGORY_ID,
    subcategory: 'Daily',
    name: { en: 'Daily Top 3 & Energy Plan', sv: 'Dagens topp 3 & energiplan' },
    description: {
      en: 'Focus each day on one Highlight task, two supporting tasks, scheduled breaks, and evening reflection.',
      sv: 'Fokusera dagen på en huvuduppgift, två stöduppgifter, pauser och kvällsreflektion.',
    },
    tags: ['daily', 'focus', 'highlight', 'todo'],
    layout: 'split',
    config: {
      sections: [
        { title: "Today's #1 Highlight", note: 'If only one thing gets done today, make it this', color: 'amber' },
        { title: 'Secondary Priorities (2)', note: '1. ...\n2. ...', color: 'blue' },
        { title: 'Quick Wins (< 15 min)', note: 'Batch emails, replies, logistics', color: 'cyan' },
        { title: 'End-of-Day Shutdown', note: 'What went well? First step tomorrow morning', color: 'emerald' },
      ],
    },
  },
  {
    id: 'pp-habit-tracker-matrix',
    category: CATEGORY_ID,
    subcategory: 'Habits',
    name: { en: 'Habit System & Cue-Routine Matrix', sv: 'Vanebyggare & rutinmatris' },
    description: {
      en: 'Design durable habits using Cue, Tiny 2-Minute Version, Friction Remover, and Weekly Target.',
      sv: 'Bygg hållbara vanor med trigger, 2-minutersversion, friktionsborttagning och veckomål.',
    },
    tags: ['habits', 'atomic habits', 'routine', 'tracker'],
    layout: 'table',
    config: {
      headers: ['Habit', 'Daily Cue', '2-Min Minimum', 'Weekly Goal'],
      rows: [
        ['Morning Walk', 'Right after coffee', 'Put on shoes & step out', '5 / 7 days'],
        ['Deep Focus Block', '09:00 phone on silent', 'Open single board only', '5 / 7 days'],
        ['Reading', 'Before sleep', 'Read 5 pages', '6 / 7 days'],
        ['Weekly Review', 'Friday 15:30', 'Archive completed tasks', '1 / week'],
      ],
    },
  },
  {
    id: 'pp-annual-review-compass',
    category: CATEGORY_ID,
    subcategory: 'Reflection',
    name: { en: 'Annual Reflection & Next Year Compass', sv: 'Årsreflektion & kompass för nästa år' },
    description: {
      en: 'Close out the year by capturing peak moments, tough lessons, what to leave behind, and next year’s theme.',
      sv: 'Summera året med höjdpunkter, lärdomar, vad du lämnar bakom dig och nästa års tema.',
    },
    tags: ['annual review', 'year compass', 'reflection', 'planning'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Highlights & Gratitude', items: ['Top 3 proudest moments', 'People who helped most'], color: 'emerald' },
        { title: 'Challenges & Lessons', items: ['What stretched me?', 'Key wisdom gained'], color: 'amber' },
        { title: 'Let Go / Stop', items: ['Commitments draining energy'], color: 'rose' },
        { title: 'Next Year Theme & Bets', items: ['One guiding word', 'Top 3 bold goals'], color: 'blue' },
      ],
    },
  },
  {
    id: 'pp-home-renovation-planner',
    category: CATEGORY_ID,
    subcategory: 'Home & Life',
    name: { en: 'Home Project & Renovation Board', sv: 'Hem- och renoveringsplanering' },
    description: {
      en: 'Organize room ideas, contractor quotes, material shopping list, budget, and timeline.',
      sv: 'Samla idéer, offerter, inköpslista, budget och tidplan för hemmaprojekt.',
    },
    tags: ['home', 'renovation', 'personal project', 'budget'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Scope & Inspiration', items: ['Measurements & colors', 'Drop reference photos'], color: 'blue' },
        { title: 'Materials & Quotes', items: ['Compare 3 suppliers', 'Lead times'], color: 'amber' },
        { title: 'Schedule', items: ['Prep → Install → Finish'], color: 'violet' },
        { title: 'Budget Check', items: ['Planned vs. actual spend'], color: 'emerald' },
      ],
    },
  },
  {
    id: 'pp-travel-trip-itinerary',
    category: CATEGORY_ID,
    subcategory: 'Travel',
    name: { en: 'Trip & Travel Itinerary Board', sv: 'Reseplanering & resschema' },
    description: {
      en: 'Plan transport, accommodations, day-by-day highlights, restaurants, and packing checklist.',
      sv: 'Planera transporter, boenden, dagsprogram, restauranger och packlista.',
    },
    tags: ['travel', 'itinerary', 'vacation', 'trip'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Bookings & Logistics', items: ['Flights / Trains', 'Hotel check-in codes'], color: 'blue' },
        { title: 'Days 1–3 Highlights', items: ['Must-see landmarks', 'Neighborhood walks'], color: 'emerald' },
        { title: 'Food & Cafes', items: ['Saved spots & bookings'], color: 'amber' },
        { title: 'Packing Checklist', items: ['Passport, chargers, layers'], color: 'violet' },
      ],
    },
  },
  {
    id: 'pp-personal-finance-map',
    category: CATEGORY_ID,
    subcategory: 'Finance',
    name: { en: 'Personal Cashflow & Savings Map', sv: 'Privatekonomi & sparmål' },
    description: {
      en: 'Visualize monthly income allocation across Essentials, Emergency Fund, Long-Term Investing, and Joy.',
      sv: 'Visualisera månadens fördelning mellan fasta kostnader, buffert, sparande och nöjen.',
    },
    tags: ['finance', 'budget', 'savings', 'personal'],
    layout: 'tree',
    config: {
      root: 'Monthly Net Income (100%)',
      palette: 'emerald',
      children: [
        { title: 'Essentials (50%)', leaves: ['Housing & utilities', 'Groceries & transit'], color: 'blue' },
        { title: 'Savings & Investing (25%)', leaves: ['Emergency buffer', 'Index funds & goals'], color: 'emerald' },
        { title: 'Flexible & Joy (25%)', leaves: ['Dining & travel', 'Hobbies & gifts'], color: 'amber' },
      ],
    },
  },
  {
    id: 'pp-career-growth-map',
    category: CATEGORY_ID,
    subcategory: 'Career',
    name: { en: 'Career Development & Promotion Map', sv: 'Karriär- och utvecklingsplan' },
    description: {
      en: 'Map target role competencies, brag-doc achievements, mentors, and skill-building projects.',
      sv: 'Kartlägg kompetenskrav för nästa steg, prestationer, mentorer och utvecklingsprojekt.',
    },
    tags: ['career', 'growth', 'brag doc', 'mentorship'],
    layout: 'split',
    config: {
      sections: [
        { title: 'Target Next Role (12–18 mo)', note: 'Scope, impact, and key expectations', color: 'blue' },
        { title: 'Accomplishments Log (Brag Doc)', note: 'Quantified wins shipped this quarter', color: 'emerald' },
        { title: 'Skill Gaps to Close', note: 'System design · Executive storytelling', color: 'amber' },
        { title: 'Mentors & Sponsors', note: 'Monthly feedback check-ins', color: 'violet' },
      ],
    },
  },
  {
    id: 'pp-decision-journal',
    category: CATEGORY_ID,
    subcategory: 'Thinking',
    name: { en: 'Personal Decision Journal', sv: 'Beslutsdagbok' },
    description: {
      en: 'Record major life or career choices, expected outcomes, biases checked, and a 6-month review date.',
      sv: 'Dokumentera viktiga beslut, förväntade utfall, kontroll av tankefällor och uppföljningsdatum.',
    },
    tags: ['decision journal', 'clarity', 'thinking', 'reflection'],
    layout: 'split',
    config: {
      sections: [
        { title: 'The Decision & Options', note: 'What am I deciding and what are the real alternatives?', color: 'blue' },
        { title: 'Expected Outcome (6 Months)', note: 'Best case, base case, and reversible downside', color: 'emerald' },
        { title: 'Pre-Mortem & Bias Check', note: 'Am I acting from fear, urgency, or long-term fit?', color: 'amber' },
        { title: '6-Month Calibration Review', note: 'What actually happened? What did I learn?', color: 'violet' },
      ],
    },
  },
  {
    id: 'pp-energy-audit',
    category: CATEGORY_ID,
    subcategory: 'Wellbeing',
    name: { en: 'Weekly Energy & Attention Audit', sv: 'Energi- och fokusrevision' },
    description: {
      en: 'Sort weekly activities by Energy Gained vs. Energy Drained to redesign a sustainable week.',
      sv: 'Sortera veckans aktiviteter efter vad som ger energi respektive tar energi.',
    },
    tags: ['energy audit', 'burnout prevention', 'focus', 'wellbeing'],
    layout: 'matrix2x2',
    config: {
      xAxis: 'Value Created  (Low → High)',
      yAxis: 'Personal\nEnergy',
      quadrants: [
        { title: 'Zone of Genius', hint: 'High energy + High value — Double down', notes: ['Deep creative building'], color: 'emerald' },
        { title: 'Joyful Recharge', hint: 'High energy + Personal rest', notes: ['Walks, reading, cooking'], color: 'blue' },
        { title: 'Automate / Batch', hint: 'Draining + Necessary value', notes: ['Status reporting, bills'], color: 'amber' },
        { title: 'Eliminate / Say No', hint: 'Draining + Low value', notes: ['Unfocused meetings'], color: 'rose' },
      ],
    },
  },
  {
    id: 'pp-reading-media-queue',
    category: CATEGORY_ID,
    subcategory: 'Knowledge',
    name: { en: 'Reading & Learning Queue', sv: 'Läs- och kunskapslista' },
    description: {
      en: 'Curate books, papers, and courses across Up Next, Currently Reading, Key Takeaways, and Favorites.',
      sv: 'Organisera böcker, artiklar och kurser i Nästa, Läser nu, Insikter och Favoriter.',
    },
    tags: ['reading list', 'books', 'learning', 'queue'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Up Next', items: ['Designing Data-Intensive Apps', 'Shape Up'], color: 'blue' },
        { title: 'Currently Reading', items: ['The Design of Everyday Things'], color: 'amber' },
        { title: 'Finished + Takeaways', items: ['Key notes linked to boards'], color: 'emerald' },
      ],
    },
  },
  {
    id: 'pp-side-project-canvas',
    category: CATEGORY_ID,
    subcategory: 'Maker',
    name: { en: 'Weekend Side Project Canvas', sv: 'Sidoprojekt-canvas' },
    description: {
      en: 'Scope an indie side project tightly so you actually ship v1 in a single weekend.',
      sv: 'Avgränsa ett eget sidoprojekt så att version 1 faktiskt blir färdig på en helg.',
    },
    tags: ['side project', 'indie', 'maker', 'shipping'],
    layout: 'split',
    config: {
      sections: [
        { title: 'One-Sentence Pitch', note: 'Tiny focused utility that solves one real itch', color: 'blue' },
        { title: 'Core Weekend MVP (3 Items Max)', note: '1. Core action\n2. Clean UI\n3. Save/Export', color: 'emerald' },
        { title: 'Explicitly Cut From v1', note: 'Accounts, settings bloat, mobile app', color: 'rose' },
        { title: 'Share & Learn', note: 'Show 5 friends & gather honest reactions', color: 'amber' },
      ],
    },
  },
  {
    id: 'pp-gtd-inbox-flow',
    category: CATEGORY_ID,
    subcategory: 'Task Management',
    name: { en: 'GTD Inbox Processing Flowchart', sv: 'GTD-flödesschema för inkorg' },
    description: {
      en: 'Process open loops cleanly using the 2-minute rule, Next Actions, Waiting For, and Someday/Maybe.',
      sv: 'Bearbeta inkommande uppgifter med 2-minutersregeln, nästa steg, väntar på och kanske sen.',
    },
    tags: ['gtd', 'inbox zero', 'workflow', 'productivity'],
    layout: 'flowchart',
    config: {
      steps: [
        { label: 'Capture Item\nin Inbox', shape: 'ellipse', color: 'blue' },
        { label: 'Is It\nActionable?', shape: 'diamond', branch: 'Trash, Reference, or Someday', color: 'amber' },
        { label: 'Takes Less\nThan 2 Min?', shape: 'diamond', branch: 'Do It Right Now!', color: 'emerald' },
        { label: 'Delegate or\nSchedule Next', shape: 'rect', color: 'violet' },
        { label: 'Clear Mind', shape: 'ellipse', color: 'emerald' },
      ],
    },
  },
];
