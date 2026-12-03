import { fitMeta, fitTitle } from '@/lib/text';
import { describe, expect, it } from 'vitest';
import { corePages } from '@/content/pages';
import { regions } from '@/content/regions';
import { allSubs, hubs } from '@/content/services';
import { getSiteEnv } from '@/lib/env';
import { headersFile } from '@/lib/security-headers';
import { buildRobots, AI_TRAINING_CRAWLERS } from '@/lib/robots';
import { buildMetadata, organizationJsonLd, serializeJsonLd } from '@/lib/seo';
import { buildSitemap } from '@/lib/sitemap';
import {
  getVisibleHubs,
  getVisibleRegions,
  getVisibleSubs,
  isPublishable,
  isRegionPublishable,
  resolveRef,
} from '@/lib/visibility';

const PROD = { SITE_ENV: 'production' } as unknown as NodeJS.ProcessEnv;
const PREVIEW = { SITE_ENV: 'preview' } as unknown as NodeJS.ProcessEnv;
const ORIGIN = 'https://www.codemindset.in';

describe('environment', () => {
  it('derives the environment from SITE_ENV, then VERCEL_ENV', () => {
    expect(getSiteEnv({ VERCEL_ENV: 'production' } as unknown as NodeJS.ProcessEnv)).toBe(
      'production',
    );
    expect(getSiteEnv({ VERCEL_ENV: 'preview' } as unknown as NodeJS.ProcessEnv)).toBe('preview');
    expect(getSiteEnv({} as NodeJS.ProcessEnv)).toBe('development');
    expect(
      getSiteEnv({ SITE_ENV: 'preview', VERCEL_ENV: 'production' } as unknown as NodeJS.ProcessEnv),
    ).toBe('preview');
  });

  it('treats the main branch as production on Cloudflare Workers Builds, others as preview', () => {
    const env = (b: string) => ({ WORKERS_CI_BRANCH: b }) as unknown as NodeJS.ProcessEnv;
    expect(getSiteEnv(env('main'))).toBe('production');
    expect(getSiteEnv(env('premium-mobile'))).toBe('preview');
    expect(
      getSiteEnv({
        SITE_ENV: 'preview',
        WORKERS_CI_BRANCH: 'main',
      } as unknown as NodeJS.ProcessEnv),
    ).toBe('preview');
  });
});

describe('Cloudflare _headers', () => {
  it('keeps production indexable on the real domain but never on workers.dev', () => {
    const prod = headersFile('production');
    expect(prod).toContain('Strict-Transport-Security');
    const blocks = prod.split('\n\n');
    const all = blocks.find((b) => b.startsWith('/*\n'))!;
    expect(all).not.toContain('X-Robots-Tag');
    expect(blocks.find((b) => b.startsWith('https://:project.:account.workers.dev/*'))).toContain(
      'X-Robots-Tag: noindex',
    );
  });

  it('marks every non-production build noindex', () => {
    const preview = headersFile('preview');
    expect(preview).toMatch(/\/\*\n {2}X-Robots-Tag: noindex, nofollow/);
    expect(preview).not.toContain('Strict-Transport-Security');
  });
});

describe('visibility gate', () => {
  it('shows only approved, deliverable services in production', () => {
    expect(getVisibleHubs(PROD).every(isPublishable)).toBe(true);
    for (const h of getVisibleHubs(PROD))
      expect(getVisibleSubs(h, PROD).every(isPublishable)).toBe(true);
  });
  it('shows every draft in preview for review', () => {
    expect(getVisibleHubs(PREVIEW).length).toBe(
      hubs.filter((h) => h.readiness !== 'roadmap').length,
    );
  });
  it('never links to a hidden page', () => {
    const hidden = hubs.find((h) => !isPublishable(h));
    if (hidden) expect(resolveRef(hidden.slug, PROD)).toBeNull();
    expect(resolveRef('website-development/wordpress', PREVIEW)?.href).toBe(
      '/services/website-development/wordpress/',
    );
    expect(resolveRef('does-not-exist', PREVIEW)).toBeNull();
  });
  it('publishes a state page only with unique local content and approval', () => {
    expect(regions.length).toBe(36);
    expect(getVisibleRegions(PROD).every(isRegionPublishable)).toBe(true);
    expect(isRegionPublishable({ ...regions[0]!, review: 'approved', local: null })).toBe(false);
    expect(isRegionPublishable({ ...regions[0]!, review: 'approved', local: 'Unique copy.' })).toBe(
      true,
    );
  });
});

