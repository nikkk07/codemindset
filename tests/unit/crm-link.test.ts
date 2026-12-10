import { afterEach, describe, expect, it, vi } from 'vitest';
import { readCrmConfig, saveLead, pingCrm } from '@/lib/enquiry/crm';
import { complete } from '@/lib/lumi/providers';
import {
  indexNowKey,
  reportKeys,
  resetVaultCache,
  syncFromCrm,
  vaultKeys,
} from '@/lib/lumi/vault-keys';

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

  it('recovers when Groq rejects its own JSON, and retries Gemini once when it is busy', async () => {
    const bodies: string[] = [];
    let geminiCalls = 0;
    const f = (async (url: string, init?: RequestInit) => {
      if (url.includes('groq')) {
        bodies.push(String(init?.body));
        return new Response(
          JSON.stringify({
            error: { code: 'json_validate_failed', failed_generation: '{"reply":"from groq"}' },
          }),
          { status: 400 },
        );
      }
      geminiCalls++;
      return geminiCalls === 1
        ? new Response('{}', { status: 503 })
        : new Response(
            JSON.stringify({ candidates: [{ content: { parts: [{ text: '{"reply":"g"}' }] } }] }),
          );
    }) as unknown as typeof fetch;
    const a = await complete({}, input, f, { order: ['groq'], keys: { groq: [{ key: 'k' }] } });
    expect(a?.text).toBe('{"reply":"from groq"}');
    const b = await complete({}, input, f, { order: ['gemini'], keys: { gemini: [{ key: 'k' }] } });
    expect(b?.text).toBe('{"reply":"g"}');
    expect(geminiCalls).toBe(2);
  });

  it('retries Groq without JSON mode when the check fails with nothing to recover', async () => {
    const formats: unknown[] = [];
    const f = (async (_url: string, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body)) as { response_format?: unknown };
      formats.push(body.response_format ?? null);
      return body.response_format
        ? new Response(JSON.stringify({ error: { code: 'json_validate_failed' } }), { status: 400 })
        : new Response(
            JSON.stringify({ choices: [{ message: { content: '{"reply":"plain"}' } }] }),
          );
    }) as unknown as typeof fetch;
    const r = await complete({}, input, f, { order: ['groq'], keys: { groq: [{ key: 'k' }] } });
    expect(r?.text).toBe('{"reply":"plain"}');
    expect(formats).toEqual([{ type: 'json_object' }, null]);
  });

  it('reads keys from the twice-daily copy in KV, not from the CRM on every message', async () => {
    const store = new Map<string, string>();
    const kv = {
      get: async (k: string) => store.get(k) ?? null,
      put: async (k: string, v: string) => void store.set(k, v),
    };
    const env = { CRM_URL: 'https://crm.codemindset.in/', CRM_TOKEN: 'cm_site_x', SYNC_KV: kv };
    const set = { order: ['groq'], keys: { groq: [{ id: '1', key: 'k' }] } };
    const urls: string[] = [];
    let up = true;
    const f = (async (url: string, init?: RequestInit) => {
      urls.push(url);
      expect(new Headers(init?.headers).get('authorization')).toBe('Bearer cm_site_x');
      if (!up) return new Response('down', { status: 503 });
      return url.endsWith('/indexnow-key')
        ? new Response('abc123\n')
        : new Response(JSON.stringify(set));
    }) as unknown as typeof fetch;
    const t = 1_000_000;
    // No copy yet: one direct pull makes it.
    expect(await vaultKeys(env, f, t)).toEqual(set);
    expect(urls).toHaveLength(2);
    expect(await indexNowKey(env, f, t)).toBe('abc123');
    // Later messages, even in a fresh instance, read KV only.
    resetVaultCache();
    expect(await vaultKeys(env, f, t + 3 * 3_600_000)).toEqual(set);
    expect(urls).toHaveLength(2);
    // The scheduled sync refreshes it; a failed sync keeps the last good copy.
    up = false;
    expect(await syncFromCrm(env, f, t + 12 * 3_600_000)).toBe('failed');
    resetVaultCache();
    expect(await vaultKeys(env, f, t + 13 * 3_600_000)).toEqual(set);
    expect(await syncFromCrm({}, f)).toBe('not-configured');
    expect(await vaultKeys({}, f)).toBeNull();
  });

  it('without KV, reuses a direct pull for 12 hours and keeps the last good keys when the CRM is down', async () => {
    const env = { CRM_URL: 'https://crm.codemindset.in', CRM_TOKEN: 't' };
    const set = { order: ['groq'], keys: { groq: [{ id: '1', key: 'k' }] } };
    let calls = 0;
    let up = true;
    const f = (async (url: string) => {
      if (url.endsWith('/keys')) calls++;
      return up ? new Response(JSON.stringify(set)) : new Response('down', { status: 503 });
    }) as unknown as typeof fetch;
    const t = 1_000_000;
    expect(await vaultKeys(env, f, t)).toEqual(set);
    expect(await vaultKeys(env, f, t + 6 * 3_600_000)).toEqual(set);
    expect(calls).toBe(1);
    up = false;
    expect(await vaultKeys(env, f, t + 13 * 3_600_000)).toEqual(set);
    expect(await vaultKeys(env, f, t + 3 * 86_400_000)).toBeNull();
  });

  it('reports key results without a call per message', async () => {
    const f = vi.fn(async () => new Response('{}')) as unknown as typeof fetch;
    const env = { CRM_URL: 'https://crm.codemindset.in', CRM_TOKEN: 't' };
    const t = 5_000_000;
    await reportKeys(env, [{ id: 'a', ok: true }], f, t);
    expect(f).toHaveBeenCalledWith(
      'https://crm.codemindset.in/api/v1/keys/report',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ items: [{ id: 'a', ok: true }] }),
      }),
    );
    await reportKeys(env, [{ id: 'a', ok: true }], f, t + 60_000);
    expect(f).toHaveBeenCalledTimes(1);
    await reportKeys(env, [{ id: 'a', ok: false, error: '401' }], f, t + 120_000);
    expect(f).toHaveBeenCalledTimes(2);
    await reportKeys(env, [{ id: 'a', ok: false, error: '401' }], f, t + 180_000);
    expect(f).toHaveBeenCalledTimes(2);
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
