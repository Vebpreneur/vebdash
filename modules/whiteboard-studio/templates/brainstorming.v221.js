/**
 * Category: Brainstorming and Creativity (20 distinct templates)
 */

export const CATEGORY_ID = 'brainstorming';

export const TEMPLATES = [
  {
    id: 'br-design-thinking',
    category: CATEGORY_ID,
    subcategory: 'Innovation',
    featured: true,
    name: { en: 'Design Thinking Workshop', sv: 'Design Thinking-workshop' },
    description: {
      en: 'Five-stage human-centered process: Empathize, Define, Ideate, Prototype, and Test.',
      sv: 'Femstegsprocess för innovation: Empatisera, Definiera, Idégenerera, Prototypa och Testa.',
    },
    tags: ['design thinking', 'innovation', 'workshop', 'ideation'],
    layout: 'columns',
    config: {
      columns: [
        { title: '1. Empathize', items: ['Observe real workflows', 'Capture user quotes'], color: 'blue' },
        { title: '2. Define', items: ['Point-of-view statement', 'Core problem framing'], color: 'violet' },
        { title: '3. Ideate', items: ['Crazy 8s sketches', 'Wild ideas welcome'], color: 'amber' },
        { title: '4. Prototype', items: ['Clickable wireframe', 'Low-fidelity mockup'], color: 'cyan' },
        { title: '5. Test', items: ['5-user usability test', 'Iterate findings'], color: 'emerald' },
      ],
    },
  },
  {
    id: 'br-crazy-8s',
    category: CATEGORY_ID,
    subcategory: 'Sketching',
    featured: true,
    name: { en: 'Crazy 8s Ideation Grid', sv: 'Crazy 8s-skissrutnät' },
    description: {
      en: 'Rapid eight-minute sketching canvas with eight distinct panels to push past obvious first ideas.',
      sv: 'Snabbt åttaminuters skissrutnät med åtta fält för att generera varierade lösningsidéer.',
    },
    tags: ['crazy 8s', 'sketching', 'sprint', 'ideation'],
    layout: 'canvasGrid',
    config: {
      cells: [
        { col: 0, row: 0, title: 'Idea 1', hint: '1 min sketch', note: 'First instinct', color: 'blue' },
        { col: 1, row: 0, title: 'Idea 2', hint: '1 min sketch', note: 'Simpler variation', color: 'cyan' },
        { col: 2, row: 0, title: 'Idea 3', hint: '1 min sketch', note: 'Mobile-first angle', color: 'emerald' },
        { col: 3, row: 0, title: 'Idea 4', hint: '1 min sketch', note: 'Zero-click automation', color: 'amber' },
        { col: 0, row: 1, title: 'Idea 5', hint: '1 min sketch', note: 'Collaborative twist', color: 'violet' },
        { col: 1, row: 1, title: 'Idea 6', hint: '1 min sketch', note: 'Opposite assumption', color: 'rose' },
        { col: 2, row: 1, title: 'Idea 7', hint: '1 min sketch', note: 'Power-user shortcut', color: 'orange' },
        { col: 3, row: 1, title: 'Idea 8', hint: '1 min sketch', note: 'Best hybrid concept', color: 'emerald' },
      ],
    },
  },
  {
    id: 'br-how-might-we',
    category: CATEGORY_ID,
    subcategory: 'Framing',
    name: { en: 'How Might We (HMW) Framing', sv: 'Hur skulle vi kunna (HMW)' },
    description: {
      en: 'Reframe user pain points into open-ended opportunity questions and cluster top themes.',
      sv: 'Omformulera problem till öppna möjlighetsfrågor och gruppera de starkaste temana.',
    },
    tags: ['hmw', 'framing', 'workshop', 'sticky notes'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Observed Problems', items: ['Users lose boards in long lists', 'Starting from blank feels slow'], color: 'rose' },
        { title: 'HMW Questions', items: ['HMW make finding any board instant?', 'HMW give every team a head start?'], color: 'amber' },
        { title: 'Clustered Themes', items: ['Visual Hub & Thumbnails', 'Curated Template Gallery'], color: 'blue' },
        { title: 'Dot-Voted Winners', items: ['Top Pick: Hub + 250 Templates'], color: 'emerald' },
      ],
    },
  },
  {
    id: 'br-scamper-ideation',
    category: CATEGORY_ID,
    subcategory: 'Techniques',
    name: { en: 'SCAMPER Creative Prompt Board', sv: 'SCAMPER-idégenerering' },
    description: {
      en: 'Spark breakthroughs via Substitute, Combine, Adapt, Modify, Put to Another Use, Eliminate, and Reverse.',
      sv: 'Skapa nya idéer med Byt ut, Kombinera, Anpassa, Modifiera, Annan användning, Eliminera och Vänd.',
    },
    tags: ['scamper', 'creativity', 'lateral thinking'],
    layout: 'split',
    config: {
      sections: [
        { title: 'S — Substitute', note: 'What component or step can we swap?', color: 'blue' },
        { title: 'C — Combine', note: 'Which two workflows belong together?', color: 'emerald' },
        { title: 'A — Adapt', note: 'What works well in another industry?', color: 'cyan' },
        { title: 'M — Modify / Magnify', note: 'What if we 10x one key aspect?', color: 'violet' },
        { title: 'P / E — Put to Use & Eliminate', note: 'What complexity can we delete entirely?', color: 'amber' },
        { title: 'R — Reverse', note: 'What happens if we invert the flow?', color: 'rose' },
      ],
    },
  },
  {
    id: 'br-six-thinking-hats',
    category: CATEGORY_ID,
    subcategory: 'Facilitation',
    name: { en: 'Six Thinking Hats', sv: 'Sex tänkehattar' },
    description: {
      en: 'Examine a proposal from Facts, Feelings, Caution, Optimism, Creativity, and Process perspectives.',
      sv: 'Belys ett förslag utifrån fakta, känslor, risker, möjligheter, kreativitet och process.',
    },
    tags: ['six hats', 'de bono', 'facilitation', 'decision'],
    layout: 'split',
    config: {
      sections: [
        { title: 'White Hat — Facts & Data', note: 'Objective metrics and evidence', color: 'neutral' },
        { title: 'Red Hat — Intuition & Feelings', note: 'Gut reactions without justification', color: 'rose' },
        { title: 'Black Hat — Risks & Caution', note: 'What could go wrong?', color: 'orange' },
        { title: 'Yellow Hat — Benefits & Value', note: 'Best-case upside and strengths', color: 'amber' },
        { title: 'Green Hat — Fresh Alternatives', note: 'Creative variations and breakthroughs', color: 'emerald' },
        { title: 'Blue Hat — Process & Next Steps', note: 'Summary and decision owner', color: 'blue' },
      ],
    },
  },
  {
    id: 'br-affinity-diagram',
    category: CATEGORY_ID,
    subcategory: 'Synthesis',
    name: { en: 'Affinity Clustering Board', sv: 'Affinitetsdiagram' },
    description: {
      en: 'Group raw sticky notes into themed clusters to uncover hidden patterns after research or ideation.',
      sv: 'Gruppera råa anteckningar i tematiska kluster för att hitta mönster och insikter.',
    },
    tags: ['affinity', 'clustering', 'synthesis', 'sticky notes'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Raw Brain Dump', items: ['Quick idea A', 'User quote B', 'Edge case C'], color: 'neutral' },
        { title: 'Theme 1: Speed', items: ['Sub-second search', 'Keyboard first'], color: 'blue' },
        { title: 'Theme 2: Organization', items: ['Project folders', 'Pinned favorites'], color: 'emerald' },
        { title: 'Theme 3: Reuse', items: ['Personal templates', 'Saved UI kits'], color: 'violet' },
      ],
    },
  },
  {
    id: 'br-reverse-brainstorming',
    category: CATEGORY_ID,
    subcategory: 'Techniques',
    name: { en: 'Reverse Brainstorming', sv: 'Omvänd brainstorming' },
    description: {
      en: 'Ask how to cause the worst possible outcome, then flip every anti-pattern into a concrete solution.',
      sv: 'Lista hur man skapar sämsta möjliga resultat och vänd sedan varje punkt till en lösning.',
    },
    tags: ['reverse', 'brainstorming', 'problem solving'],
    layout: 'columns',
    config: {
      columns: [
        { title: '1. How Could We Ruin This?', items: ['Hide core buttons', 'Lose unsaved edits', 'Slow canvas lag'], color: 'rose' },
        { title: '2. Why Does That Happen?', items: ['Too many nested menus', 'Missing autosave flush'], color: 'amber' },
        { title: '3. Flip Into Solutions', items: ['Minimal floating bar', 'Instant autosave + snapshots', '60fps Path2D culling'], color: 'emerald' },
      ],
    },
  },
  {
    id: 'br-lotus-blossom',
    category: CATEGORY_ID,
    subcategory: 'Expansion',
    name: { en: 'Lotus Blossom Idea Matrix', sv: 'Lotusblomma — Idématris' },
    description: {
      en: 'Expand one central theme into eight surrounding pillars and branch each pillar into concrete concepts.',
      sv: 'Utveckla ett centralt tema till åtta omgivande pelare och förgrena till konkreta idéer.',
    },
    tags: ['lotus blossom', 'ideation', 'matrix', 'creativity'],
    layout: 'canvasGrid',
    config: {
      cells: [
        { col: 0, row: 0, title: '1. Onboarding', note: 'Interactive starter board', color: 'blue' },
        { col: 1, row: 0, title: '2. Templates', note: 'Role-curated packs', color: 'cyan' },
        { col: 2, row: 0, title: '3. Shortcuts', note: 'Command palette Ctrl+K', color: 'emerald' },
        { col: 0, row: 1, title: '4. Visual Craft', note: 'Geist UI + dark mode', color: 'violet' },
        { col: 1, row: 1, title: 'CENTRAL THEME', note: 'Effortless Visual Thinking', color: 'amber' },
        { col: 2, row: 1, title: '5. Reuse', note: 'Drag-and-drop assets', color: 'rose' },
        { col: 0, row: 2, title: '6. Safety', note: 'Trash & version snapshots', color: 'orange' },
        { col: 1, row: 2, title: '7. Speed', note: 'Viewport culling', color: 'blue' },
        { col: 2, row: 2, title: '8. Sharing', note: 'HiDPI PNG, SVG & JSON', color: 'emerald' },
      ],
    },
  },
  {
    id: 'br-icebreaker-warmup',
    category: CATEGORY_ID,
    subcategory: 'Facilitation',
    name: { en: 'Team Workshop Icebreaker', sv: 'Workshop-uppvärmning (Icebreaker)' },
    description: {
      en: 'Warm up remote or hybrid workshops with quick visual check-ins before diving into problem solving.',
      sv: 'Värm upp gruppen med enkla visuella incheckningar innan workshopen drar igång.',
    },
    tags: ['icebreaker', 'warmup', 'team', 'facilitation'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Energy Check (1–5)', items: ['Alex: 4/5 ready!', 'Sara: 5/5 caffeinated'], color: 'amber' },
        { title: 'One Recent Win', items: ['Shipped clean design system'], color: 'emerald' },
        { title: 'Hopeful Outcome Today', items: ['Leave with clear Q3 priorities'], color: 'blue' },
      ],
    },
  },
  {
    id: 'br-storyboard-6frame',
    category: CATEGORY_ID,
    subcategory: 'Storytelling',
    name: { en: '6-Frame Concept Storyboard', sv: 'Storyboard (6 bildrutor)' },
    description: {
      en: 'Illustrate a user scenario step-by-step across six visual frames with captions below each scene.',
      sv: 'Skissa ett användarscenario steg för steg i sex bildrutor med beskrivande text.',
    },
    tags: ['storyboard', 'narrative', 'ux', 'concept'],
    layout: 'canvasGrid',
    config: {
      cells: [
        { col: 0, row: 0, title: 'Scene 1: Trigger', note: 'Team needs to align quickly', color: 'blue' },
        { col: 1, row: 0, title: 'Scene 2: Discovery', note: 'Opens Hub & picks template', color: 'cyan' },
        { col: 2, row: 0, title: 'Scene 3: Sketching', note: 'Adds stickies & arrows', color: 'emerald' },
        { col: 0, row: 1, title: 'Scene 4: Clustering', note: 'Groups themes into frames', color: 'violet' },
        { col: 1, row: 1, title: 'Scene 5: Presentation', note: 'Steps through frames live', color: 'amber' },
        { col: 2, row: 1, title: 'Scene 6: Outcome', note: 'Exports SVG & saves backup', color: 'emerald' },
      ],
    },
  },
  {
    id: 'br-moodboard-inspiration',
    category: CATEGORY_ID,
    subcategory: 'Visual Direction',
    name: { en: 'Creative Moodboard Canvas', sv: 'Kreativ moodboard' },
    description: {
      en: 'Curate color palettes, typography pairings, visual references, and brand tone keywords.',
      sv: 'Samla färgpaletter, typsnitt, visuella referenser och nyckelord för tonalitet.',
    },
    tags: ['moodboard', 'branding', 'visual', 'inspiration'],
    layout: 'split',
    config: {
      sections: [
        { title: 'Color Direction', note: 'Monochrome neutral chrome + vivid canvas accents', color: 'neutral' },
        { title: 'Typography & Rhythm', note: 'Crisp geometric headings + tabular mono data', color: 'blue' },
        { title: 'Visual Keywords', note: 'Precise · Calm · Tactile · Uncluttered', color: 'violet' },
        { title: 'Image Drop Zone', note: 'Drag reference images directly onto this zone', color: 'amber' },
      ],
    },
  },
  {
    id: 'br-brainwriting-635',
    category: CATEGORY_ID,
    subcategory: 'Techniques',
    name: { en: 'Brainwriting 6-3-5 Grid', sv: 'Brainwriting 6-3-5' },
    description: {
      en: 'Silent parallel ideation where each round builds constructively on the previous participant’s ideas.',
      sv: 'Tyst parallell idégenerering där varje omgång bygger vidare på föregående idéer.',
    },
    tags: ['brainwriting', 'silent', 'ideation', 'rounds'],
    layout: 'table',
    config: {
      headers: ['Round', 'Idea Column 1', 'Idea Column 2', 'Idea Column 3'],
      rows: [
        ['Round 1 (Seed)', 'Initial concept A', 'Initial concept B', 'Initial concept C'],
        ['Round 2 (Build)', 'Enhance A with...', 'Combine B with...', 'Simplify C by...'],
        ['Round 3 (Stretch)', 'What if A automated...', 'Enterprise twist on B', 'Mobile version of C'],
        ['Round 4 (Refine)', 'Concrete MVP step', 'Measurable test', 'Launch pitch'],
      ],
    },
  },
  {
    id: 'br-starbursting',
    category: CATEGORY_ID,
    subcategory: 'Questioning',
    name: { en: 'Starbursting (5W1H Questions)', sv: 'Starbursting (Frågestjärna)' },
    description: {
      en: 'Explore every angle of a new concept by generating Who, What, Where, When, Why, and How questions.',
      sv: 'Utforska en idé genom frågorna Vem, Vad, Var, När, Varför och Hur.',
    },
    tags: ['starbursting', '5w1h', 'questions', 'exploration'],
    layout: 'mindmap',
    config: {
      center: 'Core Idea / Topic',
      palette: 'amber',
      branches: [
        { title: 'WHO?', children: ['Primary user?', 'Key buyer?'], color: 'blue' },
        { title: 'WHAT?', children: ['Core job solved?', 'Key feature?'], color: 'emerald' },
        { title: 'WHY?', children: ['Why now?', 'Why switch?'], color: 'rose' },
        { title: 'WHERE & WHEN?', children: ['Context of use?', 'Frequency?'], color: 'violet' },
        { title: 'HOW?', children: ['Delivery model?', 'Success metric?'], color: 'cyan' },
      ],
    },
  },
  {
    id: 'br-rose-thorn-bud',
    category: CATEGORY_ID,
    subcategory: 'Reflection',
    name: { en: 'Rose, Thorn, Bud Reflection', sv: 'Ros, Tagg & Knopp' },
    description: {
      en: 'Quickly classify highlights (Rose), challenges (Thorn), and emerging opportunities (Bud).',
      sv: 'Sortera styrkor (Ros), utmaningar (Tagg) och framtida möjligheter (Knopp).',
    },
    tags: ['rose thorn bud', 'reflection', 'feedback'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Rose (Highlights)', items: ['Fast canvas interactions', 'Clean dark & light modes'], color: 'rose' },
        { title: 'Thorn (Pain Points)', items: ['Hard to find old boards', 'Need richer templates'], color: 'amber' },
        { title: 'Bud (Opportunities)', items: ['Reusable component kits', 'Frame presentation mode'], color: 'emerald' },
      ],
    },
  },
  {
    id: 'br-impact-effort-ideation',
    category: CATEGORY_ID,
    subcategory: 'Prioritization',
    name: { en: 'Idea Impact vs. Effort Matrix', sv: 'Effekt- och insatsmatris för idéer' },
    description: {
      en: 'Sort brainstormed concepts into Quick Wins, Major Projects, Fill-ins, and Thankless Tasks.',
      sv: 'Prioritera brainstormade idéer i Snabba vinster, Stora satsningar, Utfyllnad och Lågprioriterat.',
    },
    tags: ['impact effort', 'prioritization', 'ideation'],
    layout: 'matrix2x2',
    config: {
      xAxis: 'Implementation Effort  (Low → High)',
      yAxis: 'Expected\nImpact',
      quadrants: [
        { title: 'Quick Wins', hint: 'Do right away', notes: ['Command palette search', 'One-click duplicate'], color: 'emerald' },
        { title: 'Big Bets', hint: 'Plan & resource well', notes: ['Full Whiteboard Hub', '250+ Template Gallery'], color: 'blue' },
        { title: 'Nice Fill-ins', hint: 'Batch when spare time', notes: ['Custom workspace icons'], color: 'amber' },
        { title: 'Reconsider / Drop', hint: 'High cost, low reward', notes: ['Unneeded ornamental effects'], color: 'rose' },
      ],
    },
  },
  {
    id: 'br-worst-possible-idea',
    category: CATEGORY_ID,
    subcategory: 'Warmup',
    name: { en: 'Worst Possible Idea Workshop', sv: 'Sämsta tänkbara idé' },
    description: {
      en: 'Lower creative inhibition by inventing absurdly bad solutions, then extract surprising real insights.',
      sv: 'Släpp prestationskraven med medvetet dåliga idéer och hitta överraskande bra insikter.',
    },
    tags: ['worst idea', 'creativity', 'unblocking'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Absurdly Bad Ideas', items: ['Reset canvas every 5 mins', 'Require 12 clicks to draw'], color: 'rose' },
        { title: 'Hidden Truth Revealed', items: ['Fear of data loss is huge', 'Speed to first stroke wins'], color: 'amber' },
        { title: 'Actionable Great Idea', items: ['Instant autosave + 1-key tools'], color: 'emerald' },
      ],
    },
  },
  {
    id: 'br-lightning-decision-jam',
    category: CATEGORY_ID,
    subcategory: 'Facilitation',
    name: { en: 'Lightning Decision Jam (LDJ)', sv: 'Lightning Decision Jam (LDJ)' },
    description: {
      en: '45-minute structured problem-solving exercise from silent problem note-taking to actionable experiments.',
      sv: '45-minuters strukturerad problemlösning från tyst insamling till konkreta experiment.',
    },
    tags: ['ldj', 'workshop', 'decision', 'sprint'],
    layout: 'flowchart',
    config: {
      steps: [
        { label: '1. Note Problems\n(7 min)', shape: 'rect', color: 'rose' },
        { label: '2. Vote Top\nProblem (4 min)', shape: 'rect', color: 'amber' },
        { label: '3. Reframe as\nHMW (5 min)', shape: 'rect', color: 'blue' },
        { label: '4. Ideate & Map\nImpact/Effort', shape: 'rect', color: 'violet' },
        { label: '5. Actionable\nExperiments', shape: 'ellipse', color: 'emerald' },
      ],
    },
  },
  {
    id: 'br-concept-poster',
    category: CATEGORY_ID,
    subcategory: 'Pitching',
    name: { en: 'Concept Poster Pitch', sv: 'Konceptaffisch' },
    description: {
      en: 'Summarize a raw concept into a visual poster: Name, Big Idea, Sketch Area, Audience, and How It Works.',
      sv: 'Sammanfatta en idé på en visuell affisch med namn, huvudidé, skiss, målgrupp och funktion.',
    },
    tags: ['concept poster', 'pitch', 'design', 'summary'],
    layout: 'split',
    config: {
      sections: [
        { title: 'Concept Name & Tagline', note: 'Memorable 1-sentence hook', color: 'blue' },
        { title: 'Who It Helps', note: 'Specific user persona & moment', color: 'violet' },
        { title: 'Sketch / Visual Mockup Zone', note: 'Draw or drop wireframe here', color: 'amber' },
        { title: 'How We Test It Next Week', note: 'Smallest experiment to validate', color: 'emerald' },
      ],
    },
  },
  {
    id: 'br-naming-tagline-lab',
    category: CATEGORY_ID,
    subcategory: 'Branding',
    name: { en: 'Naming & Tagline Lab', sv: 'Namn- och sloganlabb' },
    description: {
      en: 'Generate descriptive, metaphorical, invented, and compound brand names with shortlist scoring.',
      sv: 'Ta fram beskrivande, metaforiska och sammansatta varumärkesnamn med urvalskriterier.',
    },
    tags: ['naming', 'tagline', 'copywriting', 'branding'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Descriptive Names', items: ['Whiteboard Studio', 'Visual Hub'], color: 'blue' },
        { title: 'Metaphorical', items: ['Canvas Foundry', 'Northstar Desk'], color: 'violet' },
        { title: 'Short Taglines', items: ['Think at 60fps', 'Your visual workspace'], color: 'amber' },
        { title: 'Final Shortlist', items: ['Top 3 + domain check'], color: 'emerald' },
      ],
    },
  },
  {
    id: 'br-creative-brief',
    category: CATEGORY_ID,
    subcategory: 'Campaigns',
    name: { en: 'Creative Brief Canvas', sv: 'Kreativ brief' },
    description: {
      en: 'Align designers, writers, and stakeholders on objective, audience, single-minded proposition, and deliverables.',
      sv: 'Samsyn kring mål, målgrupp, kärnbudskap, tonalitet och leverabler för kreativa projekt.',
    },
    tags: ['creative brief', 'design', 'agency', 'deliverables'],
    layout: 'split',
    config: {
      sections: [
        { title: 'Project Background', note: 'Why this campaign exists right now', color: 'blue' },
        { title: 'Target Audience Insight', note: 'What they believe today vs. desired shift', color: 'violet' },
        { title: 'Single-Minded Message', note: 'The one thing they should remember', color: 'emerald' },
        { title: 'Tone, Mandatory & Deliverables', note: 'Clean, confident · Landing + video + deck', color: 'amber' },
      ],
    },
  },
];