describe('indexing controls', () => {
  it('blocks all crawling outside production', () => {
    expect(buildRobots(PREVIEW).rules).toEqual([{ userAgent: '*', disallow: '/' }]);
  });
  it('allows search and AI-search crawlers in production and blocks training crawlers until decided', () => {
    const r = buildRobots(PROD, 'undecided');
    const rules = Array.isArray(r.rules) ? r.rules : [r.rules];
    expect(rules).toContainEqual({ userAgent: '*', allow: '/', disallow: '/api/' });
    expect(
      rules.some(
        (x) =>
          Array.isArray(x.userAgent) && x.userAgent.includes('OAI-SearchBot') && x.allow === '/',
      ),
    ).toBe(true);
    expect(rules).toContainEqual({ userAgent: AI_TRAINING_CRAWLERS, disallow: '/' });
    const allowed = buildRobots(PROD, 'allow');
    const allowedRules = Array.isArray(allowed.rules) ? allowed.rules : [allowed.rules];
    expect(allowedRules.some((x) => x.disallow === '/')).toBe(false);
    // /_next/ carries the CSS and JS Google needs to render; it must never be blocked.
    expect(JSON.stringify(allowedRules)).not.toContain('_next');
    for (const bot of ['Googlebot', 'Bingbot', 'GPTBot', 'ClaudeBot', 'PerplexityBot'])
      expect(JSON.stringify(allowedRules)).toContain(bot);
    expect(allowed.sitemap).toBe(`${ORIGIN}/sitemap.xml`);
  });
  it('marks draft pages noindex everywhere and approved pages indexable only in production', () => {
    expect(buildMetadata({ ...corePages.about, review: 'draft' }, PROD).robots).toEqual({
      index: false,
      follow: true,
    });
    expect(buildMetadata({ ...corePages.about, review: 'approved' }, PROD).robots).toEqual({
      index: true,
      follow: true,
    });
    expect(buildMetadata({ ...corePages.about, review: 'approved' }, PREVIEW).robots).toEqual({
      index: false,
      follow: true,
    });
  });
  it('builds absolute canonical URLs on the confirmed domain', () => {
    expect(buildMetadata(corePages.about, PROD).alternates?.canonical).toBe(`${ORIGIN}/about/`);
  });
  it('keeps unapproved pages out of the production sitemap and lists the full tree in preview', () => {
    const prod = buildSitemap(PROD).map((e) => e.url);
    for (const p of Object.values(corePages))
      if (p.review !== 'approved') expect(prod).not.toContain(`${ORIGIN}${p.path}`);
    for (const h of hubs.filter((x) => !isPublishable(x)))
      expect(prod).not.toContain(`${ORIGIN}/services/${h.slug}/`);
    const preview = buildSitemap(PREVIEW).map((e) => e.url);
    const pages = hubs.reduce((n, h) => n + allSubs(h).filter((x) => x.page).length, 0);
    expect(preview.length).toBeGreaterThan(pages + hubs.length);
    // Sub-services without their own page are listed on the hub, not in the sitemap.
    expect(preview).not.toContain(`${ORIGIN}/services/website-development/headless-cms/`);
    expect(preview).toContain(`${ORIGIN}/how-we-work/`);
    expect(preview).toContain(`${ORIGIN}/services/website-development/how-to-choose/`);
    expect(preview).toContain(`${ORIGIN}/services/ai-engineering/`);
    expect(preview).toContain(`${ORIGIN}/for/startups/`);
    expect(preview).toContain(`${ORIGIN}/industries/logistics/`);
    expect(new Set(preview).size).toBe(preview.length);
  });
});

describe('structured data', () => {
  it('describes an Indian company serving India, with only CodeMindset profiles in sameAs', () => {
    const org = organizationJsonLd();
    expect(org.sameAs).toEqual([
      'https://www.linkedin.com/company/codemindset-ai/',
      'https://www.instagram.com/codemindset.ai/',
    ]);
    expect(JSON.stringify(org.sameAs)).not.toContain('socialscalex');
    expect(org.subOrganization.url).toBe('https://www.socialscalex.in/');
    expect(org.areaServed).toEqual({ '@type': 'Country', name: 'India' });
    expect(org).not.toHaveProperty('address');
    expect(org).not.toHaveProperty('aggregateRating');
  });
  it('escapes markup when serialising JSON-LD', () => {
    expect(serializeJsonLd({ a: '</script><script>x' })).not.toContain('</script>');
  });
});

describe('sitemap dates and metadata limits', () => {
  it('gives every URL a valid, non-future lastmod', () => {
    const today = new Date().toISOString().slice(0, 10);
    for (const e of buildSitemap(PROD)) {
      const d = String(e.lastModified);
      expect(d).toMatch(/^\d{4}-\d{2}-\d{2}/);
      expect(d.slice(0, 10) <= today).toBe(true);
    }
  });
  it('fits meta descriptions to 120–150 characters from on-page sentences', () => {
    const d = fitMeta(
      [
        'A program that replies to customer messages automatically.',
        'It answers instantly, even at night, and captures leads.',
        'This third sentence would push it over the limit by quite a long way, so it is dropped.',
      ],
      'Explained in plain words.',
    );
    expect(d.length).toBeGreaterThanOrEqual(120);
    expect(d.length).toBeLessThanOrEqual(150);
    expect(fitTitle(['x'.repeat(70), 'short title'])).toBe('short title');
  });
});
