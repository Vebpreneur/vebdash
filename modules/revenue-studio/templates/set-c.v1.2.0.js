/**
 * Revenue Studio — Template Set C (v1.0.0)
 * Product Collections (22), Newsletter Blocks (18), Social Promotion (22) = 62 distinct templates.
 */

function makeSpec(id, category, name, purpose, styleId, layout, maxWidth, minHeight, tags, elements, extras = {}) {
  return {
    id,
    category,
    name,
    purpose,
    styleId,
    design: { layout, maxWidth, minHeight, ...(extras.design || {}) },
    disclosure: extras.disclosure || { enabled: true, type: 'affiliate', placement: 'bottom', text: 'Contains commercial links', relSponsored: true },
    tags,
    elements,
  };
}

const E = {
  badge: (text) => ({ type: 'badge', props: { text } }),
  h: (text, level = 'h3', size = 22) => ({ type: 'heading', props: { text, level, size } }),
  desc: (text) => ({ type: 'description', props: { text } }),
  rich: (paragraphs) => ({ type: 'richtext', props: { paragraphs } }),
  img: (alt, aspectRatio = '16/9') => ({ type: 'image', props: { src: '', alt, aspectRatio, caption: '' } }),
  logo: (name, tagline = '') => ({ type: 'logo', props: { name, src: '', tagline } }),
  price: (interval = '', discountLabel = '') => ({ type: 'price', props: { amount: '', previousAmount: '', currency: 'USD', interval, discountLabel } }),
  btn: (label, variant = 'primary') => ({ type: 'button', props: { label, url: 'https://example.com', variant, openNewTab: true, relSponsored: true } }),
  link: (label) => ({ type: 'link', props: { label, url: 'https://example.com', openNewTab: true, relSponsored: true } }),
  feat: (items) => ({ type: 'features', props: { items } }),
  list: (title, items) => ({ type: 'list', props: { title, items } }),
  col: (columns, items) => ({ type: 'collection', props: { columns, items } }),
  div: () => ({ type: 'divider', props: {} }),
  grp: (direction, children, gap = 12) => ({ type: 'group', props: { direction, gap }, children }),
};

