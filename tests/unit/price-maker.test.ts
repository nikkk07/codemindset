import { describe, expect, it } from 'vitest';
import { pagesPrice, servicePrice, storePrice } from '@/content/pricing';
import {
  buildEstimate,
  crmEstimate,
  decodeAnswers,
  summarize,
  DEFAULT_ANSWERS,
  encodeAnswers,
  familyOf,
  savingsBreakdown,
  type Answers,
} from '@/lib/price-maker';

describe('price rules (owner ranges)', () => {
  it('matches the agreed anchor prices', () => {
    expect(pagesPrice(1)).toBe(3499);
    expect(pagesPrice(5)).toBe(6499);
    expect(pagesPrice(10)).toBe(9999);
    expect(pagesPrice(15)).toBe(9999);
    expect(pagesPrice(16)).toBe(12999);
    expect(pagesPrice(30)).toBe(12999);
    expect(pagesPrice(50)).toBe(19999);
    expect(servicePrice(10)).toBe(21999);
    expect(servicePrice(30)).toBe(29999);
    expect(servicePrice(100)).toBe(29999);
    expect(storePrice(50)).toBe(24999);
    expect(storePrice(250)).toBe(34999);
    expect(storePrice(1000)).toBe(49999);
  });
  it('never goes down as the site grows, and always ends in 499 or 999', () => {
    let last = 0;
    for (let p = 1; p <= 100; p++) {
      const v = pagesPrice(p);
      expect(v).toBeGreaterThanOrEqual(last);
      expect(v % 500).toBe(499);
      last = v;
    }
    last = 0;
    for (let n = 1; n <= 1000; n += 7) {
      const v = storePrice(n);
      expect(v).toBeGreaterThanOrEqual(last);
      last = v;
    }
  });
});

describe('estimates', () => {
  const base: Answers = { ...DEFAULT_ANSWERS, cat: 'clinic', goals: ['calls'], size: 7 };
  it('picks the plan from what the website must do', () => {
    expect(familyOf({ ...base, size: 1 })).toBe('landing');
    expect(familyOf(base)).toBe('business');
    expect(familyOf({ ...base, goals: ['bookings'] })).toBe('service');
    expect(familyOf({ ...base, goals: ['sell', 'bookings'] })).toBe('store');
  });
  it('applies the redesign and support offers to the build only', () => {
    const e = buildEstimate({
      ...base,
      goals: ['sell'],
      size: 50,
      platform: 'shopify',
      redesign: true,
      support: true,
    });
    expect(e.base).toBe(24999);
    expect(e.total).toBe(Math.round((24999 - Math.round(24999 * 0.2)) * 0.9));
    expect(e.platformFee).toMatch(/Shopify/);
  });
  it('shows platform costs separately, and year two is the domain for custom sites', () => {
    expect(buildEstimate({ ...base, platform: 'shopify' }).platformFee).toMatch(/Shopify/);
    expect(buildEstimate(base).yearTwo).toMatch(/\.in domain/);
    expect(buildEstimate({ ...base, reach: 'world' }).domainTld).toBe('com');
  });
  it('shares plans through a safe link and a CRM-ready summary', () => {
    const a = { ...base, powerUps: ['ai', 'logo'] };
    expect(decodeAnswers(encodeAnswers(a))).toEqual(a);
    expect(decodeAnswers('not-a-plan')).toBeNull();
    const crm = crmEstimate(a, buildEstimate(a), 'CM-1234A');
    expect(crm).toMatchObject({ id: 'CM-1234A', total: 7999 });
    expect(crm.lines.every((l) => l.label && l.value)).toBe(true);
  });
  it('writes a structured WhatsApp plan, and a plain one for the CRM', () => {
    const e = buildEstimate(base);
    const wa = summarize(base, e, 'CM-1234A', 'Asha', true);
    expect(wa).toContain('*Price:* ₹7,999');
    expect(wa).toContain('Plan ID: *CM-1234A*');
    expect(wa).toContain("Hi, I'm Asha.");
    expect(summarize(base, e, 'CM-1234A', '', false)).not.toContain('*');
  });
});

describe('savingsBreakdown', () => {
  it('starts from real prices only and always lands exactly on the total', () => {
    for (const extra of [
      {},
      { support: true },
      { redesign: true, support: true },
      { reach: 'world' as const },
    ]) {
      const e = buildEstimate({ ...DEFAULT_ANSWERS, cat: 'shop', size: 6, ...extra });
      const { worth, savings } = savingsBreakdown(e);
      expect(worth - savings.reduce((n, s) => n + s.amount, 0)).toBe(e.total);
      expect(worth).toBe(e.base + 4999 + e.domainYearly);
      expect(savings.every((s) => s.amount > 0)).toBe(true);
    }
  });
});
