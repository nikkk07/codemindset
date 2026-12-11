/**
 * SEO, AEO & GEO plans: the owner's prices, per month unless a plan sets a total. Every saving
 * shown is real: the same plan's 1-month price times the months, minus what they pay.
 */

export type SearchPlanId = 'seo' | 'ai' | 'complete';
export type Months = 1 | 3 | 6 | 12;

export interface SearchPlan {
  id: SearchPlanId;
  name: string;
  goal: string;
  icon: string;
  short: string;
  /** What they pay in total for each length. */
  totals: Record<Months, number>;
  includes: string[];
}

export const MONTHS: Months[] = [1, 3, 6, 12];

export const searchPlans: Record<SearchPlanId, SearchPlan> = {
  seo: {
    id: 'seo',
    name: 'SEO',
    goal: 'Get found on Google',
    icon: '🔎',
    short: 'Google Search and Google Maps',
    totals: { 1: 14_999, 3: 13_999 * 3, 6: 12_999 * 6, 12: 10_499 * 12 },
    includes: [
      'Technical health check and fixes',
      'Keyword and competitor plan for your market',
      'Your key pages written to rank',
      'Google Business Profile and local listings',
      'Monthly report shows real results',
    ],
  },
  ai: {
    id: 'ai',
    name: 'AEO + GEO',
    goal: 'Get recommended by AI',
    icon: '✨',
    short: 'ChatGPT, Gemini, Perplexity and Google AI',
    totals: { 1: 19_999, 3: 18_499 * 3, 6: 16_999 * 6, 12: 14_999 * 12 },
    includes: [
      'Clear answers to the questions your customers ask',
      'FAQ and structured data that AI tools read',
      'Your business facts made clear and consistent',
      'Mentions on reviews, directories, YouTube and Reddit',
      'AI visibility tracking on ChatGPT, Gemini, Perplexity and Google AI',
      'Monthly report shows real results',
    ],
  },
  complete: {
    id: 'complete',
    name: 'Complete: SEO + AEO + GEO',
    goal: 'Both, Google and AI',
    icon: '🚀',
    short: 'Everywhere your customers search',
    totals: { 1: 29_999, 3: 85_499, 6: 1_61_999, 12: 2_99_999 },
    includes: [
      'Everything in SEO',
      'Everything in AEO + GEO',
      'Hindi and Hinglish answer pages',
      'Lead report: which enquiries came from Google and AI',
      'One team and one monthly report for everything',
    ],
  },
};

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
  const total = p.totals[months];
  const full = p.totals[1] * months;
  return {
    total,
    perMonth: Math.round(total / months),
    full,
    saving: full - total,
  };
}

/**
 * Leaving early: unused months are refunded, and the months used are billed at the plan that
 * matches them (a 3-month plan stopped after 1 month is billed as the 1-month plan).
 */
export function refundOnExit(plan: SearchPlanId, months: Months, used: number) {
  if (used <= 0) return searchPlans[plan].totals[months];
  const usedLen = [...MONTHS].reverse().find((m) => m <= used) ?? 1;
  const rate = searchPlans[plan].totals[usedLen] / usedLen;
  return Math.max(0, Math.round(searchPlans[plan].totals[months] - rate * used));
}
