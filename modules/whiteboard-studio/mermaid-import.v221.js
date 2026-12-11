/**
 * Whiteboard Studio 2.1.0 — Safe Mermaid Diagram Parser & Deterministic Layout Engine
 * Converts supported Mermaid diagrams into real editable Canvas 2D whiteboard objects.
 * Supported: Flowchart/Graph, Mindmap, Sequence Diagram, Org Chart, ER Diagram, Timeline.
 * Reports unsupported syntax lines clearly rather than generating broken output.
 */

import { generateId } from './store.v221.js';

export const MERMAID_EXAMPLES = Object.freeze([
  {
    id: 'flowchart',
    label: { en: 'Flowchart', sv: 'Flödesschema' },
    code: `flowchart TD
  A[Customer Discovery] --> B{Validated Pain?}
  B -->|Yes| C[Build MVP Pilot]
  B -->|No| D[Refine Hypothesis]
  C --> E((Launch Beta))
  D --> A`,
  },
  {
    id: 'mindmap',
    label: { en: 'Mindmap', sv: 'Tankekarta' },
    code: `mindmap
  root((Growth Strategy))
    Product
      Templates Library
      Smart Objects
    Distribution
      Partner Network
      Content SEO
    Retention
      Weekly Rituals
      Board Backlinks`,
  },
  {
    id: 'sequence',
    label: { en: 'Sequence Diagram', sv: 'Sekvensdiagram' },
    code: `sequenceDiagram
  participant User
  participant Workspace
  participant IndexedDB
  User->>Workspace: Open Board Tab
  Workspace->>IndexedDB: Load Saved Board
  IndexedDB-->>Workspace: Board JSON + Assets
  Workspace-->>User: Render Infinite Canvas`,
  },
  {
    id: 'orgchart',
    label: { en: 'Org Structure', sv: 'Organisationsschema' },
    code: `orgchart
  CEO[Chief Executive Officer] --> VP_Prod[VP Product]
  CEO --> VP_Eng[VP Engineering]
  CEO --> VP_GTM[VP Go-To-Market]
  VP_Prod --> Design[Design Lead]
  VP_Prod --> Research[Research Lead]
  VP_Eng --> Platform[Platform Team]
  VP_GTM --> Partnerships[Partnerships]`,
  },
  {
    id: 'er',
    label: { en: 'ER Diagram', sv: 'ER-diagram' },
    code: `erDiagram
  WORKSPACE ||--o{ PROJECT : contains
  PROJECT ||--o{ BOARD : organizes
  BOARD ||--o{ ELEMENT : renders
  BOARD }o--o{ BOARD : links_to`,
  },
  {
    id: 'timeline',
    label: { en: 'Timeline', sv: 'Tidslinje' },
    code: `timeline
  title Product Launch Roadmap
  section Discovery
    Q1 : Customer Interviews : Market Sizing
  section Build
    Q2 : Smart Objects : Document Blocks
  section Scale
    Q3 : Partner Pilots : Enterprise Launch`,
  },
]);

function makeBox(id, type, x, y, w, h, text, opts = {}) {
  return {
    id,
    type,
    x: Math.round(x),
    y: Math.round(y),
    width: Math.round(w),
    height: Math.round(h),
    rotation: 0,
    stroke: opts.stroke || '#171717',
    fill: opts.fill || '#ffffff',
    strokeWidth: opts.strokeWidth ?? 1.75,
    strokeStyle: opts.strokeStyle || 'solid',
    opacity: 1,
    cornerRadius: opts.radius ?? 10,
    text: String(text || ''),
    textColor: opts.textColor || '#171717',
    fontFamily: 'sans',
    fontSize: opts.fontSize || 13.5,
    fontWeight: opts.fontWeight || '600',
    fontStyle: 'normal',
    textAlign: opts.align || 'center',
    locked: false,
    groupId: null,
  };
}

