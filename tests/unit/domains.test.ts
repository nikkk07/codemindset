import { describe, expect, it } from 'vitest';
import { checkDomain, parseDomain, searchDomains } from '@/lib/domains';

describe('parseDomain', () => {
  it('cleans what visitors type', () => {
    expect(parseDomain('My Shop.in')).toEqual({ label: 'myshop', tld: 'in' });
    expect(parseDomain('https://www.Sharma-Sweets.co.in/menu')).toEqual({
      label: 'sharma-sweets',
      tld: 'co.in',
    });
    expect(parseDomain('brand.xyz')).toEqual({ label: 'brand', tld: null });
    expect(parseDomain('-a-')).toBeNull();
    expect(parseDomain('')).toBeNull();
  });
});

describe('domain lookups', () => {
  const fake = (status: number) => (async () => new Response(null, { status })) as typeof fetch;
  it('maps registry answers', async () => {
    expect(await checkDomain('x.in', 'in', fake(404))).toBe('available');
    expect(await checkDomain('x.in', 'in', fake(200))).toBe('taken');
    expect(await checkDomain('x.in', 'in', fake(503))).toBe('unknown');
    expect(await checkDomain('x.zz', 'zz', fake(404))).toBe('unknown');
    const boom = (async () => {
      throw new Error('down');
    }) as typeof fetch;
    expect(await checkDomain('x.in', 'in', boom)).toBe('unknown');
  });
  it('puts the requested extension first', async () => {
    const out = await searchDomains('shop.com', fake(404));
    expect(out?.results[0]).toMatchObject({ domain: 'shop.com', status: 'available' });
    expect(out?.results.length).toBeGreaterThan(5);
  });
});
