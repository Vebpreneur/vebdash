/**
 * Category: Education and Learning (15 distinct templates)
 */

export const CATEGORY_ID = 'education-learning';

export const TEMPLATES = [
  {
    id: 'ed-study-planner-weekly',
    category: CATEGORY_ID,
    subcategory: 'Study Planning',
    featured: true,
    name: { en: 'Weekly Study & Exam Planner', sv: 'Veckovis studie- och tentaplannering' },
    description: {
      en: 'Schedule subjects, active recall sessions, spaced repetition reviews, and exam countdown milestones.',
      sv: 'Schemalägg ämnen, aktiv återkallning, repetition och milstolpar inför tentamen.',
    },
    tags: ['study plan', 'exam', 'students', 'weekly'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Monday – Tuesday', items: ['Lecture notes synthesis', 'Practice problem set A'], color: 'blue' },
        { title: 'Wednesday – Thursday', items: ['Active recall flashcards', 'Group study discussion'], color: 'emerald' },
        { title: 'Friday', items: ['Timed mock quiz', 'Review weak concepts'], color: 'amber' },
        { title: 'Weekend Rest & Review', items: ['Light 30-min summary', 'Plan next week'], color: 'violet' },
      ],
    },
  },
  {
    id: 'ed-knowledge-map',
    category: CATEGORY_ID,
    subcategory: 'Knowledge Mapping',
    featured: true,
    name: { en: 'Subject Knowledge & Concept Map', sv: 'Kunskapskarta för kursämne' },
    description: {
      en: 'Connect foundational principles, formulas, examples, and open questions across a complex subject.',
      sv: 'Koppla grundprinciper, formler, exempel och öppna frågor inom ett studieämne.',
    },
    tags: ['knowledge map', 'learning', 'concepts', 'revision'],
    layout: 'mindmap',
    config: {
      center: 'Course Subject /\nCore Theme',
      palette: 'violet',
      branches: [
        { title: 'Core Definitions', children: ['Key Term 1', 'Key Term 2'], color: 'blue' },
        { title: 'Models & Formulas', children: ['Primary Framework', 'Edge Cases'], color: 'emerald' },
        { title: 'Real Examples', children: ['Case Study A', 'Counterexample'], color: 'amber' },
        { title: 'Exam Questions', children: ['Likely Essay Prompt', 'Clarify with Teacher'], color: 'rose' },
      ],
    },
  },
  {
    id: 'ed-cornell-notes-canvas',
    category: CATEGORY_ID,
    subcategory: 'Note Taking',
    name: { en: 'Cornell Visual Notes Board', sv: 'Cornell-anteckningar (Visuell tavla)' },
    description: {
      en: 'Structured note-taking canvas with Cue Questions on the left, Detailed Notes on the right, and Summary below.',
      sv: 'Strukturerad anteckningstavla med nyckelfrågor till vänster, anteckningar till höger och sammanfattning.',
    },
    tags: ['cornell notes', 'lectures', 'study', 'notes'],
    layout: 'canvasGrid',
    config: {
      cells: [
        { col: 0, row: 0, rowSpan: 2, title: 'Cues & Key Questions', hint: 'Test yourself later', note: 'What causes X?\nHow does A differ from B?', color: 'amber' },
        { col: 1, row: 0, colSpan: 3, rowSpan: 2, title: 'Main Lecture / Reading Notes', hint: 'Diagrams, bullet points, definitions', note: 'Capture primary arguments, sketches, and key evidence here.', color: 'blue' },
        { col: 0, row: 2, colSpan: 4, title: 'Bottom Summary (In Your Own Words)', hint: '2–3 sentence synthesis', note: 'Distill the single most important takeaway from this session.', color: 'emerald' },
      ],
    },
  },
  {
    id: 'ed-lesson-plan-canvas',
    category: CATEGORY_ID,
    subcategory: 'Teaching',
    name: { en: 'Interactive Lesson Plan Canvas', sv: 'Lektionsplanering' },
    description: {
      en: 'Design learning objectives, warm-up hook, guided instruction, group activity, and exit ticket check.',
      sv: 'Planera lärandemål, uppstart, genomgång, gruppövning och avslutande utvärdering.',
    },
    tags: ['lesson plan', 'teaching', 'curriculum', 'classroom'],
    layout: 'columns',
    config: {
      cardStyle: 'rect',
      columns: [
        { title: 'Learning Objectives', items: ['Students can explain...', 'Students can build...'], color: 'blue' },
        { title: 'Warm-Up & Instruction', items: ['5m Hook question', '15m Visual walkthrough'], color: 'cyan' },
        { title: 'Hands-On Activity', items: ['20m Pair workshop', 'Peer review sticky notes'], color: 'emerald' },
        { title: 'Assessment / Exit Ticket', items: ['3-minute reflection prompt'], color: 'amber' },
      ],
    },
  },
  {
    id: 'ed-course-curriculum-map',
    category: CATEGORY_ID,
    subcategory: 'Curriculum',
    name: { en: 'Course & Curriculum Roadmap', sv: 'Kurs- och läroplansöversikt' },
    description: {
      en: 'Sequence modules, readings, labs, assessments, and capstone projects across a semester.',
      sv: 'Planera kursmoduler, litteratur, laborationer, examinationer och slutprojekt över terminen.',
    },
    tags: ['curriculum', 'syllabus', 'semester', 'course'],
    layout: 'timeline',
    config: {
      phases: ['Module 1–2', 'Module 3–4', 'Module 5–6', 'Capstone'],
      lanes: ['Core Lectures', 'Workshops & Labs', 'Assessments'],
    },
  },
  {
    id: 'ed-feynman-technique',
    category: CATEGORY_ID,
    subcategory: 'Mastery',
    name: { en: 'Feynman Technique Mastery Board', sv: 'Feynman-tekniken för djupförståelse' },
    description: {
      en: 'Master hard topics by explaining simply, spotting gaps, revisiting source material, and refining analogies.',
      sv: 'Bemästra svåra ämnen genom att förklara enkelt, hitta kunskapsluckor och förfina analogier.',
    },
    tags: ['feynman', 'learning', 'mastery', 'study'],
    layout: 'flowchart',
    config: {
      steps: [
        { label: '1. Choose Target\nConcept', shape: 'ellipse', color: 'blue' },
        { label: '2. Explain Simply\n(No Jargon)', shape: 'rect', color: 'cyan' },
        { label: 'Found Gaps or\nConfusion?', shape: 'diamond', branch: 'Re-Read Source & Practice', color: 'amber' },
        { label: '3. Craft Memorable\nAnalogy', shape: 'rect', color: 'violet' },
        { label: 'Concept Mastered', shape: 'ellipse', color: 'emerald' },
      ],
    },
  },
  {
    id: 'ed-research-paper-outline',
    category: CATEGORY_ID,
    subcategory: 'Academic Writing',
    name: { en: 'Research Paper & Thesis Outline', sv: 'Disposition för uppsats & rapport' },
    description: {
      en: 'Organize thesis statement, literature review themes, methodology, findings, and discussion.',
      sv: 'Strukturera frågeställning, litteraturöversikt, metod, resultat och diskussion.',
    },
    tags: ['thesis', 'research paper', 'essay', 'academic'],
    layout: 'tree',
    config: {
      root: 'Research Question / Thesis Statement',
      palette: 'blue',
      children: [
        { title: '1. Literature Review', leaves: ['Foundational papers', 'Identified research gap'], color: 'cyan' },
        { title: '2. Methodology', leaves: ['Sample & setup', 'Analysis criteria'], color: 'violet' },
        { title: '3. Findings & Discussion', leaves: ['Key evidence', 'Limitations & future work'], color: 'emerald' },
      ],
    },
  },
  {
    id: 'ed-kwl-chart',
    category: CATEGORY_ID,
    subcategory: 'Classroom',
    name: { en: 'KWL Learning Chart (Know / Want / Learned)', sv: 'VÖL-schema (Vet / Önskar veta / Lärt)' },
    description: {
      en: 'Activate prior knowledge, capture curiosity questions, and summarize newly acquired understanding.',
      sv: 'Aktivera förkunskaper, fånga nyfikna frågor och sammanfatta nya kunskaper.',
    },
    tags: ['kwl', 'classroom', 'reflection', 'education'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'K — What We Already Know', items: ['Prior experience & facts'], color: 'blue' },
        { title: 'W — What We Want to Know', items: ['Open questions to explore'], color: 'amber' },
        { title: 'L — What We Learned', items: ['Key takeaways & evidence'], color: 'emerald' },
      ],
    },
  },
  {
    id: 'ed-spaced-repetition-plan',
    category: CATEGORY_ID,
    subcategory: 'Memory',
    name: { en: 'Spaced Repetition Review Schedule', sv: 'Repetitionschema (Spaced Repetition)' },
    description: {
      en: 'Plan Day 1, Day 3, Day 7, Day 21, and Day 45 review checkpoints for long-term retention.',
      sv: 'Planera repetitionstillfällen dag 1, 3, 7, 21 och 45 för långsiktig inlärning.',
    },
    tags: ['spaced repetition', 'memory', 'flashcards', 'study'],
    layout: 'table',
    config: {
      headers: ['Topic / Chapter', 'Day 1', 'Day 3', 'Day 7', 'Day 21 Confidence'],
      rows: [
        ['Chapter 1: Foundations', 'Done', 'Done', 'Done', 'High (95%)'],
        ['Chapter 2: Core Models', 'Done', 'Done', 'Scheduled', 'Medium (75%)'],
        ['Chapter 3: Applied Labs', 'Done', 'Scheduled', 'Pending', 'Low (40%)'],
      ],
    },
  },
  {
    id: 'ed-group-project-charter',
    category: CATEGORY_ID,
    subcategory: 'Students',
    name: { en: 'Student Group Project Charter', sv: 'Gruppkontrakt för studentprojekt' },
    description: {
      en: 'Align group members on roles, submission deadlines, communication channel, and quality expectations.',
      sv: 'Samsyn kring roller, deadlines, kommunikation och kvalitetsnivå i grupparbeten.',
    },
    tags: ['group project', 'students', 'charter', 'teamwork'],
    layout: 'split',
    config: {
      sections: [
        { title: 'Assignment Goal & Rubric', note: 'Target grade & mandatory requirements', color: 'blue' },
        { title: 'Roles & Sections', note: 'Member A: Research · Member B: Slides · Member C: Data', color: 'emerald' },
        { title: 'Internal Deadlines', note: 'Draft 72h early · Final proofread 24h early', color: 'amber' },
        { title: 'Check-In Cadence', note: 'Twice weekly 15-minute sync', color: 'violet' },
      ],
    },
  },
  {
    id: 'ed-book-synthesis-notes',
    category: CATEGORY_ID,
    subcategory: 'Reading',
    name: { en: 'Non-Fiction Book Summary Canvas', sv: 'Boksammanfattning & nyckelidéer' },
    description: {
      en: 'Capture core thesis, top 3 mental models, favorite quotes, and concrete habits to apply.',
      sv: 'Samla bokens huvudtes, tre viktigaste modeller, citat och konkreta vanor att testa.',
    },
    tags: ['book notes', 'reading', 'summary', 'knowledge'],
    layout: 'split',
    config: {
      sections: [
        { title: 'Book & Core Thesis', note: 'Title, Author, and 2-sentence main argument', color: 'blue' },
        { title: 'Top 3 Frameworks / Ideas', note: '1. ...\n2. ...\n3. ...', color: 'violet' },
        { title: 'Memorable Quotes', note: 'Page numbers & exact phrasing', color: 'amber' },
        { title: 'How I Will Apply This', note: 'One experiment to run this week', color: 'emerald' },
      ],
    },
  },
  {
    id: 'ed-debate-argument-map',
    category: CATEGORY_ID,
    subcategory: 'Critical Thinking',
    name: { en: 'Structured Debate & Argument Map', sv: 'Argumentationskarta' },
    description: {
      en: 'Map primary claim, supporting premises, counterarguments, rebuttals, and source citations.',
      sv: 'Kartlägg tes, stödjande argument, motargument, bemötanden och källor.',
    },
    tags: ['debate', 'critical thinking', 'logic', 'arguments'],
    layout: 'columns',
    config: {
      columns: [
        { title: 'Central Thesis', items: ['Clear falsifiable claim'], color: 'blue' },
        { title: 'Supporting Evidence', items: ['Empirical study A', 'Historical precedent B'], color: 'emerald' },
        { title: 'Counterarguments', items: ['Strongest steelman objection'], color: 'rose' },
        { title: 'Rebuttal & Nuance', items: ['Conditions where thesis holds'], color: 'amber' },
      ],
    },
  },
  {
    id: 'ed-skill-learning-roadmap',
    category: CATEGORY_ID,
    subcategory: 'Self-Learning',
    name: { en: '90-Day Skill Mastery Roadmap', sv: '90-dagars kompetensplan' },
    description: {
      en: 'Break a new skill into fundamentals, deliberate practice projects, feedback loops, and portfolio proof.',
      sv: 'Dela upp en ny färdighet i grunder, praktiska projekt, återkoppling och portföljbevis.',
    },
    tags: ['skill tree', 'self learning', '90 day', 'mastery'],
    layout: 'timeline',
    config: {
      phases: ['Days 1–30: Basics', 'Days 31–60: Build', 'Days 61–90: Polish'],
      lanes: ['Theory & Reading', 'Hands-On Projects', 'Feedback & Review'],
    },
  },
  {
    id: 'ed-lab-experiment-report',
    category: CATEGORY_ID,
    subcategory: 'Science',
    name: { en: 'Scientific Lab & Experiment Canvas', sv: 'Laborations- och experimentplan' },
    description: {
      en: 'Document hypothesis, control/independent variables, procedure, observations, and conclusion.',
      sv: 'Dokumentera hypotes, variabler, metod, observationer och slutsats.',
    },
    tags: ['science', 'lab', 'experiment', 'hypothesis'],
    layout: 'split',
    config: {
      sections: [
        { title: 'Question & Hypothesis', note: 'If [variable changes], then [measurable result]', color: 'blue' },
        { title: 'Variables & Materials', note: 'Independent, dependent, and controlled factors', color: 'cyan' },
        { title: 'Observations & Data', note: 'Trial 1, Trial 2, Trial 3 measurements', color: 'amber' },
        { title: 'Conclusion & Error Sources', note: 'Supported or refuted? Next test', color: 'emerald' },
      ],
    },
  },
  {
    id: 'ed-workshop-training-agenda',
    category: CATEGORY_ID,
    subcategory: 'Training',
    name: { en: 'Corporate Training Workshop Design', sv: 'Utbildningsworkshop — Upplägg' },
    description: {
      en: 'Structure half-day or full-day hands-on training with timing blocks, exercises, and takeaway kits.',
      sv: 'Planera en praktisk utbildningsdag med tidblock, övningar och material att ta med.',
    },
    tags: ['training', 'workshop', 'facilitation', 'learning'],
    layout: 'table',
    config: {
      headers: ['Time Block', 'Topic', 'Activity Format', 'Expected Outcome'],
      rows: [
        ['09:00–09:30', 'Foundations', 'Interactive intro', 'Shared vocabulary'],
        ['09:30–10:45', 'Core Exercise', 'Small group canvas', 'First working artifact'],
        ['11:00–12:00', 'Critique & Refine', 'Gallery walk', 'Improved solution'],
        ['12:00–12:30', 'Action Transfer', 'Individual commitment', '30-day application plan'],
      ],
    },
  },
];
