import { describe, expect, it } from 'vitest';
import { MONTHS, quote, refundOnExit, searchPlans } from '@/content/search-plans';

describe('SEO, AEO & GEO plans', () => {
  it('carries the agreed prices', () => {
    expect(quote('seo', 1).total).toBe(14_999);
    expect(quote('seo', 3).perMonth).toBe(13_999);
    expect(quote('seo', 6).perMonth).toBe(12_999);
    expect(quote('seo', 12).perMonth).toBe(10_499);
    expect(quote('ai', 1).total).toBe(19_999);
    expect(quote('ai', 3).perMonth).toBe(18_499);
    expect(quote('ai', 6).perMonth).toBe(16_999);
    expect(quote('ai', 12).perMonth).toBe(14_999);
    expect(quote('complete', 1).total).toBe(29_999);
    expect(quote('complete', 3).total).toBe(85_499);
    expect(quote('complete', 6).total).toBe(1_61_999);
    expect(quote('complete', 12).total).toBe(2_99_999);
  });

  it('only ever shows a real, positive saving that grows with length', () => {
    for (const id of Object.keys(searchPlans) as (keyof typeof searchPlans)[]) {
      expect(quote(id, 1).saving).toBe(0);
      let last = 0;
      for (const m of MONTHS.slice(1)) {
        const q = quote(id, m);
        expect(q.saving).toBe(q.full - q.total);
        expect(q.saving).toBeGreaterThan(last);
        last = q.saving;
      }
    }
  });

  it('bills months used at the matching plan when someone leaves early', () => {
    // 3-month SEO stopped after 1 month: billed as the 1-month plan, the rest refunded.
    expect(refundOnExit('seo', 3, 1)).toBe(13_999 * 3 - 14_999);
    // 1-year plan stopped after 7 months: billed at the 6-month rate.
    expect(refundOnExit('ai', 12, 7)).toBe(14_999 * 12 - 16_999 * 7);
    expect(refundOnExit('complete', 6, 0)).toBe(1_61_999);
  });
});