// 22 PRODUCT COLLECTIONS
const COLLECTION_DEFS = [
  ['col-grid-3', '3-Column Product Grid', 'Responsive 3-card showcase ready for swap-in product collections.', 'ecommerce', 'stack', 960, 0, ['grid', 'products', '3-col'], [
    E.badge('Curated Catalog'), E.h('Featured Product Grid', 'h3', 22),
    E.col(3, [
      { title: 'Product Alpha', description: 'Concise factual summary.', ctaLabel: 'View Product', url: 'https://example.com' },
      { title: 'Product Beta', description: 'Concise factual summary.', ctaLabel: 'View Product', url: 'https://example.com' },
      { title: 'Product Gamma', description: 'Concise factual summary.', ctaLabel: 'View Product', url: 'https://example.com' },
    ]),
  ]],
  ['col-grid-4', '4-Column Compact Product Grid', 'Higher-density 4-column retail shelf for catalog pages.', 'marketplace', 'stack', 1020, 0, ['grid', '4-col', 'catalog'], [
    E.h('Category Highlights', 'h3', 21),
    E.col(4, [
      { title: 'Item 1', description: 'Short highlight.', ctaLabel: 'Inspect', url: 'https://example.com' },
      { title: 'Item 2', description: 'Short highlight.', ctaLabel: 'Inspect', url: 'https://example.com' },
      { title: 'Item 3', description: 'Short highlight.', ctaLabel: 'Inspect', url: 'https://example.com' },
      { title: 'Item 4', description: 'Short highlight.', ctaLabel: 'Inspect', url: 'https://example.com' },
    ]),
  ]],
  ['col-list-vertical', 'Vertical Product List', 'Single-column detailed product list for editorial buying guides.', 'editorial', 'stack', 780, 0, ['list', 'vertical', 'products'], [
    E.h('Detailed Product List', 'h3', 22),
    E.col(1, [
      { title: 'First Recommended Product', description: 'Detailed context on build quality, usage, and pricing transparency.', ctaLabel: 'View Details', url: 'https://example.com' },
      { title: 'Second Recommended Product', description: 'Detailed context on build quality, usage, and pricing transparency.', ctaLabel: 'View Details', url: 'https://example.com' },
    ]),
  ]],
  ['col-bundle-kit', 'Product Bundle Showcase', 'Groups complementary products sold together as a bundle.', 'scandinavian', 'stack', 880, 0, ['bundle', 'kit', 'multi'], [
    E.badge('Complete Bundle'), E.h('Everything Needed to Get Started', 'h3', 22), E.desc('Swap in any saved collection from your Products catalog.'),
    E.col(3, [
      { title: 'Core Unit', description: 'Primary centerpiece item.', ctaLabel: 'View', url: 'https://example.com' },
      { title: 'Essential Accessory', description: 'Designed to pair directly.', ctaLabel: 'View', url: 'https://example.com' },
      { title: 'Care & Protection', description: 'Extends product longevity.', ctaLabel: 'View', url: 'https://example.com' },
    ]),
  ]],
  ['col-starter-kit', 'Industry Starter Kit Collection', 'Curated 4-item starter kit for newcomers in any niche.', 'premium-saas', 'stack', 920, 0, ['starter-kit', 'curated', 'beginner'], [
    E.badge('Starter Kit'), E.h('Essential Beginner Setup', 'h3', 22),
    E.col(2, [
      { title: 'Step 1 · Core Foundation', description: 'Start here first.', ctaLabel: 'Explore', url: 'https://example.com' },
      { title: 'Step 2 · Daily Companion', description: 'Handles recurring tasks.', ctaLabel: 'Explore', url: 'https://example.com' },
      { title: 'Step 3 · Expansion', description: 'Add once volume grows.', ctaLabel: 'Explore', url: 'https://example.com' },
      { title: 'Step 4 · Reference', description: 'Documentation & templates.', ctaLabel: 'Explore', url: 'https://example.com' },
    ]),
  ]],
  ['col-curated-edit', 'Editorial Curated Selection', 'Magazine-style curated selection with quiet serif typography.', 'magazine', 'stack', 900, 0, ['curated', 'editorial', 'magazine'], [
    E.badge('The Monthly Edit'), E.h('Curated Commercial Selections', 'h2', 26),
    E.col(3, [
      { title: 'Object I', description: 'Editorial rationale.', ctaLabel: 'Discover', url: 'https://example.com' },
      { title: 'Object II', description: 'Editorial rationale.', ctaLabel: 'Discover', url: 'https://example.com' },
      { title: 'Object III', description: 'Editorial rationale.', ctaLabel: 'Discover', url: 'https://example.com' },
    ]),
  ]],
  ['col-gift-guide', 'Seasonal Gift Guide Collection', 'Organizes gift ideas clearly by recipient profile.', 'scandinavian', 'stack', 920, 0, ['gift-guide', 'seasonal', 'retail'], [
    E.badge('Gift Guide'), E.h('Thoughtful Gifts by Recipient', 'h3', 23),
    E.col(3, [
      { title: 'For the Home Office', description: 'Practical desk upgrades.', ctaLabel: 'View Idea', url: 'https://example.com' },
      { title: 'For Frequent Travelers', description: 'Compact durable gear.', ctaLabel: 'View Idea', url: 'https://example.com' },
      { title: 'For Everyday Cooking', description: 'Long-lasting kitchen tools.', ctaLabel: 'View Idea', url: 'https://example.com' },
    ]),
  ]],
  ['col-tool-stack', 'Modern Dark Tool Stack', 'Developer or creator tool collection on a dark canvas.', 'modern-dark', 'stack', 920, 0, ['tool-stack', 'dark', 'software'], [
    E.badge('Recommended Stack'), E.h('Production Tool Collection', 'h3', 22),
    E.col(3, [
      { title: 'Core Platform', description: 'Primary workspace.', ctaLabel: 'Inspect', url: 'https://example.com' },
      { title: 'Automation Layer', description: 'Connects workflows.', ctaLabel: 'Inspect', url: 'https://example.com' },
      { title: 'Reporting Suite', description: 'Exports & metrics.', ctaLabel: 'Inspect', url: 'https://example.com' },
    ]),
  ]],
  ['col-multi-offer', 'Multi-Product Offer Shelf', 'Showcases multiple active offers side by side.', 'bold-advertising', 'stack', 940, 0, ['offers', 'multi-product', 'promo'], [
    E.badge('Active Offers'), E.h('Verified Partner Deals', 'h3', 22),
    E.col(2, [
      { title: 'Partner Offer 1', description: 'Specify verified discount and expiry.', ctaLabel: 'Claim Offer', url: 'https://example.com' },
      { title: 'Partner Offer 2', description: 'Specify verified discount and expiry.', ctaLabel: 'Claim Offer', url: 'https://example.com' },
    ]),
  ]],
  ['col-featured-duo', 'Featured Product Duo', 'Clean 2-column showcase contrasting two flagship items.', 'clean-light', 'stack', 860, 0, ['duo', '2-col', 'featured'], [
    E.h('Two Flagship Selections', 'h3', 21),
    E.col(2, [
      { title: 'Flagship Standard', description: 'Designed for everyday personal use.', ctaLabel: 'Explore Standard', url: 'https://example.com' },
      { title: 'Flagship Pro', description: 'Designed for professional high-volume demands.', ctaLabel: 'Explore Pro', url: 'https://example.com' },
    ]),
  ]],
  // 12 more distinct collection layouts to reach 22
  ['col-b2b-suite', 'B2B Software Suite Collection', 'Enterprise-ready collection of complementary B2B services.', 'corporate', 'stack', 920, 0, ['b2b', 'suite', 'enterprise'], [
    E.badge('Enterprise Ecosystem'), E.h('Vetted Business Solutions', 'h3', 22),
    E.col(3, [
      { title: 'Security & Compliance', description: 'Audit readiness tooling.', ctaLabel: 'Review', url: 'https://example.com' },
      { title: 'Payroll & HR', description: 'Multi-region administration.', ctaLabel: 'Review', url: 'https://example.com' },
      { title: 'Customer Operations', description: 'Helpdesk & SLA management.', ctaLabel: 'Review', url: 'https://example.com' },
    ]),
  ]],
  ['col-luxury-capsule', 'Luxury Capsule Collection', 'Editorial dark-gold showcase for high-end retail.', 'luxury', 'stack', 940, 0, ['luxury', 'capsule', 'retail'], [
    E.badge('Capsule Selection'), E.h('Signature Pieces', 'h2', 26),
    E.col(3, [
      { title: 'Piece One', description: 'Material & craft notes.', ctaLabel: 'View Piece', url: 'https://example.com' },
      { title: 'Piece Two', description: 'Material & craft notes.', ctaLabel: 'View Piece', url: 'https://example.com' },
      { title: 'Piece Three', description: 'Material & craft notes.', ctaLabel: 'View Piece', url: 'https://example.com' },
    ]),
  ]],
  ['col-minimal-index', 'Minimalist Product Index', 'Text-forward catalog list with ultra-clean scannability.', 'minimalist', 'stack', 780, 0, ['minimal', 'index', 'list'], [
    E.list('Curated Product Directory', [
      { label: 'Item Alpha — Category', meta: 'View official page', url: 'https://example.com' },
      { label: 'Item Beta — Category', meta: 'View official page', url: 'https://example.com' },
      { label: 'Item Gamma — Category', meta: 'View official page', url: 'https://example.com' },
      { label: 'Item Delta — Category', meta: 'View official page', url: 'https://example.com' },
    ]),
  ]],
  ['col-book-shelf', 'Curated Book Collection', 'Groups 4 essential books on a specific domain.', 'editorial', 'stack', 920, 0, ['books', 'library', 'collection'], [
    E.badge('Domain Library'), E.h('Essential Reading Collection', 'h3', 22),
    E.col(2, [
      { title: 'Foundational Text', description: 'Author · Core principles.', ctaLabel: 'Find Book', url: 'https://example.com' },
      { title: 'Practical Playbook', description: 'Author · Execution frameworks.', ctaLabel: 'Find Book', url: 'https://example.com' },
    ]),
  ]],
  ['col-course-catalog', 'Training & Course Collection', 'Showcases multiple courses or workshops cleanly.', 'clean-light', 'stack', 920, 0, ['courses', 'catalog', 'education'], [
    E.h('Available Training Programs', 'h3', 22),
    E.col(3, [
      { title: 'Introductory Workshop', description: '2 hours · Beginner', ctaLabel: 'Inspect', url: 'https://example.com' },
      { title: 'Core Certification', description: '6 modules · Intermediate', ctaLabel: 'Inspect', url: 'https://example.com' },
      { title: 'Team Bootcamp', description: 'Custom schedule · Teams', ctaLabel: 'Inspect', url: 'https://example.com' },
    ]),
  ]],
  ['col-glass-collection', 'Glass Showcase Collection', 'Modern translucent 3-item showcase.', 'glass', 'stack', 920, 0, ['glass', 'showcase', 'modern'], [
    E.h('Featured Partner Products', 'h3', 22),
    E.col(3, [
      { title: 'Solution A', description: 'Core capability summary.', ctaLabel: 'Explore', url: 'https://example.com' },
      { title: 'Solution B', description: 'Core capability summary.', ctaLabel: 'Explore', url: 'https://example.com' },
      { title: 'Solution C', description: 'Core capability summary.', ctaLabel: 'Explore', url: 'https://example.com' },
    ]),
  ]],
  ['col-compact-shelf', 'Compact Deal Shelf', 'Space-saving 3-column shelf for narrow content layouts.', 'compact', 'stack', 800, 0, ['compact', 'shelf', 'deals'], [
    E.col(3, [
      { title: 'Compact Pick 1', description: 'Concise pitch.', ctaLabel: 'Open', url: 'https://example.com' },
      { title: 'Compact Pick 2', description: 'Concise pitch.', ctaLabel: 'Open', url: 'https://example.com' },
      { title: 'Compact Pick 3', description: 'Concise pitch.', ctaLabel: 'Open', url: 'https://example.com' },
    ]),
  ]],
  ['col-home-office', 'Workspace Setup Collection', 'Desk, lighting, and ergonomic accessories collection.', 'scandinavian', 'stack', 900, 0, ['workspace', 'desk', 'gear'], [
    E.badge('Workspace Setup'), E.h('Ergonomic Home Office Essentials', 'h3', 22),
    E.col(3, [
      { title: 'Desk Surface', description: 'Dimensions & material notes.', ctaLabel: 'View', url: 'https://example.com' },
      { title: 'Task Lighting', description: 'Color accuracy & dimming.', ctaLabel: 'View', url: 'https://example.com' },
      { title: 'Seating', description: 'Adjustability & warranty.', ctaLabel: 'View', url: 'https://example.com' },
    ]),
  ]],
  ['col-travel-kit', 'Travel Packing Collection', 'Modular travel gear roundup for editorial travel sites.', 'neutral', 'stack', 900, 0, ['travel', 'packing', 'gear'], [
    E.h('Carry-On Essentials', 'h3', 21),
    E.col(3, [
      { title: 'Carry-On Bag', description: 'Cabin sizing compliance.', ctaLabel: 'Check Price', url: 'https://example.com' },
      { title: 'Power Adapter', description: 'Multi-region compatibility.', ctaLabel: 'Check Price', url: 'https://example.com' },
      { title: 'Tech Organizer', description: 'Cable & drive storage.', ctaLabel: 'Check Price', url: 'https://example.com' },
    ]),
  ]],
  ['col-digital-assets', 'Digital Templates & Assets Collection', 'Promotes downloadable UI kits, spreadsheets, or audio packs.', 'premium-saas', 'stack', 900, 0, ['digital', 'assets', 'downloads'], [
    E.badge('Digital Store'), E.h('Downloadable Commercial Assets', 'h3', 22),
    E.col(3, [
      { title: 'Spreadsheet Pack', description: 'Excel & Google Sheets compatible.', ctaLabel: 'View Pack', url: 'https://example.com' },
      { title: 'Design Kit', description: 'Editable vector templates.', ctaLabel: 'View Pack', url: 'https://example.com' },
      { title: 'Copywriting Playbook', description: 'PDF & Markdown formats.', ctaLabel: 'View Pack', url: 'https://example.com' },
    ]),
  ]],
  ['col-service-packages', 'Fixed-Scope Service Packages', 'Displays 3 productized service packages with clear deliverables.', 'corporate', 'stack', 940, 0, ['service', 'packages', 'productized'], [
    E.badge('Productized Services'), E.h('Fixed-Scope Service Packages', 'h3', 22),
    E.col(3, [
      { title: 'Audit Package', description: 'Comprehensive diagnostic & roadmap.', ctaLabel: 'Inquire', url: 'https://example.com' },
      { title: 'Implementation', description: 'End-to-end setup & documentation.', ctaLabel: 'Inquire', url: 'https://example.com' },
      { title: 'Quarterly Advisory', description: 'Ongoing reviews & optimization.', ctaLabel: 'Inquire', url: 'https://example.com' },
    ]),
  ]],
  ['col-regional-picks', 'Market-Specific Collection', 'Localized collection adaptable to Swedish, Nordic, or EU markets.', 'scandinavian', 'stack', 900, 0, ['nordic', 'localized', 'collection'], [
    E.badge('Utvalda produkter'), E.h('Rekommenderad samling', 'h3', 22),
    E.col(3, [
      { title: 'Alternativ 1', description: 'Kort saklig beskrivning.', ctaLabel: 'Se erbjudande', url: 'https://example.com' },
      { title: 'Alternativ 2', description: 'Kort saklig beskrivning.', ctaLabel: 'Se erbjudande', url: 'https://example.com' },
      { title: 'Alternativ 3', description: 'Kort saklig beskrivning.', ctaLabel: 'Se erbjudande', url: 'https://example.com' },
    ]),
  ]],
];