function makeText(id, x, y, w, h, text, opts = {}) {
  return {
    id,
    type: 'text',
    x: Math.round(x),
    y: Math.round(y),
    width: Math.round(w),
    height: Math.round(h),
    rotation: 0,
    text: String(text || ''),
    textColor: opts.color || '#171717',
    fontFamily: opts.mono ? 'mono' : 'sans',
    fontSize: opts.size || 13,
    fontWeight: opts.weight || '600',
    fontStyle: 'normal',
    textAlign: opts.align || 'center',
    opacity: 1,
    locked: false,
    groupId: null,
  };
}

function makeArrow(x1, y1, x2, y2, opts = {}) {
  return {
    id: generateId('m_arr'),
    type: opts.lineOnly ? 'line' : 'arrow',
    x: Math.round(x1),
    y: Math.round(y1),
    x2: Math.round(x2),
    y2: Math.round(y2),
    rotation: 0,
    stroke: opts.stroke || '#52525b',
    strokeWidth: opts.strokeWidth ?? 1.75,
    strokeStyle: opts.dashed ? 'dashed' : 'solid',
    opacity: 1,
    arrowStart: Boolean(opts.arrowStart),
    arrowEnd: opts.lineOnly ? false : opts.arrowEnd !== false,
    startBinding: opts.startBinding || null,
    endBinding: opts.endBinding || null,
    locked: false,
    groupId: null,
  };
}

function makeFrame(x, y, w, h, title, stroke = '#d4d4d8') {
  return {
    id: generateId('m_frm'),
    type: 'frame',
    x: Math.round(x),
    y: Math.round(y),
    width: Math.round(w),
    height: Math.round(h),
    rotation: 0,
    title: String(title || 'Group'),
    stroke,
    fill: 'rgba(0,0,0,0.02)',
    strokeWidth: 1.5,
    opacity: 1,
    locked: false,
    groupId: null,
  };
}

