import { afterEach, describe, expect, it, vi } from 'vitest';
import worker from '../../worker/index';
import { flushQueue, saveLead, type QueueKV } from '../../lib/enquiry/crm';

const crmEnv = {
  SITE_ENV: 'production',
  CRM_SUPABASE_URL: 'https://crm.test',
  CRM_SUPABASE_KEY: 'pk',
  CRM_ENQUIRY_TOKEN: 'secret',
  ASSETS: { fetch: async () => new Response('asset') },
};
const ctx = { waitUntil: () => undefined };
const valid = {
  kind: 'callback',
  name: 'Test Person',
  phone: '9876543210',
  service: 'website-development',
  form_elapsed_ms: '9000',
};
const post = () => {
  const form = new FormData();
  for (const [k, v] of Object.entries(valid)) form.set(k, v);
  return new Request('https://codemindset.in/api/enquiry', {
    method: 'POST',
    body: form,
    headers: { accept: 'application/json' },
  });
};

function memKV(): QueueKV & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    put: async (k, v) => void data.set(k, v),
    get: async (k) => data.get(k) ?? null,
    delete: async (k) => void data.delete(k),
    list: async ({ prefix, limit }) => ({
      keys: [...data.keys()]
        .filter((k) => k.startsWith(prefix))
        .sort()
        .slice(0, limit)
        .map((name) => ({ name })),
    }),
  };
}

afterEach(() => vi.unstubAllGlobals());

describe('enquiry → CRM', () => {
  it('saves the lead through the token-protected function (no email set up)', async () => {
    const calls: { url: string; body: Record<string, string>; apikey: string | null }[] = [];
    vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
      calls.push({
        url,
        body: JSON.parse(String(init.body)),
        apikey: new Headers(init.headers).get('apikey'),
      });
      return new Response(JSON.stringify('id'), { status: 200 });
    });
    const res = await worker.fetch(post(), crmEnv, ctx);
    expect(await res.json()).toEqual({ status: 'success' });
    expect(calls).toHaveLength(1);
    expect(calls[0]!.url).toBe('https://crm.test/rest/v1/rpc/submit_enquiry');
    expect(calls[0]!.apikey).toBe('pk');
    expect(calls[0]!.body).toMatchObject({
      p_token: 'secret',
      p_name: 'Test Person',
      p_phone: '9876543210',
      p_service: 'Website',
      p_source: 'website',
    });
  });

  it('queues the enquiry when the CRM is down and nothing else got it, then the hourly job saves it', async () => {
    const kv = memKV();
    vi.stubGlobal('fetch', async () => new Response('down', { status: 503 }));
    const res = await worker.fetch(post(), { ...crmEnv, ENQUIRY_QUEUE: kv }, ctx);
    expect(await res.json()).toEqual({ status: 'success' });
    expect(kv.data.size).toBe(1);

    const seen: string[] = [];
    vi.stubGlobal('fetch', async (url: string) => {
      seen.push(url);
      return new Response('true', { status: 200 });
    });
    await worker.scheduled(
      { scheduledTime: Date.UTC(2026, 11, 5, 9, 17) },
      { ...crmEnv, ENQUIRY_QUEUE: kv },
    );
    expect(kv.data.size).toBe(0);
    expect(seen).toEqual([
      'https://crm.test/rest/v1/rpc/submit_enquiry',
      'https://crm.test/rest/v1/rpc/ping',
    ]);
  });

  it('reports an error when the CRM is down and there is no queue or email', async () => {
    vi.stubGlobal('fetch', async () => new Response('down', { status: 503 }));
    const res = await worker.fetch(post(), crmEnv, ctx);
    expect(((await res.json()) as { status: string }).status).toBe('error');
  });

  it('drops refused items from the queue and stops when the CRM is still down', async () => {
    const kv = memKV();
    await kv.put(
      'lead:1',
      JSON.stringify({
        name: 'A',
        phone: '1',
        email: '',
        company: '',
        service: '',
        message: '',
        page: '',
      }),
    );
    await kv.put(
      'lead:2',
      JSON.stringify({
        name: 'B',
        phone: '2',
        email: '',
        company: '',
        service: '',
        message: '',
        page: '',
      }),
    );
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce(new Response('x', { status: 400 }))
        .mockResolvedValueOnce(new Response('x', { status: 503 })),
    );
    const cfg = { url: 'https://crm.test', key: 'pk', token: 'secret' };
    expect(await flushQueue(kv, cfg)).toBe(0);
    expect([...kv.data.keys()]).toEqual(['lead:2']);
  });

  it('saves a nightly backup to KV at 20:17 UTC and skips the extra ping', async () => {
    const backups = memKV();
    const seen: { url: string; body: string }[] = [];
    vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
      seen.push({ url, body: String(init.body) });
      return new Response('{"format":"codemindset-crm-backup","leads":[]}', { status: 200 });
    });
    await worker.scheduled(
      { scheduledTime: Date.UTC(2026, 11, 5, 20, 17) },
      { ...crmEnv, CRM_BACKUP_TOKEN: 'bk', CRM_BACKUPS: backups },
    );
    expect(seen.map((s) => s.url)).toEqual(['https://crm.test/rest/v1/rpc/export_backup']);
    expect(JSON.parse(seen[0]!.body)).toEqual({ p_token: 'bk' });
    expect([...backups.data.keys()]).toEqual(['backup:2026-12-05']);
  });

  it('does not store a failed or wrong export', async () => {
    const backups = memKV();
    vi.stubGlobal('fetch', async () => new Response('{"message":"not allowed"}', { status: 400 }));
    await worker.scheduled(
      { scheduledTime: Date.UTC(2026, 11, 5, 20, 17) },
      { ...crmEnv, CRM_BACKUP_TOKEN: 'bad', CRM_BACKUPS: backups },
    );
    expect(backups.data.size).toBe(0);
  });
});

