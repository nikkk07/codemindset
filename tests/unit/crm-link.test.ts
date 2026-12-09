import { afterEach, describe, expect, it, vi } from 'vitest';
import { readCrmConfig, saveLead, pingCrm } from '@/lib/enquiry/crm';
import { complete } from '@/lib/lumi/providers';
import { reportKeys, resetVaultCache, vaultKeys } from '@/lib/lumi/vault-keys';

afterEach(() => {
  vi.restoreAllMocks();
  resetVaultCache();
});

const input = { system: 's', messages: [{ role: 'user' as const, content: 'hi' }], maxTokens: 50 };
const groqOk = (t: string) =>
  new Response(JSON.stringify({ choices: [{ message: { content: t } }] }), { status: 200 });

describe('Lumi keys from the CRM vault', () => {
  it('tries each key in order, then the next provider, and reports how each did', async () => {
    const seen: string[] = [];
    const f = (async (url: string, init?: RequestInit) => {
      const auth =
        new Headers(init?.headers).get('authorization') ??
        new Headers(init?.headers).get('x-goog-api-key');
      seen.push(`${new URL(url).host} ${auth}`);
      if (auth === 'Bearer g1') return new Response('{}', { status: 429 });
      if (auth === 'Bearer g2') return new Response('{}', { status: 401 });
      return new Response(
        JSON.stringify({ candidates: [{ content: { parts: [{ text: '{"reply":"ok"}' }] } }] }),
        { status: 200 },
      );
    }) as unknown as typeof fetch;
    const reports: unknown[] = [];
    const r = await complete(
      {},
      input,
      f,
      {
        order: ['groq', 'gemini', 'workers-ai'],
        keys: {
          groq: [
            { id: 'a', key: 'g1' },
            { id: 'b', key: 'g2' },
          ],
          gemini: [{ id: 'c', key: 'm1' }],
        },
      },
      (x) => reports.push(x),
    );
    expect(r?.via).toBe('gemini#1');
    expect(seen.map((s) => s.split(' ')[1])).toEqual(['Bearer', 'Bearer', 'm1']);
    expect(reports).toEqual([
      { id: 'a', ok: false, error: 'groq 429' },
      { id: 'b', ok: false, error: 'groq 401' },
      { id: 'c', ok: true },
    ]);
  });

  it('follows the order set in the vault', async () => {
    const f = (async (url: string) =>
      url.includes('groq')
        ? groqOk('from groq')
        : new Response('{}', { status: 500 })) as unknown as typeof fetch;
    const r = await complete({}, input, f, {
      order: ['gemini', 'groq'],
      keys: { gemini: [{ key: 'm' }], groq: [{ key: 'g' }] },
    });
    expect(r).toEqual({ text: 'from groq', via: 'groq#1' });
  });

  it('caches the vault for 5 minutes and keeps the last good keys when the CRM is down', async () => {
    const env = { CRM_URL: 'https://crm.codemindset.in/', CRM_TOKEN: 'cm_site_x' };
    const set = { order: ['groq'], keys: { groq: [{ id: '1', key: 'k' }] } };
    let calls = 0;
    let up = true;
    const f = (async (url: string, init?: RequestInit) => {
      calls++;
      expect(url).toBe('https://crm.codemindset.in/api/v1/keys');
      expect(new Headers(init?.headers).get('authorization')).toBe('Bearer cm_site_x');
      return up ? new Response(JSON.stringify(set)) : new Response('down', { status: 503 });
    }) as unknown as typeof fetch;
    const t = 1_000_000;
    expect(await vaultKeys(env, f, t)).toEqual(set);
    expect(await vaultKeys(env, f, t + 60_000)).toEqual(set);
    expect(calls).toBe(1);
    up = false;
    expect(await vaultKeys(env, f, t + 10 * 60_000)).toEqual(set);
    expect(await vaultKeys(env, f, t + 2 * 86_400_000)).toBeNull();
    expect(await vaultKeys({}, f)).toBeNull();
  });

  it('reports results to the CRM', async () => {
    const f = vi.fn(async () => new Response('{}')) as unknown as typeof fetch;
    await reportKeys(
      { CRM_URL: 'https://crm.codemindset.in', CRM_TOKEN: 't' },
      [{ id: 'a', ok: true }],
      f,
    );
    expect(f).toHaveBeenCalledWith(
      'https://crm.codemindset.in/api/v1/keys/report',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ items: [{ id: 'a', ok: true }] }),
      }),
    );
  });
});

describe('enquiries to the CodeMindset CRM', () => {
  it('prefers the CodeMindset CRM once connected and sends the call time and a retry-safe ref', async () => {
    const c = readCrmConfig({
      CRM_URL: 'https://crm.codemindset.in/',
      CRM_TOKEN: 'cm_site_x',
      CRM_SUPABASE_URL: 'https://old.supabase.co',
      CRM_SUPABASE_KEY: 'k',
      CRM_ENQUIRY_TOKEN: 't',
    });
    const spy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{"id":"x"}'));
    const r = await saveLead(
      {
        name: 'Asha',
        phone: '+91 98765 43210',
        email: '',
        company: '',
        service: 'Website development',
        message: 'Call request.',
        page: '/ (call scheduler)',
        ref: 'web-123456789',
        callAtIso: '2026-12-10T11:00:00.000Z',
      },
      c,
    );
    expect(r).toEqual({ ok: true });
    const [url, init] = spy.mock.calls[0]!;
    expect(url).toBe('https://crm.codemindset.in/api/v1/leads');
    const body = JSON.parse(String((init as RequestInit).body));
    expect(body).toMatchObject({
      ref: 'web-123456789',
      callAtIso: '2026-12-10T11:00:00.000Z',
      source: '/ (call scheduler)',
    });
    expect(await pingCrm(c)).toBe(true);
  });

  it('treats a refused lead as final and a server error as worth retrying', async () => {
    const c = readCrmConfig({ CRM_URL: 'https://crm.codemindset.in', CRM_TOKEN: 't' });
    const lead = {
      name: 'A',
      phone: '1',
      email: '',
      company: '',
      service: '',
      message: '',
      page: '/',
    };
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response('{}', { status: 401 }));
    expect(await saveLead(lead, c)).toEqual({ ok: false, reason: 'rejected' });
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response('{}', { status: 503 }));
    expect(await saveLead(lead, c)).toEqual({ ok: false, reason: 'failed' });
  });
});
