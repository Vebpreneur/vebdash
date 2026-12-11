/**
 * Revenue Studio — 30 Flagship Curated Showcase Components (v1.1.0)
 * Establishes the Framer-marketplace visual standard across all 10 categories
 * and all 20 creative design collections. Every design is 100% editable and exportable.
 * All demonstration brand names, scenarios, and metrics are clearly labeled as editable examples.
 */

export const FLAGSHIP_TEMPLATES = [
  // 1. Framer Inspired + Interactive Motion — Expanding Metric Accordion Deck (Ref 1)
  {
    id: 'flag-expand-metrics',
    featured: true,
    category: 'widgets',
    name: 'Kinetic Metric Accordion Deck',
    purpose: 'Asymmetric 3-card expanding showcase where clicking any card reveals full offer context and CTA.',
    styleId: 'interactive-motion',
    design: { layout: 'stack', maxWidth: 960, padding: 20, background: '#FFFFFF', borderColor: '#ECECE7', borderRadius: 24 },
    disclosure: { enabled: true, type: 'partner', placement: 'bottom', text: 'Demo showcase metrics — replace with verified partner or product highlights.', relSponsored: true },
    tags: ['flagship', 'expandable', 'framer', 'interactive', 'metrics'],
    elements: [
      {
        type: 'expandDeck',
        props: {
          variant: 'metric-accordion',
          expandable: true,
          activeIndex: 0,
          cards: [
            {
              kicker: '01 / CONVERSION (DEMO)',
              stat: '+42%',
              title: 'More meaningful sign-ups.',
              detail: 'A clearer commercial presentation turns more first-time readers into qualified clicks.',
              bg: '#DCFF55',
              text: '#111111',
              ctaLabel: 'Explore the result',
              url: 'https://example.com',
            },
            {
              kicker: '02 / WORKFLOW (DEMO)',
              stat: '3.2×',
              title: 'Faster from day one.',
              detail: 'Deploy modular commercial blocks across landing pages, guides, and partner hubs.',
              bg: '#C6C1FF',
              text: '#111111',
              ctaLabel: 'View workflow',
              url: 'https://example.com',
            },
            {
              kicker: '03 / LAUNCH (DEMO)',
              stat: '18 d',
              title: 'From idea to launch.',
              detail: 'Ship campaign-ready commercial placements without rebuilding CSS per site.',
              bg: '#FFB6A3',
              text: '#111111',
              ctaLabel: 'Inspect toolkit',
              url: 'https://example.com',
            },
          ],
        },
      },
    ],
  },

  // 2. Bold & Playful — Perforated Event & Offer Ticket Trio (Ref 2)
  {
    id: 'flag-ticket-trio',
    featured: true,
    category: 'cards',
    name: 'Perforated Admission & Offer Ticket Trio',
    purpose: 'Three vibrant ticket-inspired promotional cards with vertical date lockups, cutout notches, and expanding stubs.',
    styleId: 'bold-playful',
    design: { layout: 'stack', maxWidth: 960, padding: 24, background: '#F8F8F4', borderColor: '#EAE8E0', borderRadius: 24 },
    disclosure: { enabled: true, type: 'sponsored', placement: 'bottom', text: 'Demo event & workshop pass showcase — customize dates, venues, and offer links.', relSponsored: true },
    tags: ['flagship', 'ticket', 'events', 'expandable', 'playful'],
    elements: [
      {
        type: 'expandDeck',
        props: {
          variant: 'ticket-pass',
          expandable: true,
          activeIndex: 0,
          cards: [
            {
              kicker: 'LIVE SESSION · 01',
              stat: '18',
              unit: 'JUN',
              title: 'AFTER HOURS',
              subtitle: 'The Glasshouse · Berlin (Demo)',
              detail: '20:00 — 02:00. An evening of sound, spatial acoustics, and independent studio showcases. General pass · Doors at 19:30.',
              bg: '#E2FF4F',
              text: '#111111',
              ctaLabel: 'Reserve Partner Pass',
              url: 'https://example.com',
              footerLeft: 'ADMIT ONE',
              footerRight: '01 / 03',
            },
            {
              kicker: 'DESIGN WORKSHOP · 02',
              stat: '24',
              unit: 'JUL',
              title: 'MADE TO MAKE',
              subtitle: 'Studio North · Hamburg (Demo)',
              detail: '10:00 — 17:00. Hands-on typographic systems and visual component architecture intensive.',
              bg: '#C7BFFF',
              text: '#111111',
              ctaLabel: 'View Workshop Pass',
              url: 'https://example.com',
              footerLeft: 'ADMIT ONE',
              footerRight: '02 / 03',
            },
            {
              kicker: 'EXHIBITION · 03',
              stat: '09',
              unit: 'AUG',
              title: 'OPEN FORM',
              subtitle: 'Gallery Twenty · Copenhagen (Demo)',
              detail: '12:00 — 21:00. Contemporary Nordic industrial design and digital craft pavilion.',
              bg: '#FFB59A',
              text: '#111111',
              ctaLabel: 'Explore Exhibition',
              url: 'https://example.com',
              footerLeft: 'ADMIT ONE',
              footerRight: '03 / 03',
            },
          ],
        },
      },
    ],
  },

  // 3. Premium Marketplace — Framer Curated Resource Directory Grid (Ref 3)
  {
    id: 'flag-resource-directory',
    featured: true,
    category: 'collections',
    name: 'Curated Tool & Partner Directory Grid',
    purpose: 'Framer marketplace resource grid with vector brand marks, subtle tags, live search/filter, and circular arrow CTAs.',
    styleId: 'premium-marketplace',
    design: { layout: 'stack', maxWidth: 1020, padding: 26, background: '#FFFFFF', borderColor: '#EAE9E4', borderRadius: 20 },
    disclosure: { enabled: true, type: 'affiliate', placement: 'bottom', text: 'Demo directory entries — replace with your curated tools, partners, and commercial links.', relSponsored: true },
    tags: ['flagship', 'directory', 'marketplace', 'saas', 'filterable'],
    elements: [
      {
        type: 'resourceGrid',
        props: {
          showFilter: true,
          columns: 3,
          items: [
            { category: 'Development', logoKey: 'codalab', title: 'CodaLab IDE', description: 'Write and review modular code with an AI-assisted editor and local test runner.', tags: ['Code', 'Editor'], url: 'https://example.com' },
            { category: 'Design', logoKey: 'forma', title: 'Forma Systems', description: 'Sketch interfaces, assemble prototypes, and publish tokens across product teams.', tags: ['Interface', 'Prototyping'], url: 'https://example.com' },
            { category: 'Productivity', logoKey: 'verve', title: 'Verve Automate', description: 'Connect publishing apps and automate recurring partner workflows reliably.', tags: ['Automation', 'Integrations'], url: 'https://example.com' },
            { category: 'Publishing', logoKey: 'lumen', title: 'Lumen Press', description: 'Publish independently with a fast website, newsletter engine, and reader tiers.', tags: ['Editorial', 'Newsletter'], url: 'https://example.com' },
            { category: 'Analytics', logoKey: 'velo', title: 'Velo Telemetry', description: 'Understand reader engagement and conversion funnels with privacy-first reporting.', tags: ['Metrics', 'Privacy'], url: 'https://example.com' },
            { category: 'AI Tools', logoKey: 'sora', title: 'Sora Studio', description: 'Generate structured editorial briefs, visual specs, and multilingual asset variations.', tags: ['AI', 'Workflow'], url: 'https://example.com' },
          ],
        },
      },
    ],
  },

  // 4. Organic & Creative — Illustrated Feature Story Trio (Ref 4)
  {
    id: 'flag-organic-trio',
    featured: true,
    category: 'widgets',
    name: 'Organic Illustrated Showcase Trio',
    purpose: 'Three vibrant illustrated feature cards combining bespoke fluid SVG blobs, ring accents, and punchy display copy.',
    styleId: 'organic-creative',
    design: { layout: 'stack', maxWidth: 960, padding: 22, background: '#FFFFFF', borderColor: '#ECECE7', borderRadius: 24, bgGraphic: 'none' },
    disclosure: { enabled: true, type: 'partner', placement: 'bottom', text: 'Demo creative showcase — edit copy, colors, artwork, and links in Component Studio.', relSponsored: true },
    tags: ['flagship', 'organic', 'illustration', 'playful', 'creative'],
    elements: [
      {
        type: 'expandDeck',
        props: {
          variant: 'illustrated-trio',
          expandable: false,
          cards: [
            {
              kicker: '01 / CREATE',
              title: 'Dream it up.',
              detail: 'Big commercial ideas start somewhere. Give your partner offer room to stand out cleanly.',
              artworkKey: 'organic-cobalt-star',
              artPrimary: '#3A4CFF',
              artSecondary: '#FF6B4A',
              bg: '#DDFF59',
              text: '#111111',
              dotColor: '#3A4CFF',
              ctaLabel: 'Start Concept',
              url: 'https://example.com',
            },
            {
              kicker: '02 / DESIGN',
              title: 'Make it yours.',
              detail: 'Mix artwork, typography, and grids so every placement feels tailor-made for your site.',
              artworkKey: 'organic-magenta-bloom',
              artPrimary: '#FF5A9D',
              artSecondary: '#FFF07C',
              bg: '#C8BFFF',
              text: '#111111',
              dotColor: '#FF5A9D',
              ctaLabel: 'Customize Style',
              url: 'https://example.com',
            },
            {
              kicker: '03 / LAUNCH',
              title: 'Out in the world.',
              detail: 'Export isolated HTML, React, or Web Components ready for any publisher or newsletter.',
              artworkKey: 'organic-indigo-wave',
              artPrimary: '#2D3FE0',
              artSecondary: '#FFF199',
              bg: '#FFA98B',
              text: '#111111',
              dotColor: '#2D3FE0',
              ctaLabel: 'Publish Asset',
              url: 'https://example.com',
            },
          ],
        },
      },
    ],
  },

  // 5. Swiss Editorial — Asymmetric Broadsheet Hero Banner
  {
    id: 'flag-swiss-banner',
    featured: true,
    category: 'banners',
    name: 'Swiss Grid Editorial Feature Banner',
    purpose: 'Architectural broadsheet banner pairing rigid Swiss typography, Bauhaus vector art, and vermilion CTA.',
    styleId: 'swiss-editorial',
    design: { layout: 'asymmetric-left', maxWidth: 1000, padding: 34 },
    disclosure: { enabled: true, type: 'sponsored', placement: 'top', text: 'SPONSORED EDITORIAL PLACEMENT · MONOLITH PRESS (DEMO)', relSponsored: true },
    tags: ['flagship', 'swiss', 'editorial', 'banner', 'asymmetric'],
    elements: [
      {
        type: 'group',
        props: { direction: 'column', gap: 14 },
        children: [
          { type: 'badge', props: { text: '01 / ANNUAL TYPE & SYSTEMS ISSUE', style: 'mono', showArrow: true } },
          { type: 'heading', props: { text: 'Precision Publishing Systems for Modern Editorial Teams.', level: 'h2', size: 34 } },
          { type: 'description', props: { text: 'Demo placement: Discover how independent design publications structure modular sponsorships without sacrificing typographic rigor.' } },
          {
            type: 'group',
            props: { direction: 'row', gap: 12 },
            children: [
              { type: 'button', props: { label: 'Read Issue Overview', url: 'https://example.com', variant: 'primary', arrow: 'right' } },
              { type: 'link', props: { label: 'Download Media Kit', url: 'https://example.com' } },
            ],
          },
        ],
      },
      { type: 'artwork', props: { artworkKey: 'swiss-bauhaus-poster', aspectRatio: '4/3', mask: 'none' } },
    ],
  },

  // 6. Premium Technology — Obsidian AI Platform Hero Banner
  {
    id: 'flag-obsidian-ai-hero',
    featured: true,
    category: 'banners',
    name: 'Obsidian Refractive AI Platform Hero',
    purpose: 'High-craft dark technology hero banner with radial top spotlight, optical prism artwork, and crisp contrast.',
    styleId: 'premium-technology',
    design: { layout: 'asymmetric-left', maxWidth: 1020, padding: 36 },
    disclosure: { enabled: true, type: 'partner', placement: 'bottom', text: 'Partner spotlight demonstration — Aether Compute (editable demo brand).', relSponsored: true },
    tags: ['flagship', 'dark', 'ai', 'technology', 'hero'],
    elements: [
      {
        type: 'group',
        props: { direction: 'column', gap: 14 },
        children: [
          { type: 'logo', props: { name: 'Aether Compute', logoKey: 'aether', tagline: 'Inference Cloud (Demo)' } },
          { type: 'heading', props: { text: 'Predictable GPU Clusters Without Enterprise Lock-In.', level: 'h2', size: 32 } },
          { type: 'description', props: { text: 'Dedicated European compute regions, transparent per-second billing, and zero egress surprises for AI engineering teams.' } },
          { type: 'features', props: { items: ['Dedicated H-series & L-series nodes', 'SOC 2 Type II & EU data residency', 'Instant API provisioning with clear caps'] } },
          {
            type: 'group',
            props: { direction: 'row', gap: 12 },
            children: [
              { type: 'button', props: { label: 'Explore Infrastructure', url: 'https://example.com', variant: 'primary', arrow: 'up-right' } },
              { type: 'button', props: { label: 'Inspect Benchmarks', url: 'https://example.com', variant: 'secondary', arrow: 'none' } },
            ],
          },
        ],
      },
      { type: 'artwork', props: { artworkKey: 'studio-ai-prism', aspectRatio: '4/3', mask: 'rounded' } },
    ],
  },

  // 7. Neo-Brutalism — High-Contrast Launch Deal Banner
  {
    id: 'flag-brutalist-deal',
    featured: true,
    category: 'banners',
    name: 'Neo-Brutalist Launch Deal Banner',
    purpose: 'Unmissable bold sunshine banner with heavy 2.5px ink strokes, hard offset shadow, and punchy commercial CTA.',
    styleId: 'neo-brutalism',
    design: { layout: 'horizontal', maxWidth: 960, padding: 28 },
    disclosure: { enabled: true, type: 'commercial', placement: 'bottom', text: 'Demo promotional layout — insert your verified discount terms and expiry date.', relSponsored: true },
    tags: ['flagship', 'brutalism', 'deal', 'promo', 'bold'],
    elements: [
      {
        type: 'group',
        props: { direction: 'column', gap: 10 },
        children: [
          { type: 'logo', props: { name: 'Brik Builder', logoKey: 'brik', tagline: 'Creator Edition (Demo)' } },
          { type: 'heading', props: { text: 'Ship Modular Microsites in Half the Afternoon.', level: 'h2', size: 30 } },
          { type: 'description', props: { text: 'Built for solo makers, agencies, and directories who want raw speed without template fatigue.' } },
        ],
      },
      {
        type: 'group',
        props: { direction: 'column', gap: 10 },
        children: [
          { type: 'price', props: { amount: '', currency: 'USD', interval: '/year', discountLabel: 'Add verified promo code' } },
          { type: 'button', props: { label: 'Claim Partner Offer', url: 'https://example.com', variant: 'primary', arrow: 'right' } },
        ],
      },
    ],
  },

  // 8. Modern Bento — 4-Tile Asymmetric Partner Stack
  {
    id: 'flag-bento-stack',
    featured: true,
    category: 'widgets',
    name: 'Modern Asymmetric Bento Partner Stack',
    purpose: 'Architectural 4-tile bento layout uniting a flagship partner card, highlight metric tile, integration note, and comparison bridge.',
    styleId: 'modern-bento',
    design: { layout: 'stack', maxWidth: 980, padding: 22 },
    disclosure: { enabled: true, type: 'affiliate', placement: 'bottom', text: 'Demo partner stack — customize every bento tile, artwork, and destination link.', relSponsored: true },
    tags: ['flagship', 'bento', 'stack', 'saas', 'asymmetric'],
    elements: [
      {
        type: 'group',
        props: { direction: 'between', gap: 10 },
        children: [
          { type: 'badge', props: { text: 'CURATED INFRASTRUCTURE STACK (DEMO)', style: 'kicker' } },
          { type: 'link', props: { label: 'View full directory', url: 'https://example.com' } },
        ],
      },
      {
        type: 'bentoGrid',
        props: {
          tiles: [
            { span: 4, bg: '#111114', text: '#FFFFFF', kicker: '01 / CLOUD HOSTING', title: 'Norr Cloud Edge Network', description: 'European-first edge hosting with zero cold starts and clean git deployments.', artworkKey: 'studio-cloud-nodes', ctaLabel: 'Inspect Norr Cloud', url: 'https://example.com' },
            { span: 2, bg: '#DCFF55', text: '#111111', kicker: '02 / TRIAL WINDOW', stat: '14 d', title: 'Full Sandbox Access', description: 'Evaluate production builds before selecting a billing tier.', ctaLabel: 'Start Evaluation', url: 'https://example.com' },
            { span: 2, bg: '#FFFFFF', text: '#111114', kicker: '03 / ANALYTICS', title: 'Velo Telemetry', description: 'Lightweight scriptless metrics tailored for content businesses and SaaS docs.', ctaLabel: 'Explore Velo', url: 'https://example.com' },
            { span: 4, bg: '#FFFFFF', text: '#111114', kicker: '04 / STUDIO PICK', title: 'Modular Design & Commerce Architecture', description: 'Pair Norr Cloud with Kova Studio components to unify your publishing stack across unlimited websites.', artworkKey: 'studio-modular-blocks', ctaLabel: 'Compare Full Stack', url: 'https://example.com' },
          ],
        },
      },
    ],
  },

  // 9. Dark Luxury — Chronograph Product Spotlight Card
  {
    id: 'flag-dark-luxury-watch',
    featured: true,
    category: 'cards',
    name: 'Dark Luxury Atelier Product Spotlight',
    purpose: 'Obsidian and champagne-gold double-framed showcase card for high-ticket luxury hardware, accessories, or private services.',
    styleId: 'dark-luxury',
    design: { layout: 'asymmetric-right', maxWidth: 920, padding: 34 },
    disclosure: { enabled: true, type: 'partner', placement: 'bottom', text: 'Demo luxury product presentation — replace with authorized retailer details.', relSponsored: true },
    tags: ['flagship', 'luxury', 'dark', 'product', 'serif'],
    elements: [
      { type: 'artwork', props: { artworkKey: 'studio-watch-dial', aspectRatio: '4/3', mask: 'rounded' } },
      {
        type: 'group',
        props: { direction: 'column', gap: 14 },
        children: [
          { type: 'badge', props: { text: 'LIMITED ATELIER EDITION · DEMO', style: 'mono' } },
          { type: 'heading', props: { text: 'Chronographe No. 04 in Brushed Titanium', level: 'h2', size: 32 } },
          { type: 'description', props: { text: 'Hand-assembled mechanical movement, sapphire exhibition caseback, and matte obsidian dial engineered for quiet permanence.' } },
          { type: 'price', props: { amount: '', currency: 'EUR', interval: '', discountLabel: 'Enter authorized retail price' } },
          { type: 'button', props: { label: 'Inquire at Atelier', url: 'https://example.com', variant: 'primary', arrow: 'right' } },
        ],
      },
    ],
  },

  // 10. Scandinavian — Nordic Studio Product Split
  {
    id: 'flag-scandi-studio-split',
    featured: true,
    category: 'banners',
    name: 'Scandinavian Studio Craft Split Banner',
    purpose: 'Serene birch and forest-pine split banner showcasing home, workspace, or lifestyle products with quiet precision.',
    styleId: 'scandinavian',
    design: { layout: 'split', maxWidth: 960, padding: 34 },
    disclosure: { enabled: true, type: 'affiliate', placement: 'bottom', text: 'Partnerrekommendation (demo) — ersätt med verifierad butik och länk.', relSponsored: true },
    tags: ['flagship', 'scandinavian', 'nordic', 'lifestyle', 'split'],
    elements: [
      {
        type: 'group',
        props: { direction: 'column', gap: 14 },
        children: [
          { type: 'logo', props: { name: 'Oslo Goods', logoKey: 'oslo', tagline: 'Nordic Workspace (Demo)' } },
          { type: 'heading', props: { text: 'Tactile Workspace Objects Made for Calm Focus.', level: 'h2', size: 30 } },
          { type: 'description', props: { text: 'FSC-certified birch organizers, matte stoneware vessels, and glare-free task lighting curated for independent studios.' } },
          { type: 'features', props: { items: ['Plastic-free archival packaging', 'Designed in Scandinavia, built to repair', 'Transparent studio sourcing notes'] } },
          { type: 'button', props: { label: 'Explore Collection', url: 'https://example.com', variant: 'primary', arrow: 'up-right' } },
        ],
      },
      { type: 'artwork', props: { artworkKey: 'studio-workspace-desk', aspectRatio: '4/3', mask: 'arch' } },
    ],
  },

  // 11. Luxury Editorial — Vellum Botanical Maison Feature
  {
    id: 'flag-luxury-editorial-card',
    featured: true,
    category: 'cards',
    name: 'Luxury Editorial Maison Feature Card',
    purpose: 'Warm vellum paper, Playfair Display serif, arch-masked botanical studio visual, and refined double frame.',
    styleId: 'luxury-editorial',
    design: { layout: 'asymmetric-left', maxWidth: 880, padding: 36 },
    disclosure: { enabled: true, type: 'partner', placement: 'bottom', text: 'Editorial partner showcase (demo) — customize imagery and boutique link.', relSponsored: true },
    tags: ['flagship', 'luxury', 'editorial', 'beauty', 'arch'],
    elements: [
      {
        type: 'group',
        props: { direction: 'column', gap: 14 },
        children: [
          { type: 'badge', props: { text: 'CURATED EDIT · AUTUMN SELECTION', style: 'editorial' } },
          { type: 'heading', props: { text: 'Botanical Cedar & Vetiver Apothecary Set', level: 'h2', size: 32 } },
          { type: 'description', props: { text: 'Small-batch cold-pressed botanicals housed in UV-protective amber glass vessels. Ideal for editorial gift guides and lifestyle features.' } },
          { type: 'price', props: { amount: '', currency: 'EUR', interval: '', discountLabel: 'Enter verified boutique price' } },
          { type: 'button', props: { label: 'Visit the Maison', url: 'https://example.com', variant: 'primary', arrow: 'right' } },
        ],
      },
      { type: 'artwork', props: { artworkKey: 'studio-packaging-bottle', aspectRatio: '3/4', mask: 'arch' } },
    ],
  },

  // 12. Digital Magazine — Broadsheet Editor's Pick & Pros/Cons
  {
    id: 'flag-magazine-editors-pick',
    featured: true,
    category: 'article',
    name: 'Digital Magazine Editor’s Choice Block',
    purpose: 'Authoritative publication-grade review summary with Playfair Display masthead, vermilion kicker, and structured pros/cons.',
    styleId: 'digital-magazine',
    design: { layout: 'stack', maxWidth: 840, padding: 30 },
    disclosure: { enabled: true, type: 'affiliate', placement: 'top', text: 'Editorial review disclosure — we may earn a commission on qualifying purchases.', relSponsored: true },
    tags: ['flagship', 'magazine', 'article', 'review', 'editors-choice'],
    elements: [
      {
        type: 'group',
        props: { direction: 'between', gap: 12 },
        children: [
          { type: 'badge', props: { text: 'EDITOR’S SELECTION · AUDIO HARDWARE', style: 'mono' } },
          { type: 'rating', props: { score: '', maxScore: '5', source: 'Enter editorial test score' } },
        ],
      },
      { type: 'heading', props: { text: 'Takt Reference One: Neutral Studio Acoustics Without Listener Fatigue', level: 'h2', size: 32 } },
      {
        type: 'group',
        props: { direction: 'row', gap: 18 },
        children: [
          { type: 'artwork', props: { artworkKey: 'studio-audio-hardware', aspectRatio: '16/10', mask: 'none' } },
        ],
      },
      { type: 'description', props: { text: 'Demo review excerpt: Tested across 40 hours of mixing and spoken-word editing, Takt Reference One balances machined aluminum durability with serviceable ear cushions.' } },
      {
        type: 'proscons',
        props: {
          prosTitle: 'Editorial Strengths',
          consTitle: 'Trade-offs to Note',
          pros: ['Flat midrange response ideal for podcast & video editing', 'User-replaceable cable and magnetic ear pads'],
          cons: ['No built-in Bluetooth wireless mode', 'Requires carrying case for daily commuting'],
        },
      },
      {
        type: 'group',
        props: { direction: 'between', gap: 12 },
        children: [
          { type: 'price', props: { amount: '', currency: 'USD', interval: '', discountLabel: 'Check current retailer pricing' } },
          { type: 'button', props: { label: 'Check Availability', url: 'https://example.com', variant: 'primary', arrow: 'up-right' } },
        ],
      },
    ],
  },

  // 13. Product Showcase — Interactive Horizontal Product Carousel
  {
    id: 'flag-product-carousel',
    featured: true,
    category: 'collections',
    name: 'Studio Gallery Product Carousel',
    purpose: 'Interactive horizontal snap-scrolling product carousel with studio visuals, pricing slots, and circular arrow triggers.',
    styleId: 'product-showcase',
    design: { layout: 'stack', maxWidth: 1020, padding: 26 },
    disclosure: { enabled: true, type: 'affiliate', placement: 'bottom', text: 'Demo studio catalog — swap items directly from your Products & Services collection.', relSponsored: true },
    tags: ['flagship', 'carousel', 'interactive', 'ecommerce', 'showcase'],
    elements: [
      { type: 'badge', props: { text: 'STUDIO OBJECTS · INTERACTIVE SHELF', style: 'kicker' } },
      {
        type: 'carousel',
        props: {
          title: 'Recommended Creator & Studio Hardware (Demo)',
          items: [
            { kicker: 'Audio', title: 'Takt Monitor One', description: 'Closed-back reference studio headphones.', price: 'Enter price', artworkKey: 'studio-audio-hardware', ctaLabel: 'Inspect', url: 'https://example.com' },
            { kicker: 'Optics', title: 'Kanso 35mm Prime', description: 'Anodized manual-focus cinema prime lens.', price: 'Enter price', artworkKey: 'studio-camera-lens', ctaLabel: 'Inspect', url: 'https://example.com' },
            { kicker: 'Print', title: 'Swiss Grid Monograph', description: 'Hardcover linen editorial typography volume.', price: 'Enter price', artworkKey: 'studio-book-editorial', ctaLabel: 'Inspect', url: 'https://example.com' },
            { kicker: 'Craft', title: 'Oslo Ceramic Dripper', description: 'Matte stoneware pour-over studio brewer.', price: 'Enter price', artworkKey: 'studio-coffee-craft', ctaLabel: 'Inspect', url: 'https://example.com' },
          ],
        },
      },
    ],
  },

  // 14. Retro Contemporary — Risograph Halftone Offer Banner
  {
    id: 'flag-retro-promo-banner',
    featured: true,
    category: 'advertising',
    name: 'Retro Risograph Promo & Voucher Banner',
    purpose: 'Warm newsprint, cobalt blue, and burnt orange risograph banner with halftone texture and pill CTA.',
    styleId: 'retro-contemporary',
    design: { layout: 'asymmetric-right', maxWidth: 960, padding: 28 },
    disclosure: { enabled: true, type: 'advertisement', placement: 'top', text: 'ADVERTISEMENT · DEMO CAMPAIGN CREATIVE', relSponsored: true },
    tags: ['flagship', 'retro', 'risograph', 'advertising', 'banner'],
    elements: [
      { type: 'artwork', props: { artworkKey: 'retro-halftone-sun', aspectRatio: '4/3', mask: 'rounded' } },
      {
        type: 'group',
        props: { direction: 'column', gap: 12 },
        children: [
          { type: 'badge', props: { text: 'SEASONAL DROP · ISSUE 04', style: 'mono' } },
          { type: 'heading', props: { text: 'Independent Creative Tools With Zero Subscription Bloat.', level: 'h2', size: 30 } },
          { type: 'description', props: { text: 'Demo ad slot: Stand out in crowded content feeds with warm editorial color geometry and tactile contrast.' } },
          { type: 'button', props: { label: 'Explore Release', url: 'https://example.com', variant: 'primary', arrow: 'up-right' } },
        ],
      },
    ],
  },

  // 15. Monochrome — Architectural Side-by-Side Versus Card
  {
    id: 'flag-monochrome-versus',
    featured: true,
    category: 'comparison',
    name: 'Monochrome Architectural Plan Versus',
    purpose: 'Dramatic black-and-white typographic comparison contrasting two tiers or rival tools with razor-sharp clarity.',
    styleId: 'monochrome',
    design: { layout: 'stack', maxWidth: 920, padding: 32 },
    disclosure: { enabled: true, type: 'commercial', placement: 'bottom', text: 'Demo comparison layout — populate with verified specifications and current pricing.', relSponsored: true },
    tags: ['flagship', 'monochrome', 'comparison', 'versus', 'table'],
    elements: [
      { type: 'badge', props: { text: '01 / SIDE-BY-SIDE SPECIFICATION', style: 'mono', showArrow: true } },
      { type: 'heading', props: { text: 'Norr Cloud Pro vs. Strata Dedicated', level: 'h2', size: 32 } },
      {
        type: 'table',
        props: {
          columns: ['Specification', 'Norr Cloud Pro (Demo)', 'Strata Dedicated (Demo)'],
          highlightCol: 1,
          rows: [
            ['Primary Architecture', 'Global edge containers', 'Single-tenant EU clusters'],
            ['Billing Model', 'Predictable flat tiers', 'Usage + committed SLA'],
            ['Best Fit', 'Editorial & SaaS storefronts', 'High-compliance data pipelines'],
            ['Onboarding Time', 'Under 10 minutes', 'Guided architecture review'],
          ],
        },
      },
      {
        type: 'group',
        props: { direction: 'row', gap: 12 },
        children: [
          { type: 'button', props: { label: 'Explore Norr Cloud', url: 'https://example.com', variant: 'primary', arrow: 'up-right' } },
          { type: 'button', props: { label: 'Explore Strata', url: 'https://example.com', variant: 'secondary', arrow: 'up-right' } },
        ],
      },
    ],
  },

  // 16. Futuristic — Orbital HUD SaaS Comparison Matrix
  {
    id: 'flag-futuristic-matrix',
    featured: true,
    category: 'comparison',
    name: 'Futuristic Orbital SaaS Feature Matrix',
    purpose: 'Deep-space coordinate grid and luminous cyan accent comparison card tailored for AI, DevOps, and cloud directories.',
    styleId: 'futuristic',
    design: { layout: 'stack', maxWidth: 960, padding: 30 },
    disclosure: { enabled: true, type: 'affiliate', placement: 'bottom', text: 'Demo software matrix — update rows with current vendor documentation.', relSponsored: true },
    tags: ['flagship', 'futuristic', 'matrix', 'developer', 'ai'],
    elements: [
      {
        type: 'group',
        props: { direction: 'between', gap: 12 },
        children: [
          { type: 'badge', props: { text: 'SYS // MATRIX 03 · DEVELOPER STACK', style: 'mono' } },
          { type: 'logo', props: { name: 'CodaLab IDE', logoKey: 'codalab', tagline: 'Demo Benchmark' } },
        ],
      },
      { type: 'heading', props: { text: 'Compare AI Code Workspaces by Privacy & Speed', level: 'h2', size: 28 } },
      {
        type: 'table',
        props: {
          columns: ['Capability', 'CodaLab Pro', 'Aether Code', 'Local OSS'],
          highlightCol: 1,
          rows: [
            ['Zero-Data Retention Mode', 'Included', 'Enterprise only', 'Local only'],
            ['Multi-File Refactoring', 'Full repo graph', 'Context window', 'Plugin-based'],
            ['Offline Execution', 'Hybrid local', 'Cloud required', 'Full offline'],
          ],
        },
      },
      { type: 'button', props: { label: 'Inspect Full Benchmark', url: 'https://example.com', variant: 'primary', arrow: 'up-right' } },
    ],
  },

  // 17. Soft Minimalism — Whisper-Quiet Inline Article Recommendation
  {
    id: 'flag-soft-inline-article',
    featured: true,
    category: 'article',
    name: 'Soft Minimalism Inline Article Recommendation',
    purpose: 'Calm warm-alabaster inline recommendation block that elevates long-form essays without jarring ad clutter.',
    styleId: 'soft-minimalism',
    design: { layout: 'asymmetric-left', maxWidth: 780, padding: 28 },
    disclosure: { enabled: true, type: 'partner', placement: 'bottom', text: 'Reader note: Contains a partner link to an independently selected tool.', relSponsored: true },
    tags: ['flagship', 'minimalism', 'article', 'inline', 'calm'],
    elements: [
      {
        type: 'group',
        props: { direction: 'column', gap: 10 },
        children: [
          { type: 'badge', props: { text: 'RECOMMENDED READING TOOL · DEMO', style: 'kicker' } },
          { type: 'heading', props: { text: 'Kanso Desk: Quiet Archival Notes for Long-Form Writers', level: 'h3', size: 24 } },
          { type: 'description', props: { text: 'Organize research clippings, citations, and outlines in plain Markdown files that stay readable for decades.' } },
          { type: 'button', props: { label: 'Visit Kanso Desk', url: 'https://example.com', variant: 'primary', arrow: 'up-right' } },
        ],
      },
      { type: 'artwork', props: { artworkKey: 'studio-book-editorial', aspectRatio: '4/3', mask: 'rounded' } },
    ],
  },

  // 18. Native Advertising — Publication-Integrated Sponsored Story
  {
    id: 'flag-native-ad-story',
    featured: true,
    category: 'advertising',
    name: 'Native Editorial Sponsored Feature',
    purpose: 'Clean publication-native sponsored box designed to sit effortlessly between paragraphs in news and trade sites.',
    styleId: 'native-advertising',
    design: { layout: 'asymmetric-right', maxWidth: 820, padding: 26 },
    disclosure: { enabled: true, type: 'sponsored', placement: 'top', text: 'Sponsored Partner Content · Presented by Mirox Pay (Demo)', relSponsored: true },
    tags: ['flagship', 'native', 'sponsored', 'editorial', 'fintech'],
    elements: [
      { type: 'artwork', props: { artworkKey: 'studio-fintech-chart', aspectRatio: '4/3', mask: 'rounded' } },
      {
        type: 'group',
        props: { direction: 'column', gap: 10 },
        children: [
          { type: 'logo', props: { name: 'Mirox Pay', logoKey: 'mirox', tagline: 'Treasury & Billing' } },
          { type: 'heading', props: { text: 'How Distributed Publishers Automate Multi-Currency Payouts', level: 'h3', size: 24 } },
          { type: 'description', props: { text: 'Demo sponsored brief: Reduce FX reconciliation overhead across EUR, SEK, GBP, and USD supplier accounts from one ledger.' } },
          { type: 'link', props: { label: 'Read the full case overview', url: 'https://example.com' } },
        ],
      },
    ],
  },

  // 19. Corporate Premium — Executive B2B Advisory Banner
  {
    id: 'flag-corporate-advisory',
    featured: true,
    category: 'banners',
    name: 'Corporate Executive Advisory Banner',
    purpose: 'Authoritative midnight-navy and crisp-white B2B consultation block for agencies, legal, finance, and enterprise vendors.',
    styleId: 'corporate-premium',
    design: { layout: 'asymmetric-left', maxWidth: 980, padding: 32 },
    disclosure: { enabled: true, type: 'partner', placement: 'bottom', text: 'B2B Partner Advisory Placement (Demo) — replace with actual service scope.', relSponsored: true },
    tags: ['flagship', 'corporate', 'b2b', 'service', 'executive'],
    elements: [
      {
        type: 'group',
        props: { direction: 'column', gap: 12 },
        children: [
          { type: 'logo', props: { name: 'Strata Advisory', logoKey: 'strata', tagline: 'Architecture & Compliance (Demo)' } },
          { type: 'heading', props: { text: 'Fixed-Scope Cloud & Data Governance Audits for Mid-Market Teams', level: 'h2', size: 28 } },
          { type: 'description', props: { text: 'Receive a board-ready infrastructure scorecard, cost optimization roadmap, and security remediation backlog in 14 business days.' } },
          { type: 'features', props: { items: ['Fixed-fee scope with clear deliverable milestones', 'Vendor-neutral cloud cost & licensing audit', 'Direct senior architect review sessions'] } },
        ],
      },
      {
        type: 'group',
        props: { direction: 'column', gap: 12, bg: '#F5F7FA', padding: 20, radius: 10 },
        children: [
          { type: 'badge', props: { text: 'ENGAGEMENT SNAPSHOT', style: 'mono' } },
          { type: 'statDisplay', props: { value: '14 d', label: 'Standard audit turnaround.', caption: 'Demo timeline — configure your actual delivery window.', size: 42 } },
          { type: 'button', props: { label: 'Schedule Discovery Call', url: 'https://example.com', variant: 'primary', arrow: 'right', fullWidth: true } },
        ],
      },
    ],
  },

  // 20. Interactive Motion — Expandable Offer Breakdown Accordion Card
  {
    id: 'flag-expandable-offer-card',
    featured: true,
    category: 'cards',
    name: 'Expandable Offer & Terms Breakdown Card',
    purpose: 'Interactive commercial offer card combining concise value framing with expandable eligibility, billing, and disclosure panels.',
    styleId: 'framer-inspired',
    design: { layout: 'stack', maxWidth: 680, padding: 28 },
    disclosure: { enabled: true, type: 'affiliate', placement: 'bottom', text: 'Demo offer layout — enter verified pricing and active partner terms before publishing.', relSponsored: true },
    tags: ['flagship', 'expandable', 'accordion', 'offer', 'card'],
    elements: [
      {
        type: 'group',
        props: { direction: 'between', gap: 12 },
        children: [
          { type: 'logo', props: { name: 'Verve Flow', logoKey: 'verve', tagline: 'Workflow Automation (Demo)' } },
          { type: 'badge', props: { text: 'VERIFIED TERMS SLOT', style: 'mono' } },
        ],
      },
      { type: 'heading', props: { text: 'Annual Team Workspace Plan With Priority Onboarding', level: 'h2', size: 28 } },
      { type: 'description', props: { text: 'Automate CRM handoffs, billing notifications, and editorial approvals without fragile brittle scripts.' } },
      {
        type: 'accordion',
        props: {
          items: [
            { title: 'Included capabilities & seat limits', body: 'Unlimited automated runs on core triggers, shared team templates, audit log history, and SSO support.', open: true },
            { title: 'Trial period & cancellation terms', body: 'Specify exact free-trial days, whether a credit card is required, and pro-rata cancellation rules here.', open: false },
            { title: 'Migration & onboarding support', body: 'Document included setup assistance or partner-exclusive onboarding credits accurately.', open: false },
          ],
        },
      },
      {
        type: 'group',
        props: { direction: 'between', gap: 12 },
        children: [
          { type: 'price', props: { amount: '', currency: 'USD', interval: '/month', discountLabel: 'Enter current annual savings' } },
          { type: 'button', props: { label: 'Inspect Official Offer', url: 'https://example.com', variant: 'dark-pill', arrow: 'up-right' } },
        ],
      },
    ],
  },

  // 21. Bold & Playful — Standalone Perforated VIP Voucher Ticket
  {
    id: 'flag-single-voucher-ticket',
    featured: true,
    category: 'cards',
    name: 'Perforated Single Voucher & Promo Ticket',
    purpose: 'Expressive standalone ticket card with giant display figure, perforated cutout notch divider, and full-width dark CTA bar.',
    styleId: 'bold-playful',
    design: { layout: 'stack', maxWidth: 380, padding: 26, background: '#DCFF55', stageBg: '#F8F8F4', borderRadius: 24 },
    disclosure: { enabled: true, type: 'commercial', placement: 'bottom', text: 'Demo voucher format — enter verified promotion terms.', relSponsored: true },
    tags: ['flagship', 'ticket', 'voucher', 'discount', 'playful'],
    elements: [
      { type: 'badge', props: { text: 'PARTNER PASS · 01', style: 'mono', showArrow: true } },
      { type: 'statDisplay', props: { value: '30', unit: 'DAY', verticalUnit: true, label: 'EXTENDED STUDIO TRIAL', caption: 'Kova Studio Pro · Demo Offer Pass', size: 60 } },
      { type: 'perforation', props: {} },
      { type: 'description', props: { text: 'Full access to design systems, multi-format exports, and team review links during your evaluation window.' } },
      { type: 'button', props: { label: 'Activate Partner Pass', url: 'https://example.com', variant: 'dark-pill', arrow: 'right', fullWidth: true } },
    ],
  },

  // 22. Framer Inspired — Tall Sidebar Spotlight Rail Card
  {
    id: 'flag-framer-sidebar-rail',
    featured: true,
    category: 'advertising',
    name: 'Framer-Style Illustrated Sidebar Rail Card',
    purpose: 'Portrait 320px sidebar spotlight combining bespoke organic illustration, tight display type, and circular launch button.',
    styleId: 'organic-creative',
    design: { layout: 'stack', maxWidth: 320, padding: 22, background: '#C8BFFF', text: '#111111', muted: '#2E2845', borderRadius: 22, bgGraphic: 'none' },
    disclosure: { enabled: true, type: 'sponsored', placement: 'bottom', text: 'Sponsored sidebar pick (demo).', relSponsored: true },
    tags: ['flagship', 'sidebar', 'rail', 'portrait', 'illustration'],
    elements: [
      { type: 'badge', props: { text: '01 / SIDEBAR PICK', style: 'mono', showArrow: true } },
      { type: 'artwork', props: { artworkKey: 'organic-magenta-bloom', aspectRatio: '4/3', mask: 'rounded' } },
      { type: 'heading', props: { text: 'Design systems that scale without agency bloat.', level: 'h3', size: 24 } },
      { type: 'description', props: { text: 'Demo sidebar placement for blogs, documentation hubs, and directories.' } },
      {
        type: 'group',
        props: { direction: 'between', gap: 10 },
        children: [
          { type: 'logo', props: { name: 'Forma', logoKey: 'forma', tagline: '' } },
          { type: 'button', props: { label: 'Open Forma', url: 'https://example.com', variant: 'circle', arrow: 'up-right' } },
        ],
      },
    ],
  },

  // 23. Premium Technology — Interactive ROI & Savings Studio Calculator
  {
    id: 'flag-interactive-roi-studio',
    featured: true,
    category: 'interactive',
    name: 'Obsidian Interactive Savings & ROI Estimator',
    purpose: 'Dark studio-grade interactive calculator where visitors enter their own spend assumptions to estimate annual savings.',
    styleId: 'premium-technology',
    design: { layout: 'stack', maxWidth: 820, padding: 30 },
    disclosure: { enabled: true, type: 'commercial', placement: 'bottom', text: 'Estimates are computed strictly from user-entered numbers. Contains commercial link.', relSponsored: true },
    tags: ['flagship', 'interactive', 'calculator', 'roi', 'dark'],
    elements: [
      { type: 'badge', props: { text: 'INTERACTIVE ESTIMATOR · USER ASSUMPTIONS', style: 'mono' } },
      { type: 'heading', props: { text: 'Estimate Annual SaaS Stack Consolidation Savings', level: 'h2', size: 28 } },
      { type: 'description', props: { text: 'Adjust monthly spend and timeframe below to model potential savings before comparing alternative providers.' } },
      {
        type: 'interactive',
        props: {
          widgetType: 'savings-calculator',
          title: 'Interactive Savings Model',
          currency: 'USD',
          ctaLabel: 'Compare Consolidated Plans',
          ctaUrl: 'https://example.com',
        },
      },
    ],
  },

  // 24. Bold & Playful — Interactive Stack Finder Quiz
  {
    id: 'flag-interactive-quiz-finder',
    featured: true,
    category: 'interactive',
    name: 'Interactive Commercial Stack Finder Quiz',
    purpose: 'Bright, approachable interactive selector matching visitors to the right software tier or partner offer in real time.',
    styleId: 'framer-inspired',
    design: { layout: 'stack', maxWidth: 800, padding: 28, background: '#FAF9F5' },
    disclosure: { enabled: true, type: 'affiliate', placement: 'bottom', text: 'Interactive demo selector — customize questions, outcomes, and partner URLs in Studio.', relSponsored: true },
    tags: ['flagship', 'interactive', 'quiz', 'finder', 'recommendations'],
    elements: [
      { type: 'badge', props: { text: 'INTERACTIVE FINDER · 30 SECONDS', style: 'mono', showArrow: true } },
      { type: 'heading', props: { text: 'Find the Right Publishing & Commerce Platform', level: 'h2', size: 28 } },
      {
        type: 'interactive',
        props: {
          widgetType: 'recommendation-quiz',
          title: 'Match Your Requirements',
          ctaLabel: 'Inspect Matched Platform',
          ctaUrl: 'https://example.com',
        },
      },
    ],
  },

  // 25. Premium Marketplace — Partner Logo Strip & Featured Trio
  {
    id: 'flag-partner-logo-showcase',
    featured: true,
    category: 'widgets',
    name: 'Curated Partner Ecosystem Showcase',
    purpose: 'Clean marketplace partner bar combining vector brand marks, concise value propositions, and direct circular links.',
    styleId: 'premium-marketplace',
    design: { layout: 'stack', maxWidth: 980, padding: 26 },
    disclosure: { enabled: true, type: 'partner', placement: 'bottom', text: 'Demo partner directory — replace with verified active partner programs.', relSponsored: true },
    tags: ['flagship', 'partners', 'logos', 'ecosystem', 'widget'],
    elements: [
      {
        type: 'group',
        props: { direction: 'between', gap: 10 },
        children: [
          { type: 'heading', props: { text: 'Verified Ecosystem Partners (Demo)', level: 'h3', size: 22 } },
          { type: 'badge', props: { text: '04 CURATED TOOLS', style: 'mono' } },
        ],
      },
      {
        type: 'resourceGrid',
        props: {
          showFilter: false,
          columns: 4,
          items: [
            { category: 'Cloud', logoKey: 'norr', title: 'Norr Cloud', description: 'Low-latency EU edge hosting for web apps.', tags: ['Hosting'], url: 'https://example.com' },
            { category: 'Commerce', logoKey: 'plinth', title: 'Plinth', description: 'Headless digital checkout & VAT invoicing.', tags: ['Checkout'], url: 'https://example.com' },
            { category: 'Email', logoKey: 'helio', title: 'Helio Mail', description: 'Deliverable transactional & digest email.', tags: ['Email'], url: 'https://example.com' },
            { category: 'Studio', logoKey: 'kova', title: 'Kova Studio', description: 'Modular creative asset & offer builder.', tags: ['Creative'], url: 'https://example.com' },
          ],
        },
      },
    ],
  },

  // 26. Swiss Editorial — Newsletter Digest Sponsor Block
  {
    id: 'flag-newsletter-sponsor',
    featured: true,
    category: 'newsletter',
    name: 'Editorial Newsletter Sponsor Spotlight',
    purpose: 'Refined email-friendly sponsor block with clean typographic hierarchy, crisp studio artwork, and single primary action.',
    styleId: 'swiss-editorial',
    design: { layout: 'stack', maxWidth: 600, padding: 28, bgGraphic: 'none' },
    disclosure: { enabled: true, type: 'sponsored', placement: 'top', text: 'PRESENTED BY LUMEN PRESS (DEMO NEWSLETTER SPONSOR)', relSponsored: true },
    tags: ['flagship', 'newsletter', 'email', 'sponsor', 'editorial'],
    elements: [
      { type: 'logo', props: { name: 'Lumen Press', logoKey: 'lumen', tagline: 'Independent Publishing' } },
      { type: 'heading', props: { text: 'Build a Reader-Supported Publication Without Platform Tax.', level: 'h2', size: 26 } },
      { type: 'artwork', props: { artworkKey: 'studio-laptop-analytics', aspectRatio: '16/9', mask: 'none' } },
      { type: 'description', props: { text: 'Exportable subscriber lists, crisp newsletter templates, and clean sponsor slot scheduling in one calm dashboard.' } },
      { type: 'button', props: { label: 'Read Partner Overview', url: 'https://example.com', variant: 'primary', arrow: 'right' } },
    ],
  },

  // 27. Bold & Playful — Social Square Graphic Drop Card (1:1)
  {
    id: 'flag-social-square-drop',
    featured: true,
    category: 'social',
    name: 'Social Square Organic Drop Card (1:1)',
    purpose: 'High-impact 1:1 square promotional graphic for LinkedIn, Instagram, and X with organic illustration and bold display type.',
    styleId: 'bold-playful',
    design: { layout: 'stack', maxWidth: 460, minHeight: 460, padding: 30, background: '#DDFF59', borderRadius: 26 },
    disclosure: { enabled: true, type: 'commercial', placement: 'bottom', text: 'Static graphic demo — links inside exported images are non-interactive on social platforms.', relSponsored: true },
    tags: ['flagship', 'social', 'square', '1:1', 'organic'],
    elements: [
      { type: 'badge', props: { text: 'NEW RELEASE · 2026 EDITION', style: 'mono', showArrow: true } },
      { type: 'artwork', props: { artworkKey: 'organic-cobalt-star', aspectRatio: '4/3', mask: 'rounded' } },
      { type: 'heading', props: { text: 'Design commercial components once. Publish everywhere.', level: 'h2', size: 30 } },
      { type: 'description', props: { text: 'Demo social drop card — customize headline, artwork colors, and export as crisp 2x PNG or SVG.' } },
    ],
  },

  // 28. Dark Luxury — Social Vertical Story Feature (9:16)
  {
    id: 'flag-social-story-dark',
    featured: true,
    category: 'social',
    name: 'Dark Luxury Vertical Story Card (9:16)',
    purpose: 'Tall 9:16 mobile story graphic pairing brushed-obsidian metal card visual, serif typography, and champagne gold accents.',
    styleId: 'dark-luxury',
    design: { layout: 'stack', maxWidth: 380, minHeight: 620, padding: 30 },
    disclosure: { enabled: true, type: 'advertisement', placement: 'top', text: 'AD · MIROX TREASURY (DEMO STORY)', relSponsored: true },
    tags: ['flagship', 'social', 'story', '9:16', 'luxury'],
    elements: [
      { type: 'logo', props: { name: 'Mirox Pay', logoKey: 'mirox', tagline: 'Private Business' } },
      { type: 'artwork', props: { artworkKey: 'studio-credit-card', aspectRatio: '4/3', mask: 'rounded' } },
      { type: 'heading', props: { text: 'Global Corporate Cards Crafted in Brushed Obsidian.', level: 'h2', size: 32 } },
      { type: 'description', props: { text: 'Real-time spend rules, automated VAT receipts, and multi-currency wallets for modern European companies.' } },
      { type: 'button', props: { label: 'Swipe / Tap to Explore', url: 'https://example.com', variant: 'primary', arrow: 'up-right', fullWidth: true } },
    ],
  },

  // 29. Product Showcase — Multi-Product Studio Shelf
  {
    id: 'flag-studio-product-shelf',
    featured: true,
    category: 'collections',
    name: 'Gallery Studio 3-Product Collection Shelf',
    purpose: 'Balanced 3-column commercial product collection featuring studio hardware artwork, concise specs, and direct action links.',
    styleId: 'product-showcase',
    design: { layout: 'stack', maxWidth: 1000, padding: 28 },
    disclosure: { enabled: true, type: 'affiliate', placement: 'bottom', text: 'Demo hardware shelf — link items directly to your Products & Services catalog.', relSponsored: true },
    tags: ['flagship', 'collection', 'ecommerce', 'shelf', 'studio'],
    elements: [
      {
        type: 'group',
        props: { direction: 'between', gap: 10 },
        children: [
          { type: 'heading', props: { text: 'Creator Desk Essentials (Demo Collection)', level: 'h2', size: 26 } },
          { type: 'badge', props: { text: '03 SELECTED OBJECTS', style: 'mono' } },
        ],
      },
      {
        type: 'collection',
        props: {
          columns: 3,
          items: [
            { title: 'Takt Monitor One', description: 'Closed-back reference studio headphones with aluminum yoke.', price: 'Enter price', artworkKey: 'studio-audio-hardware', ctaLabel: 'View Specs', url: 'https://example.com' },
            { title: 'Kanso 35mm Cinema Lens', description: 'Precision anodized prime optics for studio creator rigs.', price: 'Enter price', artworkKey: 'studio-camera-lens', ctaLabel: 'View Specs', url: 'https://example.com' },
            { title: 'Oslo Ceramic Brewer', description: 'Minimalist stoneware pour-over dripper in matte sand.', price: 'Enter price', artworkKey: 'studio-coffee-craft', ctaLabel: 'View Specs', url: 'https://example.com' },
          ],
        },
      },
    ],
  },

  // 30. Framer Inspired — Mobile App Spotlight Split Card
  {
    id: 'flag-mobile-app-showcase',
    featured: true,
    category: 'cards',
    name: 'Framer Mobile Product Launch Card',
    purpose: 'Clean high-contrast product card pairing crisp mobile UI studio render with structured highlights and dark pill CTA.',
    styleId: 'framer-inspired',
    design: { layout: 'asymmetric-left', maxWidth: 920, padding: 30, background: '#FFFFFF' },
    disclosure: { enabled: true, type: 'partner', placement: 'bottom', text: 'Demo mobile app promotion — customize brand, copy, and app store link.', relSponsored: true },
    tags: ['flagship', 'mobile', 'app', 'framer', 'product-card'],
    elements: [
      {
        type: 'group',
        props: { direction: 'column', gap: 14 },
        children: [
          { type: 'badge', props: { text: '01 / MOBILE COMMERCE APP (DEMO)', style: 'mono', showArrow: true } },
          { type: 'heading', props: { text: 'Plinth Mobile: Manage Drops & Partner Offers Anywhere.', level: 'h2', size: 30 } },
          { type: 'description', props: { text: 'Monitor live campaign catalogs, verify link destinations, and share clean product cards from a minimalist pocket interface.' } },
          { type: 'features', props: { items: ['Instant multi-currency price formatting', 'Clean QR & link handoff for creators', 'Zero ad trackers or third-party SDK bloat'] } },
          {
            type: 'group',
            props: { direction: 'row', gap: 10 },
            children: [
              { type: 'button', props: { label: 'Explore Plinth App', url: 'https://example.com', variant: 'dark-pill', arrow: 'up-right' } },
              { type: 'link', props: { label: 'View Release Notes', url: 'https://example.com' } },
            ],
          },
        ],
      },
      { type: 'artwork', props: { artworkKey: 'studio-mobile-commerce', aspectRatio: '4/3', mask: 'rounded' } },
    ],
  },
];
