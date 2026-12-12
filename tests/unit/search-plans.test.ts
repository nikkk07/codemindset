import { describe, expect, it } from 'vitest';
import {
  EXPERT_AUDIT,
  MONTHS,
  PLAN_ORDER,
  quote,
  REACH,
  refundOnExit,
  searchPlans,
} from '@/content/search-plans';

describe('Search Growth plans', () => {
  it('carries the agreed monthly prices', () => {
    expect(quote('starter', 1).total).toBe(4_999);
    expect(quote('starter', 12).perMonth).toBe(3_499);
    expect(quote('growth', 1).total).toBe(9_999);
    expect(quote('growth', 3).perMonth).toBe(8_999);
    expect(quote('pro', 6).perMonth).toBe(15_999);
    expect(quote('authority', 12).total).toBe(27_999 * 12);
    expect(EXPERT_AUDIT.price).toBe(1_499);
  });

  it('saves a real 10%, 20% and 30% that grows with length', () => {
    for (const id of PLAN_ORDER) {
      expect(quote(id, 1).saving).toBe(0);
      let last = 0;
      for (const m of MONTHS.slice(1)) {
        const q = quote(id, m);
        expect(q.saving).toBe(q.full - q.total);
        expect(q.saving).toBeGreaterThan(last);
        last = q.saving;
      }
      expect([3, 6, 12].map((m) => quote(id, m as 3 | 6 | 12).percent)).toEqual([10, 20, 30]);
      for (const m of MONTHS) expect(String(searchPlans[id].monthly[m])).toMatch(/99$/);
    }
  });

  it('maps every reach to a plan, smallest first', () => {
    expect(REACH.map((r) => r.plan)).toEqual(PLAN_ORDER);
  });

  it('never promises Google Business Profile, YouTube or ads work', () => {
    const all = PLAN_ORDER.flatMap((id) => searchPlans[id].includes).join(' ');
    expect(all).not.toMatch(/Business Profile|YouTube|Google Ads|Play Store|Amazon/i);
  });

  it('bills months used at the matching plan when someone leaves early', () => {
    expect(refundOnExit('starter', 3, 1)).toBe(4_499 * 3 - 4_999);
    expect(refundOnExit('growth', 12, 7)).toBe(6_999 * 12 - 7_999 * 7);
    expect(refundOnExit('pro', 6, 0)).toBe(15_999 * 6);
  });
});