describe('CodeMindset CRM → Supabase inbox fallback', () => {
  afterEach(() => vi.unstubAllGlobals());
  const cfg = {
    apiUrl: 'https://crm.test',
    apiToken: 'cm_site_x',
    url: 'https://sb.test',
    key: 'pk',
  };
  const lead = {
    name: 'A Person',
    phone: '9876543210',
    email: '',
    company: '',
    service: 'website-development',
    message: 'hi',
    page: '/contact',
    ref: 'ref12345',
    callAtIso: '2026-12-10T05:00:00.000Z',
  };

  it('uses the CRM when it answers', async () => {
    const f = vi.fn(async () => new Response('{}', { status: 200 }));
    vi.stubGlobal('fetch', f);
    expect(await saveLead(lead, cfg)).toEqual({ ok: true });
    expect(f).toHaveBeenCalledTimes(1);
    expect(String((f.mock.calls as unknown as string[][])[0]?.[0])).toBe(
      'https://crm.test/api/v1/leads',
    );
  });

  it('falls back to the Supabase inbox when the CRM Worker is down', async () => {
    const f = vi.fn(async (url: string) =>
      url.startsWith('https://crm.test')
        ? new Response('', { status: 503 })
        : new Response('"ref12345"'),
    );
    vi.stubGlobal('fetch', f);
    expect(await saveLead(lead, cfg)).toEqual({ ok: true });
    const [url, init] = f.mock.calls[1] as unknown as [string, RequestInit];
    expect(url).toBe('https://sb.test/rest/v1/rpc/submit_lead');
    const body = JSON.parse(String(init.body));
    expect(body.p_token).toBe('cm_site_x');
    expect(body.p_payload).toMatchObject({ ref: 'ref12345', kind: 'call', name: 'A Person' });
  });

  it('does not use the fallback when the CRM refuses the lead', async () => {
    const f = vi.fn(async () => new Response('', { status: 400 }));
    vi.stubGlobal('fetch', f);
    expect(await saveLead(lead, cfg)).toEqual({ ok: false, reason: 'rejected' });
    expect(f).toHaveBeenCalledTimes(1);
  });

  it('keeps the lead failed (so it stays queued) when both sides are down', async () => {
    const down = vi.fn(async (url: string) =>
      url.startsWith('https://crm.test')
        ? Promise.reject(new Error('down'))
        : new Response('', { status: 401 }),
    );
    vi.stubGlobal('fetch', down);
    expect(await saveLead(lead, cfg)).toEqual({ ok: false, reason: 'failed' });
  });
});
