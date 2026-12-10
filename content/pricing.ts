import type { FAQ } from './types';

/**
 * Public pricing (owner instruction 2026-12-10: publish prices, guarantees and renewals upfront).
 * Positioning: affordable-premium. Every package includes what other agencies sell as extras,
 * year-two costs are shown before purchase, and every guarantee has its exact limits written down.
 *
 * All prices are in rupees, exclude 18% GST, and are starting prices for the scope listed.
 * Change a number here and every page, the calculator and llms.txt update together.
 */

export const GST_RATE = 0.18;
export const PRICES_UPDATED = '2026-12-10';

export interface Package {
  id: string;
  name: string;
  /** Who it is for, in one line. */
  forWho: string;
  price: number;
  /** "+" when the price is a starting point for scope-based work. */
  from?: boolean;
  pages: string;
  delivery: string;
  includes: string[];
  popular?: boolean;
  /** Pages included before the per-page add-on applies (calculator). */
  includedPages: number;
  /** Year-two care plan this package needs (id from carePlans). */
  care: string;
}

export const packages: Package[] = [
  {
    id: 'starter',
    name: 'Starter Website',
    forWho: 'A professional first website that brings enquiries.',
    price: 9999,
    pages: 'Up to 5 pages',
    delivery: '5–7 working days',
    includedPages: 5,
    care: 'essential',
    includes: [
      'Design made for your brand, not a template',
      'Call, WhatsApp and enquiry form on every page',
      'Google Search Console, sitemap and structured data',
      'First-year .in or .com domain, hosting and SSL',
    ],
  },
  {
    id: 'business',
    name: 'Business Website',
    forWho: 'For businesses that want to rank and convert.',
    price: 19999,
    pages: 'Up to 10 pages',
    delivery: '7–12 working days',
    includedPages: 10,
    care: 'business',
    popular: true,
    includes: [
      'Everything in Starter',
      'One page per service, written to answer customer questions',
      'SEO, AEO and GEO setup for Google and AI assistants',
      'Enquiries tracked by source, so you know what works',
      'Edit text, photos and offers yourself',
    ],
  },
  {
    id: 'premium',
    name: 'Premium Business',
    forWho: 'A flagship site with content, motion and AI.',
    price: 34999,
    pages: 'Up to 20 pages',
    delivery: '12–18 working days',
    includedPages: 20,
    care: 'premium',
    includes: [
      'Everything in Business',
      'Premium design with motion and custom illustrations',
      'Content management for pages, blog and team',
      'AI chat assistant trained on your business',
      'Four expert articles to start your blog',
    ],
  },
  {
    id: 'ecommerce',
    name: 'E-commerce Store',
    forWho: 'Sell online with payments, orders and stock.',
    price: 39999,
    pages: 'Up to 100 products',
    delivery: '15–21 working days',
    includedPages: 10,
    care: 'premium',
    includes: [
      'Product catalogue, cart and checkout',
      'UPI, card and netbanking payments (gateway fees separate)',
      'Order, stock and customer management',
      'Shipping, invoices and WhatsApp order updates',
      'Product SEO with rich results',
    ],
  },
  {
    id: 'custom',
    name: 'Custom Web App',
    forWho: 'Portals, bookings and tools built around your process.',
    price: 59999,
    from: true,
    pages: 'Scope-based',
    delivery: 'Fixed in your quote',
    includedPages: 10,
    care: 'premium',
    includes: [
      'Logins, dashboards and roles',
      'Bookings, payments and integrations',
      'Built in stages with a working preview each week',
      'Source code and documentation handed over',
    ],
  },
  {
    id: 'software',
    name: 'CRM, ERP & SaaS',
    forWho: 'Software that runs a part of your business.',
    price: 149999,
    from: true,
    pages: 'Scope-based',
    delivery: 'Fixed in your quote',
    includedPages: 0,
    care: 'premium',
    includes: [
      'Leads, sales, stock, billing or HR modules',
      'WhatsApp, email and payment integrations',
      'AI automation where it saves real time',
      'Cloud setup with backups and monitoring',
    ],
  },
];

/** Included in every package, at no extra charge. Other agencies often sell these separately. */
export const alwaysIncluded: string[] = [
  'Mobile-first, responsive design',
  'Speed tuned to Google’s Core Web Vitals',
  'SSL, security headers and spam protection',
  'Technical SEO, schema and sitemap',
  'llms.txt and AI-crawler access (GEO, AEO, LLMO)',
  'Google Search Console and Bing setup',
  'Analytics with enquiry tracking',
  'WhatsApp and call buttons',
  'First-year domain, hosting and SSL',
  'Two design revision rounds',
  'Handover of every login in your name',
  'Training for your team',
];

