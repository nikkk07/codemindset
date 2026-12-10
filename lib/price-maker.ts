import {
  categories,
  domainPrices,
  type GoalId,
  pagesPrice,
  type PlatformId,
  platforms,
  powerUps,
  type Reach,
  REDESIGN_OFF,
  servicePrice,
  storePrice,
  SUPPORT_OFF,
} from '@/content/pricing';

/** Everything the visitor chose in the Price Maker. */
export interface Answers {
  cat: string;
  goals: GoalId[];
  reach: Reach;
  /** Pages, or products for a store. */
  size: number;
  redesign: boolean;
  powerUps: string[];
  platform: PlatformId;
  /** Entrepreneur, student or NGO: genuine 10% off the build. */
  support: boolean;
}

export type Family = 'landing' | 'business' | 'blog' | 'service' | 'store';

export interface Line {
  label: string;
  amount: number;
  /** Shown as "Included" (₹0) rather than an amount. */
  free?: boolean;
}

export interface Estimate {
  family: Family;
  plan: string;
  /** What the size number counts. */
  unit: 'pages' | 'products';
  base: number;
  lines: Line[];
  total: number;
  /** Paid by the customer directly to the platform, not to us. */
  platformFee: string;
  platform: PlatformId;
  domainTld: string;
  domainYearly: number;
  yearTwo: string;
  delivery: string;
  /** True when the scope needs a written quote (very large stores). */
  quote: boolean;
}

export const DEFAULT_ANSWERS: Answers = {
  cat: '',
  goals: [],
  reach: 'city',
  size: 6,
  redesign: false,
  powerUps: powerUps.map((p) => p.id),
  platform: 'custom',
  support: false,
};

export function familyOf(a: Pick<Answers, 'goals' | 'size' | 'cat'>): Family {
  if (a.goals.includes('sell')) return 'store';
  if (a.goals.includes('bookings') || a.goals.includes('payments')) return 'service';
  if (a.size <= 1) return 'landing';
  if (a.cat === 'news' || (a.goals.length === 1 && a.goals[0] === 'blog')) return 'blog';
  return 'business';
}

const PLAN: Record<Family, string> = {
  landing: 'Landing Page Website',
  business: 'Business Website',
  blog: 'Blog Website',
  service: 'Service Business Website',
  store: 'E-commerce Website',
};

export function deliveryFor(family: Family, size: number): string {
  if (family === 'landing') return 'about 3 days';
  if (family === 'store') return 'about 15–21 days';
  if (family === 'service') return 'about 10–15 days';
  return size <= 5 ? 'about 5 days' : 'about 7–10 days';
}

export function buildEstimate(a: Answers): Estimate {
  const family = familyOf(a);
  const unit = family === 'store' ? 'products' : 'pages';
  const base =
    family === 'store'
      ? storePrice(a.size)
      : family === 'service'
        ? servicePrice(a.size)
        : pagesPrice(a.size);
  const plan = family === 'business' && a.size <= 5 ? 'Starter Business Website' : PLAN[family];

  const lines: Line[] = [{ label: `${plan} · ${a.size} ${unit}`, amount: base }];
  let total = base;
  if (a.redesign) {
    const off = Math.round(total * REDESIGN_OFF);
    lines.push({ label: 'Upgrading your existing website (20% less)', amount: -off });
    total -= off;
  }
  if (a.support) {
    const off = Math.round(total * SUPPORT_OFF);
    lines.push({ label: 'Entrepreneur, student & NGO support (10% off)', amount: -off });
    total -= off;
  }
  lines.push({ label: 'Domain, hosting & SSL for year one', amount: 0, free: true });
  for (const id of a.powerUps) {
    const p = powerUps.find((x) => x.id === id);
    if (p) lines.push({ label: p.label, amount: 0, free: true });
  }
  lines.push({ label: '1 year of support & changes', amount: 0, free: true });

  // Shopify only makes sense for a store; anything else falls back to custom.
  const platformId: PlatformId =
    a.platform === 'shopify' && family !== 'store' ? 'custom' : a.platform;
  const platform = platforms.find((p) => p.id === platformId) ?? platforms[0]!;
  const domainTld = a.reach === 'world' ? 'com' : 'in';
  const domainYearly = domainPrices.find((d) => d.tld === domainTld)?.price ?? 0;
  const yearTwo =
    platformId === 'custom'
      ? `Only your .${domainTld} domain, about ₹${domainYearly.toLocaleString('en-IN')} a year. No hosting or maintenance fee.`
      : `Your .${domainTld} domain (about ₹${domainYearly.toLocaleString('en-IN')} a year) + ${platform.yearly}, paid directly to the provider.`;

  return {
    family,
    plan,
    unit,
    base,
    lines,
    total,
    platformFee: platformId === 'custom' ? '' : platform.fee,
    platform: platformId,
    domainTld,
    domainYearly,
    yearTwo,
    delivery: deliveryFor(family, a.size),
    quote: family === 'store' && a.size > 1000,
  };
}

