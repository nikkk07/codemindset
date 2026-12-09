import { afterEach, describe, expect, it, vi } from 'vitest';
import worker from '../../worker/index';
import { readEnquiry, validateEnquiry } from '../../lib/enquiry/schema';

const env = {
  SITE_ENV: 'production',
  CRM_URL: 'https://crm.test',
  CRM_TOKEN: 'cm_site_x',
  ASSETS: { fetch: async () => new Response('asset') },
};
const ctx = { waitUntil: (p: Promise<unknown>) => void p };

const form = (fields: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(fields)) f.set(k, v);
  return f;
};
const post = (fields: Record<string, string>) =>
  new Request('https://codemindset.in/api/enquiry', {
    method: 'POST',
    body: form(fields),
    headers: { accept: 'application/json' },
  });

const visit = JSON.stringify({
  first: { landing: '/services/website-development/', referrer: 'https://www.google.com/', at: 1 },
  last: { landing: '/contact/', at: 2 },
  device: 'mobile',
  pages: 3,
});
const chat = JSON.stringify([{ role: 'user', text: 'Do you build apps?' }]);

afterEach(() => vi.unstubAllGlobals());

describe('what the CRM receives', () => {
  it('sends the form answers, the visit source and the attached chat as fields', async () => {
    const crm = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>(async () =>
      Response.json({ id: 'x' }),
    );
    vi.stubGlobal('fetch', crm);
    const res = await worker.fetch(
      post({
        kind: 'project',
        service: 'website-development',
        name: 'Asha Rao',
        phone: '9876543210',
        budget: '1l-3l',
        location: 'Pune, Maharashtra',
        timeframe: '1-3-months',
        message: 'A new website for my clinic',
        source: '/contact/',
        form_elapsed_ms: '9000',
        ctx: visit,
        attachChat: 'yes',
        lumiChat: chat,
      }),
      env,
      ctx,
    );
    expect(await res.json()).toEqual({ status: 'success' });
    const [url, init] = crm.mock.calls[0]!;
    expect(url).toBe('https://crm.test/api/v1/leads');
    const body = JSON.parse(String(init!.body));
    expect(body).toMatchObject({
      form: 'project',
      message: 'A new website for my clinic',
      details: {
        budget: '₹1 to 3 lakh',
        location: 'Pune, Maharashtra',
        timeframe: 'In 1 to 3 months',
      },
      attribution: { device: 'mobile', pages: 3 },
      lumiChat: [{ role: 'user', text: 'Do you build apps?' }],
    });
  });

  it('leaves the chat out when the visitor unticks it', async () => {
    const crm = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>(async () =>
      Response.json({ id: 'x' }),
    );
    vi.stubGlobal('fetch', crm);
    await worker.fetch(
      post({
        kind: 'callback',
        name: 'Asha Rao',
        phone: '9876543210',
        form_elapsed_ms: '9000',
        lumiChat: chat,
      }),
      env,
      ctx,
    );
    const body = JSON.parse(String(crm.mock.calls[0]![1]!.body));
    expect(body.form).toBe('callback');
    expect(body.lumiChat).toEqual([]);
  });

  it('accepts only known budget ranges and a short location', () => {
    const ctxOpts = { serviceOptions: ['website-development'] };
    const base = { kind: 'project', name: 'Asha Rao', phone: '9876543210' };
    expect(validateEnquiry(readEnquiry(form({ ...base, budget: 'lots' })), ctxOpts).budget).toBe(
      'Choose an option from the list.',
    );
    expect(
      validateEnquiry(readEnquiry(form({ ...base, location: 'x'.repeat(121) })), ctxOpts).location,
    ).toBeDefined();
    expect(validateEnquiry(readEnquiry(form({ ...base, budget: 'not-sure' })), ctxOpts)).toEqual(
      {},
    );
  });
});

describe('page-view counter', () => {
  const beacon = (ua = 'Mozilla/5.0 (iPhone)') =>
    new Request('https://codemindset.in/api/collect', {
      method: 'POST',
      body: JSON.stringify({ p: '/services/', r: 'https://www.google.com/' }),
      headers: { origin: 'https://codemindset.in', 'user-agent': ua },
    });

  it('counts real visits in the CRM with the site token', async () => {
    const crm = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>(
      async () => new Response(null, { status: 204 }),
    );
    vi.stubGlobal('fetch', crm);
    const res = await worker.fetch(beacon(), env, ctx);
    expect(res.status).toBe(204);
    const [url, init] = crm.mock.calls[0]!;
    expect(url).toBe('https://crm.test/api/v1/collect');
    expect((init!.headers as Record<string, string>).authorization).toBe('Bearer cm_site_x');
  });

  it('ignores bots', async () => {
    const crm = vi.fn();
    vi.stubGlobal('fetch', crm);
    await worker.fetch(beacon('Mozilla/5.0 (compatible; GPTBot/1.0)'), env, ctx);
    expect(crm).not.toHaveBeenCalled();
  });
});