/**
 * The guarantees. Each one says exactly what is covered and what is not, so nobody has to
 * argue about it later.
 */
export interface Guarantee {
  id: string;
  title: string;
  short: string;
  covers: string[];
  limits: string;
}

export const guarantees: Guarantee[] = [
  {
    id: 'support',
    title: '1 year of support',
    short: 'Free help for 12 months after launch.',
    covers: [
      'Bug fixes and anything that stops working',
      'Domain, hosting, SSL and email-setup problems',
      'Security and software updates',
      'Help using your website, whenever you ask',
    ],
    limits:
      'Counts from your launch date. Problems caused by changes someone else makes to the site, or by third-party services you add later, are quoted separately.',
  },
  {
    id: 'changes',
    title: '1 year of changes',
    short: 'Update anything we built, free for 12 months.',
    covers: [
      'Text, photos, prices, offers and banners',
      'Phone numbers, timings and team details',
      'Rearranging or restyling existing sections',
      'Festival and seasonal updates',
    ],
    limits:
      'Covers changes to pages and features that are already built. New pages, new features or a full redesign are quoted separately, and only after you agree.',
  },
  {
    id: 'no-problem',
    title: 'No-problem guarantee',
    short: 'If it doesn’t work as quoted, we fix it free.',
    covers: [
      'Anything in your written quote that doesn’t work as described',
      'Fixed at our cost, with no “that’s extra” replies',
      'Your price is fixed: it won’t change mid-project',
      'Nothing goes live until you approve it',
    ],
    limits:
      'Measured against your written quote, so the scope is clear to both sides before work starts.',
  },
  {
    id: 'discovery',
    title: 'SEO, AEO, GEO and LLMO, done',
    short: 'Built to be found on Google and AI assistants.',
    covers: [
      'Technical SEO, schema and sitemaps on every page',
      'Answer-first content that AI assistants can quote',
      'llms.txt and access for AI crawlers',
      'Search Console and Bing Webmaster set up and verified',
    ],
    limits:
      'This is work we do and you can check. Nobody can honestly promise a ranking or an AI mention, so we don’t.',
  },
];

/** Year two onwards: one clear yearly fee. Shown before purchase, same price every year. */
export interface CarePlan {
  id: string;
  name: string;
  price: number;
  includes: string[];
}

export const carePlans: CarePlan[] = [
  {
    id: 'essential',
    name: 'Essential',
    price: 2999,
    includes: ['.in or .com domain renewal', 'Hosting and SSL', 'Uptime monitoring'],
  },
  {
    id: 'business',
    name: 'Business Care',
    price: 5999,
    includes: [
      'Everything in Essential',
      'Weekly backups',
      'Security updates',
      'Fixes for anything that breaks',
    ],
  },
  {
    id: 'premium',
    name: 'Premium Care',
    price: 11999,
    includes: [
      'Everything in Business Care',
      'Content updates every month',
      'Priority replies',
      'Speed and SEO health report',
    ],
  },
];

export interface AddOn {
  id: string;
  name: string;
  price: number;
  unit?: string;
  note?: string;
}

/** Optional extras: the calculator uses these numbers. */
export const addOns: AddOn[] = [
  { id: 'page', name: 'Extra page', price: 999, unit: 'per page' },
  { id: 'content', name: 'Professional content writing', price: 799, unit: 'per page' },
  { id: 'logo', name: 'Logo and brand colours', price: 2999 },
  { id: 'chatbot', name: 'AI chat assistant', price: 4999 },
  { id: 'whatsapp-bot', name: 'WhatsApp chatbot', price: 9999 },
  { id: 'multilingual', name: 'Hindi or regional language version', price: 3999 },
  { id: 'payments', name: 'Online payments (non-store sites)', price: 2499 },
  { id: 'booking', name: 'Booking and appointments', price: 4999 },
  { id: 'crm', name: 'CRM integration', price: 9999 },
  { id: 'seo-pro', name: 'Advanced SEO setup (local + content plan)', price: 4999 },
  { id: 'email', name: 'Business email setup', price: 999, note: 'mailbox fees separate' },
];

/** Domain extensions offered in the domain search. Flat yearly price, same at renewal. */
export interface DomainPrice {
  tld: string;
  price: number;
  note?: string;
}