// 18 NEWSLETTER BLOCKS (Email-compatible width <= 600px, single-column friendly, inline-style exportable!)
const NEWSLETTER_DEFS = [
  ['nws-rec-product', 'Newsletter Recommended Product', '600px email-safe product highlight built for clean inbox rendering.', 'clean-light', 'stack', 600, 0, ['newsletter', 'email', 'product'], [
    E.badge('This Week’s Pick'), E.img('Email product banner', '16/9'), E.h('Featured Product for Subscribers', 'h3', 21), E.desc('Short, scannable paragraph optimized for mobile and desktop email clients.'), E.btn('Explore Offer'),
  ]],
  ['nws-featured-partner', 'Newsletter Featured Partner', 'Classic newsletter partner spotlight with logo and single CTA.', 'editorial', 'stack', 600, 0, ['newsletter', 'partner', 'email'], [
    E.logo('Partner Name', 'Featured Partner'), E.h('A Partner Tool Worth Exploring', 'h3', 20), E.desc('Two concise sentences explaining why this partner fits our newsletter audience.'), E.btn('Visit Partner'),
  ]],
  ['nws-sponsored-sec', 'Sponsored Newsletter Section', 'Dedicated "Presented by" newsletter ad block with clear top disclosure.', 'minimalist', 'stack', 600, 0, ['newsletter', 'sponsored', 'ad'], [
    E.logo('Sponsor Brand'), E.h('Sponsor Headline for Readers', 'h3', 20), E.rich(['Concise sponsored message explaining the core value proposition without fluff.', 'Include a clear, direct call to action below.']), E.btn('Learn More'),
  ], { disclosure: { enabled: true, type: 'sponsored', placement: 'top', text: 'Sponsored Section', relSponsored: true } }],
  ['nws-weekly-deals', 'Weekly Deals Email Digest', 'Curated list of 3 verified offers formatted for email clients.', 'scandinavian', 'stack', 600, 0, ['newsletter', 'deals', 'digest'], [
    E.badge('Weekly Deals'), E.h('Three Verified Offers This Week', 'h3', 20),
    E.list('', [
      { label: 'Offer One — Partner Name', meta: 'Verify terms', url: 'https://example.com' },
      { label: 'Offer Two — Partner Name', meta: 'Verify terms', url: 'https://example.com' },
      { label: 'Offer Three — Partner Name', meta: 'Verify terms', url: 'https://example.com' },
    ]),
  ]],
  ['nws-promo-card', 'Newsletter Promotional Card', 'Single-column framed card designed for Mailchimp, ConvertKit, or Ghost.', 'premium-saas', 'stack', 600, 0, ['newsletter', 'promo', 'card'], [
    E.badge('Subscriber Announcement'), E.h('Special Access for Newsletter Readers', 'h3', 21), E.desc('State exact offer terms and how subscribers claim it.'), E.btn('Open Offer'),
  ]],
  ['nws-resource-col', 'Newsletter Resource Roundup', 'Clean linked list of tools, articles, and partner resources.', 'neutral', 'stack', 600, 0, ['newsletter', 'resources', 'links'], [
    E.list('Tools & Links Worth Bookmarking', [
      { label: 'Resource Link One', meta: 'Tool', url: 'https://example.com' },
      { label: 'Resource Link Two', meta: 'Guide', url: 'https://example.com' },
      { label: 'Resource Link Three', meta: 'Partner', url: 'https://example.com' },
    ]),
  ]],
  ['nws-cta-block', 'Newsletter Direct CTA Block', 'Focused single-purpose CTA section for newsletter footers.', 'corporate', 'stack', 600, 0, ['newsletter', 'cta', 'footer'], [
    E.h('Ready to Take the Next Step?', 'h3', 20), E.desc('Direct readers to a booking page, guide, or partner landing page.'), E.btn('Get Started'),
  ]],
  // 11 more distinct email-safe newsletter blocks to reach 18
  ['nws-text-sponsor', 'Text-Only Classified Sponsor', 'Ultra-high-deliverability text sponsor for plain-style newsletters.', 'minimalist', 'stack', 600, 0, ['newsletter', 'text-only', 'classified'], [
    E.h('Quick Note From Our Sponsor', 'h4', 17), E.desc('Plain-text-inspired sponsor blurb with a single clean hyperlink.'), E.link('Visit Sponsor Website'),
  ], { disclosure: { enabled: true, type: 'sponsored', placement: 'top', text: 'Sponsored', relSponsored: true } }],
  ['nws-product-duo', 'Newsletter Two-Item Showcase', 'Stacks cleanly on mobile email clients while showing two picks.', 'clean-light', 'stack', 600, 0, ['newsletter', 'duo', 'products'], [
    E.h('Two Picks From This Edition', 'h3', 20),
    E.col(2, [
      { title: 'Pick One', description: 'Concise 1-line summary.', ctaLabel: 'View', url: 'https://example.com' },
      { title: 'Pick Two', description: 'Concise 1-line summary.', ctaLabel: 'View', url: 'https://example.com' },
    ]),
  ]],
  ['nws-book-corner', 'Newsletter Book Corner', 'Editorial book recommendation formatted for weekly digests.', 'editorial', 'stack', 600, 0, ['newsletter', 'book', 'reading'], [
    E.badge('Reading Corner'), E.h('Book Title & Author', 'h3', 20), E.desc('Two sentences on why this book stayed with us.'), E.link('View Book Details'),
  ]],
  ['nws-event-invite', 'Newsletter Event & Webinar Invite', 'Email block for live Q&As, workshops, or partner webinars.', 'premium-saas', 'stack', 600, 0, ['newsletter', 'event', 'webinar'], [
    E.badge('Upcoming Session · Enter Date'), E.h('Join Our Live Walkthrough', 'h3', 20), E.desc('Outline session length, topics, and replay link availability.'), E.btn('Reserve Seat'),
  ]],
  ['nws-sponsor-pitch', 'Newsletter "Sponsor This Issue" Box', 'Clean footer invitation for potential direct newsletter sponsors.', 'scandinavian', 'stack', 600, 0, ['newsletter', 'media-kit', 'sponsor'], [
    E.h('Interested in Sponsoring an Upcoming Issue?', 'h4', 18), E.desc('Reach engaged readers directly with respectful, non-intrusive placements.'), E.link('View Sponsorship Details'),
  ], { disclosure: { enabled: false, type: 'none', placement: 'none', text: '', relSponsored: false } }],
  ['nws-referral-box', 'Newsletter Referral Prompt', 'Encourages subscribers to share the newsletter with peers.', 'clean-light', 'stack', 600, 0, ['newsletter', 'referral', 'growth'], [
    E.badge('Share This Issue'), E.h('Know Someone Who Would Enjoy This?', 'h4', 19), E.desc('Forward this email or share your direct signup link below.'), E.btn('Share Newsletter'),
  ], { disclosure: { enabled: false, type: 'none', placement: 'none', text: '', relSponsored: false } }],
  ['nws-dark-digest', 'Dark-Contrast Email Feature', 'High-contrast dark email card for modern tech newsletters.', 'modern-dark', 'stack', 600, 0, ['newsletter', 'dark', 'tech'], [
    E.badge('Tool Spotlight'), E.h('Featured Developer Utility', 'h3', 21), E.desc('Short description optimized for dark-themed inbox layouts.'), E.btn('Inspect Tool'),
  ]],
  ['nws-sv-nyhetsbrev', 'Swedish Newsletter Sponsor Block', 'Email-compatible Swedish sponsor block with "Sponsrat" disclosure.', 'scandinavian', 'stack', 600, 0, ['newsletter', 'swedish', 'sponsrat'], [
    E.logo('Partner / Annonsör'), E.h('Veckans rekommenderade tjänst', 'h3', 20), E.desc('Kort och relevant beskrivning anpassad för nyhetsbrevets läsare.'), E.btn('Läs mer här'),
  ], { disclosure: { enabled: true, type: 'sponsored', placement: 'top', text: 'Sponsrat innehåll', relSponsored: true } }],
  ['nws-launch-announce', 'Product Launch Email Section', 'Announces a new release or update cleanly inside a 600px frame.', 'corporate', 'stack', 600, 0, ['newsletter', 'launch', 'release'], [
    E.badge('Now Available'), E.h('Introducing Version 2.0', 'h3', 22), E.feat(['New capability 1', 'New capability 2']), E.btn('See What’s New'),
  ]],
  ['nws-coupon-email', 'Subscriber Voucher Email Block', 'Highlights a verified promo code clearly for email subscribers.', 'bold-advertising', 'stack', 600, 0, ['newsletter', 'coupon', 'offer'], [
    E.badge('Subscriber Offer'), E.h('Use Code: ENTERCODE', 'h3', 21), E.desc('Enter exact validity dates and eligible plans.'), E.btn('Redeem Offer'),
  ]],
  ['nws-minimal-divider', 'Minimal Editorial Sponsor Note', 'Subtle hairline-separated sponsor note for minimalist newsletters.', 'minimalist', 'stack', 600, 0, ['newsletter', 'minimal', 'sponsor'], [
    E.div(), E.desc('Together with Partner Name — short factual description of what they offer.'), E.link('Learn more'), E.div(),
  ], { disclosure: { enabled: true, type: 'sponsored', placement: 'top', text: 'Partner Note', relSponsored: true } }],
];

