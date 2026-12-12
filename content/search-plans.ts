/**
 * Search Growth plans (owner-approved 2026-12-12): SEO, AEO and GEO together in every plan, four
 * sizes. Prices are per month; longer plans cost 10%, 20% or 30% less each month. Every saving
 * shown is real: the same plan's 1-month price times the months, minus what they pay.
 */

export type SearchPlanId = 'starter' | 'growth' | 'pro' | 'authority';
export type Months = 1 | 3 | 6 | 12;

export interface SearchPlan {
  id: SearchPlanId;
  name: string;
  /** Who it is for, in one line. */
  fit: string;
  icon: string;
  /** Monthly price for each length. */
  monthly: Record<Months, number>;
  /** What they get every month, with generous, concrete numbers. */
  includes: string[];
  popular?: boolean;
}

export const MONTHS: Months[] = [1, 3, 6, 12];
export const PLAN_ORDER: SearchPlanId[] = ['starter', 'growth', 'pro', 'authority'];

export const searchPlans: Record<SearchPlanId, SearchPlan> = {
  starter: {
    id: 'starter',
    name: 'Starter',
    fit: 'One city, a few key services',
    icon: '🌱',
    monthly: { 1: 4_999, 3: 4_499, 6: 3_999, 12: 3_499 },
    includes: [
      '15 search phrases tracked on Google',
      '5 pages improved to rank',
      '2 new articles written for you',
      'Technical health check and fixes',
      'FAQ answers and structured data for Google and AI',
      'Your business listed on 10 trusted directories',
      '20 AI questions checked on ChatGPT, Gemini and Perplexity',
      'Monthly report shows real results',
    ],
  },
  growth: {
    id: 'growth',
    name: 'Growth',
    fit: 'Several cities or a busy market',
    icon: '🚀',
    popular: true,
    monthly: { 1: 9_999, 3: 8_999, 6: 7_999, 12: 6_999 },
    includes: [
      '40 search phrases tracked on Google',
      '15 pages improved to rank',
      '4 new articles written for you',
      'Technical fixes, speed and Core Web Vitals',
      'Answer pages built for AI assistants',
      'Your business on 25 directories and review sites',
      '50 AI questions checked every month',
      '3 competitors watched',
      'Hindi or Hinglish answer page each month',
      'Monthly report and a call',
    ],
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    fit: 'All-India reach, many services or products',
    icon: '⚡',
    monthly: { 1: 19_999, 3: 17_999, 6: 15_999, 12: 13_999 },
    includes: [
      '100 search phrases tracked on Google',
      '40 pages improved to rank',
      '8 new articles written for you',
      'Full technical SEO and speed work',
      'Topic hubs that make you the go-to answer',
      'Mentions on 50 directories, review and industry sites',
      '100 AI questions checked every month',
      '5 competitors watched',
      'Lead report: which enquiries came from Google and AI',
      'A dedicated manager and a call every two weeks',
    ],
  },
  authority: {
    id: 'authority',
    name: 'Authority',
    fit: 'Lead your industry, in India and abroad',
    icon: '👑',
    monthly: { 1: 39_999, 3: 35_999, 6: 31_999, 12: 27_999 },
    includes: [
      '250 search phrases tracked on Google',
      'Every page improved to rank',
      '16 new articles written for you',
      'Full technical SEO, speed and international SEO',
      'Expert articles and digital PR that earn real links',
      'Mentions on 100 sites in your industry',
      '250 AI questions checked every month',
      '10 competitors watched',
      'Lead report and conversion improvements',
      'A dedicated manager and a weekly update',
    ],
  },
};

/** The Expert Audit: a person reviews the site; the fee is adjusted against the first month. */
export const EXPERT_AUDIT = {
  price: 1_499,
  includes: [
    'A senior specialist reviews your website by hand',
    'Where you stand on Google, ChatGPT, Gemini and Perplexity',
    'A screen-recorded video walkthrough of what to fix',
    'Your 30-day action plan, in order of impact',
  ],
};

/** One-time services: fixed starting prices, quoted exactly before work starts. */
export const ONE_TIME = [
  { name: 'Keyword and competitor plan', price: 2_999, from: false, icon: '🧭' },
  { name: 'One page written to rank', price: 799, from: false, icon: '📄' },
  { name: 'SEO article, researched and written', price: 1_499, from: true, icon: '✍️' },
  { name: 'Technical SEO fix pack', price: 4_999, from: true, icon: '🛠️' },
  { name: 'Speed boost (Core Web Vitals)', price: 2_999, from: true, icon: '⚡' },
  { name: 'AEO setup: FAQs and structured data', price: 4_999, from: true, icon: '💬' },
  { name: 'GEO foundation: be understood by AI', price: 6_999, from: true, icon: '✨' },
  { name: 'Website move without losing rankings', price: 9_999, from: true, icon: '🔁' },
  { name: 'Google penalty recovery', price: 7_999, from: true, icon: '🩹' },
  { name: 'Get my website back from my old developer', price: 1_999, from: false, icon: '🔑' },
] as const;

export const REACH = [
  { id: 'city', label: 'My city', note: 'Customers near me', icon: '📍', plan: 'starter' },
  {
    id: 'cities',
    label: 'A few cities',
    note: 'Or a busy local market',
    icon: '🏙️',
    plan: 'growth',
  },
  {
    id: 'india',
    label: 'All of India',
    note: 'Customers anywhere in India',
    icon: '🇮🇳',
    plan: 'pro',
  },
  {
    id: 'world',
    label: 'India and abroad',
    note: 'Lead my industry',
    icon: '🌍',
    plan: 'authority',
  },
] as const satisfies readonly {
  id: string;
  label: string;
  note: string;
  icon: string;
  plan: SearchPlanId;
}[];

export const BUSINESS_TYPES = [
  { id: 'clinic', label: 'Clinic or health', icon: '🩺' },
  { id: 'shop', label: 'Shop or e-commerce', icon: '🛍️' },
  { id: 'food', label: 'Restaurant or café', icon: '🍽️' },
  { id: 'services', label: 'Services firm', icon: '💼' },
  { id: 'education', label: 'Education or coaching', icon: '🎓' },
  { id: 'other', label: 'Something else', icon: '✳️' },
] as const;

export const monthsLabel = (m: Months) =>
  m === 1 ? '1 month' : m === 12 ? '1 year' : `${m} months`;

/** Price, monthly equivalent and the real saving against paying the 1-month price each month. */
export function quote(plan: SearchPlanId, months: Months) {
  const p = searchPlans[plan];
  const perMonth = p.monthly[months];
  const total = perMonth * months;
  const full = p.monthly[1] * months;
  return {
    total,
    perMonth,
    full,
    saving: full - total,
    percent: Math.round(((full - total) / full) * 100),
  };
}

/**
 * Leaving early: unused months are refunded, and the months used are billed at the plan that
 * matches them (a 3-month plan stopped after 1 month is billed as the 1-month plan).
 */
export function refundOnExit(plan: SearchPlanId, months: Months, used: number) {
  const total = quote(plan, months).total;
  if (used <= 0) return total;
  const usedLen = [...MONTHS].reverse().find((m) => m <= used) ?? 1;
  return Math.max(0, total - searchPlans[plan].monthly[usedLen] * used);
}