/** A short, readable summary for WhatsApp, the contact form and the CRM. */
export function summarize(a: Answers, e: Estimate, id: string): string {
  const cat = categories.find((x) => x.id === a.cat)?.label ?? 'My business';
  const plat = platforms.find((p) => p.id === e.platform)?.label ?? 'Custom-built';
  return [
    `Hi CodeMindset, here is my website plan (${id}):`,
    `• Business: ${cat}`,
    `• Plan: ${e.plan}, ${a.size} ${e.unit}${a.redesign ? ' (upgrade of my current site)' : ''}`,
    `• Platform: ${plat}`,
    `• Free extras: ${a.powerUps.length} of ${powerUps.length}`,
    `• Price: ₹${e.total.toLocaleString('en-IN')}${e.quote ? ' + quote for extra products' : ''}`,
    `• Year two: ${e.yearTwo}`,
    'Please confirm and share the next steps.',
  ].join('\n');
}

/** The plan as stored in the CRM (matches the CRM's readEstimate). */
export function crmEstimate(a: Answers, e: Estimate, id: string) {
  const cat = categories.find((x) => x.id === a.cat)?.label ?? '';
  const inr = (n: number) => `₹${Math.abs(n).toLocaleString('en-IN')}`;
  return {
    id,
    plan: e.plan,
    total: e.total,
    yearTwo: e.yearTwo,
    answers: [
      { label: 'Business', value: cat },
      { label: 'Website should', value: a.goals.join(', ') },
      { label: 'Customers', value: a.reach },
      { label: e.unit === 'pages' ? 'Pages' : 'Products', value: String(a.size) },
      { label: 'Upgrade of existing site', value: a.redesign ? 'Yes' : 'No' },
      { label: 'Platform', value: e.platform },
      { label: 'Free extras', value: a.powerUps.join(', ') || 'none' },
      { label: 'Support offer', value: a.support ? 'Entrepreneur / student / NGO' : 'No' },
    ],
    lines: e.lines
      .filter((l) => !l.free)
      .map((l) => ({ label: l.label, value: l.amount < 0 ? `− ${inr(l.amount)}` : inr(l.amount) }))
      .concat(e.platformFee ? [{ label: 'Paid to platform', value: e.platformFee }] : []),
  };
}

/** Compact, URL-safe encoding of the answers, for the shareable plan link. */
export function encodeAnswers(a: Answers): string {
  const raw = JSON.stringify([
    a.cat,
    a.goals,
    a.reach,
    a.size,
    a.redesign ? 1 : 0,
    a.powerUps,
    a.platform,
    a.support ? 1 : 0,
  ]);
  return btoa(unescape(encodeURIComponent(raw)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

export function decodeAnswers(s: string): Answers | null {
  try {
    const json = decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));
    const [cat, g, reach, size, redesign, pu, platform, support] = JSON.parse(json) as unknown[];
    if (typeof cat !== 'string' || !categories.some((x) => x.id === cat)) return null;
    const goalsOk = Array.isArray(g) ? (g as GoalId[]) : [];
    const n = Number(size);
    return {
      cat,
      goals: goalsOk,
      reach: reach === 'india' || reach === 'world' ? reach : 'city',
      size: Number.isFinite(n) && n >= 1 && n <= 1000 ? Math.round(n) : 6,
      redesign: redesign === 1,
      powerUps: Array.isArray(pu)
        ? (pu as string[]).filter((x) => powerUps.some((p) => p.id === x))
        : [],
      platform: platform === 'wordpress' || platform === 'shopify' ? platform : 'custom',
      support: support === 1,
    };
  } catch {
    return null;
  }
}
