/**
 * Revenue Studio — Template Set B (v1.0.0)
 * Comparison (22), Article Blocks (32), Interactive Widgets (22), Advertising (26) = 102 distinct templates.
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
  price: (interval = '/month', discountLabel = '') => ({ type: 'price', props: { amount: '', previousAmount: '', currency: 'USD', interval, discountLabel } }),
  rating: (source = 'Editorial review') => ({ type: 'rating', props: { score: '', maxScore: '5', source } }),
  btn: (label, variant = 'primary') => ({ type: 'button', props: { label, url: 'https://example.com', variant, openNewTab: true, relSponsored: true } }),
  link: (label) => ({ type: 'link', props: { label, url: 'https://example.com', openNewTab: true, relSponsored: true } }),
  feat: (items) => ({ type: 'features', props: { items } }),
  pc: (pros, cons, prosTitle = 'Strengths', consTitle = 'Considerations') => ({ type: 'proscons', props: { prosTitle, consTitle, pros, cons } }),
  list: (title, items) => ({ type: 'list', props: { title, items } }),
  table: (columns, rows, highlightCol = 1) => ({ type: 'table', props: { columns, rows, highlightCol } }),
  col: (columns, items) => ({ type: 'collection', props: { columns, items } }),
  form: (title, submitLabel, fields) => ({ type: 'form', props: { title, submitLabel, fields, actionUrl: '', privacyNote: 'Configure your endpoint URL before publishing.' } }),
  video: (title, duration = '03:00') => ({ type: 'videoThumb', props: { title, duration, url: 'https://example.com' } }),
  icon: (iconName, label) => ({ type: 'icon', props: { iconName, label } }),
  widget: (widgetType, title, extra = {}) => ({ type: 'interactive', props: { widgetType, title, currency: 'USD', ctaLabel: 'Explore Recommended Option', ctaUrl: 'https://example.com', ...extra } }),
  div: () => ({ type: 'divider', props: {} }),
  grp: (direction, children, gap = 12) => ({ type: 'group', props: { direction, gap }, children }),
};

// 22 COMPARISON TEMPLATES
const COMPARISON_DEFS = [
  ['cmp-product-tbl', 'Product Comparison Table', 'Structured 3-product comparison matrix with highlighted column.', 'premium-saas', 'stack', 920, 0, ['comparison', 'table', 'products'], [
    E.badge('Side-by-Side Comparison'), E.h('Compare Leading Products', 'h3', 22),
    E.table(['Criterion', 'Option A', 'Option B', 'Option C'], [
      ['Best For', 'All-round use', 'Budget setups', 'Advanced teams'],
      ['Entry Price', 'Enter price', 'Enter price', 'Enter price'],
      ['Warranty / SLA', '2 years', '1 year', '3 years'],
      ['Setup Effort', 'Low', 'Low', 'Moderate'],
    ], 1),
    E.grp('row', [E.btn('View Option A'), E.btn('View Option B', 'secondary')]),
  ]],
  ['cmp-service-tbl', 'Service Provider Comparison', 'Compares agencies, retainers, or SaaS service tiers cleanly.', 'corporate', 'stack', 920, 0, ['service', 'comparison', 'b2b'], [
    E.h('Service Scope Comparison', 'h3', 22),
    E.table(['Deliverable', 'Provider A', 'Provider B'], [
      ['Dedicated Onboarding', 'Included', 'Add-on'],
      ['Response SLA', 'Same business day', '48 hours'],
      ['Contract Term', 'Monthly', 'Annual'],
    ], 1),
  ]],
  ['cmp-pricing-tiers', 'Pricing Plan Comparison Matrix', '3-tier SaaS or membership matrix with concrete limits.', 'clean-light', 'stack', 940, 0, ['pricing', 'plans', 'matrix'], [
    E.badge('Transparent Plan Limits'), E.h('Compare Plan Allowances', 'h3', 22),
    E.table(['Feature', 'Starter', 'Professional', 'Enterprise'], [
      ['Included Users', 'Up to 3', 'Up to 15', 'Unlimited'],
      ['Monthly Volume', '1,000 items', '25,000 items', 'Custom'],
      ['Export Formats', 'HTML & CSV', 'All formats', 'All + API'],
      ['Support', 'Email', 'Priority email', 'Dedicated'],
    ], 2),
    E.btn('Compare Live Pricing'),
  ]],
  ['cmp-feature-matrix', 'Feature Checklist Matrix', 'Dense technical comparison across four competing solutions.', 'neutral', 'stack', 960, 0, ['features', 'matrix', 'technical'], [
    E.h('Capability Comparison Matrix', 'h3', 21),
    E.table(['Capability', 'Tool A', 'Tool B', 'Tool C'], [
      ['Offline Support', 'Yes', 'No', 'Partial'],
      ['Custom Export', 'Yes', 'Yes', 'No'],
      ['Role Permissions', 'Yes', 'Add-on', 'Yes'],
      ['EU Data Residency', 'Yes', 'Yes', 'No'],
    ], 1),
  ]],
  ['cmp-versus-card', 'Head-to-Head Versus Card', 'Direct Option A vs Option B breakdown with verdict.', 'editorial', 'stack', 840, 0, ['versus', 'head-to-head', 'editorial'], [
    E.badge('Head-to-Head'), E.h('Option A vs. Option B', 'h3', 24),
    E.col(2, [
      { title: 'Choose Option A If…', description: 'You prioritize simplicity, fast onboarding, and clean defaults.', ctaLabel: 'Explore Option A', url: 'https://example.com' },
      { title: 'Choose Option B If…', description: 'You need deep customization, custom integrations, and granular controls.', ctaLabel: 'Explore Option B', url: 'https://example.com' },
    ]),
  ]],
  ['cmp-alternative-card', 'Alternative Comparison Card', 'Compares an incumbent brand against a focused challenger.', 'scandinavian', 'stack', 820, 0, ['alternative', 'challenger', 'switch'], [
    E.badge('Alternative Analysis'), E.h('Switching From Legacy Tool to Challenger', 'h3', 21),
    E.table(['Factor', 'Challenger', 'Legacy Option'], [
      ['Onboarding Speed', 'Minutes', 'Days'],
      ['Data Portability', 'Open export', 'Proprietary'],
      ['Pricing Model', 'Flat rate', 'Per-seat + add-ons'],
    ], 1),
    E.btn('Evaluate Challenger'),
  ]],
  ['cmp-pros-cons', 'Structured Pros & Cons Card', 'Balanced two-column strengths and limitations summary.', 'clean-light', 'stack', 780, 0, ['pros-cons', 'balanced', 'review'], [
    E.h('Balanced Evaluation: Strengths & Trade-offs', 'h3', 21),
    E.pc(['Clear, transparent interface', 'Strong reliability under load', 'Responsive documentation'], ['Higher learning curve for advanced rules', 'No phone support on starter tier']),
    E.btn('View Official Product'),
  ]],
  ['cmp-side-by-side', 'Side-by-Side Dual Recommendations', 'Two equal-weight cards placed side by side for quick decision.', 'premium-saas', 'stack', 860, 0, ['side-by-side', 'dual', 'picks'], [
    E.h('Two Distinct Paths', 'h3', 21),
    E.col(2, [
      { title: 'Self-Serve Option', description: 'Ideal for independent operators managing everything directly.', ctaLabel: 'Explore Self-Serve', url: 'https://example.com' },
      { title: 'Managed Option', description: 'Ideal for organizations preferring vendor-managed operations.', ctaLabel: 'Explore Managed', url: 'https://example.com' },
    ]),
  ]],
  ['cmp-ranked-top', 'Ranked Comparison Table', 'Ordered ranking table with editorial criteria and best-for notes.', 'marketplace', 'stack', 920, 0, ['ranked', 'leaderboard', 'comparison'], [
    E.badge('Ranked Overview'), E.h('Top Providers Ranked by Use Case', 'h3', 22),
    E.table(['Rank', 'Provider', 'Best For', 'Pricing Notes'], [
      ['#1', 'Provider Alpha', 'Most small teams', 'Transparent flat tier'],
      ['#2', 'Provider Beta', 'High-volume catalogs', 'Usage-based'],
      ['#3', 'Provider Gamma', 'Solo publishers', 'Free starter tier'],
    ], 1),
  ]],
  ['cmp-annual-monthly', 'Billing Cadence Comparison', 'Shows monthly flexibility versus annual commitment clearly.', 'ecommerce', 'stack', 820, 0, ['billing', 'annual', 'monthly'], [
    E.h('Monthly vs. Annual Commitment', 'h3', 21),
    E.table(['Term', 'Monthly Plan', 'Annual Plan'], [
      ['Flexibility', 'Cancel any month', '12-month term'],
      ['Effective Cost', 'Standard rate', 'Enter verified annual discount'],
      ['Best For', 'Short-term evaluation', 'Established workflows'],
    ], 2),
    E.btn('Review Plans'),
  ]],
  ['cmp-free-vs-paid', 'Free vs. Paid Tier Comparison', 'Clarifies exactly what upgrading unlocks without hype.', 'minimalist', 'stack', 820, 0, ['free-vs-paid', 'upgrade', 'saas'], [
    E.h('Free Tier vs. Paid Tier', 'h3', 21),
    E.table(['Capability', 'Free Plan', 'Paid Plan'], [
      ['Core Functionality', 'Included', 'Included'],
      ['Custom Branding', 'Not included', 'Included'],
      ['Priority Support', 'Community', 'Direct email'],
    ], 2),
  ]],
  ['cmp-self-vs-cloud', 'Self-Hosted vs. Cloud Comparison', 'Helps technical readers pick between hosted SaaS and self-hosting.', 'modern-dark', 'stack', 860, 0, ['self-hosted', 'cloud', 'devops'], [
    E.badge('Deployment Choice'), E.h('Self-Hosted vs. Managed Cloud', 'h3', 22),
    E.table(['Aspect', 'Self-Hosted', 'Managed Cloud'], [
      ['Data Ownership', 'Full local control', 'Provider managed'],
      ['Maintenance', 'Your team updates', 'Automatic'],
      ['Predictable Cost', 'Server infrastructure only', 'Subscription fee'],
    ], 1),
  ]],
  ['cmp-hardware-duel', 'Hardware Spec Duel', 'Side-by-side comparison of two physical models.', 'ecommerce', 'stack', 860, 0, ['hardware', 'specs', 'duel'], [
    E.h('Model A vs. Model B Specifications', 'h3', 21),
    E.table(['Specification', 'Model A', 'Model B'], [
      ['Weight', 'Enter spec', 'Enter spec'],
      ['Battery / Power', 'Enter spec', 'Enter spec'],
      ['Connectivity', 'USB-C / Wireless', 'USB-C'],
      ['Warranty', '2 years', '1 year'],
    ], 1),
  ]],
  ['cmp-agency-inhouse', 'Agency vs. In-House Comparison', 'Advisory block comparing hiring internally vs engaging a partner.', 'corporate', 'stack', 840, 0, ['agency', 'in-house', 'b2b'], [
    E.h('Engaging a Specialist Partner vs. Building In-House', 'h3', 21),
    E.table(['Dimension', 'Specialist Partner', 'In-House Team'], [
      ['Time to Launch', '2–4 weeks', '2–6 months'],
      ['Upfront Cost', 'Fixed project scope', 'Recruiting & payroll'],
      ['Long-Term Ownership', 'Handover included', 'Full internal retention'],
    ], 1),
  ]],
  ['cmp-credit-terms', 'Commercial Terms Comparison', 'Neutral table for comparing fees, limits, and contract terms.', 'neutral', 'stack', 900, 0, ['terms', 'fees', 'finance'], [
    E.h('Side-by-Side Terms Overview', 'h3', 21),
    E.table(['Term', 'Option 1', 'Option 2'], [
      ['Setup Fee', 'Enter verified value', 'Enter verified value'],
      ['Monthly Fee', 'Enter verified value', 'Enter verified value'],
      ['Notice Period', 'Enter verified value', 'Enter verified value'],
    ], 0),
  ]],
  ['cmp-migration-checklist', 'Before & After Switching Table', 'Illustrates concrete workflow differences before and after adopting a tool.', 'scandinavian', 'stack', 840, 0, ['workflow', 'before-after', 'migration'], [
    E.h('Workflow Impact Comparison', 'h3', 21),
    E.table(['Task', 'Manual Process', 'With Recommended Tool'], [
      ['Component Updates', 'Edit every page manually', 'Update reusable component once'],
      ['Link Auditing', 'Spreadsheet lookup', 'Central link registry'],
      ['Multi-Channel Export', 'Rebuild per channel', 'Export HTML, React & Email'],
    ], 2),
  ]],
  ['cmp-compact-versus', 'Compact Inline Versus Box', 'Narrow versus box built for quick mid-article comparisons.', 'compact', 'stack', 640, 0, ['compact', 'versus', 'inline'], [
    E.table(['Factor', 'Choice A', 'Choice B'], [
      ['Ideal Audience', 'Beginners', 'Power users'],
      ['Starting Cost', 'Lower', 'Mid-range'],
    ], 1),
  ]],
  ['cmp-luxury-compare', 'Luxury Tier Showcase Comparison', 'Editorial serif comparison for premium hospitality or retail.', 'luxury', 'stack', 880, 0, ['luxury', 'tiers', 'editorial'], [
    E.badge('Edition Comparison'), E.h('Standard vs. Bespoke Edition', 'h3', 24),
    E.table(['Detail', 'Standard Edition', 'Bespoke Edition'], [
      ['Materials', 'Signature finish', 'Custom specification'],
      ['Fulfillment', 'Standard dispatch', 'White-glove delivery'],
    ], 2),
  ]],
  ['cmp-scorecard-criteria', 'Criteria Evaluation Table', 'Transparent editorial rubric with user-entered scores.', 'editorial', 'stack', 840, 0, ['rubric', 'criteria', 'review'], [
    E.badge('Evaluation Rubric'), E.h('How This Option Scored Across Criteria', 'h3', 21),
    E.table(['Evaluation Area', 'Observation', 'Editorial Note'], [
      ['Usability', 'Clean navigation', 'Minimal onboarding required'],
      ['Transparency', 'Clear pricing page', 'No opaque add-ons'],
      ['Support Quality', 'Documented SLA', 'Helpful knowledge base'],
    ], 0),
  ]],
  ['cmp-course-compare', 'Training Format Comparison', 'Compares self-paced courses, cohorts, and 1-on-1 coaching.', 'clean-light', 'stack', 880, 0, ['education', 'training', 'compare'], [
    E.h('Choose Your Learning Format', 'h3', 21),
    E.table(['Aspect', 'Self-Paced', 'Live Cohort', 'Advisory'], [
      ['Schedule', 'Flexible', 'Fixed dates', 'Custom'],
      ['Feedback', 'Community', 'Instructor Q&A', '1-on-1 review'],
    ], 2),
  ]],
  ['cmp-ecommerce-bundles', 'Bundle Size Comparison', 'Helps shoppers compare single purchase vs multi-pack bundles.', 'ecommerce', 'stack', 840, 0, ['bundle', 'packs', 'ecommerce'], [
    E.h('Single Item vs. Multi-Pack Value', 'h3', 21),
    E.table(['Option', 'Contents', 'Shipping', 'Best For'], [
      ['Single Pack', '1 unit', 'Standard', 'First-time trial'],
      ['Starter Bundle', '3 units', 'Enter policy', 'Regular users'],
      ['Team Pack', '10 units', 'Enter policy', 'Organizations'],
    ], 2),
  ]],
  ['cmp-glass-versus', 'Glass Side-by-Side Comparison', 'Frosted modern comparison block for product landing pages.', 'glass', 'stack', 860, 0, ['glass', 'comparison', 'modern'], [
    E.h('Quick Architecture Comparison', 'h3', 21),
    E.table(['Requirement', 'Option Alpha', 'Option Beta'], [
      ['Zero External Dependencies', 'Yes', 'Requires SDK'],
      ['Portable Code Export', 'Yes', 'Locked to host'],
    ], 1),
  ]],
];

// 32 ARTICLE BLOCKS
const ARTICLE_DEFS = [
  ['art-inline-rec', 'Inline Recommendation Block', 'Blends smoothly inside long-form articles with clean hairline borders.', 'editorial', 'horizontal', 760, 0, ['inline', 'article', 'recommendation'], [
    E.grp('column', [E.badge('Inline Recommendation'), E.h('Recommended Tool for This Step', 'h4', 18), E.desc('Directly relevant to the topic discussed in this section.')]),
    E.btn('View Tool'),
  ]],
  ['art-editors-choice', 'Editor’s Choice Callout', 'Authoritative editorial pick with rationale and review score.', 'magazine', 'stack', 780, 0, ['editors-choice', 'editorial', 'pick'], [
    E.badge('Editor’s Choice'), E.h('Our Top Editorial Selection', 'h3', 24), E.rating('Editorial testing'),
    E.desc('Summarize the exact testing process and why this option stood out.'),
    E.grp('row', [E.btn('Visit Official Site'), E.link('Read Full Methodology')]),
  ]],
  ['art-rec-resources', 'Recommended Resources Box', 'Curated reading and tool links at the end of a tutorial.', 'scandinavian', 'stack', 740, 0, ['resources', 'tutorial', 'article'], [
    E.list('Recommended Resources Mentioned in This Guide', [
      { label: 'Primary Tool Referenced', meta: 'Tool', url: 'https://example.com' },
      { label: 'Official Documentation', meta: 'Docs', url: 'https://example.com' },
      { label: 'Companion Checklist', meta: 'Download', url: 'https://example.com' },
    ]),
  ]],
  ['art-product-highlight', 'Article Product Highlight', 'Clean product spotlight formatted for editorial review columns.', 'clean-light', 'split', 780, 0, ['product', 'highlight', 'review'], [
    E.img('Reviewed product', '4/3'),
    E.grp('column', [E.badge('Product Highlight'), E.h('Reviewed Product Title', 'h3', 21), E.desc('Key finding from testing and ideal buyer profile.'), E.price(''), E.btn('Check Current Price')]),
  ]],
  ['art-service-highlight', 'Article Service Highlight', 'Editorial service overview with concrete deliverables.', 'corporate', 'stack', 760, 0, ['service', 'highlight', 'article'], [
    E.badge('Service Highlight'), E.h('Recommended Service Provider', 'h3', 21), E.desc('Explain what the service covers and when to hire them.'), E.feat(['Clear scope', 'Transparent billing']), E.btn('Visit Service Page'),
  ]],
  ['art-affiliate-disc', 'Affiliate Disclosure Block (EN/SV Ready)', 'Clear, compliant commercial disclosure placed at top of articles.', 'neutral', 'stack', 760, 0, ['disclosure', 'compliance', 'affiliate'], [
    E.badge('Commercial Disclosure'),
    E.rich(['Transparency note: Some links in this article are commercial or affiliate links. If you choose to purchase through them, we may earn a commission at no additional cost to you.']),
  ], { disclosure: { enabled: false, type: 'none', placement: 'none', text: '', relSponsored: false } }],
  ['art-review-summary', 'Review Summary Box', 'Complete review recap with rating, verdict, and pros/cons.', 'editorial', 'stack', 780, 0, ['review', 'summary', 'verdict'], [
    E.badge('Review Summary'), E.h('Final Verdict: Product Name', 'h3', 22), E.rating('Hands-on evaluation'),
    E.desc('Balanced two-sentence conclusion summarizing overall fit.'),
    E.pc(['Standout strength 1', 'Standout strength 2'], ['Notable limitation 1']),
    E.btn('Visit Official Store'),
  ]],
  ['art-cta-block', 'Article End CTA Block', 'Clean conclusion block guiding readers to the next commercial action.', 'premium-saas', 'stack', 760, 0, ['cta', 'conclusion', 'article'], [
    E.badge('Next Step'), E.h('Ready to Put This Guide Into Practice?', 'h3', 22), E.desc('Link directly to the recommended software, template, or consultation.'), E.btn('Get Started'),
  ]],
  ['art-related-rec', 'Related Recommendations Strip', 'Two-column related picks for bottom-of-article engagement.', 'minimalist', 'stack', 780, 0, ['related', 'recommendations', 'bottom'], [
    E.h('Related Commercial Picks', 'h3', 20),
    E.col(2, [
      { title: 'Related Pick One', description: 'Short factual context.', ctaLabel: 'Explore', url: 'https://example.com' },
      { title: 'Related Pick Two', description: 'Short factual context.', ctaLabel: 'Explore', url: 'https://example.com' },
    ]),
  ]],
  ['art-best-tools', 'Best Tools Roundup Section', 'Multi-item section block for "Best Tools for X" guides.', 'clean-light', 'stack', 820, 0, ['best-tools', 'roundup', 'guide'], [
    E.badge('Guide Roundup'), E.h('Top Tools Covered in This Article', 'h3', 22),
    E.col(3, [
      { title: 'Pick #1', description: 'Best overall balance.', ctaLabel: 'Visit', url: 'https://example.com' },
      { title: 'Pick #2', description: 'Best for fast setup.', ctaLabel: 'Visit', url: 'https://example.com' },
      { title: 'Pick #3', description: 'Best for advanced teams.', ctaLabel: 'Visit', url: 'https://example.com' },
    ]),
  ]],
  ['art-contextual-offer', 'Contextual Mid-Article Offer', 'Relevant partner offer tied directly to an article sub-section.', 'scandinavian', 'horizontal', 760, 0, ['contextual', 'offer', 'mid-article'], [
    E.grp('column', [E.badge('Contextual Offer'), E.h('Verified Reader Offer', 'h4', 18), E.desc('Enter exact partner terms applicable to readers of this guide.')]),
    E.btn('Claim Terms'),
  ]],
  ['art-pros-cons-block', 'Editorial Pros & Cons Block', 'Standalone pros/cons section ready to drop into any review.', 'minimalist', 'stack', 760, 0, ['pros-cons', 'review', 'article'], [
    E.pc(['Clear benefit one', 'Clear benefit two', 'Clear benefit three'], ['Trade-off one', 'Trade-off two'], 'What We Liked', 'What Could Improve'),
  ]],
  ['art-key-features', 'Key Feature Summary Box', 'Scannable bullet summary of core specs for busy readers.', 'premium-saas', 'stack', 760, 0, ['features', 'summary', 'specs'], [
    E.badge('At a Glance'), E.h('Key Specifications & Capabilities', 'h3', 20),
    E.feat(['Specification or capability one', 'Specification or capability two', 'Specification or capability three', 'Specification or capability four']),
    E.link('View Full Official Spec Sheet'),
  ]],
  // 19 more distinct article blocks to reach 32
  ['art-buyers-checklist', 'Buyer’s Evaluation Checklist', 'Helps readers evaluate options before clicking a partner link.', 'editorial', 'stack', 760, 0, ['checklist', 'buyer-guide', 'article'], [
    E.badge('Before You Buy'), E.h('Five Questions to Check First', 'h3', 20),
    E.feat(['Does it support your required regional currency/language?', 'Are export and cancellation terms clearly documented?', 'Does entry pricing match your current volume?', 'Is customer support available in your time zone?']),
  ]],
  ['art-who-for', 'Who It’s For / Not For Block', 'Honest fit assessment building reader trust.', 'scandinavian', 'stack', 760, 0, ['fit', 'honest', 'review'], [
    E.h('Is This Solution Right for You?', 'h3', 20),
    E.pc(['Small teams needing predictable workflows', 'Publishers managing multiple sites'], ['Enterprise teams needing custom on-prem hardware'], 'Best Suited For', 'Consider Alternatives If'),
  ]],
  ['art-quick-verdict', 'TL;DR Executive Verdict', 'Top-of-review summary for readers who want the bottom line first.', 'clean-light', 'stack', 760, 0, ['tldr', 'verdict', 'top'], [
    E.badge('Executive Summary'), E.h('The Short Verdict', 'h3', 20), E.desc('Concise 2-sentence bottom line based on documented criteria.'),
    E.grp('row', [E.btn('Visit Provider'), E.link('Jump to Full Breakdown')]),
  ]],
  ['art-update-log', 'Review Testing & Update Log', 'Documents when pricing and links were last manually verified.', 'neutral', 'stack', 760, 0, ['verification', 'transparency', 'editorial'], [
    E.badge('Verification Log'), E.h('Manual Review & Fact-Check Record', 'h4', 18),
    E.rich(['Last manually verified: Enter date.', 'Scope checked: Pricing page, terms of service, and active destination URLs.']),
  ], { disclosure: { enabled: false, type: 'none', placement: 'none', text: '', relSponsored: false } }],
  ['art-step-callout', 'Tutorial Step Partner Callout', 'Compact box placed inside a numbered how-to tutorial.', 'compact', 'horizontal', 740, 0, ['tutorial', 'step', 'callout'], [
    E.grp('column', [E.badge('Step Resource'), E.desc('Use this compatible tool to complete the configuration step faster.')]),
    E.link('Open Tool'),
  ]],
  ['art-price-breakdown', 'Pricing Breakdown Box', 'Explains actual tiers and hidden-cost checks clearly.', 'corporate', 'stack', 760, 0, ['pricing', 'breakdown', 'article'], [
    E.badge('Pricing Overview'), E.h('What You Actually Pay', 'h3', 20),
    E.table(['Tier', 'Billing', 'Included Scope'], [
      ['Entry', 'Enter price', 'Core features'],
      ['Standard', 'Enter price', 'Team features'],
    ], 1),
    E.link('Verify Live Pricing Page'),
  ]],
  ['art-author-stack', 'Author’s Current Setup Box', 'Shows the exact tools the author uses in their own workflow.', 'minimalist', 'stack', 740, 0, ['author', 'setup', 'tools'], [
    E.badge('Author’s Setup'), E.h('Tools Used to Produce This Guide', 'h4', 19),
    E.list('', [
      { label: 'Primary Writing & Publishing Platform', meta: 'CMS', url: 'https://example.com' },
      { label: 'Component & Monetization Workspace', meta: 'Workflow', url: 'https://example.com' },
    ]),
  ]],
  ['art-dark-callout', 'High-Contrast Dark Article Break', 'Visual pattern break in long light-mode articles.', 'modern-dark', 'horizontal', 780, 0, ['dark', 'break', 'callout'], [
    E.grp('column', [E.badge('Featured Highlight'), E.h('Standout Partner Resource', 'h3', 21), E.desc('High-contrast section break designed for long-form readability.')]),
    E.btn('Explore Now'),
  ]],
  ['art-newsletter-inline', 'Mid-Article Newsletter Signup', 'Clean embedded signup form between article sections.', 'editorial', 'stack', 740, 0, ['newsletter', 'inline', 'form'], [
    E.badge('Reader Digest'),
    E.form('Get Practical Commercial Guides by Email', 'Join Readers', [{ name: 'email', label: 'Email address', type: 'email', placeholder: 'reader@example.com', required: true }]),
  ]],
  ['art-comparison-mini', 'Mini 2-Option Article Compare', 'Compact table answering "Should I pick A or B?" inside an article.', 'clean-light', 'stack', 760, 0, ['compare', 'mini', 'article'], [
    E.h('Quick Decision: Option A vs. Option B', 'h4', 19),
    E.table(['Priority', 'Recommended Choice'], [
      ['Lowest upfront cost', 'Option A'],
      ['Multi-user controls', 'Option B'],
    ], 1),
  ]],
  ['art-video-recap', 'Embedded Video Companion Block', 'Links to a companion YouTube/Vimeo walkthrough with CTA.', 'scandinavian', 'stack', 760, 0, ['video', 'companion', 'article'], [
    E.badge('Prefer Video?'), E.h('Watch the 4-Minute Summary', 'h3', 20), E.video('Video Guide Walkthrough', '04:05'),
  ]],
  ['art-case-snippet', 'Inline Case Study Snippet', 'Brief real-world example backing up an article claim.', 'corporate', 'stack', 760, 0, ['case-study', 'proof', 'inline'], [
    E.badge('Real-World Example'), E.h('Documented Implementation Snapshot', 'h4', 19), E.desc('Attribute organization, baseline context, action taken, and verified outcome.'), E.link('Read Full Case Study'),
  ]],
  ['art-disclosure-sv', 'Swedish Affiliate Disclosure (Annonsmärkning)', 'Ready-to-use Swedish commercial transparency notice.', 'neutral', 'stack', 760, 0, ['swedish', 'disclosure', 'annons'], [
    E.badge('Annonsmärkning'),
    E.rich(['Denna artikel innehåller annonslänkar. Om du väljer att genomföra ett köp via dessa länkar kan vi erhålla en provision utan extra kostnad för dig.']),
  ], { disclosure: { enabled: false, type: 'none', placement: 'none', text: '', relSponsored: false } }],
  ['art-local-rec', 'Regional Recommendation Callout', 'Tailors an article recommendation to a specific country or region.', 'scandinavian', 'horizontal', 760, 0, ['regional', 'local', 'article'], [
    E.grp('column', [E.badge('Regional Note · Specify Market'), E.h('Localized Option for Nordic Readers', 'h4', 18), E.desc('Supports local currency, language, and regional shipping.')]),
    E.btn('View Local Offer'),
  ]],
  ['art-quote-endorse', 'Attributed Testimonial Block', 'Clean quote block with full name, role, and company attribution.', 'editorial', 'stack', 760, 0, ['testimonial', 'quote', 'proof'], [
    E.rich(['“Insert an authentic, attributed quote explaining the concrete workflow improvement achieved.”']),
    E.badge('Full Name · Role, Organization'),
  ]],
  ['art-download-box', 'Resource Download Box', 'Offers a companion PDF, spreadsheet, or template pack.', 'clean-light', 'horizontal', 760, 0, ['download', 'template', 'article'], [
    E.grp('column', [E.badge('Companion File'), E.h('Download the Working Spreadsheet', 'h4', 18), E.desc('Includes editable formulas and clean documentation.')]),
    E.btn('Download File'),
  ]],
  ['art-sponsor-note', 'Article Sponsor Note', 'Editorial-grade sponsor acknowledgement box.', 'magazine', 'stack', 760, 0, ['sponsor', 'article', 'editorial'], [
    E.logo('Sponsor Name', 'Supporting this publication'), E.desc('Brief factual overview of the sponsor’s product or service.'), E.link('Learn More About Sponsor'),
  ], { disclosure: { enabled: true, type: 'sponsored', placement: 'top', text: 'Sponsored', relSponsored: true } }],
  ['art-glossary-cta', 'Glossary / Reference Promo Box', 'Subtle box for wiki, glossary, or knowledge-base pages.', 'minimalist', 'horizontal', 740, 0, ['glossary', 'reference', 'subtle'], [
    E.grp('column', [E.h('Explore Tools in This Category', 'h4', 17), E.desc('Browse vetted providers related to this concept.')]),
    E.link('Browse Category'),
  ]],
  ['art-luxury-inset', 'Editorial Luxury Feature Box', 'Sophisticated dark inset for lifestyle, design, or travel articles.', 'luxury', 'stack', 760, 0, ['luxury', 'inset', 'lifestyle'], [
    E.badge('Featured Edit'), E.h('Curated Partner Showcase', 'h3', 23), E.desc('Refined presentation tailored to long-form lifestyle journalism.'), E.btn('Discover More'),
  ]],
];

// 22 INTERACTIVE WIDGETS (100% REAL WORKING FUNCTIONALITY!)
const INTERACTIVE_DEFS = [
  ['int-cost-calc', 'SaaS & Seat Cost Calculator', 'Interactive live cost estimator with quantity, unit rate, and discount.', 'premium-saas', 'stack', 760, 0, ['calculator', 'cost', 'interactive'], [
    E.badge('Interactive Estimator'),
    E.widget('cost-calculator', 'Estimate Your Total Cost', {
      inputs: [
        { key: 'units', label: 'Team Seats / Units', min: 1, max: 500, step: 1, value: 12 },
        { key: 'unitPrice', label: 'Price per Seat', min: 0, max: 1000, step: 1, value: 25 },
        { key: 'discountPct', label: 'Volume Discount (%)', min: 0, max: 70, step: 5, value: 10 },
      ],
    }),
  ]],
  ['int-savings-calc', 'Provider Switch Savings Calculator', 'Calculates exact monthly and multi-month savings from switching.', 'scandinavian', 'stack', 760, 0, ['calculator', 'savings', 'switch'], [
    E.badge('Savings Estimator'),
    E.widget('savings-calculator', 'Compare Current vs. Alternative Spend', {
      inputs: [
        { key: 'currentMonthly', label: 'Current monthly cost', min: 0, max: 50000, step: 10, value: 320 },
        { key: 'newMonthly', label: 'New provider monthly cost', min: 0, max: 50000, step: 10, value: 195 },
        { key: 'months', label: 'Time horizon (months)', min: 1, max: 60, step: 1, value: 12 },
      ],
    }),
  ]],
  ['int-sub-calc', 'Annual vs. Monthly Subscription Calculator', 'Computes annual subscription totals and billing savings dynamically.', 'clean-light', 'stack', 760, 0, ['subscription', 'calculator', 'annual'], [
    E.badge('Subscription Planner'),
    E.widget('subscription-calculator', 'Subscription Cost & Annual Discount Calculator', {
      inputs: [
        { key: 'seats', label: 'Active Members', min: 1, max: 500, step: 1, value: 6 },
        { key: 'monthlyRate', label: 'Monthly rate per member', min: 0, max: 500, step: 1, value: 19 },
        { key: 'annualDiscount', label: 'Annual discount (%)', min: 0, max: 50, step: 1, value: 20 },
      ],
    }),
  ]],
  ['int-roi-calc', 'ROI Calculator (User-Defined Assumptions)', 'Transparent ROI & payback calculator driven solely by user inputs.', 'corporate', 'stack', 780, 0, ['roi', 'calculator', 'b2b'], [
    E.badge('Assumption-Based Model'),
    E.widget('roi-calculator', 'Projected ROI & Payback Estimator', {
      inputs: [
        { key: 'investment', label: 'Total implementation & license cost', min: 1, max: 500000, step: 50, value: 1800 },
        { key: 'monthlyGain', label: 'Your estimated monthly value / savings', min: 0, max: 200000, step: 25, value: 450 },
        { key: 'months', label: 'Horizon (months)', min: 1, max: 60, step: 1, value: 12 },
      ],
    }),
  ]],
  ['int-budget-planner', 'Marketing & Tool Budget Planner', 'Splits a monthly commercial budget across core tools, growth, and reserve.', 'editorial', 'stack', 760, 0, ['budget', 'planner', 'calculator'], [
    E.badge('Allocation Tool'),
    E.widget('budget-planner', 'Monthly Commercial Budget Allocator', {
      inputs: [
        { key: 'totalBudget', label: 'Total monthly budget', min: 0, max: 500000, step: 50, value: 3000 },
        { key: 'corePct', label: 'Core software stack (%)', min: 0, max: 100, step: 5, value: 40 },
        { key: 'growthPct', label: 'Campaigns & distribution (%)', min: 0, max: 100, step: 5, value: 45 },
      ],
    }),
  ]],
  ['int-rec-quiz', 'Product Recommendation Quiz', 'Matches visitors to the right tier or product based on live selections.', 'premium-saas', 'stack', 760, 0, ['quiz', 'recommendation', 'interactive'], [
    E.badge('Interactive Matcher'),
    E.widget('recommendation-quiz', 'Find Your Best-Fit Option'),
  ]],
  ['int-service-selector', 'Service Selection Tool', 'Helps B2B visitors choose between consulting, turnkey, or self-serve.', 'corporate', 'stack', 760, 0, ['service', 'selector', 'quiz'], [
    E.badge('Service Selector'),
    E.widget('service-selector', 'Select the Right Engagement Model', {
      questions: [
        { label: 'Internal Bandwidth', choices: [{ label: 'Limited — need turnkey help', tag: 'scale' }, { label: 'Moderate — want guidance', tag: 'balanced' }, { label: 'High — self-managed', tag: 'budget' }] },
        { label: 'Target Timeline', choices: [{ label: 'Immediate launch', tag: 'scale' }, { label: 'Next quarter', tag: 'balanced' }] },
      ],
    }),
  ]],
  ['int-cmp-selector', 'Interactive Side-by-Side Comparison Selector', 'Lets users dynamically pick any two options to compare live.', 'clean-light', 'stack', 800, 0, ['comparison', 'selector', 'interactive'], [
    E.badge('Live Comparator'),
    E.widget('comparison-selector', 'Compare Any Two Options Side by Side'),
  ]],
  ['int-rec-filter', 'Interactive Recommendation Filter', 'Live category + keyword filter over curated products or services.', 'marketplace', 'stack', 840, 0, ['filter', 'search', 'directory'], [
    E.badge('Filterable Directory'),
    E.widget('recommendation-filter', 'Filter Recommended Solutions', {
      items: [
        { name: 'Analytics Core', category: 'Analytics', summary: 'Privacy-respecting campaign tracking and reports.', url: 'https://example.com' },
        { name: 'Commerce Kit', category: 'E-commerce', summary: 'Product showcase and checkout integration tools.', url: 'https://example.com' },
        { name: 'Publishing Suite', category: 'Editorial', summary: 'Newsletter and long-form publishing workflow.', url: 'https://example.com' },
        { name: 'Partner Hub', category: 'Affiliate', summary: 'Program directory and link compliance management.', url: 'https://example.com' },
      ],
    }),
  ]],
  ['int-decision-tool', 'Weighted Decision Matrix Tool', 'Interactive priority sliders rank options dynamically in real time.', 'modern-dark', 'stack', 780, 0, ['decision', 'matrix', 'sliders'], [
    E.badge('Weighted Ranker'),
    E.widget('decision-tool', 'Rank Options by Your Priorities'),
  ]],
  ['int-product-finder', 'Interactive Product Finder', 'Two-step product finder tailored for e-commerce and SaaS catalogs.', 'ecommerce', 'stack', 760, 0, ['finder', 'product', 'interactive'], [
    E.badge('Product Finder'),
    E.widget('product-finder', 'Match a Product to Your Requirements', {
      questions: [
        { label: 'Budget Range', choices: [{ label: 'Entry / Starter', tag: 'budget' }, { label: 'Mid-Range', tag: 'balanced' }, { label: 'Professional', tag: 'scale' }] },
        { label: 'Usage Frequency', choices: [{ label: 'Occasional', tag: 'budget' }, { label: 'Daily Workflow', tag: 'balanced' }, { label: 'Heavy / Multi-User', tag: 'scale' }] },
      ],
    }),
  ]],
  ['int-starter-kit', 'Business Starter Kit Selector', 'Recommends a curated starter kit based on business model and team size.', 'scandinavian', 'stack', 780, 0, ['starter-kit', 'business', 'selector'], [
    E.badge('Kit Builder'),
    E.widget('starter-kit-selector', 'Select Your Business Starter Kit'),
  ]],
  // 10 more distinct interactive tools to reach 22
  ['int-ad-budget', 'Ad Campaign Budget Estimator', 'Allocates monthly spend across search, sponsor, and reserve buckets.', 'bold-advertising', 'stack', 760, 0, ['advertising', 'budget', 'calculator'], [
    E.widget('budget-planner', 'Campaign Spend Allocation Planner', {
      inputs: [
        { key: 'totalBudget', label: 'Monthly ad budget', min: 0, max: 500000, step: 100, value: 5000 },
        { key: 'corePct', label: 'Direct sponsorships (%)', min: 0, max: 100, step: 5, value: 55 },
        { key: 'growthPct', label: 'Display & newsletter slots (%)', min: 0, max: 100, step: 5, value: 30 },
      ],
    }),
  ]],
  ['int-agency-retainer', 'Project & Retainer Cost Estimator', 'Calculates service fees by hours, rate, and retainer discount.', 'corporate', 'stack', 760, 0, ['agency', 'retainer', 'calculator'], [
    E.widget('cost-calculator', 'Estimate Monthly Retainer Fee', {
      inputs: [
        { key: 'units', label: 'Estimated monthly hours', min: 1, max: 200, step: 1, value: 20 },
        { key: 'unitPrice', label: 'Hourly rate', min: 10, max: 500, step: 5, value: 120 },
        { key: 'discountPct', label: 'Retainer discount (%)', min: 0, max: 40, step: 5, value: 10 },
      ],
    }),
  ]],
  ['int-hosting-calc', 'Cloud Hosting Cost Estimator', 'Interactive node count and hourly/monthly rate calculator.', 'modern-dark', 'stack', 760, 0, ['cloud', 'hosting', 'calculator'], [
    E.widget('cost-calculator', 'Infrastructure Monthly Estimate', {
      inputs: [
        { key: 'units', label: 'Server instances', min: 1, max: 100, step: 1, value: 3 },
        { key: 'unitPrice', label: 'Monthly cost per instance', min: 5, max: 2000, step: 5, value: 40 },
        { key: 'discountPct', label: 'Reserved capacity discount (%)', min: 0, max: 50, step: 5, value: 15 },
      ],
    }),
  ]],
  ['int-sek-savings', 'Nordic SEK Savings Calculator', 'Pre-configured in SEK for Swedish/Nordic comparison websites.', 'scandinavian', 'stack', 760, 0, ['sek', 'swedish', 'savings'], [
    E.widget('savings-calculator', 'Beräkna möjlig besparing (SEK)', {
      currency: 'SEK',
      ctaLabel: 'Jämför alternativ',
      inputs: [
        { key: 'currentMonthly', label: 'Nuvarande månadskostnad (SEK)', min: 0, max: 200000, step: 50, value: 1490 },
        { key: 'newMonthly', label: 'Alternativ månadskostnad (SEK)', min: 0, max: 200000, step: 50, value: 990 },
        { key: 'months', label: 'Period (månader)', min: 1, max: 60, step: 1, value: 12 },
      ],
    }),
  ]],
  ['int-eur-roi', 'European EUR ROI Calculator', 'Pre-configured in EUR with transparent assumption controls.', 'clean-light', 'stack', 760, 0, ['eur', 'roi', 'europe'], [
    E.widget('roi-calculator', 'ROI & Payback Estimator (EUR)', {
      currency: 'EUR',
      inputs: [
        { key: 'investment', label: 'Initial cost (EUR)', min: 1, max: 500000, step: 50, value: 1500 },
        { key: 'monthlyGain', label: 'Estimated monthly return (EUR)', min: 0, max: 100000, step: 25, value: 300 },
        { key: 'months', label: 'Evaluation period (months)', min: 1, max: 60, step: 1, value: 12 },
      ],
    }),
  ]],
  ['int-tool-filter-dark', 'Dark Mode Tool Stack Filter', 'Interactive search & category filter in dark mode for tech blogs.', 'modern-dark', 'stack', 840, 0, ['filter', 'dark', 'tools'], [
    E.widget('recommendation-filter', 'Explore Developer & Publishing Tools', {
      items: [
        { name: 'Static Hosting', category: 'Hosting', summary: 'Fast edge delivery for static sites and apps.', url: 'https://example.com' },
        { name: 'Docs Engine', category: 'Documentation', summary: 'Clean technical guides with version control.', url: 'https://example.com' },
        { name: 'Email API', category: 'Email', summary: 'Transactional and newsletter delivery.', url: 'https://example.com' },
      ],
    }),
  ]],
  ['int-plan-cmp-live', 'Live Pricing Plan Comparator', 'Allows visitors to compare any two subscription plans interactively.', 'premium-saas', 'stack', 800, 0, ['plans', 'comparator', 'live'], [
    E.widget('comparison-selector', 'Select Two Plans to Compare', {
      items: [
        { name: 'Solo Plan', price: '15/mo', highlight: '1 workspace, core exports', support: 'Email', url: 'https://example.com' },
        { name: 'Team Plan', price: '45/mo', highlight: '5 seats, shared presets', support: 'Priority', url: 'https://example.com' },
        { name: 'Agency Plan', price: '120/mo', highlight: 'Unlimited client workspaces', support: 'Dedicated', url: 'https://example.com' },
      ],
    }),
  ]],
  ['int-vendor-decision', 'B2B Vendor Scoring Widget', 'Weighted priority sliders for shortlisting software vendors.', 'corporate', 'stack', 780, 0, ['vendor', 'scoring', 'b2b'], [
    E.widget('decision-tool', 'Weight Your Vendor Selection Criteria', {
      items: [
        { name: 'Vendor Alpha (Cost Leader)', price: 5, features: 3, ease: 4 },
        { name: 'Vendor Beta (Enterprise Suite)', price: 2, features: 5, ease: 3 },
        { name: 'Vendor Gamma (Fast Onboarding)', price: 4, features: 4, ease: 5 },
      ],
    }),
  ]],
  ['int-ecommerce-bundle-calc', 'Wholesale & Bundle Price Estimator', 'Calculates volume pricing with user-defined unit tiers.', 'ecommerce', 'stack', 760, 0, ['wholesale', 'bundle', 'calculator'], [
    E.widget('cost-calculator', 'Volume Order Price Estimator', {
      inputs: [
        { key: 'units', label: 'Order quantity', min: 1, max: 5000, step: 5, value: 50 },
        { key: 'unitPrice', label: 'Unit price', min: 1, max: 1000, step: 1, value: 14 },
        { key: 'discountPct', label: 'Bulk discount (%)', min: 0, max: 50, step: 5, value: 15 },
      ],
    }),
  ]],
  ['int-course-quiz', 'Training Track Selector Quiz', 'Recommends beginner, intermediate, or specialist track live.', 'editorial', 'stack', 760, 0, ['training', 'quiz', 'selector'], [
    E.widget('recommendation-quiz', 'Which Learning Track Fits Best?', {
      questions: [
        { label: 'Current Experience Level', choices: [{ label: 'New to the topic', tag: 'budget' }, { label: 'Some practical experience', tag: 'balanced' }, { label: 'Managing production systems', tag: 'scale' }] },
        { label: 'Weekly Study Time', choices: [{ label: '1–2 hours', tag: 'budget' }, { label: '3–5 hours', tag: 'balanced' }, { label: '5+ hours intensive', tag: 'scale' }] },
      ],
      options: [
        { tag: 'budget', title: 'Foundations Track', detail: 'Self-paced core concepts designed for busy beginners.', url: 'https://example.com' },
        { tag: 'balanced', title: 'Applied Practitioner Track', detail: 'Hands-on exercises and real project templates.', url: 'https://example.com' },
        { tag: 'scale', title: 'Advanced Architecture Track', detail: 'Deep optimization, governance, and team rollouts.', url: 'https://example.com' },
      ],
    }),
  ]],
];

// 26 ADVERTISING TEMPLATES
const ADVERTISING_DEFS = [
  ['adv-sponsored-block', 'Sponsored Content Block', 'Editorial-aligned sponsored section with prominent top disclosure.', 'editorial', 'split', 860, 0, ['sponsored', 'content', 'native'], [
    E.img('Sponsor feature visual', '16/9'),
    E.grp('column', [E.logo('Sponsor Brand'), E.h('Partner Feature Headline', 'h3', 22), E.desc('Present sponsored content clearly separated from independent editorial.'), E.btn('Visit Sponsor')]),
  ], { disclosure: { enabled: true, type: 'sponsored', placement: 'top', text: 'Sponsored Content', relSponsored: true } }],
  ['adv-leaderboard', 'Leaderboard Display Ad (728x90)', 'Classic horizontal leaderboard layout with responsive mobile stacking.', 'bold-advertising', 'horizontal', 728, 90, ['display', 'leaderboard', '728x90'], [
    E.grp('row', [E.logo('Advertiser'), E.desc('Direct headline for high-visibility header placements.')]),
    E.btn('Learn More'),
  ], { disclosure: { enabled: true, type: 'advertisement', placement: 'top', text: 'Advertisement', relSponsored: true } }],
  ['adv-med-rect', 'Medium Rectangle Ad (300x250)', 'Industry-standard 300x250 sidebar or in-content display unit.', 'clean-light', 'stack', 300, 250, ['display', '300x250', 'rectangle'], [
    E.logo('Advertiser'), E.h('Clear Offer Headline', 'h4', 18), E.desc('Focused copy fitting comfortably inside 300x250 geometry.'), E.btn('Explore Offer'),
  ], { disclosure: { enabled: true, type: 'advertisement', placement: 'top', text: 'Advertisement', relSponsored: true } }],
  ['adv-half-page', 'Half-Page Display Ad (300x600)', 'High-visibility tall sidebar display unit.', 'modern-dark', 'stack', 300, 560, ['display', '300x600', 'sidebar'], [
    E.logo('Advertiser'), E.img('Vertical ad visual', '3/4'), E.h('Prominent Tall Display Message', 'h3', 20), E.desc('Pair a bold visual with 2 key benefits and one CTA.'), E.btn('View Campaign'),
  ], { disclosure: { enabled: true, type: 'advertisement', placement: 'top', text: 'Advertisement', relSponsored: true } }],
  ['adv-billboard', 'Billboard Display Ad (970x250)', 'Wide high-impact top-of-page direct advertising unit.', 'luxury', 'split', 970, 240, ['billboard', '970x250', 'display'], [
    E.grp('column', [E.logo('Brand Name'), E.h('Direct Sponsorship Billboard', 'h2', 26), E.desc('Direct-sold display placement with zero third-party ad trackers.'), E.btn('Discover Campaign')]),
    E.img('Billboard campaign artwork', '16/9'),
  ], { disclosure: { enabled: true, type: 'advertisement', placement: 'top', text: 'Advertisement', relSponsored: true } }],
  ['adv-native-card', 'Native Advertisement Card', 'Matches surrounding feed typography while keeping explicit ad label.', 'minimalist', 'stack', 420, 0, ['native', 'ad', 'card'], [
    E.img('Native editorial image', '16/9'), E.h('Informative Native Headline', 'h3', 19), E.desc('Helpful summary written to match feed cadence without deceiving readers.'), E.link('Read More on Partner Site'),
  ], { disclosure: { enabled: true, type: 'sponsored', placement: 'top', text: 'Sponsored by Partner', relSponsored: true } }],
  ['adv-sidebar-sponsor', 'Sponsored Sidebar Placement', 'Clean sidebar sponsor card for blogs, docs, and newsletters.', 'scandinavian', 'stack', 320, 0, ['sidebar', 'sponsor', 'clean'], [
    E.logo('Sponsor Name'), E.desc('Concise 2-line pitch explaining what the sponsor builds.'), E.btn('Learn More'),
  ], { disclosure: { enabled: true, type: 'sponsored', placement: 'top', text: 'Sponsor', relSponsored: true } }],
  ['adv-dir-listing', 'Sponsored Directory Listing', 'Highlighted directory entry clearly marked as a sponsored placement.', 'marketplace', 'horizontal', 860, 0, ['directory', 'sponsored', 'listing'], [
    E.grp('column', [E.logo('Featured Provider', 'Category · Verified'), E.desc('Clear summary of services, regions covered, and primary capabilities.')]),
    E.btn('View Listing'),
  ], { disclosure: { enabled: true, type: 'sponsored', placement: 'top', text: 'Sponsored Listing', relSponsored: true } }],
  ['adv-sponsor-strip', 'Sponsor Logo Strip', 'Horizontal ribbon displaying multiple event or site sponsors.', 'clean-light', 'stack', 960, 0, ['logos', 'sponsors', 'strip'], [
    E.grp('row', [E.logo('Gold Sponsor'), E.logo('Partner Two'), E.logo('Partner Three'), E.logo('Partner Four')], 24),
  ], { disclosure: { enabled: true, type: 'sponsored', placement: 'top', text: 'Supported by our sponsors', relSponsored: true } }],
  ['adv-featured-sponsor', 'Featured Sponsor Section', 'Full-width homepage or documentation sponsor showcase.', 'premium-saas', 'split', 940, 0, ['featured', 'sponsor', 'section'], [
    E.grp('column', [E.logo('Presenting Sponsor'), E.h('Thank You to Our Presenting Sponsor', 'h3', 22), E.desc('Describe the sponsor’s offering and direct link clearly.'), E.btn('Explore Sponsor')]),
    E.feat(['Direct-sold placement', 'Zero behavioral tracking scripts', 'Clean visual presentation']),
  ], { disclosure: { enabled: true, type: 'sponsored', placement: 'top', text: 'Presenting Sponsor', relSponsored: true } }],
  ['adv-campaign-unit', 'Campaign Placement Unit', 'Reusable ad unit tied to a specific seasonal or partner campaign.', 'corporate', 'horizontal', 900, 0, ['campaign', 'placement', 'direct'], [
    E.grp('column', [E.badge('Campaign Spotlight'), E.h('Direct Campaign Headline', 'h3', 21), E.desc('Enter verified campaign dates and landing page URL.')]),
    E.btn('Open Campaign'),
  ], { disclosure: { enabled: true, type: 'advertisement', placement: 'top', text: 'Advertisement', relSponsored: true } }],
  ['adv-promo-announce', 'Promotional Announcement Block', 'High-clarity announcement box for direct advertisers.', 'bold-advertising', 'stack', 880, 0, ['announcement', 'promo', 'ad'], [
    E.h('Direct Advertiser Announcement', 'h3', 23), E.desc('Announce product launches, regional expansions, or open registrations.'), E.btn('Read Announcement'),
  ], { disclosure: { enabled: true, type: 'advertisement', placement: 'top', text: 'Advertisement', relSponsored: true } }],
  // 14 more distinct advertising templates to reach 26
  ['adv-mobile-banner', 'Mobile Banner Ad (320x100)', 'Compact mobile-optimized horizontal ad slot.', 'compact', 'horizontal', 360, 0, ['mobile', '320x100', 'ad'], [
    E.grp('column', [E.h('Mobile Offer', 'h4', 15), E.desc('Short crisp mobile pitch.')]),
    E.btn('Open'),
  ], { disclosure: { enabled: true, type: 'advertisement', placement: 'top', text: 'Ad', relSponsored: true } }],
  ['adv-docs-carbon', 'Developer Docs Sponsor Box', 'Respectful, low-noise sponsor box modeled for technical docs.', 'minimalist', 'stack', 300, 0, ['docs', 'developer', 'minimal'], [
    E.img('Minimal sponsor graphic', '16/9'), E.desc('Concise single-sentence message for developers reading documentation.'), E.link('Visit Sponsor'),
  ], { disclosure: { enabled: true, type: 'sponsored', placement: 'bottom', text: 'Ethical direct sponsor', relSponsored: true } }],
  ['adv-search-top', 'Sponsored Search Result Unit', 'Clean search-result-style sponsored listing with explicit label.', 'clean-light', 'stack', 780, 0, ['search', 'sponsored', 'result'], [
    E.h('Sponsored Result Headline — Brand Name', 'h4', 18), E.desc('Direct description matching search intent with transparent URL destination.'), E.link('Visit Official Site'),
  ], { disclosure: { enabled: true, type: 'sponsored', placement: 'top', text: 'Sponsored Result', relSponsored: true } }],
  ['adv-category-header', 'Category Page Sponsor Banner', 'Top-of-category sponsor banner for directories and portals.', 'marketplace', 'horizontal', 940, 0, ['category', 'sponsor', 'portal'], [
    E.grp('column', [E.logo('Category Sponsor'), E.h('Leading Solution in This Category', 'h3', 20), E.desc('Relevant message for visitors browsing this category.')]),
    E.btn('Explore Provider'),
  ], { disclosure: { enabled: true, type: 'sponsored', placement: 'top', text: 'Category Sponsor', relSponsored: true } }],
  ['adv-footer-sponsor', 'Footer Direct Ad Strip', 'Lightweight sponsor strip for site-wide footers.', 'neutral', 'horizontal', 960, 0, ['footer', 'direct-ad', 'strip'], [
    E.desc('Sponsored partner message for bottom-of-page visibility.'),
    E.link('Visit Partner'),
  ], { disclosure: { enabled: true, type: 'sponsored', placement: 'top', text: 'Sponsored', relSponsored: true } }],
  ['adv-native-grid', 'Native Sponsored Recommendations Grid', '2-card native sponsored row with uniform layout.', 'editorial', 'stack', 840, 0, ['native', 'grid', 'sponsored'], [
    E.col(2, [
      { title: 'Partner Story One', description: 'Informative partner guide or announcement.', ctaLabel: 'Read More', url: 'https://example.com' },
      { title: 'Partner Story Two', description: 'Informative partner guide or announcement.', ctaLabel: 'Read More', url: 'https://example.com' },
    ]),
  ], { disclosure: { enabled: true, type: 'sponsored', placement: 'top', text: 'Sponsored Stories', relSponsored: true } }],
  ['adv-job-board-spot', 'Featured Job / Hiring Sponsor', 'Dedicated block for sponsored hiring or career placements.', 'corporate', 'horizontal', 860, 0, ['hiring', 'jobs', 'sponsored'], [
    E.grp('column', [E.logo('Hiring Company', 'Location · Remote/Hybrid'), E.h('Open Roles in Engineering & Product', 'h4', 19), E.desc('Link directly to the company’s official careers page.')]),
    E.btn('View Open Roles'),
  ], { disclosure: { enabled: true, type: 'sponsored', placement: 'top', text: 'Sponsored Career Listing', relSponsored: true } }],
  ['adv-event-sponsor', 'Event & Conference Ad Block', 'Direct display ad for upcoming industry conferences.', 'magazine', 'split', 900, 0, ['event', 'ad', 'conference'], [
    E.grp('column', [E.badge('Event Dates · Location'), E.h('Join Industry Leaders This Autumn', 'h3', 23), E.desc('Key themes, workshops, and registration link.')]),
    E.grp('column', [E.btn('Register Now'), E.link('View Agenda')]),
  ], { disclosure: { enabled: true, type: 'advertisement', placement: 'top', text: 'Event Advertisement', relSponsored: true } }],
  ['adv-dark-billboard', 'Modern Dark Display Unit', 'High-contrast dark display ad for developer or SaaS portals.', 'modern-dark', 'horizontal', 920, 0, ['dark', 'display', 'saas'], [
    E.grp('column', [E.logo('Sponsor Brand'), E.h('Ship Faster With Reliable Tooling', 'h3', 22), E.desc('Direct display unit with isolated CSS and zero tracking pixels.')]),
    E.btn('Try Free'),
  ], { disclosure: { enabled: true, type: 'advertisement', placement: 'top', text: 'Advertisement', relSponsored: true } }],
  ['adv-glass-ad', 'Glass Display Promo Card', 'Contemporary frosted card for direct sponsorships.', 'glass', 'stack', 420, 0, ['glass', 'display', 'modern'], [
    E.logo('Brand Partner'), E.h('Modern Direct Placement', 'h3', 20), E.desc('Adapts gracefully over rich backgrounds.'), E.btn('Explore'),
  ], { disclosure: { enabled: true, type: 'sponsored', placement: 'top', text: 'Sponsored', relSponsored: true } }],
  ['adv-podcast-midroll', 'Show Notes Sponsor Card', 'Dedicated sponsor block for podcast episode pages.', 'scandinavian', 'stack', 740, 0, ['podcast', 'sponsor', 'audio'], [
    E.logo('Episode Partner'), E.h('Special Partner Link for Listeners', 'h3', 20), E.desc('Include exact landing page URL and verifiable offer terms.'), E.btn('Visit Partner Link'),
  ], { disclosure: { enabled: true, type: 'sponsored', placement: 'top', text: 'Episode Sponsor', relSponsored: true } }],
  ['adv-sv-annons', 'Swedish Direct Ad Unit (Annons)', 'Pre-configured with Swedish "Annons" compliance label.', 'clean-light', 'horizontal', 860, 0, ['swedish', 'annons', 'display'], [
    E.grp('column', [E.logo('Annonsör'), E.h('Tydligt erbjudande för svenska läsare', 'h3', 20), E.desc('Kort och saklig beskrivning av produkt eller tjänst.')]),
    E.btn('Läs mer'),
  ], { disclosure: { enabled: true, type: 'advertisement', placement: 'top', text: 'Annons', relSponsored: true } }],
  ['adv-advertise-here', 'Self-Promo "Advertise With Us" Slot', 'Clean house-ad inviting direct sponsors when inventory is open.', 'minimalist', 'horizontal', 860, 0, ['house-ad', 'inventory', 'direct'], [
    E.grp('column', [E.badge('Sponsorship Availability'), E.h('Reach Our Audience With Direct Placements', 'h4', 19), E.desc('Zero third-party ad networks. Clean, respectful sponsor blocks.')]),
    E.btn('View Media Kit'),
  ], { disclosure: { enabled: false, type: 'none', placement: 'none', text: '', relSponsored: false } }],
  ['adv-classified-box', 'Compact Classified Ad Box', 'Minimal text-based classified ad for community directories.', 'compact', 'stack', 420, 0, ['classified', 'text-ad', 'compact'], [
    E.h('Classified Listing Headline', 'h4', 16), E.desc('Concise 2-line factual listing with direct contact or website link.'), E.link('View Details'),
  ], { disclosure: { enabled: true, type: 'advertisement', placement: 'top', text: 'Classified Ad', relSponsored: true } }],
];

export const TEMPLATES_SET_B = [
  ...COMPARISON_DEFS.map((d) => makeSpec(d[0], 'comparison', d[1], d[2], d[3], d[4], d[5], d[6], d[7], d[8], d[9])),
  ...ARTICLE_DEFS.map((d) => makeSpec(d[0], 'article', d[1], d[2], d[3], d[4], d[5], d[6], d[7], d[8], d[9])),
  ...INTERACTIVE_DEFS.map((d) => makeSpec(d[0], 'interactive', d[1], d[2], d[3], d[4], d[5], d[6], d[7], d[8], d[9])),
  ...ADVERTISING_DEFS.map((d) => makeSpec(d[0], 'advertising', d[1], d[2], d[3], d[4], d[5], d[6], d[7], d[8], d[9])),
];
