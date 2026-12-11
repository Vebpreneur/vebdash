/**
 * Revenue Studio — Template Set A (v1.0.0)
 * Banners (54), Promotional Cards (44), Widgets (42) = 140 distinct templates.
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
  img: (alt, aspectRatio = '16/9', caption = '') => ({ type: 'image', props: { src: '', alt, aspectRatio, caption } }),
  logo: (name, tagline = '') => ({ type: 'logo', props: { name, src: '', tagline } }),
  icon: (iconName, label) => ({ type: 'icon', props: { iconName, label } }),
  video: (title, duration = '02:30') => ({ type: 'videoThumb', props: { title, duration, url: 'https://example.com' } }),
  price: (interval = '/month', discountLabel = '') => ({ type: 'price', props: { amount: '', previousAmount: '', currency: 'USD', interval, discountLabel } }),
  rating: (source = 'Editorial evaluation') => ({ type: 'rating', props: { score: '', maxScore: '5', source } }),
  btn: (label, variant = 'primary') => ({ type: 'button', props: { label, url: 'https://example.com', variant, openNewTab: true, relSponsored: true } }),
  link: (label) => ({ type: 'link', props: { label, url: 'https://example.com', openNewTab: true, relSponsored: true } }),
  feat: (items) => ({ type: 'features', props: { items } }),
  pc: (pros, cons, prosTitle = 'Strengths', consTitle = 'Considerations') => ({ type: 'proscons', props: { prosTitle, consTitle, pros, cons } }),
  list: (title, items) => ({ type: 'list', props: { title, items } }),
  col: (columns, items) => ({ type: 'collection', props: { columns, items } }),
  form: (title, submitLabel, fields) => ({ type: 'form', props: { title, submitLabel, fields, actionUrl: '', privacyNote: 'Configure your endpoint URL before publishing.' } }),
  div: () => ({ type: 'divider', props: {} }),
  grp: (direction, children, gap = 12) => ({ type: 'group', props: { direction, gap }, children }),
};

// 54 BANNERS
const BANNER_DEFS = [
  ['bnr-horiz-promo', 'Horizontal Promotional Banner', 'Wide single-row offer bar for page headers and mid-page sections.', 'premium-saas', 'horizontal', 980, 0, ['horizontal', 'promo', 'offer'], [
    E.grp('column', [E.badge('Featured Offer'), E.h('Streamline Your Commercial Stack', 'h3', 20), E.desc('Pair a clear headline with a single direct action button.')]),
    E.btn('Explore Offer'),
  ]],
  ['bnr-slim-notify', 'Slim Notification Bar', 'Low-height announcement strip for top-of-page notices.', 'compact', 'horizontal', 1080, 0, ['slim', 'notification', 'strip'], [
    E.badge('Announcement'), E.desc('Seasonal partner offer is now available for qualifying accounts.'), E.link('View Details'),
  ]],
  ['bnr-hero-launch', 'Full-Width Hero Promotion', 'High-impact hero banner for flagship product or partner launches.', 'modern-dark', 'stack', 1080, 240, ['hero', 'full-width', 'launch'], [
    E.badge('New Release'), E.h('Launch Your Next Campaign With Modular Assets', 'h2', 30), E.desc('Highlight core benefits, optional pricing, and primary and secondary actions.'),
    E.grp('row', [E.btn('Get Started'), E.btn('Compare Plans', 'secondary')]),
  ]],
  ['bnr-split-image', 'Split-Image Showcase Banner', 'Balanced two-column layout pairing editorial copy with product imagery.', 'scandinavian', 'split', 960, 0, ['split', 'image', 'product'], [
    E.grp('column', [E.badge('Partner Spotlight'), E.h('Built for Everyday Reliability', 'h3', 24), E.desc('Present visual proof alongside structured selling points.'), E.btn('View Product')]),
    E.img('Featured product showcase', '4/3'),
  ]],
  ['bnr-vertical-sky', 'Vertical Sidebar Banner', 'Tall portrait banner designed for desktop sidebars and rail slots.', 'clean-light', 'stack', 300, 420, ['vertical', 'sidebar', 'rail'], [
    E.logo('Partner Name'), E.img('Vertical creative preview', '3/4'), E.h('Compact Sidebar Offer', 'h4', 18), E.desc('Tailored for 300px sidebar slots without overflowing.'), E.btn('Open Offer'),
  ]],
  ['bnr-square-promo', 'Square Promotional Banner', '1:1 proportioned banner for grid insets and content sidebars.', 'ecommerce', 'stack', 360, 360, ['square', 'promo', 'grid'], [
    E.badge('Special Offer'), E.h('Square Feature Spotlight', 'h3', 22), E.desc('Balanced square layout with price placeholder and action.'), E.price('/yr', 'Save with annual plan'), E.btn('Claim Offer'),
  ]],
  ['bnr-text-minimal', 'Minimalist Text-Only Banner', 'Zero-image editorial banner for fast-loading content sites.', 'minimalist', 'horizontal', 860, 0, ['text-based', 'minimalist', 'fast'], [
    E.grp('column', [E.h('Recommended Partner Resource', 'h4', 18), E.desc('Direct, distraction-free callout for readers who value clarity.')]),
    E.btn('Visit Partner'),
  ]],
  ['bnr-discount-code', 'Discount & Promo Banner', 'Dedicated layout for verified coupon codes and limited-time terms.', 'bold-advertising', 'horizontal', 920, 0, ['discount', 'coupon', 'deal'], [
    E.grp('column', [E.badge('Verified Offer Terms'), E.h('Partner Discount Opportunity', 'h3', 22), E.desc('Enter actual offer details, eligibility terms, and expiration date.')]),
    E.grp('column', [E.price('', 'Enter verified discount'), E.btn('Redeem Offer')]),
  ]],
  ['bnr-service-consult', 'Service Consultation Banner', 'B2B service inquiry banner with credentials and CTA.', 'corporate', 'split', 960, 0, ['service', 'b2b', 'consultation'], [
    E.grp('column', [E.badge('Advisory Service'), E.h('Schedule a Discovery Review', 'h3', 24), E.desc('Outline scope, deliverables, and response expectations clearly.'), E.feat(['Tailored scope assessment', 'Transparent fixed-fee options'])]),
    E.grp('column', [E.logo('Service Provider'), E.btn('Request Consultation'), E.link('Review Service Scope')]),
  ]],
  ['bnr-product-feature', 'Product Feature Strip Banner', 'Product banner highlighting 3 verified capabilities inline.', 'premium-saas', 'stack', 940, 0, ['product', 'features', 'banner'], [
    E.grp('row', [E.logo('Product Name'), E.price('/month')]),
    E.h('Everything Needed in One Workspace', 'h3', 22),
    E.feat(['Capability one description', 'Capability two description', 'Capability three description']),
    E.btn('Explore Product'),
  ]],
  ['bnr-announce-update', 'Editorial Announcement Banner', 'Clean announcement block for major releases or partner updates.', 'editorial', 'stack', 880, 0, ['announcement', 'editorial', 'update'], [
    E.badge('Platform Update'), E.h('Announce New Availability or Program Changes', 'h3', 24), E.desc('Use clear factual language without artificial urgency.'), E.link('Read Release Details'),
  ]],
  ['bnr-image-fullbleed', 'Image-First Visual Banner', 'Wide visual banner placing a 16:9 image above concise offer copy.', 'luxury', 'stack', 960, 0, ['image-based', 'visual', 'wide'], [
    E.img('Wide visual campaign image', '16/9'),
    E.grp('row', [E.grp('column', [E.h('Visual Brand Presentation', 'h3', 22), E.desc('Refined typography beneath widescreen creative.')]), E.btn('Discover More')]),
  ]],
  ['bnr-lead-capture', 'Horizontal Lead Capture Banner', 'Wide banner combining value proposition with an embedded lead form.', 'clean-light', 'split', 960, 0, ['lead', 'form', 'newsletter'], [
    E.grp('column', [E.badge('Free Resource'), E.h('Download the Annual Industry Guide', 'h3', 22), E.desc('Deliver practical checklists or whitepapers to grow your audience.')]),
    E.form('Get Instant Access', 'Send Guide', [{ name: 'email', label: 'Email address', type: 'email', placeholder: 'name@company.com', required: true }]),
  ]],
  ['bnr-referral-dual', 'Referral Program Banner', 'Promote mutual referral benefits with clear eligibility terms.', 'scandinavian', 'horizontal', 920, 0, ['referral', 'partner', 'invite'], [
    E.grp('column', [E.badge('Referral Program'), E.h('Share With Colleagues & Peers', 'h3', 20), E.desc('Document exact referral terms and qualifying criteria here.')]),
    E.btn('Get Referral Link'),
  ]],
  ['bnr-free-trial', 'Free Trial Invitation Banner', 'Software trial banner clarifying trial duration and terms.', 'premium-saas', 'horizontal', 940, 0, ['trial', 'software', 'saas'], [
    E.grp('column', [E.badge('Trial Access'), E.h('Evaluate Before Committing', 'h3', 22), E.desc('State exact trial duration and whether payment details are required.')]),
    E.grp('row', [E.btn('Start Trial'), E.link('View Pricing')]),
  ]],
  ['bnr-video-promo', 'Video Demo Banner', 'Horizontal banner pairing offer copy with a video walkthrough link.', 'modern-dark', 'split', 960, 0, ['video', 'demo', 'walkthrough'], [
    E.grp('column', [E.badge('Product Tour'), E.h('See How the Workflow Operates', 'h3', 22), E.desc('Link directly to an authentic walkthrough or review video.'), E.btn('Visit Product Page')]),
    E.video('3-Minute Product Overview', '03:12'),
  ]],
  ['bnr-compare-cta', 'Comparison Bridge Banner', 'Guides readers from an article to a side-by-side comparison page.', 'neutral', 'horizontal', 900, 0, ['comparison', 'bridge', 'editorial'], [
    E.grp('column', [E.badge('Buyer Guide'), E.h('Still Deciding Between Providers?', 'h3', 20), E.desc('Compare verified specs, pricing tiers, and support terms side by side.')]),
    E.btn('Open Comparison'),
  ]],
  ['bnr-sidebar-compact', 'Compact Sidebar Link Box', 'Ultra-compact rail module for narrow blog sidebars.', 'compact', 'stack', 260, 0, ['sidebar', 'compact', 'narrow'], [
    E.badge('Recommended'), E.h('Essential Tool Pick', 'h4', 16), E.desc('Concise two-line rationale for sidebar readers.'), E.btn('Learn More'),
  ]],
  ['bnr-marketplace-deal', 'Marketplace Category Banner', 'Highlights a curated category or seasonal catalog collection.', 'marketplace', 'horizontal', 980, 0, ['marketplace', 'catalog', 'category'], [
    E.grp('column', [E.badge('Curated Category'), E.h('Explore Verified Category Offers', 'h3', 22), E.desc('Direct visitors straight into your highest-converting product category.')]),
    E.btn('Browse Category'),
  ]],
  ['bnr-glass-spotlight', 'Translucent Glass Hero Banner', 'Layered frosted-surface banner for modern dark or light websites.', 'glass', 'stack', 920, 0, ['glass', 'modern', 'hero'], [
    E.logo('Brand Partner'), E.h('Modern Translucent Promotion', 'h2', 26), E.desc('Designed to sit cleanly over textured or gradient host backgrounds.'), E.btn('Explore Solution'),
  ]],
  ['bnr-magazine-feature', 'Magazine Editorial Banner', 'High-contrast serif headline banner for news and magazine publishers.', 'magazine', 'split', 960, 0, ['magazine', 'editorial', 'publisher'], [
    E.grp('column', [E.badge('Editor Spotlight'), E.h('Inside This Month’s Recommended Service', 'h2', 26), E.desc('Editorial-first framing with crisp hairline rules and clear disclosure.')]),
    E.grp('column', [E.img('Editorial feature photo', '4/3'), E.btn('Read Partner Overview')]),
  ]],
  ['bnr-b2b-whitepaper', 'B2B Whitepaper Download Banner', 'Lead-gen banner built for research reports and benchmark PDFs.', 'corporate', 'split', 960, 0, ['b2b', 'whitepaper', 'lead'], [
    E.img('Report cover mockup', '3/4'),
    E.grp('column', [E.badge('Research Report'), E.h('2026 Commercial Operations Benchmark', 'h3', 22), E.desc('Summarize key chapters and takeaways honestly.'), E.feat(['Methodology overview', 'Regional pricing tables', 'Implementation checklist']), E.btn('Access Report')]),
  ]],
  ['bnr-newsletter-join', 'Newsletter Promotion Banner', 'Standalone banner promoting a recurring newsletter or digest.', 'editorial', 'horizontal', 920, 0, ['newsletter', 'subscribe', 'media'], [
    E.grp('column', [E.badge('Weekly Digest'), E.h('Curated Commercial Insights, Once a Week', 'h3', 21), E.desc('State publishing cadence and topics clearly so subscribers know what to expect.')]),
    E.btn('Subscribe Free'),
  ]],
  ['bnr-event-webinar', 'Webinar & Workshop Banner', 'Promotes a live session, product clinic, or partner workshop.', 'premium-saas', 'horizontal', 940, 0, ['webinar', 'event', 'registration'], [
    E.grp('column', [E.badge('Live Session · Enter Date & Time'), E.h('Practical Workshop: Optimizing Conversion Workflows', 'h3', 20), E.desc('Include speaker credentials, agenda highlights, and replay policy.')]),
    E.btn('Register Seat'),
  ]],
  ['bnr-bundle-promo', 'Multi-Item Bundle Banner', 'Highlights a combined product or service bundle with clear savings.', 'ecommerce', 'split', 960, 0, ['bundle', 'ecommerce', 'multi'], [
    E.grp('column', [E.badge('Complete Bundle'), E.h('Combined Starter Bundle', 'h3', 23), E.feat(['Primary item included', 'Companion add-on included', 'Extended support package']), E.price('', 'Bundle pricing')]),
    E.grp('column', [E.img('Bundle composition', '4/3'), E.btn('View Bundle Details')]),
  ]],
  ['bnr-own-service', 'Own Service Booking Banner', 'Direct-to-client banner for agency, consulting, or freelance offers.', 'scandinavian', 'horizontal', 920, 0, ['own-service', 'consulting', 'direct'], [
    E.grp('column', [E.badge('Direct Service'), E.h('Need Hands-On Implementation Support?', 'h3', 21), E.desc('Present your own services without affiliate disclosure when non-affiliated.')]),
    E.btn('Book Introductory Call'),
  ], { disclosure: { enabled: false, type: 'none', placement: 'none', text: '', relSponsored: false } }],
  ['bnr-own-product', 'Own Digital Product Banner', 'Promotes an in-house ebook, course, template pack, or software tool.', 'minimalist', 'split', 940, 0, ['own-product', 'digital', 'direct'], [
    E.grp('column', [E.badge('Digital Product'), E.h('Self-Paced Workbook & Templates', 'h3', 23), E.desc('Outline exact files included, format compatibility, and license terms.'), E.price('one-time'), E.btn('Purchase Access')]),
    E.img('Digital product preview', '16/9'),
  ], { disclosure: { enabled: false, type: 'none', placement: 'none', text: '', relSponsored: false } }],
  ['bnr-partner-dual', 'Dual Partner Co-Branded Banner', 'Displays two partner logos with a shared integration or offer.', 'corporate', 'horizontal', 960, 0, ['partner', 'integration', 'co-brand'], [
    E.grp('row', [E.logo('Partner A'), E.logo('Partner B')]),
    E.grp('column', [E.h('Seamless Integration Offer', 'h4', 18), E.desc('Highlight how both platforms connect and what users receive.')]),
    E.btn('Explore Integration'),
  ]],
  ['bnr-sticky-footer', 'Footer Strip Promo Banner', 'Low-profile banner tailored for article or page footers.', 'neutral', 'horizontal', 1020, 0, ['footer', 'strip', 'compact'], [
    E.desc('Looking for a verified solution? Explore our maintained directory of partner tools.'),
    E.btn('Browse Directory'),
  ]],
  ['bnr-membership', 'Membership & Community Banner', 'Promotes recurring membership access with clear member perks.', 'luxury', 'split', 960, 0, ['membership', 'recurring', 'community'], [
    E.grp('column', [E.badge('Member Access'), E.h('Join the Annual Member Network', 'h3', 24), E.desc('Detail member benefits, billing cadence, and cancellation policy.')]),
    E.grp('column', [E.feat(['Full archive access', 'Monthly live Q&A sessions', 'Cancel anytime']), E.btn('Join Membership')]),
  ]],
  // Additional 24 specialized banners to reach 54 genuine distinct banners
  ['bnr-app-download', 'Mobile App Promotion Banner', 'Directs web visitors to iOS and Android store listings.', 'clean-light', 'horizontal', 920, 0, ['mobile', 'app', 'download'], [
    E.grp('column', [E.badge('Mobile App'), E.h('Take Your Workspace Anywhere', 'h3', 20), E.desc('Highlight offline access and cross-device capabilities.')]),
    E.grp('row', [E.btn('App Store'), E.btn('Google Play', 'secondary')]),
  ]],
  ['bnr-enterprise-sec', 'Enterprise Compliance Banner', 'Highlights security standards and custom enterprise contracts.', 'corporate', 'horizontal', 980, 0, ['enterprise', 'security', 'b2b'], [
    E.grp('column', [E.badge('Enterprise Ready'), E.h('Custom Governance & Dedicated Support', 'h3', 21), E.desc('Specify SSO, audit logs, and SLA availability truthfully.')]),
    E.btn('Contact Sales'),
  ]],
  ['bnr-migration', 'Provider Switch / Migration Banner', 'Targets users switching from a legacy provider with onboarding help.', 'premium-saas', 'horizontal', 940, 0, ['migration', 'switch', 'onboarding'], [
    E.grp('column', [E.badge('Guided Migration'), E.h('Switch Without Losing Historical Data', 'h3', 21), E.desc('Explain available import tools and assisted migration support.')]),
    E.btn('See Migration Guide'),
  ]],
  ['bnr-nonprofit', 'Non-Commercial Recommendation Banner', 'Editorial recommendation with explicit non-commercial framing.', 'scandinavian', 'horizontal', 880, 0, ['non-commercial', 'editorial', 'resource'], [
    E.grp('column', [E.badge('Independent Resource'), E.h('Open-Source Tool Worth Knowing', 'h4', 19), E.desc('Editorial recommendation with no affiliate relationship.')]),
    E.link('Visit Project Website'),
  ], { disclosure: { enabled: true, type: 'partner', placement: 'bottom', text: 'Non-commercial recommendation — no commission is earned.', relSponsored: false } }],
  ['bnr-seasonal-guide', 'Seasonal Campaign Banner', 'Wide header banner for Q4, spring, or back-to-work campaigns.', 'bold-advertising', 'stack', 980, 0, ['seasonal', 'campaign', 'promo'], [
    E.badge('Seasonal Campaign · Enter Dates'), E.h('Curated Offers for the Upcoming Quarter', 'h2', 26), E.desc('Organize verified partner offers under one unified campaign theme.'), E.btn('View All Seasonal Offers'),
  ]],
  ['bnr-vertical-Tall', 'Skyscraper Ad Banner (160x600 Style)', 'Narrow vertical placement engineered for tall sidebar spaces.', 'minimalist', 'stack', 220, 500, ['skyscraper', 'vertical', 'sidebar'], [
    E.logo('Brand'), E.div(), E.h('Focused Message', 'h4', 17), E.desc('Short vertical copy for narrow ad rails.'), E.img('Vertical accent graphic', '3/4'), E.btn('Explore'),
  ]],
  ['bnr-pricing-anchor', 'Pricing Transparency Banner', 'Leads directly with clear entry pricing and billing frequency.', 'ecommerce', 'horizontal', 920, 0, ['pricing', 'transparent', 'offer'], [
    E.grp('column', [E.badge('Transparent Pricing'), E.h('Start With a Predictable Plan', 'h3', 21), E.desc('No hidden setup fees. Enter actual verified pricing below.')]),
    E.grp('column', [E.price('/month'), E.btn('See Plans')]),
  ]],
  ['bnr-review-verdict', 'Quick Verdict Banner', 'Summarizes an editorial review score and primary link.', 'editorial', 'horizontal', 900, 0, ['review', 'verdict', 'rating'], [
    E.grp('column', [E.badge('Review Summary'), E.h('Tested & Evaluated Solution', 'h3', 20), E.rating('Independent editorial review')]),
    E.grp('row', [E.btn('Visit Provider'), E.link('Read Full Review')]),
  ]],
  ['bnr-checklist-promo', 'Checklist Resource Banner', 'Offers a practical checklist with 3 bullet previews.', 'clean-light', 'split', 940, 0, ['checklist', 'resource', 'lead'], [
    E.grp('column', [E.badge('Actionable Template'), E.h('Pre-Launch Audit Checklist', 'h3', 22), E.desc('A concise framework readers can apply immediately.')]),
    E.grp('column', [E.feat(['12-point technical check', 'Commercial compliance review', 'Export readiness criteria']), E.btn('Download Checklist')]),
  ]],
  ['bnr-case-outcome', 'Case Study Highlight Banner', 'Frames a real documented customer story with attribution.', 'corporate', 'horizontal', 940, 0, ['case-study', 'proof', 'b2b'], [
    E.grp('column', [E.badge('Customer Story'), E.h('How Team X Restructured Their Workflow', 'h3', 21), E.desc('Document verifiable before-and-after outcomes with client attribution.')]),
    E.btn('Read Case Study'),
  ]],
  ['bnr-api-dev', 'Developer & API Partner Banner', 'Technical dark banner for developer tools, hosting, and APIs.', 'modern-dark', 'horizontal', 960, 0, ['developer', 'api', 'saas'], [
    E.grp('column', [E.badge('Developer Platform'), E.h('Reliable Infrastructure & Clean Documentation', 'h3', 21), E.desc('Highlight SDK support, rate limits, and sandbox access.')]),
    E.grp('row', [E.btn('Read Docs'), E.btn('Start Free Tier', 'secondary')]),
  ]],
  ['bnr-local-service', 'Regional / Local Service Banner', 'Service banner emphasizing geographic coverage and contact options.', 'scandinavian', 'horizontal', 900, 0, ['local', 'regional', 'service'], [
    E.grp('column', [E.badge('Regional Coverage · Specify Area'), E.h('Certified Local Service Provider', 'h3', 21), E.desc('State service regions, response windows, and booking method.')]),
    E.btn('Request Quote'),
  ]],
  ['bnr-podcast-sponsor', 'Podcast & Media Sponsor Banner', 'Reads cleanly as a companion block on episode show-notes pages.', 'editorial', 'stack', 860, 0, ['podcast', 'sponsor', 'show-notes'], [
    E.badge('Episode Sponsor'), E.logo('Sponsor Brand', 'Partner of this episode'), E.desc('Thank your sponsor and explain the verified offer or landing page for listeners.'), E.btn('Visit Sponsor Page'),
  ], { disclosure: { enabled: true, type: 'sponsored', placement: 'top', text: 'Sponsored message', relSponsored: true } }],
  ['bnr-course-enroll', 'Course & Training Banner', 'Promotes an educational cohort or self-paced training program.', 'clean-light', 'split', 960, 0, ['course', 'education', 'training'], [
    E.grp('column', [E.badge('Structured Training'), E.h('Master Core Skills in 6 Modules', 'h3', 23), E.desc('Detail syllabus duration, prerequisites, and certificate policy.')]),
    E.grp('column', [E.price('one-time'), E.btn('View Syllabus')]),
  ]],
  ['bnr-hardware-gear', 'Hardware & Gear Spotlight Banner', 'E-commerce banner tailored for physical gear and accessories.', 'ecommerce', 'split', 960, 0, ['hardware', 'physical', 'ecommerce'], [
    E.img('Physical product photography', '4/3'),
    E.grp('column', [E.badge('Equipment Pick'), E.h('Durable Studio Hardware', 'h3', 22), E.desc('List exact dimensions, compatibility, and retailer availability.'), E.price(''), E.btn('Check Availability')]),
  ]],
  ['bnr-book-release', 'Book & Publication Banner', 'Editorial banner for books, guides, and printed editions.', 'magazine', 'split', 900, 0, ['book', 'publication', 'reading'], [
    E.img('Book cover artwork', '3/4'),
    E.grp('column', [E.badge('Recommended Reading'), E.h('Title of Featured Publication', 'h3', 24), E.desc('Author name, edition year, and concise editorial synopsis.'), E.btn('Find at Retailer')]),
  ]],
  ['bnr-directory-cta', 'Directory Listing Upgrade Banner', 'Invites businesses to claim or upgrade a directory listing.', 'marketplace', 'horizontal', 940, 0, ['directory', 'listing', 'marketplace'], [
    E.grp('column', [E.badge('For Providers'), E.h('List Your Product in This Directory', 'h3', 20), E.desc('Explain verification steps and featured placement availability.')]),
    E.btn('Submit Listing'),
  ]],
  ['bnr-recurring-sub', 'Recurring Subscription Banner', 'Highlights monthly or annual subscription value transparently.', 'premium-saas', 'horizontal', 940, 0, ['subscription', 'recurring', 'saas'], [
    E.grp('column', [E.badge('Flexible Subscription'), E.h('Monthly or Annual Billing Options', 'h3', 21), E.desc('Clarify renewal terms and what is included at every tier.')]),
    E.grp('column', [E.price('/month'), E.btn('Compare Tiers')]),
  ]],
  ['bnr-template-pack', 'Resource Pack Banner', 'Promotes downloadable kits, assets, or spreadsheets.', 'neutral', 'horizontal', 920, 0, ['templates', 'pack', 'resources'], [
    E.grp('column', [E.badge('Downloadable Kit'), E.h('Ready-to-Use Operational Templates', 'h3', 20), E.desc('List file formats included and commercial usage rights.')]),
    E.btn('Inspect Pack'),
  ]],
  ['bnr-minimal-centered', 'Centered Minimal Announcement', 'Centered single-column banner for landing pages and blog headers.', 'minimalist', 'stack', 780, 0, ['centered', 'minimal', 'clean'], [
    E.badge('Featured Partner'), E.h('Focused Single-Column Callout', 'h2', 26), E.desc('Clean centered layout with restrained typography and clear CTA.'), E.btn('Explore Now'),
  ], { design: { align: 'center' } }],
  ['bnr-dark-split', 'Dark Split Conversion Banner', 'High-contrast dark two-column banner for modern product promotions.', 'modern-dark', 'split', 960, 0, ['dark', 'split', 'conversion'], [
    E.grp('column', [E.badge('Featured Solution'), E.h('Built for High-Clarity Teams', 'h3', 24), E.desc('High contrast dark canvas that stands out inside light articles.'), E.btn('Learn More')]),
    E.feat(['Fast onboarding workflow', 'Transparent commercial terms', 'Zero lock-in export']),
  ]],
  ['bnr-luxury-strip', 'Luxury Horizontal Strip', 'Refined dark serif strip for premium retail, hospitality, or travel.', 'luxury', 'horizontal', 980, 0, ['luxury', 'serif', 'premium'], [
    E.grp('column', [E.badge('Curated Selection'), E.h('Bespoke Experience & Partner Privileges', 'h3', 22), E.desc('Understated luxury presentation with generous whitespace.')]),
    E.btn('Explore Collection'),
  ]],
  ['bnr-alert-expiry', 'Offer Terms Reminder Banner', 'Transparent notice reminding readers to verify live offer terms.', 'compact', 'horizontal', 900, 0, ['terms', 'notice', 'transparent'], [
    E.grp('column', [E.badge('Offer Notice'), E.desc('Verify current pricing and regional eligibility on the partner’s official checkout page.')]),
    E.link('Check Live Terms'),
  ]],
  ['bnr-square-visual', 'Square Visual Ad Tile', 'Balanced 400x400 creative tile for sidebar or grid advertising.', 'bold-advertising', 'stack', 400, 380, ['square', 'tile', 'advertising'], [
    E.img('Square campaign creative', '1/1'), E.h('Square Campaign Headline', 'h4', 19), E.btn('Open Landing Page'),
  ]],
];

// 44 PROMOTIONAL CARDS
const CARD_DEFS = [
  ['crd-product-std', 'Standard Product Card', 'Versatile single-product card with image, price, summary, and CTA.', 'ecommerce', 'stack', 380, 0, ['product', 'card', 'ecommerce'], [
    E.img('Product photo', '4/3'), E.badge('Product'), E.h('Product Name', 'h3', 20), E.desc('Concise factual summary of key specifications and intended use.'), E.price(''), E.btn('View Product'),
  ]],
  ['crd-service-pro', 'Professional Service Card', 'Structured card for agencies, consultants, and recurring services.', 'corporate', 'stack', 400, 0, ['service', 'card', 'b2b'], [
    E.logo('Service Provider'), E.h('Advisory & Implementation Service', 'h3', 20), E.desc('Describe deliverables, turnaround window, and ideal client profile.'), E.feat(['Deliverable one', 'Deliverable two', 'Clear scope agreement']), E.btn('Request Details'),
  ]],
  ['crd-partner-rec', 'Partner Recommendation Card', 'Clean card highlighting an official or affiliate partner.', 'premium-saas', 'stack', 420, 0, ['partner', 'recommendation', 'affiliate'], [
    E.grp('row', [E.logo('Partner Name'), E.badge('Partner Pick')]),
    E.desc('Explain clearly why this partner is recommended and who benefits most.'),
    E.grp('row', [E.btn('Visit Partner'), E.link('View Terms')]),
  ]],
  ['crd-company-profile', 'Company Profile Card', 'Directory-ready company card with metadata and website link.', 'marketplace', 'stack', 420, 0, ['company', 'profile', 'directory'], [
    E.logo('Company Name', 'Category · Region'), E.desc('Factual company overview, founding focus, and core offerings.'), E.div(), E.link('Visit Official Website'),
  ]],
  ['crd-resource-guide', 'Resource & Guide Card', 'Highlights an educational guide, tool, or documentation hub.', 'scandinavian', 'stack', 390, 0, ['resource', 'guide', 'content'], [
    E.badge('Curated Resource'), E.h('Practical Industry Reference Guide', 'h3', 19), E.desc('Summarize what the reader will learn or gain from this resource.'), E.link('Open Resource'),
  ]],
  ['crd-software-saas', 'Software & SaaS Card', 'Software card with pricing tier, feature list, and trial link.', 'premium-saas', 'stack', 410, 0, ['software', 'saas', 'trial'], [
    E.grp('row', [E.logo('Software Name'), E.price('/month')]),
    E.desc('Core problem solved, supported platforms, and deployment model.'),
    E.feat(['Key integration support', 'Team permissions', 'Exportable data']),
    E.btn('Start Trial'),
  ]],
  ['crd-featured-rec', 'Featured Recommendation Card', 'Elevated highlight card for your top recommended choice.', 'clean-light', 'stack', 460, 0, ['featured', 'recommendation', 'top-pick'], [
    E.badge('Featured Recommendation'), E.h('Top Choice for Most Workflows', 'h3', 22), E.rating('Editorial testing'), E.desc('Outline the specific criteria that earned this recommendation.'), E.feat(['Strong reliability', 'Clear documentation', 'Predictable pricing']), E.btn('Explore Top Pick'),
  ]],
  ['crd-offer-promo', 'Promotional Offer Card', 'Dedicated offer card displaying verified discount terms and expiry.', 'bold-advertising', 'stack', 400, 0, ['offer', 'promo', 'discount'], [
    E.badge('Active Offer · Enter Expiry'), E.h('Verified Partner Offer', 'h3', 22), E.price('/yr', 'Enter verified discount'), E.desc('State qualifying plan and any regional or new-customer conditions.'), E.btn('Claim Offer'),
  ]],
  ['crd-deal-compact', 'Compact Deal Card', 'Tight vertical deal card for multi-column deal grids.', 'compact', 'stack', 320, 0, ['deal', 'compact', 'grid'], [
    E.badge('Deal'), E.h('Concise Deal Headline', 'h4', 17), E.price(''), E.btn('Open Deal'),
  ]],
  ['crd-premium-dark', 'Premium Dark Recommendation Card', 'Dark-surface spotlight card with crisp contrast and clean hierarchy.', 'modern-dark', 'stack', 440, 0, ['premium', 'dark', 'recommendation'], [
    E.badge('Editor Pick'), E.logo('Brand Name'), E.h('High-Impact Commercial Showcase', 'h3', 22), E.desc('Designed to command attention inside technical or modern sites.'), E.price('/month'), E.btn('Explore Solution'),
  ]],
  ['crd-product-review', 'Product Review Summary Card', 'Editorial review card with rating, pros/cons, and affiliate link.', 'editorial', 'stack', 520, 0, ['review', 'pros-cons', 'editorial'], [
    E.badge('Hands-On Review'), E.h('Product Review Verdict', 'h3', 22), E.rating('Verified editorial review'), E.desc('Concise verdict summarizing real-world testing observations.'), E.pc(['Consistent performance', 'Clear setup'], ['Limited customization on entry tier']), E.btn('Check Current Price'),
  ]],
  ['crd-alternative', 'Alternative Service Card', 'Positions a credible alternative for readers comparing options.', 'neutral', 'stack', 420, 0, ['alternative', 'comparison', 'service'], [
    E.badge('Alternative Option'), E.h('Considering an Alternative Provider?', 'h3', 20), E.desc('Explain the exact use-cases where this alternative is a better fit.'), E.feat(['Lower entry threshold', 'Simpler billing structure']), E.btn('Compare Alternative'),
  ]],
  ['crd-minimal-link', 'Minimal Link Card', 'Clean single-line-inspired link card with zero visual clutter.', 'minimalist', 'horizontal', 560, 0, ['minimal', 'link', 'clean'], [
    E.grp('column', [E.h('Direct Resource Link', 'h4', 17), E.desc('One-sentence factual summary of the destination.')]),
    E.link('Visit'),
  ]],
  ['crd-horizontal-prod', 'Horizontal Product Card', 'Split image-left, specs-right product card for wide article columns.', 'ecommerce', 'split', 680, 0, ['horizontal', 'product', 'split'], [
    E.img('Product image', '4/3'),
    E.grp('column', [E.badge('Product Highlight'), E.h('Horizontal Product Title', 'h3', 21), E.desc('Summary of materials, specs, and compatibility.'), E.price(''), E.btn('View Offer')]),
  ]],
  ['crd-video-card', 'Video Review Card', 'Card featuring a walkthrough video preview alongside CTA.', 'clean-light', 'stack', 440, 0, ['video', 'review', 'media'], [
    E.badge('Video Walkthrough'), E.h('Watch Before You Decide', 'h3', 20), E.video('Full Feature Walkthrough', '04:18'), E.desc('Key takeaways covered in the video demonstration.'), E.btn('Try It Yourself'),
  ]],
  ['crd-bundle-card', 'Starter Bundle Card', 'Presents a curated bundle with included items list.', 'scandinavian', 'stack', 420, 0, ['bundle', 'starter', 'kit'], [
    E.badge('Bundle'), E.h('All-in-One Starter Kit', 'h3', 21), E.feat(['Item 1 included', 'Item 2 included', 'Item 3 included']), E.price('one-time'), E.btn('View Bundle'),
  ]],
  ['crd-lead-magnet', 'Lead Magnet Card', 'Card with embedded form to capture emails in exchange for a guide.', 'premium-saas', 'stack', 420, 0, ['lead', 'form', 'download'], [
    E.badge('Free Download'), E.h('Commercial Planning Workbook', 'h3', 20), E.desc('Receive the structured PDF checklist directly.'),
    E.form('', 'Download Now', [{ name: 'email', label: 'Email', type: 'email', placeholder: 'you@domain.com', required: true }]),
  ]],
  ['crd-case-study', 'Case Study Card', 'Structured B2B proof card linking to a full case study.', 'corporate', 'stack', 440, 0, ['case-study', 'b2b', 'proof'], [
    E.badge('Case Study · Industry'), E.h('Verified Workflow Outcome', 'h3', 20), E.desc('Summarize the baseline challenge, change implemented, and measurable result.'), E.link('Read Full Story'),
  ]],
  ['crd-membership-tier', 'Membership Plan Card', 'Single pricing/membership tier card with transparent billing.', 'luxury', 'stack', 380, 0, ['membership', 'pricing', 'tier'], [
    E.badge('For Scaling Teams'), E.h('Professional Membership', 'h3', 22), E.price('/month'), E.feat(['Concrete allowance 1', 'Concrete allowance 2', 'Priority support SLA']), E.btn('Select Plan'),
  ]],
  ['crd-book-card', 'Book Recommendation Card', 'Clean editorial card for books with cover image and retailer link.', 'editorial', 'split', 560, 0, ['book', 'reading', 'editorial'], [
    E.img('Book cover', '3/4'),
    E.grp('column', [E.badge('Recommended Book'), E.h('Book Title & Subtitle', 'h3', 20), E.desc('Author name and concise explanation of why this book is worth reading.'), E.btn('View at Bookstore')]),
  ]],
  // 24 more genuinely distinct cards to reach 44
  ['crd-hosting-plan', 'Hosting & Cloud Plan Card', 'Technical spec card for cloud, hosting, or infrastructure offers.', 'modern-dark', 'stack', 400, 0, ['hosting', 'cloud', 'tech'], [
    E.logo('Cloud Provider'), E.h('Managed Cloud Instance', 'h3', 20), E.price('/month'), E.feat(['Specify vCPU & RAM', 'Specify storage & bandwidth', 'Specify region coverage']), E.btn('Deploy Plan'),
  ]],
  ['crd-finance-prod', 'Financial Product Summary Card', 'Compliance-ready card for banking, cards, or fintech disclosures.', 'corporate', 'stack', 460, 0, ['finance', 'compliance', 'card'], [
    E.badge('Financial Product Information'), E.h('Account or Service Name', 'h3', 20), E.desc('List verified fees, rates, and eligibility criteria from the official issuer.'), E.feat(['Fee structure', 'Key terms', 'Jurisdiction']), E.btn('Review Official Terms'),
  ], { disclosure: { enabled: true, type: 'affiliate', placement: 'top', text: 'Commercial information. Verify official terms, fees, and eligibility directly with the provider.', relSponsored: true } }],
  ['crd-travel-stay', 'Travel & Hospitality Card', 'Editorial card for hotels, retreats, or travel services.', 'luxury', 'stack', 400, 0, ['travel', 'hospitality', 'stay'], [
    E.img('Destination view', '16/9'), E.badge('Location · Category'), E.h('Property or Experience Name', 'h3', 21), E.desc('Highlight seasonal suitability, amenities, and booking policies.'), E.btn('Check Dates'),
  ]],
  ['crd-course-card', 'Online Course Card', 'Educational card listing syllabus length, level, and enrollment link.', 'clean-light', 'stack', 400, 0, ['course', 'learning', 'education'], [
    E.img('Course preview', '16/9'), E.badge('Self-Paced · Beginner to Pro'), E.h('Course Title', 'h3', 20), E.desc('What students build and the practical outcome of completing the curriculum.'), E.price('one-time'), E.btn('Inspect Curriculum'),
  ]],
  ['crd-tool-micro', 'Micro Tool Card', 'Ultra-lean card for toolboxes and resource roundups.', 'minimalist', 'stack', 300, 0, ['tool', 'micro', 'compact'], [
    E.logo('Tool Name'), E.desc('Single-line description of what the tool does best.'), E.link('Open Tool'),
  ]],
  ['crd-marketplace-item', 'Marketplace Listing Card', 'Structured seller/item card for multi-vendor directories.', 'marketplace', 'stack', 360, 0, ['marketplace', 'listing', 'vendor'], [
    E.img('Listing thumbnail', '4/3'), E.h('Marketplace Listing Title', 'h4', 18), E.desc('Seller name · Verified category'), E.price(''), E.btn('View Listing'),
  ]],
  ['crd-agency-partner', 'Certified Agency Card', 'Showcases a vetted service partner with specialty tags.', 'corporate', 'stack', 420, 0, ['agency', 'partner', 'directory'], [
    E.logo('Agency Name', 'Location'), E.desc('Core service specialties, team size, and typical engagement scope.'), E.feat(['Specialty 1', 'Specialty 2']), E.btn('Inquire With Agency'),
  ]],
  ['crd-event-pass', 'Conference & Event Card', 'Promotes a conference, summit, or local meetup.', 'magazine', 'stack', 400, 0, ['event', 'conference', 'ticket'], [
    E.badge('Date · City / Online'), E.h('Annual Industry Summit', 'h3', 22), E.desc('Key themes, speakers, and pass categories.'), E.price(''), E.btn('View Tickets'),
  ]],
  ['crd-podcast-card', 'Podcast Episode Recommendation', 'Highlights a recommended podcast or audio series.', 'scandinavian', 'stack', 400, 0, ['podcast', 'audio', 'media'], [
    E.badge('Audio Series'), E.h('Show Title & Episode Topic', 'h3', 20), E.desc('Why listeners in this niche will find this episode valuable.'), E.btn('Listen Now'),
  ]],
  ['crd-glass-card', 'Frosted Glass Offer Card', 'Translucent glass card for contemporary marketing sites.', 'glass', 'stack', 400, 0, ['glass', 'modern', 'offer'], [
    E.badge('Featured Offer'), E.h('Clean Glass Presentation', 'h3', 21), E.desc('Pairs crisp dark typography with soft translucent borders.'), E.btn('Explore Offer'),
  ]],
  ['crd-newsletter-card', 'Newsletter Recommendation Card', 'Cross-promotes a partner newsletter with publishing cadence.', 'editorial', 'stack', 400, 0, ['newsletter', 'cross-promo', 'media'], [
    E.badge('Recommended Newsletter · Weekly'), E.h('Publication Name', 'h3', 20), E.desc('Editorial focus and what readers receive in each edition.'), E.btn('Read Sample Issue'),
  ]],
  ['crd-hardware-spec', 'Technical Spec Card', 'Compact hardware card focused on concrete specifications.', 'neutral', 'stack', 400, 0, ['hardware', 'specs', 'tech'], [
    E.img('Hardware angle', '16/9'), E.h('Model Name & Revision', 'h3', 19), E.feat(['Spec 1: Dimension / Weight', 'Spec 2: Connectivity', 'Spec 3: Warranty']), E.price(''), E.btn('Compare Retailers'),
  ]],
  ['crd-coupon-card', 'Verified Voucher Card', 'Displays promo terms and redemption instructions transparently.', 'bold-advertising', 'stack', 380, 0, ['coupon', 'voucher', 'discount'], [
    E.badge('Promo Code · Verify Terms'), E.h('Partner Code: ENTERCODE', 'h3', 21), E.desc('Apply at checkout on eligible plans. Document expiration date clearly.'), E.btn('Go to Partner'),
  ]],
  ['crd-software-addon', 'Plugin & Extension Card', 'Designed for WordPress plugins, browser extensions, or app add-ons.', 'premium-saas', 'stack', 380, 0, ['plugin', 'extension', 'software'], [
    E.grp('row', [E.icon('box', 'Extension'), E.badge('Compatibility')]),
    E.h('Extension Name', 'h3', 19), E.desc('Specific problem solved and installation requirements.'), E.btn('View Extension'),
  ]],
  ['crd-gift-pick', 'Gift Guide Single Card', 'Editorial card tailored for seasonal gift guides.', 'scandinavian', 'stack', 360, 0, ['gift', 'guide', 'ecommerce'], [
    E.img('Gift item image', '1/1'), E.badge('For Practical Minimalists'), E.h('Curated Gift Idea', 'h3', 19), E.desc('Why it makes a thoughtful gift and who it suits best.'), E.price(''), E.btn('Shop Item'),
  ]],
  ['crd-local-business', 'Local Business Spotlight Card', 'Highlights a regional shop, studio, or clinic.', 'clean-light', 'stack', 400, 0, ['local', 'business', 'directory'], [
    E.badge('City · Neighborhood'), E.h('Business Name', 'h3', 20), E.desc('Opening hours, primary specialty, and booking instructions.'), E.btn('Visit Website'),
  ]],
  ['crd-b2b-demo', 'Software Demo Request Card', 'Conversion-oriented card inviting qualified buyers to book a demo.', 'corporate', 'stack', 420, 0, ['demo', 'b2b', 'saas'], [
    E.logo('Platform Name'), E.h('See It With Your Own Data', 'h3', 21), E.desc('Book a guided walkthrough tailored to your team size and compliance needs.'), E.btn('Book Live Demo'),
  ]],
  ['crd-free-tool', 'Free Utility / Calculator Card', 'Promotes a free companion utility or open resource.', 'minimalist', 'stack', 380, 0, ['free', 'utility', 'resource'], [
    E.badge('Free Resource'), E.h('Open Utility Name', 'h3', 19), E.desc('Describe the utility’s output and note that no purchase is required.'), E.btn('Open Tool'),
  ]],
  ['crd-editorial-quote', 'Editorial Note & Pick Card', 'Pairs a personal editorial note with a partner recommendation.', 'magazine', 'stack', 440, 0, ['editorial', 'note', 'review'], [
    E.badge('Why We Recommend It'), E.h('Editor’s Perspective', 'h3', 21), E.rich(['Explain first-hand experience, how long the product was used, and where it excels.']), E.btn('Visit Official Site'),
  ]],
  ['crd-dual-cta', 'Dual-Action Offer Card', 'Offers primary purchase/signup link plus a secondary documentation link.', 'premium-saas', 'stack', 430, 0, ['dual-cta', 'offer', 'saas'], [
    E.badge('Flexible Entry'), E.h('Start Free or Explore Enterprise', 'h3', 21), E.desc('Give both self-serve visitors and enterprise buyers a clear next step.'), E.grp('row', [E.btn('Start Free'), E.btn('View Pricing', 'secondary')]),
  ]],
  ['crd-subscription-box', 'Subscription Box Card', 'Designed for curated recurring physical delivery boxes.', 'ecommerce', 'stack', 380, 0, ['subscription', 'box', 'physical'], [
    E.img('Subscription box contents', '4/3'), E.badge('Monthly Delivery'), E.h('Curated Box Name', 'h3', 20), E.desc('Detail typical box contents, shipping regions, and pause policy.'), E.price('/box'), E.btn('Explore Box'),
  ]],
  ['crd-dark-minimal', 'Dark Minimalist Spotlight', 'Clean monochrome dark card for developer blogs and portfolios.', 'modern-dark', 'stack', 400, 0, ['dark', 'minimal', 'developer'], [
    E.badge('Stack Pick'), E.h('Minimalist Tool Spotlight', 'h3', 20), E.desc('Restrained dark card designed for technical documentation and blogs.'), E.link('Explore Project'),
  ]],
  ['crd-warranty-trust', 'Guarantee & Terms Card', 'Emphasizes verified refund windows, warranties, and support terms.', 'clean-light', 'stack', 420, 0, ['guarantee', 'trust', 'terms'], [
    E.icon('shield', 'Verified Policy'), E.h('Clear Return & Support Terms', 'h3', 20), E.desc('Summarize actual published warranty or refund terms with a link to official policy.'), E.btn('Verify Policy & Buy'),
  ]],
  ['crd-split-compact', 'Compact Horizontal Mini Card', 'Low-height split card ideal for mid-article insertions.', 'compact', 'horizontal', 640, 0, ['compact', 'horizontal', 'inline'], [
    E.grp('column', [E.badge('Quick Pick'), E.h('Compact Inline Card', 'h4', 17), E.desc('Fits effortlessly between paragraphs without disrupting reading flow.')]),
    E.btn('Open Offer'),
  ]],
];

// 42 WIDGETS
const WIDGET_DEFS = [
  ['wdg-featured-prod', 'Featured Product Widget', 'Dedicated spotlight widget for a single priority product.', 'ecommerce', 'split', 760, 0, ['featured', 'product', 'widget'], [
    E.img('Featured product', '4/3'),
    E.grp('column', [E.badge('Featured Product'), E.h('Primary Product Spotlight', 'h3', 22), E.rating('Editorial testing'), E.desc('Clear explanation of fit, durability, and value.'), E.price(''), E.btn('Check Offer')]),
  ]],
  ['wdg-featured-svc', 'Featured Service Widget', 'Highlights one vetted service provider with scope bullets.', 'corporate', 'stack', 720, 0, ['featured', 'service', 'widget'], [
    E.grp('row', [E.logo('Service Partner'), E.badge('Featured Service')]),
    E.h('Turnkey Service Solution', 'h3', 21), E.desc('Outline service scope, onboarding timeline, and ideal buyer.'),
    E.feat(['Scope milestone 1', 'Scope milestone 2', 'Dedicated point of contact']), E.btn('Request Service Info'),
  ]],
  ['wdg-rec-tools', 'Recommended Tools Grid', 'Multi-tool recommendation widget for resource pages.', 'premium-saas', 'stack', 860, 0, ['tools', 'recommended', 'grid'], [
    E.h('Recommended Tools', 'h3', 22), E.desc('Core utilities selected for reliability and clean workflow fit.'),
    E.col(3, [
      { title: 'Tool One', description: 'Primary category utility.', ctaLabel: 'Visit', url: 'https://example.com' },
      { title: 'Tool Two', description: 'Automation companion.', ctaLabel: 'Visit', url: 'https://example.com' },
      { title: 'Tool Three', description: 'Analytics & reporting.', ctaLabel: 'Visit', url: 'https://example.com' },
    ]),
  ]],
  ['wdg-top-3', 'Top 3 Recommendations Widget', 'Ranked top-3 showcase with distinct best-for framing.', 'clean-light', 'stack', 880, 0, ['top-3', 'ranked', 'recommendations'], [
    E.badge('Curated Shortlist'), E.h('Top 3 Recommended Options', 'h3', 22),
    E.col(3, [
      { title: '1. Best Overall', description: 'Balanced feature set and transparent pricing.', ctaLabel: 'Explore #1', url: 'https://example.com' },
      { title: '2. Best for Small Teams', description: 'Fast setup with minimal learning curve.', ctaLabel: 'Explore #2', url: 'https://example.com' },
      { title: '3. Best Budget Pick', description: 'Essential functionality at lower entry cost.', ctaLabel: 'Explore #3', url: 'https://example.com' },
    ]),
  ]],
  ['wdg-top-5', 'Top 5 Recommendations List', 'Clean ranked list of 5 vetted products or services.', 'editorial', 'stack', 760, 0, ['top-5', 'ranked', 'list'], [
    E.badge('Top 5 Directory'), E.h('Five Reliable Options Compared', 'h3', 22),
    E.list('', [
      { label: '1. Option One — Best Overall', meta: 'All-in-one', url: 'https://example.com' },
      { label: '2. Option Two — Best Value', meta: 'Entry tier', url: 'https://example.com' },
      { label: '3. Option Three — Best for Teams', meta: 'Collaboration', url: 'https://example.com' },
      { label: '4. Option Four — Best Customization', meta: 'Flexible API', url: 'https://example.com' },
      { label: '5. Option Five — Best Simplicity', meta: 'Lightweight', url: 'https://example.com' },
    ]),
  ]],
  ['wdg-rec-stack', 'Recommended Software Stack', 'Groups complementary tools into a cohesive workflow stack.', 'modern-dark', 'stack', 860, 0, ['stack', 'tools', 'workflow'], [
    E.badge('Complete Stack'), E.h('Recommended Operational Stack', 'h3', 22), E.desc('Each layer below integrates cleanly with the others.'),
    E.col(3, [
      { title: 'Layer 1 · Foundation', description: 'Core workspace & storage.', ctaLabel: 'Inspect', url: 'https://example.com' },
      { title: 'Layer 2 · Publishing', description: 'Distribution & newsletters.', ctaLabel: 'Inspect', url: 'https://example.com' },
      { title: 'Layer 3 · Operations', description: 'Billing & reporting.', ctaLabel: 'Inspect', url: 'https://example.com' },
    ]),
  ]],
  ['wdg-related-svc', 'Related Services Module', 'Cross-sells complementary services below an article or product.', 'scandinavian', 'stack', 820, 0, ['related', 'services', 'cross-sell'], [
    E.h('Related Services to Consider', 'h3', 20),
    E.col(2, [
      { title: 'Companion Service A', description: 'Complements your primary setup.', ctaLabel: 'Learn More', url: 'https://example.com' },
      { title: 'Companion Service B', description: 'Ongoing maintenance and advisory.', ctaLabel: 'Learn More', url: 'https://example.com' },
    ]),
  ]],
  ['wdg-alternatives', 'Top Alternatives Widget', 'Presents credible alternatives when a reader wants options.', 'neutral', 'stack', 840, 0, ['alternatives', 'options', 'compare'], [
    E.badge('Compare Options'), E.h('Credible Alternatives Worth Evaluating', 'h3', 21),
    E.col(3, [
      { title: 'Alternative A', description: 'Stronger self-hosted control.', ctaLabel: 'Compare', url: 'https://example.com' },
      { title: 'Alternative B', description: 'Simpler onboarding flow.', ctaLabel: 'Compare', url: 'https://example.com' },
      { title: 'Alternative C', description: 'Lower seat cost for teams.', ctaLabel: 'Compare', url: 'https://example.com' },
    ]),
  ]],
  ['wdg-featured-partners', 'Featured Partners Strip', 'Multi-partner showcase widget with logos and links.', 'corporate', 'stack', 880, 0, ['partners', 'featured', 'directory'], [
    E.badge('Official & Affiliate Partners'), E.h('Featured Partner Network', 'h3', 21),
    E.col(3, [
      { title: 'Partner Alpha', description: 'Category specialty.', ctaLabel: 'Visit Partner', url: 'https://example.com' },
      { title: 'Partner Beta', description: 'Category specialty.', ctaLabel: 'Visit Partner', url: 'https://example.com' },
      { title: 'Partner Gamma', description: 'Category specialty.', ctaLabel: 'Visit Partner', url: 'https://example.com' },
    ]),
  ]],
  ['wdg-product-carousel', 'Product Showcase Row', 'Responsive multi-card showcase strip for product highlights.', 'ecommerce', 'stack', 960, 0, ['carousel', 'showcase', 'products'], [
    E.h('Featured Selection', 'h3', 21),
    E.col(4, [
      { title: 'Product 1', description: 'Brief factual summary.', ctaLabel: 'View', url: 'https://example.com' },
      { title: 'Product 2', description: 'Brief factual summary.', ctaLabel: 'View', url: 'https://example.com' },
      { title: 'Product 3', description: 'Brief factual summary.', ctaLabel: 'View', url: 'https://example.com' },
      { title: 'Product 4', description: 'Brief factual summary.', ctaLabel: 'View', url: 'https://example.com' },
    ]),
  ]],
  ['wdg-logo-collection', 'Partner Logo Collection', 'Clean horizontal row of partner brands and designations.', 'minimalist', 'stack', 900, 0, ['logos', 'partners', 'trust'], [
    E.badge('Featured Ecosystem'),
    E.grp('row', [E.logo('Brand One'), E.logo('Brand Two'), E.logo('Brand Three'), E.logo('Brand Four')], 24),
  ]],
  ['wdg-resource-list', 'Curated Resource Directory', 'Compact linked resource directory for documentation and guides.', 'editorial', 'stack', 720, 0, ['resources', 'list', 'directory'], [
    E.list('Curated Reference Library', [
      { label: 'Getting Started Handbook', meta: 'Guide', url: 'https://example.com' },
      { label: 'Pricing & Licensing Overview', meta: 'Reference', url: 'https://example.com' },
      { label: 'Migration Checklist', meta: 'Template', url: 'https://example.com' },
      { label: 'Security & Privacy FAQ', meta: 'Documentation', url: 'https://example.com' },
    ]),
  ]],
  ['wdg-partner-dir', 'Partner Directory Mini-Grid', 'Filterable-style directory cards for marketplace partner pages.', 'marketplace', 'stack', 920, 0, ['directory', 'partners', 'marketplace'], [
    E.h('Verified Service & Software Partners', 'h3', 22),
    E.col(2, [
      { title: 'Partner Listing 1', description: 'Region · Core Specialty · Verified Link', ctaLabel: 'View Profile', url: 'https://example.com' },
      { title: 'Partner Listing 2', description: 'Region · Core Specialty · Verified Link', ctaLabel: 'View Profile', url: 'https://example.com' },
      { title: 'Partner Listing 3', description: 'Region · Core Specialty · Verified Link', ctaLabel: 'View Profile', url: 'https://example.com' },
      { title: 'Partner Listing 4', description: 'Region · Core Specialty · Verified Link', ctaLabel: 'View Profile', url: 'https://example.com' },
    ]),
  ]],
  ['wdg-best-offers', 'Best Active Offers Widget', 'Aggregates current verified promotions in a clean grid.', 'bold-advertising', 'stack', 880, 0, ['offers', 'deals', 'active'], [
    E.badge('Verified Offers'), E.h('Current Partner Promotions', 'h3', 22),
    E.col(3, [
      { title: 'Offer One', description: 'State exact discount & expiry.', ctaLabel: 'View Offer', url: 'https://example.com' },
      { title: 'Offer Two', description: 'State exact discount & expiry.', ctaLabel: 'View Offer', url: 'https://example.com' },
      { title: 'Offer Three', description: 'State exact discount & expiry.', ctaLabel: 'View Offer', url: 'https://example.com' },
    ]),
  ]],
  ['wdg-free-trials', 'Free Trial Collection Widget', 'Lists platforms offering no-obligation evaluation periods.', 'premium-saas', 'stack', 860, 0, ['free-trial', 'saas', 'collection'], [
    E.badge('Try Before Buying'), E.h('Platforms With Free Evaluation Periods', 'h3', 22),
    E.col(3, [
      { title: 'Platform A', description: 'Specify exact trial duration.', ctaLabel: 'Start Trial', url: 'https://example.com' },
      { title: 'Platform B', description: 'Specify exact trial duration.', ctaLabel: 'Start Trial', url: 'https://example.com' },
      { title: 'Platform C', description: 'Specify exact trial duration.', ctaLabel: 'Start Trial', url: 'https://example.com' },
    ]),
  ]],
  ['wdg-featured-deals', 'Featured Deals Sidebar Stack', 'Vertical stack of 3 compact deals for narrow sidebars.', 'compact', 'stack', 340, 0, ['deals', 'sidebar', 'compact'], [
    E.badge('Featured Deals'),
    E.list('', [
      { label: 'Deal 1 — Partner Name', meta: 'Verify terms', url: 'https://example.com' },
      { label: 'Deal 2 — Partner Name', meta: 'Verify terms', url: 'https://example.com' },
      { label: 'Deal 3 — Partner Name', meta: 'Verify terms', url: 'https://example.com' },
    ]),
  ]],
  ['wdg-rec-reading', 'Recommended Reading Shelf', 'Editorial bookshelf widget for books and deep-dive reports.', 'editorial', 'stack', 860, 0, ['reading', 'books', 'editorial'], [
    E.badge('Reading List'), E.h('Recommended Books & Publications', 'h3', 22),
    E.col(3, [
      { title: 'Book Title One', description: 'Author · Core theme summary.', ctaLabel: 'View Book', url: 'https://example.com' },
      { title: 'Book Title Two', description: 'Author · Core theme summary.', ctaLabel: 'View Book', url: 'https://example.com' },
      { title: 'Book Title Three', description: 'Author · Core theme summary.', ctaLabel: 'View Book', url: 'https://example.com' },
    ]),
  ]],
  ['wdg-sponsored-rec', 'Sponsored Recommendations Block', 'Clearly labeled sponsored recommendations module.', 'clean-light', 'stack', 840, 0, ['sponsored', 'recommendations', 'ad'], [
    E.h('From Our Sponsors', 'h3', 20),
    E.col(2, [
      { title: 'Sponsor Offer A', description: 'Concise description of sponsor solution.', ctaLabel: 'Learn More', url: 'https://example.com' },
      { title: 'Sponsor Offer B', description: 'Concise description of sponsor solution.', ctaLabel: 'Learn More', url: 'https://example.com' },
    ]),
  ], { disclosure: { enabled: true, type: 'sponsored', placement: 'top', text: 'Sponsored recommendations', relSponsored: true } }],
  // 24 more genuinely distinct widgets to reach 42
  ['wdg-quick-picks', 'Category Quick-Picks Bar', 'Rapid-scan shortlist for readers who want immediate options.', 'minimalist', 'stack', 820, 0, ['quick-picks', 'shortlist', 'fast'], [
    E.badge('Quick Summary'), E.h('Our Shortlist at a Glance', 'h3', 20),
    E.list('', [
      { label: 'Best Overall — Enter Product', meta: 'Primary pick', url: 'https://example.com' },
      { label: 'Best Budget — Enter Product', meta: 'Value pick', url: 'https://example.com' },
      { label: 'Best Premium — Enter Product', meta: 'Advanced pick', url: 'https://example.com' },
    ]),
  ]],
  ['wdg-creator-gear', 'Creator & Studio Gear List', 'Structured equipment list for creators, podcasts, or remote setups.', 'modern-dark', 'stack', 820, 0, ['gear', 'creator', 'hardware'], [
    E.badge('Equipment List'), E.h('Production Gear Used in This Studio', 'h3', 21),
    E.col(2, [
      { title: 'Audio Interface / Mic', description: 'Model details and setup notes.', ctaLabel: 'Check Retailer', url: 'https://example.com' },
      { title: 'Camera / Lighting', description: 'Model details and setup notes.', ctaLabel: 'Check Retailer', url: 'https://example.com' },
    ]),
  ]],
  ['wdg-sidebar-top3', 'Sidebar Top 3 Rail', 'Compact vertical Top 3 tailored specifically for 300px sidebars.', 'clean-light', 'stack', 320, 0, ['sidebar', 'top-3', 'vertical'], [
    E.badge('Top 3 Picks'),
    E.col(1, [
      { title: '1. First Choice', description: 'Best overall balance.', ctaLabel: 'View', url: 'https://example.com' },
      { title: '2. Second Choice', description: 'Best for beginners.', ctaLabel: 'View', url: 'https://example.com' },
      { title: '3. Third Choice', description: 'Best for scale.', ctaLabel: 'View', url: 'https://example.com' },
    ]),
  ]],
  ['wdg-vendor-spotlight', 'Vendor Spotlight Panel', 'Deep-dive single-vendor module with video and feature checklist.', 'corporate', 'split', 900, 0, ['vendor', 'spotlight', 'b2b'], [
    E.grp('column', [E.logo('Vendor Name'), E.h('Enterprise Partner Spotlight', 'h3', 22), E.desc('Detailed overview of capabilities and deployment options.'), E.btn('Explore Vendor')]),
    E.grp('column', [E.video('Platform Walkthrough', '03:45'), E.feat(['Verified integration', 'Regional data residency'])]),
  ]],
  ['wdg-newsletter-picks', 'Recommended Newsletters Widget', 'Curates 3 complementary publications for audience growth.', 'scandinavian', 'stack', 840, 0, ['newsletters', 'curated', 'media'], [
    E.h('Newsletters Worth Reading', 'h3', 21),
    E.col(3, [
      { title: 'Digest One', description: 'Weekly industry commentary.', ctaLabel: 'Subscribe', url: 'https://example.com' },
      { title: 'Digest Two', description: 'Bi-weekly technical deep dives.', ctaLabel: 'Subscribe', url: 'https://example.com' },
      { title: 'Digest Three', description: 'Monthly market data.', ctaLabel: 'Subscribe', url: 'https://example.com' },
    ]),
  ]],
  ['wdg-integration-hub', 'Ecosystem Integrations Widget', 'Shows compatible third-party apps with referral links.', 'premium-saas', 'stack', 880, 0, ['integrations', 'ecosystem', 'saas'], [
    E.badge('Compatible Ecosystem'), E.h('Connect With Your Existing Tools', 'h3', 21),
    E.col(3, [
      { title: 'CRM Integration', description: 'Sync leads and deal stages.', ctaLabel: 'View App', url: 'https://example.com' },
      { title: 'Accounting Sync', description: 'Export invoices cleanly.', ctaLabel: 'View App', url: 'https://example.com' },
      { title: 'Email Automation', description: 'Trigger subscriber segments.', ctaLabel: 'View App', url: 'https://example.com' },
    ]),
  ]],
  ['wdg-learning-path', 'Curated Learning Path Widget', 'Orders 3 courses or guides from beginner to advanced.', 'clean-light', 'stack', 860, 0, ['learning', 'courses', 'path'], [
    E.badge('Step-by-Step Path'), E.h('Recommended Learning Sequence', 'h3', 21),
    E.col(3, [
      { title: 'Step 1 · Foundations', description: 'Core concepts & setup.', ctaLabel: 'Start Step 1', url: 'https://example.com' },
      { title: 'Step 2 · Execution', description: 'Applied workflows.', ctaLabel: 'Start Step 2', url: 'https://example.com' },
      { title: 'Step 3 · Optimization', description: 'Measurement & scaling.', ctaLabel: 'Start Step 3', url: 'https://example.com' },
    ]),
  ]],
  ['wdg-host-compare-mini', 'Quick Hosting Picks Widget', 'Compact 2-option hosting/infrastructure shortlist.', 'modern-dark', 'stack', 780, 0, ['hosting', 'cloud', 'shortlist'], [
    E.h('Recommended Infrastructure Providers', 'h3', 20),
    E.col(2, [
      { title: 'Managed Provider', description: 'Hands-off maintenance and backups.', ctaLabel: 'Inspect Plans', url: 'https://example.com' },
      { title: 'Self-Managed VPS', description: 'Full root control at predictable cost.', ctaLabel: 'Inspect Plans', url: 'https://example.com' },
    ]),
  ]],
  ['wdg-retailer-links', 'Where to Buy Multi-Retailer Box', 'Lets shoppers pick their preferred retailer for the same product.', 'ecommerce', 'stack', 680, 0, ['retailers', 'where-to-buy', 'ecommerce'], [
    E.badge('Available Retailers'), E.h('Compare Official Retailers', 'h3', 20),
    E.list('', [
      { label: 'Official Manufacturer Store', meta: 'Direct', url: 'https://example.com' },
      { label: 'Authorized Retailer A', meta: 'Regional shipping', url: 'https://example.com' },
      { label: 'Authorized Retailer B', meta: 'Bundle options', url: 'https://example.com' },
    ]),
  ]],
  ['wdg-starter-checklist', 'New Business Essentials Widget', 'Curates foundational services needed to launch a business.', 'corporate', 'stack', 860, 0, ['business', 'starter', 'essentials'], [
    E.badge('Launch Essentials'), E.h('Core Services for New Teams', 'h3', 21),
    E.col(3, [
      { title: 'Domain & Email', description: 'Professional business identity.', ctaLabel: 'Explore', url: 'https://example.com' },
      { title: 'Bookkeeping', description: 'Compliant invoicing & tax prep.', ctaLabel: 'Explore', url: 'https://example.com' },
      { title: 'Website Hosting', description: 'Fast, reliable deployment.', ctaLabel: 'Explore', url: 'https://example.com' },
    ]),
  ]],
  ['wdg-local-directory', 'Regional Providers Widget', 'Highlights vetted local businesses by specialty.', 'scandinavian', 'stack', 840, 0, ['local', 'directory', 'regional'], [
    E.h('Recommended Regional Providers', 'h3', 21),
    E.col(2, [
      { title: 'Provider One', description: 'City · Service Specialty', ctaLabel: 'Contact', url: 'https://example.com' },
      { title: 'Provider Two', description: 'City · Service Specialty', ctaLabel: 'Contact', url: 'https://example.com' },
    ]),
  ]],
  ['wdg-open-source', 'Open-Source Ecosystem Widget', 'Non-commercial showcase of open-source alternatives.', 'minimalist', 'stack', 820, 0, ['open-source', 'non-commercial', 'tools'], [
    E.badge('Open-Source Alternatives'), E.h('Self-Hostable Tools to Explore', 'h3', 20),
    E.list('', [
      { label: 'Project Alpha', meta: 'MIT License', url: 'https://example.com' },
      { label: 'Project Beta', meta: 'Apache 2.0', url: 'https://example.com' },
      { label: 'Project Gamma', meta: 'GPL v3', url: 'https://example.com' },
    ]),
  ], { disclosure: { enabled: true, type: 'partner', placement: 'bottom', text: 'Non-commercial informational listing.', relSponsored: false } }],
  ['wdg-lead-widget', 'Contextual Lead Capture Widget', 'Compact sidebar or footer form for targeted inquiries.', 'clean-light', 'stack', 420, 0, ['lead', 'inquiry', 'form'], [
    E.badge('Personalized Advice'),
    E.form('Request a Curated Shortlist', 'Send Request', [
      { name: 'name', label: 'Your Name', type: 'text', placeholder: 'Alex Rivera', required: true },
      { name: 'email', label: 'Email', type: 'email', placeholder: 'alex@company.com', required: true },
    ]),
  ]],
  ['wdg-glass-stack', 'Glass Tool Stack Widget', 'Frosted modern card grid for contemporary product blogs.', 'glass', 'stack', 880, 0, ['glass', 'stack', 'modern'], [
    E.h('Essential Workspace Stack', 'h3', 21),
    E.col(2, [
      { title: 'Design & Prototyping', description: 'Component systems and collaboration.', ctaLabel: 'Open', url: 'https://example.com' },
      { title: 'Analytics & Attribution', description: 'Privacy-first reporting.', ctaLabel: 'Open', url: 'https://example.com' },
    ]),
  ]],
  ['wdg-luxury-curated', 'Luxury Curated Trio', 'Refined dark-gold 3-item widget for premium editorial outlets.', 'luxury', 'stack', 900, 0, ['luxury', 'curated', 'editorial'], [
    E.badge('Curator’s Edit'), E.h('Three Distinguished Selections', 'h3', 24),
    E.col(3, [
      { title: 'Selection I', description: 'Craftsmanship and provenance note.', ctaLabel: 'Discover', url: 'https://example.com' },
      { title: 'Selection II', description: 'Craftsmanship and provenance note.', ctaLabel: 'Discover', url: 'https://example.com' },
      { title: 'Selection III', description: 'Craftsmanship and provenance note.', ctaLabel: 'Discover', url: 'https://example.com' },
    ]),
  ]],
  ['wdg-magazine-picks', 'Magazine Sidebar Picks', 'High-contrast editorial list with bold top rule.', 'magazine', 'stack', 380, 0, ['magazine', 'sidebar', 'picks'], [
    E.badge('Editors’ Picks'), E.h('Worth Your Attention', 'h3', 20),
    E.list('', [
      { label: 'Featured Design Object', meta: 'Home', url: 'https://example.com' },
      { label: 'Essential Travel Companion', meta: 'Travel', url: 'https://example.com' },
      { label: 'Notable New Service', meta: 'Work', url: 'https://example.com' },
    ]),
  ]],
  ['wdg-faq-offer', 'Offer FAQ & CTA Widget', 'Answers key commercial questions right next to the offer CTA.', 'neutral', 'stack', 760, 0, ['faq', 'offer', 'questions'], [
    E.h('Before You Choose: Key Details', 'h3', 20),
    E.rich(['Billing & Cancellation: Document exact renewal and cancellation rules.', 'Support Scope: Clarify included channels and response times.', 'Eligibility: State any geographic or account restrictions.']),
    E.btn('Proceed to Official Offer'),
  ]],
  ['wdg-video-playlist', 'Product Demo Video Widget', 'Groups two product walkthrough videos in a clean showcase.', 'clean-light', 'stack', 760, 0, ['video', 'demos', 'walkthrough'], [
    E.h('Hands-On Walkthroughs', 'h3', 20),
    E.video('Overview: Core Features', '03:20'),
    E.video('Deep Dive: Pricing & Setup', '04:10'),
  ]],
  ['wdg-partner-perks', 'Member Perks & Partner Deals', 'Displays exclusive partner discounts for logged-in members.', 'premium-saas', 'stack', 880, 0, ['perks', 'member', 'discounts'], [
    E.badge('Member Perks'), E.h('Available Partner Benefits', 'h3', 22),
    E.col(2, [
      { title: 'Partner Perk A', description: 'Document exact verified benefit and redemption steps.', ctaLabel: 'Redeem', url: 'https://example.com' },
      { title: 'Partner Perk B', description: 'Document exact verified benefit and redemption steps.', ctaLabel: 'Redeem', url: 'https://example.com' },
    ]),
  ]],
  ['wdg-seasonal-top', 'Seasonal Top Picks Strip', 'Clean horizontal showcase for timely seasonal recommendations.', 'scandinavian', 'stack', 900, 0, ['seasonal', 'picks', 'collection'], [
    E.badge('Seasonal Edit'), E.h('Timely Picks for This Quarter', 'h3', 21),
    E.col(3, [
      { title: 'Pick One', description: 'Short factual highlight.', ctaLabel: 'View', url: 'https://example.com' },
      { title: 'Pick Two', description: 'Short factual highlight.', ctaLabel: 'View', url: 'https://example.com' },
      { title: 'Pick Three', description: 'Short factual highlight.', ctaLabel: 'View', url: 'https://example.com' },
    ]),
  ]],
  ['wdg-compact-directory', 'Compact Resource Index', 'Dense multi-link directory for documentation footers.', 'compact', 'stack', 680, 0, ['index', 'compact', 'links'], [
    E.list('Quick Partner Index', [
      { label: 'Category A Leader', meta: 'Software', url: 'https://example.com' },
      { label: 'Category B Leader', meta: 'Infrastructure', url: 'https://example.com' },
      { label: 'Category C Leader', meta: 'Analytics', url: 'https://example.com' },
      { label: 'Category D Leader', meta: 'Services', url: 'https://example.com' },
    ]),
  ]],
  ['wdg-marketplace-feat', 'Featured Marketplace Sellers', 'Highlights vetted sellers or agencies on a marketplace homepage.', 'marketplace', 'stack', 900, 0, ['marketplace', 'sellers', 'featured'], [
    E.badge('Featured Providers'), E.h('Top-Rated Directory Contributors', 'h3', 21),
    E.col(3, [
      { title: 'Studio One', description: 'Specialization & service area.', ctaLabel: 'View Studio', url: 'https://example.com' },
      { title: 'Studio Two', description: 'Specialization & service area.', ctaLabel: 'View Studio', url: 'https://example.com' },
      { title: 'Studio Three', description: 'Specialization & service area.', ctaLabel: 'View Studio', url: 'https://example.com' },
    ]),
  ]],
  ['wdg-referral-hub', 'Referral & Partner Hub Widget', 'Presents 2 curated referral programs with clear disclosures.', 'clean-light', 'stack', 820, 0, ['referral', 'hub', 'affiliate'], [
    E.h('Partner Services We Use Daily', 'h3', 21),
    E.col(2, [
      { title: 'Daily Tool One', description: 'How we use it and what referral terms apply.', ctaLabel: 'Try With Referral', url: 'https://example.com' },
      { title: 'Daily Tool Two', description: 'How we use it and what referral terms apply.', ctaLabel: 'Try With Referral', url: 'https://example.com' },
    ]),
  ]],
  ['wdg-compliance-card', 'Commercial Transparency Widget', 'Standalone editorial policy box explaining review & affiliate standards.', 'editorial', 'stack', 760, 0, ['transparency', 'policy', 'disclosure'], [
    E.badge('Editorial Standards'), E.h('How We Evaluate Commercial Partners', 'h3', 20),
    E.rich(['Our editorial evaluations are independent. When readers use links marked as commercial or sponsored, we may earn a commission at no extra cost to you.', 'Always verify live pricing and terms directly with the provider.']),
  ], { disclosure: { enabled: false, type: 'none', placement: 'none', text: '', relSponsored: false } }],
];

export const TEMPLATES_SET_A = [
  ...BANNER_DEFS.map((d) => makeSpec(d[0], 'banners', d[1], d[2], d[3], d[4], d[5], d[6], d[7], d[8], d[9])),
  ...CARD_DEFS.map((d) => makeSpec(d[0], 'cards', d[1], d[2], d[3], d[4], d[5], d[6], d[7], d[8], d[9])),
  ...WIDGET_DEFS.map((d) => makeSpec(d[0], 'widgets', d[1], d[2], d[3], d[4], d[5], d[6], d[7], d[8], d[9])),
];
