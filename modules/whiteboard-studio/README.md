# Whiteboard Studio 2.2.0

Native, independently installable third-party module for **Yuvomi / Vebdash** (`id: whiteboard-studio`, `manifestVersion: 1`).

Built with pure browser-ready ES modules, scoped CSS, and JSON — zero runtime npm dependencies, zero build step required by the host, zero external CDNs, and 100% browser-local IndexedDB persistence per user namespace.

## What's New in 2.2.0

- **Permanent Persistence Fix for Smart Objects & Rich Documents**: Fixed the `onUpdate` / `onChange` editor callback mismatch across all 12 Smart Objects and Rich Documents. Every editor now provides explicit Save / Cancel controls, unsaved change indicators, `Ctrl+Enter` / `Escape` shortcuts, immediate IndexedDB persistence, undo/redo compatibility, and inline storage error feedback.
- **Design Mode & Interactive Mode (`Alt+I`)**:
  - **Design Mode**: Select, move, resize, style, group, align, and wire objects.
  - **Interactive Mode**: Use live calculators, toggle checklists, drag Kanban cards across columns, edit quick notes, browse calendars, run timers/stopwatches, update trackers, and open bookmarks/board links directly on the zoomable canvas without accidental dragging.
- **21 Live Workspace Components**: Clock, World Clocks, Pomodoro / Focus Timer, Stopwatch, Daily Checklist, Quick Notes, Bookmark Collection, Project Quick Launcher, Mini Kanban, Habit Tracker, Goal Progress Tracker, Mini Calendar, Reading / Research Inbox, Link / Resource Directory, Workspace Status Card, Meeting Notes, Decision Log, Personal Scratchpad, Simple Calculator, KPI / Metrics Card, and Local Income & Expense Tracker.
- **Connected Smart Objects**: Connect compatible objects (e.g., Checklist → Progress Bar, Kanban → Progress Bar, Table → Chart, Income/Expense → KPI, Goal → Progress Bar, Habits → Progress Bar) with automatic live recalculation, circular-dependency prevention, and missing-source warnings.
- **Personal Widget Builder**: Build reusable custom workspace widgets from 15 safe declarative blocks (no arbitrary code execution), save canvas selections as widgets, choose **Linked** or **Independent** instances, and export/import widget definitions as JSON.
- **Research, Business & Mindmap Studios**: Dedicated left-drawer studios for source/finding/quote/hypothesis cards with cross-linking, opportunity scoring & idea incubation, and full mindmap keyboard workflows (`Tab` child, `Enter` sibling, arrow navigation, collapse/expand, horizontal/vertical/radial auto-layout, and outline-to-document conversion).
- **Split View**: View and work in two different boards side by side with a draggable divider, independent zoom/pan and Design/Interactive mode, and shared clipboard paste.
- **Global Content Search**: Search inside board text, sticky notes, Smart Objects, Live Widgets, and Rich Documents from both `Ctrl+K` Command Palette and Whiteboard Hub Home search, jumping directly to the matching object on the board.
- **AI Interchange v2.2**: Backward-compatible with v1.0, adds v2.2 Live Widgets, `dataConnections` with automatic ID remapping on merge, selected-objects export, and 7 verified built-in examples.
- **Workspace Personalization**: Custom canvas background color, draggable right-hand properties panel width, preferred interaction mode, and multi-board tab bar preferences.

## Preserved Functionality from 2.0 & 2.1

- Non-destructive IndexedDB migration (`v1` / `v2` / `v3` → `v4`, adding `customWidgets` while preserving all existing boards, workspaces, projects, folders, collections, personal templates, assets, custom logos, and snapshots).
- Direct `T` text tool fix and dynamic host container height synchronization.
- 250 built-in templates across 12 categories, 110 business & research components, 479 locally bundled brand icons, 24 vector assets, Mermaid diagram import, Connected Boards & Backlinks, PNG/SVG/JSON export, and complete English & Swedish (`en` / `sv`) localization.

## Installing in Vebdash

1. Download **`vebdash-whiteboard-studio-2.2.0.zip`** from the Preview Host.
2. Upload and install the ZIP package through Vebdash's native module manager (or extract the `whiteboard-studio/` directory into your modules directory).
3. Because v2.2.0 uses versioned entrypoint and stylesheet filenames (`index.v220.js`, `settings.v220.js`, `style.v220.css`), upgrading from 2.0.x or 2.1.0 avoids stale browser cache collisions automatically.


2.2.1: versioned dependency graph; IndexedDB upgrade errors surfaced; database name and stores preserved.
