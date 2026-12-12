import { afterEach, describe, expect, it, vi } from 'vitest';
import worker from '../../worker/index';

const env = {
  SITE_ENV: 'production',
  EMAIL_API_KEY: 'k',
  EMAIL_API_URL: 'https://mail.test/emails',
  ENQUIRY_TO: 'info@codemindset.in',
  ENQUIRY_FROM: 'CodeMindset website <info@codemindset.in>',
  ASSETS: { fetch: async () => new Response('asset') },
};
const ctx = { waitUntil: () => undefined };

const post = (fields: Record<string, string>, headers: Record<string, string> = {}) => {
  const form = new FormData();
  for (const [k, v] of Object.entries(fields)) form.set(k, v);
  return new Request('https://www.codemindset.in/api/enquiry', {
    method: 'POST',
    body: form,
    headers: { accept: 'application/json', ...headers },
  });
};
const valid = {
  kind: 'callback',
  name: 'Test Person',
  phone: '9876543210',
  service: 'website-development',
  form_elapsed_ms: '9000',
};

afterEach(() => vi.unstubAllGlobals());

describe('enquiry Worker', () => {
  it('delivers a valid enquiry and answers success', async () => {
    const sent = vi.fn(async () => Response.json({ id: 'email_1' }));
    vi.stubGlobal('fetch', sent);
    const res = await worker.fetch(post(valid), env, ctx);
    expect(await res.json()).toEqual({ status: 'success' });
    expect(sent).toHaveBeenCalledOnce();
  });

  it('returns field errors without sending anything', async () => {
    const sent = vi.fn();
    vi.stubGlobal('fetch', sent);
    const res = await worker.fetch(post({ kind: 'callback', name: '', phone: '1' }), env, ctx);
    const body = (await res.json()) as { status: string; errors: Record<string, string> };
    expect(body.status).toBe('invalid');
    expect(Object.keys(body.errors)).toEqual(expect.arrayContaining(['name', 'phone']));
    expect(sent).not.toHaveBeenCalled();
  });

  it('refuses posts from other sites and non-POST methods', async () => {
    const res = await worker.fetch(post(valid, { origin: 'https://evil.example' }), env, ctx);
    expect(res.status).toBe(403);
    const get = await worker.fetch(new Request('https://www.codemindset.in/api/enquiry'), env, ctx);
    expect(get.status).toBe(405);
  });

  it('answers a no-JavaScript form post with a plain page', async () => {
    vi.stubGlobal('fetch', async () => Response.json({ id: 'email_2' }));
    const ok = await worker.fetch(post(valid, { accept: 'text/html' }), env, ctx);
    expect(ok.status).toBe(200);
    expect(await ok.text()).toContain('We have your enquiry');
    const bad = await worker.fetch(post({ kind: 'callback' }, { accept: 'text/html' }), env, ctx);
    expect(bad.status).toBe(400);
    expect(await bad.text()).toContain('enquiry-error-summary');
  });

  it('serves everything else from static assets', async () => {
    const res = await worker.fetch(new Request('https://www.codemindset.in/about/'), env, ctx);
    expect(await res.text()).toBe('asset');
  });
});

import { canonicalRedirect } from '../../worker/index';

describe('one canonical address', () => {
  it('sends the bare domain and workers.dev to https://www, keeping the path', () => {
    for (const u of [
      'https://codemindset.in/pricing/?x=1',
      'https://codemindset.codemindset.workers.dev/pricing/?x=1',
    ]) {
      const r = canonicalRedirect(new URL(u), 'GET');
      expect(r?.status).toBe(301);
      expect(r?.headers.get('location')).toBe('https://www.codemindset.in/pricing/?x=1');
    }
  });
  it('leaves www, localhost, APIs and POSTs alone', () => {
    expect(canonicalRedirect(new URL('https://www.codemindset.in/'), 'GET')).toBeNull();
    expect(canonicalRedirect(new URL('http://localhost:8787/'), 'GET')).toBeNull();
    expect(canonicalRedirect(new URL('https://codemindset.in/api/enquiry'), 'GET')).toBeNull();
    expect(canonicalRedirect(new URL('https://codemindset.in/contact/'), 'POST')).toBeNull();
  });
});