function parseNodeToken(rawToken) {
  const tok = String(rawToken || '').trim();
  const patterns = [
    { re: /^([A-Za-z0-9_.-]+)\s*\(\((.+)\)\)$/, shape: 'ellipse' },
    { re: /^([A-Za-z0-9_.-]+)\s*\(\[(.+)\]\)$/, shape: 'rect', radius: 28 },
    { re: /^([A-Za-z0-9_.-]+)\s*\{(.+)\}$/, shape: 'diamond' },
    { re: /^([A-Za-z0-9_.-]+)\s*\((.+)\)$/, shape: 'rect', radius: 20 },
    { re: /^([A-Za-z0-9_.-]+)\s*\[(.+)\]$/, shape: 'rect', radius: 8 },
    { re: /^([A-Za-z0-9_.-]+)$/, shape: 'rect', radius: 8 },
  ];
  for (const p of patterns) {
    const m = tok.match(p.re);
    if (m) {
      const id = m[1];
      const label = (m[2] || m[1]).replace(/^["']|["']$/g, '').trim();
      return { key: id, label, shape: p.shape, radius: p.radius ?? 8 };
    }
  }
  return null;
}

function parseFlowchartOrOrg(lines, header, isOrg) {
  const dirMatch = header.match(/\b(TD|TB|LR|RL|BT)\b/i);
  const dir = isOrg ? 'TD' : (dirMatch ? dirMatch[1].toUpperCase() : 'TD');
  const horizontal = dir === 'LR' || dir === 'RL';
  const reversed = dir === 'RL' || dir === 'BT';

  const nodes = new Map();
  const edges = [];
  const subgraphs = [];
  let activeSubgraph = null;
  const warnings = [];

  const ensureNode = (parsed) => {
    if (!parsed) return null;
    if (!nodes.has(parsed.key)) {
      nodes.set(parsed.key, { ...parsed, subgraph: activeSubgraph?.title || null });
    } else {
      const existing = nodes.get(parsed.key);
      if (parsed.label !== parsed.key) existing.label = parsed.label;
      if (parsed.shape !== 'rect') existing.shape = parsed.shape;
      if (parsed.radius !== 8) existing.radius = parsed.radius;
    }
    if (activeSubgraph) activeSubgraph.keys.add(parsed.key);
    return nodes.get(parsed.key);
  };

  for (let i = 1; i < lines.length; i++) {
    const raw = lines[i].trim();
    if (!raw || raw.startsWith('%%')) continue;
    if (/^(classDef|style|linkStyle|click)\b/i.test(raw)) {
      warnings.push(`Line ${i + 1}: Styling directive "${raw.split(/\s+/)[0]}" ignored (edit styles on canvas).`);
      continue;
    }
    if (/^subgraph\b/i.test(raw)) {
      const title = raw.replace(/^subgraph\s+/i, '').replace(/^["']|["']$/g, '').trim() || 'Group';
      activeSubgraph = { title, keys: new Set() };
      subgraphs.push(activeSubgraph);
      continue;
    }
    if (raw === 'end') {
      activeSubgraph = null;
      continue;
    }

    // Match edge: left (-->, -.->, ==>, ---) optional |label| right
    const edgeRe = /^(.+?)\s*(-->|-.->|==>|---|--\|([^|]+)\|-->|--\s+([^->]+?)\s+-->)\s*(?:\|([^|]+)\|\s*)?(.+)$/;
    const em = raw.match(edgeRe);
    if (em) {
      const left = parseNodeToken(em[1]);
      const right = parseNodeToken(em[6]);
      if (!left || !right) {
        warnings.push(`Line ${i + 1}: Could not parse connection endpoints "${raw}".`);
        continue;
      }
      ensureNode(left);
      ensureNode(right);
      const op = em[2];
      const label = (em[3] || em[4] || em[5] || '').trim();
      edges.push({
        from: left.key,
        to: right.key,
        label,
        dashed: op.includes('-.'),
        lineOnly: op === '---',
        thick: op.includes('=='),
      });
      continue;
    }

    const solo = parseNodeToken(raw);
    if (solo) {
      ensureNode(solo);
    } else {
      warnings.push(`Line ${i + 1}: Unsupported syntax "${raw}".`);
    }
  }

  if (nodes.size === 0) {
    return { ok: false, diagramType: isOrg ? 'orgchart' : 'flowchart', elements: [], warnings, errors: ['No valid nodes found in diagram.'] };
  }

  // Deterministic topological level assignment
  const incoming = new Map();
  const outgoing = new Map();
  for (const k of nodes.keys()) {
    incoming.set(k, 0);
    outgoing.set(k, []);
  }
  for (const e of edges) {
    incoming.set(e.to, (incoming.get(e.to) || 0) + 1);
    outgoing.get(e.from)?.push(e.to);
  }

  const level = new Map();
  const queue = [];
  for (const [k, deg] of incoming.entries()) {
    if (deg === 0) {
      level.set(k, 0);
      queue.push(k);
    }
  }
  if (!queue.length) {
    const first = nodes.keys().next().value;
    level.set(first, 0);
    queue.push(first);
  }
  let guard = 0;
  while (queue.length && guard++ < nodes.size * 6) {
    const cur = queue.shift();
    const curLvl = level.get(cur) || 0;
    for (const nxt of outgoing.get(cur) || []) {
      const nextLvl = curLvl + 1;
      if (!level.has(nxt) || (level.get(nxt) < nextLvl && nextLvl <= nodes.size)) {
        level.set(nxt, nextLvl);
        queue.push(nxt);
      }
    }
  }
  for (const k of nodes.keys()) {
    if (!level.has(k)) level.set(k, 0);
  }

  const maxLvl = Math.max(0, ...level.values());
  const byLevel = new Map();
  for (const [k, l] of level.entries()) {
    const actualL = reversed ? maxLvl - l : l;
    if (!byLevel.has(actualL)) byLevel.set(actualL, []);
    byLevel.get(actualL).push(k);
  }

  const nodeElements = new Map();
  const elements = [];
  const palette = isOrg
    ? [
        { fill: '#171717', stroke: '#171717', text: '#ffffff' },
        { fill: '#eff6ff', stroke: '#2563eb', text: '#1d4ed8' },
        { fill: '#ffffff', stroke: '#52525b', text: '#171717' },
      ]
    : [
        { fill: '#ffffff', stroke: '#171717', text: '#171717' },
        { fill: '#eff6ff', stroke: '#2563eb', text: '#1d4ed8' },
        { fill: '#ecfdf5', stroke: '#059669', text: '#047857' },
      ];

  for (const [lvl, keys] of [...byLevel.entries()].sort((a, b) => a[0] - b[0])) {
    const count = keys.length;
    keys.forEach((k, idx) => {
      const n = nodes.get(k);
      const w = n.shape === 'diamond' ? 168 : n.shape === 'ellipse' ? 156 : Math.max(168, Math.min(240, n.label.length * 8.5 + 36));
      const h = n.shape === 'diamond' ? 98 : n.shape === 'ellipse' ? 80 : 66;
      const offset = (idx - (count - 1) / 2);
      const x = horizontal ? lvl * 280 : offset * 240 - w / 2 + 400;
      const y = horizontal ? offset * 130 - h / 2 + 240 : lvl * 145 + 40;
      const style = n.shape === 'diamond'
        ? { fill: '#eff6ff', stroke: '#2563eb', text: '#1d4ed8' }
        : n.shape === 'ellipse'
          ? { fill: '#ecfdf5', stroke: '#059669', text: '#047857' }
          : palette[Math.min(lvl, palette.length - 1)];

      const box = makeBox(generateId('m_node'), n.shape, x, y, w, h, n.label, {
        fill: style.fill,
        stroke: style.stroke,
        textColor: style.text,
        radius: n.radius,
      });
      nodeElements.set(k, box);
      elements.push(box);
    });
  }

  // Subgraph frames
  for (const sg of subgraphs) {
    const members = [...sg.keys].map((k) => nodeElements.get(k)).filter(Boolean);
    if (!members.length) continue;
    const minX = Math.min(...members.map((m) => m.x)) - 28;
    const minY = Math.min(...members.map((m) => m.y)) - 34;
    const maxX = Math.max(...members.map((m) => m.x + m.width)) + 28;
    const maxY = Math.max(...members.map((m) => m.y + m.height)) + 28;
    elements.unshift(makeFrame(minX, minY, maxX - minX, maxY - minY, sg.title));
  }

  // Edges with bindings
  for (const e of edges) {
    const a = nodeElements.get(e.from);
    const b = nodeElements.get(e.to);
    if (!a || !b) continue;
    const startAnchor = horizontal ? (reversed ? 'left' : 'right') : (reversed ? 'top' : 'bottom');
    const endAnchor = horizontal ? (reversed ? 'right' : 'left') : (reversed ? 'bottom' : 'top');
    const sx = startAnchor === 'right' ? a.x + a.width : startAnchor === 'left' ? a.x : a.x + a.width / 2;
    const sy = startAnchor === 'bottom' ? a.y + a.height : startAnchor === 'top' ? a.y : a.y + a.height / 2;
    const ex = endAnchor === 'right' ? b.x + b.width : endAnchor === 'left' ? b.x : b.x + b.width / 2;
    const ey = endAnchor === 'bottom' ? b.y + b.height : endAnchor === 'top' ? b.y : b.y + b.height / 2;

    elements.push(
      makeArrow(sx, sy, ex, ey, {
        dashed: e.dashed,
        lineOnly: e.lineOnly,
        strokeWidth: e.thick ? 3 : 1.75,
        startBinding: { elementId: a.id, anchor: startAnchor },
        endBinding: { elementId: b.id, anchor: endAnchor },
      })
    );
    if (e.label) {
      elements.push(makeText(generateId('m_lbl'), (sx + ex) / 2 - 45, (sy + ey) / 2 - 12, 90, 22, e.label, { size: 11.5, color: '#52525b' }));
    }
  }

  return { ok: true, diagramType: isOrg ? 'orgchart' : 'flowchart', elements, warnings, errors: [] };
}

function parseMindmap(lines) {
  const warnings = [];
  const items = [];
  for (let i = 1; i < lines.length; i++) {
    const raw = lines[i];
    if (!raw.trim() || raw.trim().startsWith('%%')) continue;
    const indent = raw.search(/\S/);
    let label = raw.trim()
      .replace(/^root\s*/i, '')
      .replace(/^\(\((.+)\)\)$/, '$1')
      .replace(/^\[(.+)\]$/, '$1')
      .replace(/^\((.+)\)$/, '$1')
      .trim();
    if (!label) continue;
    items.push({ indent, label, children: [] });
  }
  if (!items.length) {
    return { ok: false, diagramType: 'mindmap', elements: [], warnings, errors: ['Mindmap contains no nodes.'] };
  }

  // Build tree using indent stack
  const root = items[0];
  const stack = [root];
  for (let i = 1; i < items.length; i++) {
    const item = items[i];
    while (stack.length > 1 && stack[stack.length - 1].indent >= item.indent) {
      stack.pop();
    }
    stack[stack.length - 1].children.push(item);
    stack.push(item);
  }

  const branchColors = [
    { stroke: '#2563eb', fill: '#eff6ff', text: '#1d4ed8' },
    { stroke: '#059669', fill: '#ecfdf5', text: '#047857' },
    { stroke: '#7c3aed', fill: '#f5f3ff', text: '#6d28d9' },
    { stroke: '#d97706', fill: '#fffbeb', text: '#b45309' },
    { stroke: '#0891b2', fill: '#ecfeff', text: '#0e7490' },
  ];

  const elements = [];
  const rootBox = makeBox(generateId('mm_root'), 'ellipse', 420, 260, 190, 82, root.label, {
    fill: '#171717',
    stroke: '#171717',
    textColor: '#ffffff',
    fontSize: 15,
  });
  elements.push(rootBox);

  const leftBranches = [];
  const rightBranches = [];
  root.children.forEach((ch, idx) => {
    if (idx % 2 === 0) rightBranches.push({ node: ch, color: branchColors[idx % branchColors.length] });
    else leftBranches.push({ node: ch, color: branchColors[idx % branchColors.length] });
  });

  const placeSide = (branches, side) => {
    const dir = side === 'right' ? 1 : -1;
    let curY = 60;
    for (const { node, color } of branches) {
      const leafCount = Math.max(1, node.children.length);
      const blockH = leafCount * 70;
      const midY = curY + blockH / 2 - 26;
      const bx = side === 'right' ? 700 : 160;
      const bBox = makeBox(generateId('mm_b'), 'rect', bx, midY, 168, 52, node.label, {
        fill: color.fill,
        stroke: color.stroke,
        textColor: color.text,
        radius: 12,
      });
      elements.push(bBox);
      elements.push(
        makeArrow(
          side === 'right' ? rootBox.x + rootBox.width : rootBox.x,
          rootBox.y + rootBox.height / 2,
          side === 'right' ? bBox.x : bBox.x + bBox.width,
          bBox.y + bBox.height / 2,
          {
            stroke: color.stroke,
            startBinding: { elementId: rootBox.id, anchor: side === 'right' ? 'right' : 'left' },
            endBinding: { elementId: bBox.id, anchor: side === 'right' ? 'left' : 'right' },
          }
        )
      );

      node.children.forEach((leaf, li) => {
        const lx = bx + dir * 226;
        const ly = curY + li * 70;
        const lBox = makeBox(generateId('mm_l'), 'rect', lx, ly, 168, 46, leaf.label, {
          fill: '#ffffff',
          stroke: color.stroke,
          textColor: '#171717',
          radius: 8,
          fontSize: 12.5,
        });
        elements.push(lBox);
        elements.push(
          makeArrow(
            side === 'right' ? bBox.x + bBox.width : bBox.x,
            bBox.y + bBox.height / 2,
            side === 'right' ? lBox.x : lBox.x + lBox.width,
            lBox.y + lBox.height / 2,
            {
              stroke: color.stroke,
              startBinding: { elementId: bBox.id, anchor: side === 'right' ? 'right' : 'left' },
              endBinding: { elementId: lBox.id, anchor: side === 'right' ? 'left' : 'right' },
            }
          )
        );
      });
      curY += blockH + 36;
    }
  };

  placeSide(rightBranches, 'right');
  placeSide(leftBranches, 'left');
  return { ok: true, diagramType: 'mindmap', elements, warnings, errors: [] };
}

function parseSequenceDiagram(lines) {
  const actors = [];
  const actorMap = new Map();
  const messages = [];
  const warnings = [];

  const ensureActor = (id, label) => {
    if (!actorMap.has(id)) {
      const a = { id, label: label || id };
      actorMap.set(id, a);
      actors.push(a);
    } else if (label) {
      actorMap.get(id).label = label;
    }
  };

  for (let i = 1; i < lines.length; i++) {
    const raw = lines[i].trim();
    if (!raw || raw.startsWith('%%')) continue;
    const pm = raw.match(/^(?:participant|actor)\s+([A-Za-z0-9_.-]+)(?:\s+as\s+(.+))?$/i);
    if (pm) {
      ensureActor(pm[1], pm[2]?.trim());
      continue;
    }
    const mm = raw.match(/^([A-Za-z0-9_.-]+)\s*(-->>|->>|-->|->)\s*([A-Za-z0-9_.-]+)\s*:\s*(.*)$/);
    if (mm) {
      ensureActor(mm[1]);
      ensureActor(mm[3]);
      messages.push({ from: mm[1], to: mm[3], dashed: mm[2].startsWith('--'), label: mm[4].trim() });
      continue;
    }
    const nm = raw.match(/^Note\s+(?:over|left of|right of)\s+([^:]+)\s*:\s*(.+)$/i);
    if (nm) {
      messages.push({ isNote: true, target: nm[1].split(',')[0].trim(), label: nm[2].trim() });
      continue;
    }
    warnings.push(`Line ${i + 1}: Unsupported sequence syntax "${raw}".`);
  }

  if (!actors.length) {
    return { ok: false, diagramType: 'sequenceDiagram', elements: [], warnings, errors: ['No participants or messages found.'] };
  }

  const elements = [];
  const spacing = 220;
  const topY = 40;
  const totalH = Math.max(220, messages.length * 64 + 120);
  const actorX = new Map();

  actors.forEach((a, idx) => {
    const x = idx * spacing + 40;
    actorX.set(a.id, x + 75);
    elements.push(makeBox(generateId('seq_a'), 'rect', x, topY, 150, 48, a.label, { fill: '#171717', stroke: '#171717', textColor: '#ffffff' }));
    elements.push(makeArrow(x + 75, topY + 48, x + 75, topY + totalH, { lineOnly: true, dashed: true, stroke: '#a1a1aa', strokeWidth: 1.5 }));
  });

  messages.forEach((m, idx) => {
    const y = topY + 86 + idx * 58;
    if (m.isNote) {
      const cx = actorX.get(m.target) || 120;
      elements.push(makeBox(generateId('seq_n'), 'rect', cx - 80, y - 16, 160, 36, m.label, { fill: '#fef9c3', stroke: '#ca8a04', fontSize: 11.5 }));
      return;
    }
    const x1 = actorX.get(m.from);
    const x2 = actorX.get(m.to);
    if (x1 == null || x2 == null) return;
    elements.push(makeArrow(x1, y, x2, y, { dashed: m.dashed, stroke: m.dashed ? '#059669' : '#2563eb' }));
    elements.push(makeText(generateId('seq_l'), Math.min(x1, x2) + 8, y - 22, Math.abs(x2 - x1) - 16 || 120, 20, `${idx + 1}. ${m.label}`, { size: 11.5, color: '#27272a' }));
  });

  return { ok: true, diagramType: 'sequenceDiagram', elements, warnings, errors: [] };
}

function parseErDiagram(lines) {
  const entities = new Map();
  const rels = [];
  const warnings = [];
  let currentEntity = null;

  const ensureEnt = (name) => {
    if (!entities.has(name)) entities.set(name, { name, fields: [] });
    return entities.get(name);
  };

  for (let i = 1; i < lines.length; i++) {
    const raw = lines[i].trim();
    if (!raw || raw.startsWith('%%')) continue;
    if (currentEntity) {
      if (raw === '}') {
        currentEntity = null;
      } else {
        currentEntity.fields.push(raw);
      }
      continue;
    }
    const blockStart = raw.match(/^([A-Za-z0-9_-]+)\s*\{$/);
    if (blockStart) {
      currentEntity = ensureEnt(blockStart[1]);
      continue;
    }
    const rm = raw.match(/^([A-Za-z0-9_-]+)\s+([|o{}]{1,2}(?:--|\.\.)[|o{}]{1,2})\s+([A-Za-z0-9_-]+)\s*:\s*(.*)$/);
    if (rm) {
      ensureEnt(rm[1]);
      ensureEnt(rm[3]);
      rels.push({ from: rm[1], card: rm[2], to: rm[3], label: rm[4].replace(/^["']|["']$/g, '').trim() });
      continue;
    }
    warnings.push(`Line ${i + 1}: Unsupported ER syntax "${raw}".`);
  }

  if (!entities.size) {
    return { ok: false, diagramType: 'erDiagram', elements: [], warnings, errors: ['No entities found in ER diagram.'] };
  }

  const elements = [];
  const entBoxes = new Map();
  const list = [...entities.values()];
  const cols = Math.min(3, Math.max(1, Math.ceil(Math.sqrt(list.length))));

  list.forEach((ent, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const body = ent.fields.length ? `${ent.name}\n────────\n${ent.fields.slice(0, 6).join('\n')}` : ent.name;
    const h = Math.max(72, 48 + ent.fields.slice(0, 6).length * 18);
    const box = makeBox(generateId('er_e'), 'rect', col * 290 + 40, row * 180 + 40, 210, h, body, {
      fill: '#ffffff',
      stroke: '#2563eb',
      align: ent.fields.length ? 'left' : 'center',
      fontSize: 12.5,
    });
    entBoxes.set(ent.name, box);
    elements.push(box);
  });

  for (const r of rels) {
    const a = entBoxes.get(r.from);
    const b = entBoxes.get(r.to);
    if (!a || !b) continue;
    const sameRow = Math.abs(a.y - b.y) < 40;
    const aAnchor = sameRow ? (a.x <= b.x ? 'right' : 'left') : (a.y <= b.y ? 'bottom' : 'top');
    const bAnchor = sameRow ? (a.x <= b.x ? 'left' : 'right') : (a.y <= b.y ? 'top' : 'bottom');
    const sx = aAnchor === 'right' ? a.x + a.width : aAnchor === 'left' ? a.x : a.x + a.width / 2;
    const sy = aAnchor === 'bottom' ? a.y + a.height : aAnchor === 'top' ? a.y : a.y + a.height / 2;
    const ex = bAnchor === 'right' ? b.x + b.width : bAnchor === 'left' ? b.x : b.x + b.width / 2;
    const ey = bAnchor === 'bottom' ? b.y + b.height : bAnchor === 'top' ? b.y : b.y + b.height / 2;
    elements.push(
      makeArrow(sx, sy, ex, ey, {
        dashed: r.card.includes('..'),
        startBinding: { elementId: a.id, anchor: aAnchor },
        endBinding: { elementId: b.id, anchor: bAnchor },
      })
    );
    if (r.label) {
      elements.push(makeText(generateId('er_l'), (sx + ex) / 2 - 55, (sy + ey) / 2 - 12, 110, 22, r.label, { size: 11, color: '#52525b' }));
    }
  }

  return { ok: true, diagramType: 'erDiagram', elements, warnings, errors: [] };
}

function parseTimeline(lines) {
  let title = 'Timeline';
  const sections = [];
  let curSection = { name: '', entries: [] };
  const warnings = [];

  for (let i = 1; i < lines.length; i++) {
    const raw = lines[i].trim();
    if (!raw || raw.startsWith('%%')) continue;
    if (/^title\s+/i.test(raw)) {
      title = raw.replace(/^title\s+/i, '').trim();
      continue;
    }
    if (/^section\s+/i.test(raw)) {
      if (curSection.name || curSection.entries.length) sections.push(curSection);
      curSection = { name: raw.replace(/^section\s+/i, '').trim(), entries: [] };
      continue;
    }
    if (raw.includes(':')) {
      const parts = raw.split(':').map((s) => s.trim()).filter(Boolean);
      if (parts.length >= 2) {
        curSection.entries.push({ period: parts[0], events: parts.slice(1) });
        continue;
      }
    }
    warnings.push(`Line ${i + 1}: Unsupported timeline line "${raw}".`);
  }
  if (curSection.name || curSection.entries.length) sections.push(curSection);

  const flatEntries = sections.flatMap((s) => s.entries.map((e) => ({ ...e, section: s.name })));
  if (!flatEntries.length) {
    return { ok: false, diagramType: 'timeline', elements: [], warnings, errors: ['No timeline periods/events found.'] };
  }

  const elements = [makeText(generateId('tl_t'), 40, 20, 460, 32, title, { size: 20, weight: '700', align: 'left' })];
  const colW = 220;
  const spineY = 120;
  const totalW = flatEntries.length * colW + 40;
  elements.push(makeArrow(40, spineY, totalW, spineY, { stroke: '#2563eb', strokeWidth: 2.5 }));

  const fills = ['#eff6ff', '#ecfdf5', '#f5f3ff', '#fffbeb'];
  flatEntries.forEach((entry, idx) => {
    const x = 50 + idx * colW;
    const fill = fills[idx % fills.length];
    if (entry.section) {
      elements.push(makeText(generateId('tl_s'), x, 64, 180, 20, entry.section, { size: 11, color: '#666666', align: 'left' }));
    }
    elements.push(makeBox(generateId('tl_p'), 'rect', x, spineY - 22, 160, 44, entry.period, { fill: '#171717', stroke: '#171717', textColor: '#ffffff' }));
    entry.events.forEach((ev, ei) => {
      elements.push(makeBox(generateId('tl_e'), 'rect', x, spineY + 46 + ei * 66, 184, 54, ev, { fill, stroke: '#d4d4d8', fontSize: 12.5 }));
    });
  });

  return { ok: true, diagramType: 'timeline', elements, warnings, errors: [] };
}

export function parseMermaidToElements(source) {
  const text = String(source || '').replace(/\r\n/g, '\n').trim();
  if (!text) {
    return { ok: false, diagramType: null, elements: [], warnings: [], errors: ['Please enter Mermaid diagram syntax.'] };
  }
  const lines = text.split('\n');
  const firstLine = lines.find((l) => l.trim() && !l.trim().startsWith('%%'))?.trim() || '';
  const startIdx = lines.findIndex((l) => l.trim() === firstLine);
  const sliced = lines.slice(Math.max(0, startIdx));

  if (/^(flowchart|graph)\b/i.test(firstLine)) return parseFlowchartOrOrg(sliced, firstLine, false);
  if (/^orgchart\b/i.test(firstLine)) return parseFlowchartOrOrg(sliced, firstLine, true);
  if (/^mindmap\b/i.test(firstLine)) return parseMindmap(sliced);
  if (/^sequenceDiagram\b/i.test(firstLine)) return parseSequenceDiagram(sliced);
  if (/^erDiagram\b/i.test(firstLine)) return parseErDiagram(sliced);
  if (/^timeline\b/i.test(firstLine)) return parseTimeline(sliced);

  return {
    ok: false,
    diagramType: 'unsupported',
    elements: [],
    warnings: [],
    errors: [
      `Unsupported Mermaid diagram header: "${firstLine}". Supported headers: flowchart, graph, mindmap, sequenceDiagram, orgchart, erDiagram, timeline.`,
    ],
  };
}