export const domainPrices: DomainPrice[] = [
  { tld: 'in', price: 799, note: 'Best for India' },
  { tld: 'com', price: 1299, note: 'Most trusted worldwide' },
  { tld: 'co.in', price: 599 },
  { tld: 'net', price: 1499 },
  { tld: 'org', price: 1299 },
  { tld: 'app', price: 1799 },
  { tld: 'online', price: 2999 },
  { tld: 'store', price: 3999 },
];

/**
 * Where the market leaves customers unhappy, and what CodeMindset does instead.
 * Built from consumer complaint records and published agency price lists (sources on /pricing/).
 */
export const marketGaps: { problem: string; usual: string; ours: string }[] = [
  {
    problem: 'Hidden charges',
    usual: 'A low headline price, then SSL, forms, SEO and revisions billed as extras.',
    ours: 'Fixed written quote. Everything listed above is included.',
  },
  {
    problem: 'Renewal shock',
    usual: 'A cheap first year, then domain or hosting renewals at many times the price.',
    ours: 'Year-two price shown before you buy. Same price every year.',
  },
  {
    problem: 'Who owns the website',
    usual: 'Domain and hosting registered in the developer’s name.',
    ours: 'Domain, code, hosting and every login in your name.',
  },
  {
    problem: 'Support after launch',
    usual: 'Two to four weeks of bug fixes, then paid support.',
    ours: '12 months of support and 12 months of changes, free.',
  },
  {
    problem: 'Template designs',
    usual: 'The same theme with your logo swapped in.',
    ours: 'Designed for your brand and your customers.',
  },
  {
    problem: 'SEO promises',
    usual: '“Guaranteed page one” claims that never arrive.',
    ours: 'SEO, AEO, GEO and LLMO work you can check, with no fake guarantees.',
  },
  {
    problem: 'Slow websites',
    usual: 'Heavy themes and plugins that load slowly on mobile.',
    ours: 'Built to pass Google’s Core Web Vitals on mobile.',
  },
  {
    problem: 'Silence and delays',
    usual: 'No updates until you chase them.',
    ours: 'Working previews as we build, and a delivery date in writing.',
  },
];

export const paymentPlan = [
  { pct: 40, when: 'to start' },
  { pct: 40, when: 'when you approve the design' },
  { pct: 20, when: 'at launch' },
];

export const pricingFaqs: FAQ[] = [
  {
    question: 'Are these prices final?',
    answer:
      'They are starting prices for the scope written on each package, excluding 18% GST. After a short call you get a fixed written quote. That price won’t change during the project; new requests are quoted separately, and only if you agree.',
  },
  {
    question: 'What will I pay from the second year?',
    answer:
      'Only your care plan: Essential at ₹2,999, Business Care at ₹5,999 or Premium Care at ₹11,999 a year, plus GST. Each covers your domain renewal, hosting and SSL. The price is shown before you buy and stays the same every year.',
  },
  {
    question: 'Who owns the domain and the website?',
    answer:
      'You do. The domain is registered in your or your business’s name, and the code, hosting and every login are handed over at launch. If you ever move to another developer, you take everything with you.',
  },
  {
    question: 'What does “1 year of changes” include?',
    answer:
      'For 12 months after launch, we update anything already built for free: text, photos, prices, offers, banners, timings and the layout of existing sections. New pages, new features or a full redesign are quoted separately.',
  },
  {
    question: 'Do you guarantee a first-page ranking on Google?',
    answer:
      'No, and be careful of anyone who does: Google and AI assistants decide rankings and mentions. We guarantee the work: technical SEO, schema, answer-first content, llms.txt, AI-crawler access and Search Console setup, all of which you can check.',
  },
  {
    question: 'Can I pay in parts?',
    answer:
      'Yes. Most projects are paid 40% to start, 40% when you approve the design and 20% at launch. Larger projects can be split into more stages.',
  },
  {
    question: 'Why not choose a ₹3,000–₹5,000 website?',
    answer:
      'Very cheap websites usually reuse a template, skip SEO and speed work, end support after a few weeks and charge more at renewal. Over three years, they often cost more than a properly built site. Our guide to website costs shows the full comparison.',
  },
  {
    question: 'Is the domain search showing live availability?',
    answer:
      'Yes. It checks the official registry records (RDAP) for each extension at the moment you search. A name can still be taken by someone else before it is registered, so we confirm availability again before booking it in your name.',
  },
];

/** Price in Indian format: 149999 → "1,49,999". */
export const inr = (n: number) => n.toLocaleString('en-IN');
export const withGst = (n: number) => Math.round(n * (1 + GST_RATE));
