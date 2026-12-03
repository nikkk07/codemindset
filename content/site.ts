/**
 * Single source of truth for brand and contact facts.
 * Every value here was confirmed by the owner unless marked `null` (= not yet confirmed).
 * Do not duplicate these values elsewhere in the codebase.
 */
export const site = {
  /** Confirmed by owner 2026-10-16: one word. */
  name: 'CodeMindset',
  /** Confirmed 2026-10-16: an Indian company delivering across the whole country. */
  descriptor: 'Indian IT services company',
  tagline: 'Think in Algorithm',
  description:
    'CodeMindset is an Indian IT services company. We build websites, mobile apps, AI chatbots, automation, integrations and custom software for businesses across India.',
  /** Canonical origin. Confirmed by owner 2026-10-15. */
  url: 'https://www.codemindset.in',
  locale: 'en_IN',
  language: 'en-IN',
  country: { name: 'India', code: 'IN' },
  /** Internal contact (enquiry routing). Not shown on the site: the brand presents as a company. */
  contactPerson: 'Nikhil Bisht',
  phone: {
    /** Shown once only, in the footer (owner decision 2026-10-16). Elsewhere: "Call us". */
    display: '+91 80777 27669',
    href: 'tel:+918077727669',
    schema: '+91-8077727669',
  },
  /** Confirmed 2026-10-16: the number is on WhatsApp. */
  whatsapp: { number: '918077727669' },
  email: 'info@codemindset.in',
  /** Used in structured data only; not displayed (owner decision 2026-10-16). */
  enquiryLanguages: ['English', 'Hindi'] as const,
  social: {
    linkedin: 'https://www.linkedin.com/company/codemindset-ai/',
    instagram: 'https://www.instagram.com/codemindset.ai/',
  },
  /**
   * Last significant content change for pages without their own `updated` date (sitemap
   * <lastmod>). Bump it whenever copy on core, service, industry or glossary pages changes:
   * Google only trusts lastmod that is consistently accurate.
   */
  contentUpdated: '2026-11-06',
  /** Stated by the owner on 2026-10-20. Update as projects are added. */
  proof: {
    websitesLive: '20+',
  },
  ownedBrands: {
    socialScalex: {
      name: 'Social ScaleX',
      url: 'https://www.socialscalex.in/',
    },
  },
  /** Pending owner confirmation — keep null until verified. */
  legal: {
    /** e.g. "CodeMindset … Private Limited". Shown in the footer once confirmed. */
    entityName: null as string | null,
    entityType: null as string | null,
    address: null as string | null,
    grievanceOfficer: null as string | null,
    governingJurisdiction: null as string | null,
  },
  analytics: {
    /** Cloudflare Web Analytics site token (public by design; it only labels page views). */
    cloudflareToken: '2ed09b8fc1a34402b7e66b972a5c1f09',
  },
  crawlers: {
    /**
     * Owner decision on AI model-training crawlers (GPTBot, Google-Extended, …).
     * 'undecided' blocks them conservatively and fails the launch gate.
     * Set to 'allow' on 2026-10-20: the owner's goal is maximum visibility in AI assistants.
     */
    aiTraining: 'allow' as 'allow' | 'block' | 'undecided',
  },
} as const;

export const absoluteUrl = (path = '/') => new URL(path, site.url).toString();