// 22 SOCIAL PROMOTION TEMPLATES (Exportable as SVG/PNG/WebP graphics — non-interactive!)
const SOCIAL_DEFS = [
  ['soc-square-promo', 'Square Promotion (1:1)', '1:1 feed graphic for Instagram, LinkedIn, and Facebook.', 'modern-dark', 'stack', 540, 540, ['social', 'square', '1:1'], [
    E.badge('Featured Offer'), E.h('Clean Square Promotional Graphic', 'h2', 30), E.desc('Export as crisp PNG, WebP, or SVG. Add your destination link in the post caption.'), E.logo('Your Brand'),
  ], { design: { align: 'left' } }],
  ['soc-portrait-promo', 'Portrait Feed Card (4:5)', 'Vertical 4:5 social graphic for high mobile feed visibility.', 'scandinavian', 'stack', 480, 600, ['social', 'portrait', '4:5'], [
    E.badge('Editorial Spotlight'), E.img('Portrait product visual', '4/3'), E.h('Portrait Promotional Highlight', 'h2', 28), E.desc('Designed for 4:5 portrait posts with balanced margins.'), E.logo('Brand Name'),
  ]],
  ['soc-landscape-card', 'Landscape Social Card (16:9)', 'Widescreen 16:9 graphic for X, LinkedIn, and OpenGraph shares.', 'premium-saas', 'split', 800, 450, ['social', 'landscape', '16:9'], [
    E.grp('column', [E.badge('Announcement'), E.h('Landscape Share Graphic', 'h2', 28), E.desc('Clear widescreen layout optimized for social link cards.'), E.logo('Brand Name')]),
    E.img('Widescreen visual', '4/3'),
  ]],
  ['soc-story-ad', 'Story Format Graphic (9:16)', 'Tall 9:16 vertical graphic for Instagram/TikTok/YouTube Stories.', 'bold-advertising', 'stack', 380, 675, ['social', 'story', '9:16'], [
    E.logo('Brand Name'), E.badge('Story Promotion'), E.h('Vertical Story Headline', 'h2', 30), E.img('Story visual', '4/3'), E.desc('Add your platform link sticker when uploading to Stories.'),
  ]],
  ['soc-offer-announce', 'Offer Announcement Graphic', 'Bold graphic announcing a verified seasonal or partner offer.', 'bold-advertising', 'stack', 540, 540, ['social', 'offer', 'announcement'], [
    E.badge('Verified Offer · Enter Dates'), E.h('Seasonal Partner Promotion', 'h2', 30), E.price('', 'Enter verified terms'), E.desc('See caption or bio link for full terms and eligibility.'),
  ]],
  ['soc-product-highlight', 'Product Highlight Graphic', 'Studio-style square product card for e-commerce social feeds.', 'ecommerce', 'stack', 540, 540, ['social', 'product', 'highlight'], [
    E.img('Product studio photo', '16/9'), E.badge('Product Spotlight'), E.h('Featured Product Title', 'h2', 26), E.price(''), E.desc('Key material and compatibility highlights.'),
  ]],
  ['soc-discount-announce', 'Discount Announcement Graphic', 'High-contrast promo code card for social posts.', 'luxury', 'stack', 540, 540, ['social', 'discount', 'code'], [
    E.badge('Partner Offer'), E.h('Code: ENTERCODE', 'h2', 32), E.desc('Enter exact eligible products and expiration date.'), E.logo('Partner Name'),
  ], { design: { align: 'center' } }],
  ['soc-partner-promo', 'Partner Co-Marketing Graphic', 'Displays two partner logos cleanly on a landscape social card.', 'corporate', 'stack', 800, 450, ['social', 'partner', 'co-marketing'], [
    E.grp('row', [E.logo('Brand A'), E.logo('Brand B')], 24),
    E.h('New Partner Integration Now Available', 'h2', 28),
    E.desc('Clear summary of what users can do with both platforms together.'),
  ]],
  ['soc-quote-card', 'Editorial Quote Graphic', 'Minimalist square quote card with clear attribution.', 'editorial', 'stack', 540, 540, ['social', 'quote', 'editorial'], [
    E.badge('Customer Perspective'), E.h('“Replace with a real, attributed customer quote describing a measurable outcome.”', 'h2', 24), E.desc('Full Name · Role, Organization'),
  ]],
  ['soc-checklist-slide', 'Carousel Cover Slide (1:1)', 'First slide for multi-slide LinkedIn or Instagram carousels.', 'minimalist', 'stack', 540, 540, ['social', 'carousel', 'cover'], [
    E.badge('Practical Guide · 5 Key Takeaways'), E.h('How to Structure Reusable Commercial Components', 'h2', 28), E.desc('Swipe through for actionable steps · Brand Name'),
  ]],
  // 12 more distinct social graphics to reach 22
  ['soc-feature-list', '3-Point Feature Graphic (1:1)', 'Summarizes 3 verified product benefits in one square frame.', 'clean-light', 'stack', 540, 540, ['social', 'features', 'square'], [
    E.badge('Key Capabilities'), E.h('Why Teams Switch', 'h2', 26),
    E.feat(['First clear capability', 'Second clear capability', 'Third clear capability']),
    E.logo('Brand Name'),
  ]],
  ['soc-webinar-card', 'Webinar Promo Graphic (16:9)', 'Landscape announcement card for upcoming live sessions.', 'corporate', 'stack', 800, 450, ['social', 'webinar', 'event'], [
    E.badge('Live Workshop · Enter Date & Time'), E.h('Session Title Goes Here', 'h2', 28), E.desc('Speaker Name & Role · Free registration via link in post.'),
  ]],
  ['soc-podcast-clip', 'Podcast Episode Cover (1:1)', 'Square promotional graphic for new podcast episodes.', 'modern-dark', 'stack', 540, 540, ['social', 'podcast', 'episode'], [
    E.badge('New Episode · #042'), E.h('Episode Topic & Guest Name', 'h2', 28), E.desc('Listen on your preferred podcast app. Link in bio.'), E.logo('Show Name'),
  ]],
  ['soc-newsletter-preview', 'Newsletter Issue Graphic (4:5)', 'Teases topics covered in this week’s newsletter edition.', 'editorial', 'stack', 480, 600, ['social', 'newsletter', 'teaser'], [
    E.badge('Inside This Week’s Issue'), E.h('Three Practical Insights for Readers', 'h2', 26),
    E.feat(['Topic 1 highlight', 'Topic 2 highlight', 'Curated resource pick']),
    E.desc('Subscribe via link in bio.'),
  ]],
  ['soc-versus-graphic', 'Comparison Graphic (1:1)', 'Square visual comparing two approaches cleanly.', 'scandinavian', 'stack', 540, 540, ['social', 'comparison', 'versus'], [
    E.badge('Quick Comparison'), E.h('Manual Workflow vs. Modular Studio', 'h2', 25),
    E.feat(['Build once, reuse across channels', 'Keep disclosures consistent', 'Export clean independent code']),
  ]],
  ['soc-story-product', 'Story Product Showcase (9:16)', 'Clean light vertical story graphic for physical or digital goods.', 'ecommerce', 'stack', 380, 675, ['social', 'story', 'product'], [
    E.badge('Featured Pick'), E.img('Vertical product photo', '3/4'), E.h('Product Name', 'h2', 26), E.price(''), E.desc('Tap link sticker to view full details.'),
  ]],
  ['soc-luxury-square', 'Luxury Brand Square (1:1)', 'Understated serif typography on dark stone background.', 'luxury', 'stack', 540, 540, ['social', 'luxury', 'square'], [
    E.badge('New Collection'), E.h('Crafted for Longevity', 'h2', 30), E.desc('Explore the curated release via our profile link.'), E.logo('Maison / Brand'),
  ], { design: { align: 'center' } }],
  ['soc-glass-landscape', 'Glass Landscape Promo (16:9)', 'Translucent modern graphic for product launches.', 'glass', 'stack', 800, 450, ['social', 'glass', 'launch'], [
    E.badge('Release Notes'), E.h('Introducing Our Latest Update', 'h2', 28), E.desc('Clean, modern release graphic ready for PNG/SVG export.'), E.logo('Product Name'),
  ]],
  ['soc-magazine-cover', 'Magazine Social Card (4:5)', 'Editorial bold-rule graphic for publisher social channels.', 'magazine', 'stack', 480, 600, ['social', 'magazine', 'editorial'], [
    E.badge('Featured Story'), E.h('Editorial Headline Goes Here', 'h2', 28), E.img('Story photography', '4/3'), E.desc('Read the complete review via link in profile.'),
  ]],
  ['soc-sv-kampanj', 'Swedish Social Promo (1:1)', 'Swedish-ready square promotional graphic with clear ad notice.', 'scandinavian', 'stack', 540, 540, ['social', 'swedish', 'annons'], [
    E.badge('I samarbete med Partner'), E.h('Utvalt erbjudande för våra följare', 'h2', 27), E.desc('Se länk i inlägget för aktuella villkor och priser.'), E.logo('Varumärke'),
  ], { disclosure: { enabled: true, type: 'sponsored', placement: 'top', text: 'Annons / Samarbete', relSponsored: true } }],
  ['soc-hiring-card', 'We Are Hiring Social Card (16:9)', 'Clean recruitment announcement graphic for LinkedIn/X.', 'corporate', 'stack', 800, 450, ['social', 'hiring', 'careers'], [
    E.badge('Open Positions'), E.h('Join Our Product & Engineering Team', 'h2', 28), E.desc('Location / Remote details · Apply through our careers page.'), E.logo('Company Name'),
  ], { disclosure: { enabled: false, type: 'none', placement: 'none', text: '', relSponsored: false } }],
  ['soc-stat-highlight', 'Factual Milestone Graphic (1:1)', 'Clean typography card for sharing real verified company milestones.', 'minimalist', 'stack', 540, 540, ['social', 'milestone', 'minimal'], [
    E.badge('Annual Update'), E.h('Share a Verified Community or Product Milestone', 'h2', 27), E.desc('Enter real, verifiable figures with clear timeframe and context.'), E.logo('Organization'),
  ], { disclosure: { enabled: false, type: 'none', placement: 'none', text: '', relSponsored: false } }],
];

export const TEMPLATES_SET_C = [
  ...COLLECTION_DEFS.map((d) => makeSpec(d[0], 'collections', d[1], d[2], d[3], d[4], d[5], d[6], d[7], d[8], d[9])),
  ...NEWSLETTER_DEFS.map((d) => makeSpec(d[0], 'newsletter', d[1], d[2], d[3], d[4], d[5], d[6], d[7], d[8], d[9])),
  ...SOCIAL_DEFS.map((d) => makeSpec(d[0], 'social', d[1], d[2], d[3], d[4], d[5], d[6], d[7], d[8], d[9])),
];
