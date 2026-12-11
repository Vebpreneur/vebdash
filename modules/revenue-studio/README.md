# Revenue Studio (`revenue-studio`) — v1.2.0

Independently installable native Vebdash / Yuvomi commercial component and monetization workspace.

## What's New in v1.2.0 (Visual Experience & Simplicity)

- **Visual Editor (Default) + Advanced Editor (Optional)**: Clean Canva/Framer/Miro-inspired editing mode by default, with an instant toggle to Advanced mode (full layer tree, nested groups, disclosure compliance rules, and version history) operating on the exact same component model.
- **Direct On-Canvas Visual Editing**:
  - Double-click any text (headings, descriptions, badges, buttons, links, stats) directly on the canvas to edit inline.
  - Click or double-click images, logos, and thumbnails to upload or replace visuals immediately.
  - Click individual cards inside Resource Directories, Expandable Decks, Bento Grids, Carousels, and Collections to open their dedicated visual card editor.
  - Contextual floating element toolbar (Move Up/Down, Replace Visual, Edit Link, Duplicate, Delete), drag-and-drop reordering on canvas, visual max-width resize handle, collapsible & drag-resizable left/right panels, distraction-free clean preview, and a floating Whiteboard-style quick-insert dock.
- **Universal Image Upload & Media Picker (No URLs Required)**:
  - Upload from computer, drag-and-drop onto the picker or directly onto the canvas, paste from clipboard (`Ctrl+V` / `⌘V`), pick from IndexedDB Media Library, choose from built-in resources, or optionally enter an image URL.
  - Visual aspect ratio, mask shape, cover/contain fit, 3×3 focal point alignment, zoom slider, and readability overlay controls.
- **Locally Bundled Visual Resource Library (Zero External CDNs)**:
  - **560 Brand Logos** (Simple Icons — CC0-1.0 Public Domain)
  - **1,200 General Vector Icons** (Lucide v0.546.0 — ISC License)
  - **22 Original Commercial Illustrations & Artwork** (Revenue Studio — MIT)
  - **18 Geometric, Abstract & Organic Decorative Shapes** (Revenue Studio — MIT)
  - **8 Surface Patterns, 16 Curated Color Palettes, 8 Font Pairings, 8 Button Presets, 6 Image Masks, 6 Badges, 8 Commercial Blocks**
  - Search, category filters, Favorites, Recently Used, Uploaded Media, and Saved Reusable Design Elements persisted in IndexedDB.
- **Visual Card & Structured Content Editors**:
  - Replaced technical pipe-delimited textareas with visual card editors (Add, Edit, Duplicate, Reorder, Delete, Visual Logo/Image Picker, Commercial Link Picker) for Resource Directories, Expandable Decks, Collections, Carousels, Bento Grids, Comparison Tables, FAQs, Feature Lists, Pros & Cons, Link Lists, and Interactive Widgets.
- **Simple Commercial Content Binding & Inline Creation**:
  - Attach Partners, Products/Services, Offers, Commercial Links, Collections, or Brand Presets with Linked vs Independent Copy behavior, plus create new commercial records inline directly from Component Studio.
- **Standalone Settings Sheet CSS Hardening & Full Cache Busting**:
  - `settings.v1.2.0.js` automatically loads `style.v1.2.0.css` even if the Vebdash Settings sheet is opened before visiting the main Revenue Studio module.
  - Every JS and CSS file uses `.v1.2.0.*` versioned filenames to prevent stale browser/host caching on upgrades from v1.0.0 / v1.1.x.

## Installation & Upgrade in Vebdash / Yuvomi

1. Upload `vebdash-revenue-studio-1.2.0.zip` in Vebdash's Module Manager.
2. Existing user data stored in `vebdash_revenue_studio_${userId}` (IndexedDB schema v1) is preserved non-destructively across upgrades.
3. No external runtime dependencies or CDN requests are required.

## Bundled Asset Licenses & Attribution

- **Brand Icons (560 SVGs)**: Sourced from Simple Icons under CC0-1.0 Universal Public Domain Dedication. Brand trademarks remain the property of their respective owners.
- **General Vector Icons (1,200 SVGs)**: Sourced from Lucide (`v0.546.0`) under the ISC License.
- **Illustrations, Organic Shapes, Patterns & Templates**: Original vector assets authored for Revenue Studio.

## Architecture & Known Limitations

- **Client-Side Persistence**: All components, commercial records, uploaded media, favorites, and saved elements are stored locally per user in IndexedDB (`vebdash_revenue_studio_${userId}`). Use Settings → JSON Backup to transfer or back up data across browsers/devices.
- **Static Exports**: HTML, React JSX, Web Component, WordPress, Email, Markdown, JSON, and SVG/PNG/WebP exports are standalone snapshots. Updating links or pricing inside Revenue Studio requires re-exporting to update external sites.
- **Email Client Data URIs**: Uploaded images stored as Data URLs work seamlessly in web exports (HTML/React/Web Component/WordPress/SVG), whereas certain webmail clients (such as Gmail) strip inline `data:image/*` sources; use hosted HTTPS image URLs for broad email deliverability.
- **Graphic Raster Export**: SVG/PNG/WebP graphic exports produce static non-interactive visuals (links are not clickable inside social images).
