import {
  carePlans,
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
  powerUps: ['content', 'logo', 'visibility'],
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

  const platformId: PlatformId = a.platform;
  const platform = platforms.find((p) => p.id === platformId) ?? platforms[0]!;
  const domainTld = a.reach === 'world' ? 'com' : 'in';
  const domainYearly = domainPrices.find((d) => d.tld === domainTld)?.price ?? 0;
  const yearTwo =
    platformId === 'custom'
      ? `Only your .${domainTld} domain renewal, at the registrar’s price (no markup). No hosting or maintenance fee.`
      : `Your .${domainTld} domain renewal (registrar’s price) + ${platform.yearly}, paid directly to the provider.`;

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

/** One real saving that takes the full value down to the price the client pays. */
export interface Saving {
  label: string;
  amount: number;
}

/**
 * The honest "worth" of a plan and the savings that bring it to the final price. Only real prices
 * are counted: the website itself (before any discount), the domain's first year at the
 * registrar's list price, and 12 months of care at our own published Care price. Free extras that
 * have no published price are not given a value. worth minus every saving equals the total.
 */
export function savingsBreakdown(e: Estimate): { worth: number; savings: Saving[] } {
  const care = carePlans[0]!.price;
  const savings: Saving[] = [{ label: '1 year of care, free', amount: care }];
  if (e.domainYearly > 0)
    savings.push({ label: `.${e.domainTld} domain for year one, free`, amount: e.domainYearly });
  for (const l of e.lines) if (l.amount < 0) savings.push({ label: l.label, amount: -l.amount });
  return { worth: e.base + care + e.domainYearly, savings };
}

/**
 * The plan as a structured message. With `wa`, WhatsApp formatting (*bold*) and emoji markers are
 * used, so the chat shows a tidy card; without it, plain lines for the CRM and the contact form.
 */
export function summarize(a: Answers, e: Estimate, id: string, name = '', wa = true): string {
  const b = (s: string) => (wa ? `*${s}*` : s);
  const inr = (n: number) => `₹${Math.abs(n).toLocaleString('en-IN')}`;
  const cat = categories.find((x) => x.id === a.cat)?.label ?? 'My business';
  const plat = platforms.find((p) => p.id === e.platform);
  const does = a.goals
    .map((g) => goalLabels[g])
    .filter(Boolean)
    .join(', ');
  const extras = a.powerUps
    .map((id) => powerUps.find((p) => p.id === id)?.label)
    .filter(Boolean)
    .join(', ');
  const reach = { city: 'In my city', india: 'All over India', world: 'Worldwide' }[a.reach];
  const offs = e.lines.filter((l) => l.amount < 0);
  const start = Math.round(e.total * 0.3);
  const rule = wa ? '━━━━━━━━━━━━━━' : '—';
  return [
    `${wa ? '✨ ' : ''}${b('My CodeMindset Website Plan')}`,
    `${wa ? '🆔 ' : ''}Plan ID: ${b(id)}`,
    rule,
    `${wa ? '🏢 ' : ''}${b('Business:')} ${cat}`,
    `${wa ? '🌐 ' : ''}${b('Website:')} ${e.plan}`,
    `${wa ? '📄 ' : ''}${b('Size:')} ${a.size} ${e.unit}${a.redesign ? ' (upgrading my current site)' : ''}`,
    does ? `${wa ? '🎯 ' : ''}${b('It should:')} ${does}` : '',
    `${wa ? '📍 ' : ''}${b('Customers:')} ${reach}`,
    `${wa ? '🧩 ' : ''}${b('Platform:')} ${plat?.label ?? 'Custom-built'} (${plat?.costNote ?? '₹0 hosting'})`,
    extras ? `${wa ? '🎁 ' : ''}${b('Free extras:')} ${extras}` : '',
    rule,
    `${wa ? '💰 ' : ''}${b('Price:')} ${inr(e.total)} (final, no GST)${e.quote ? ' + quote for 1,000+ products' : ''}`,
    ...offs.map((l) => `${wa ? '🏷️ ' : ''}${l.label}: −${inr(l.amount)}`),
    `${wa ? '💳 ' : ''}${b('Payment:')} ${inr(start)} to start · ${inr(e.total - start)} on completion`,
    `${wa ? '📅 ' : ''}${b('Year two:')} ${e.yearTwo}`,
    `${wa ? '⏱️ ' : ''}${b('Ready in:')} ${e.delivery}`,
    rule,
    `${name ? `Hi, I'm ${name}. ` : 'Hi! '}Please confirm my plan and the next steps.`,
  ]
    .filter(Boolean)
    .join('\n');
}

const goalLabels: Record<string, string> = {
  calls: 'Calls & WhatsApp',
  showcase: 'Show work & reviews',
  bookings: 'Bookings',
  sell: 'Sell online',
  payments: 'Payments',
  blog: 'Articles & news',
};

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

/* ---------------- Smart start: page presets and Lumi prefills ---------------- */

export type Prefill = Partial<
  Pick<Answers, 'cat' | 'goals' | 'reach' | 'size' | 'redesign' | 'platform'>
>;

/** Each website page opens the Price Maker already set up for it (?for=). */
export const PRESETS: Record<string, Prefill> = {
  'business-websites': { goals: ['calls', 'showcase'] },
  'ecommerce-websites': { goals: ['sell', 'showcase'], size: 50 },
  'landing-pages': { goals: ['calls'], size: 1 },
  'website-redesign': { redesign: true },
  wordpress: { platform: 'wordpress' },
  shopify: { goals: ['sell', 'showcase'], size: 50, platform: 'shopify' },
  blog: { cat: 'news', goals: ['blog', 'showcase'], size: 15 },
};

const GOAL_IDS: GoalId[] = ['calls', 'showcase', 'bookings', 'sell', 'payments', 'blog'];

/** Keeps only valid values from an untrusted prefill (URL or AI). */
export function cleanPrefill(raw: unknown): Prefill {
  const o = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const out: Prefill = {};
  if (typeof o.cat === 'string' && categories.some((c) => c.id === o.cat)) out.cat = o.cat;
  if (Array.isArray(o.goals)) {
    const g = o.goals.filter((x): x is GoalId => GOAL_IDS.includes(x as GoalId));
    if (g.length) out.goals = [...new Set(g)];
  }
  if (o.reach === 'city' || o.reach === 'india' || o.reach === 'world') out.reach = o.reach;
  const n = Number(o.size);
  if (Number.isFinite(n) && n >= 1 && n <= 1000) out.size = Math.round(n);
  if (o.redesign === true) out.redesign = true;
  if (o.platform === 'custom' || o.platform === 'wordpress' || o.platform === 'shopify')
    out.platform = o.platform;
  return out;
}

/** Finds the business type from free words ("I run a dental clinic in Pune"). */
export function matchCategory(words: string): string | undefined {
  const w = words.toLowerCase();
  if (!w.trim()) return undefined;
  let best: { id: string; score: number } | undefined;
  for (const c of categories) {
    if (c.id === 'other') continue;
    const score = `${c.label} ${c.keywords}`
      .toLowerCase()
      .split(/[^a-z]+/)
      .filter((k) => k.length > 2 && w.includes(k)).length;
    if (score > 0 && (!best || score > best.score)) best = { id: c.id, score };
  }
  return best?.id;
}

export function encodePrefill(p: Prefill): string {
  return btoa(unescape(encodeURIComponent(JSON.stringify(p))))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

export function decodePrefill(s: string): Prefill {
  try {
    return cleanPrefill(
      JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))))),
    );
  } catch {
    return {};
  }
}

/** The first step still to answer after a prefill (5 = only the free extras left). */
export function firstOpenStep(p: Prefill): number {
  if (!p.cat) return 1;
  if (!p.goals?.length) return 2;
  if (!p.reach) return 3;
  if (!p.size) return 4;
  return 5;
}

/** Price Maker link for a page preset or a prefill. */
export const priceMakerHref = (opts: { for?: string; prefill?: Prefill } = {}) => {
  const q = new URLSearchParams();
  if (opts.for) q.set('for', opts.for);
  if (opts.prefill && Object.keys(opts.prefill).length)
    q.set('prefill', encodePrefill(opts.prefill));
  const s = q.toString();
  return `/pricing/${s ? `?${s}` : ''}#price-maker`;
};
