import { afterEach, describe, expect, it, vi } from 'vitest';
import worker from '../../worker/index';
import { flushApplications, validateApplication, readApplication } from '../../lib/careers/apply';
import { employmentType, getCmsProjects, getJobs, getTestimonials } from '../../lib/cms';
import type { QueueKV } from '../../lib/enquiry/crm';

const env = {
  SITE_ENV: 'production',
  CRM_URL: 'https://crm.test',
  CRM_TOKEN: 'cm_site_x',
  ASSETS: { fetch: async () => new Response('asset') },
};
const ctx = { waitUntil: (p: Promise<unknown>) => void p };
const pdf = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31]);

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
        .slice(0, limit ?? 1000)
        .map((name) => ({ name })),
    }),
  };
}

const apply = (fields: Record<string, string>, file?: File) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.set(k, v);
  if (file) fd.set('resume', file);
  return new Request('https://codemindset.in/api/apply', {
    method: 'POST',
    body: fd,
    headers: { accept: 'application/json', origin: 'https://codemindset.in' },
  });
};
const ok = {
  name: 'Ravi Kumar',
  email: 'ravi@example.com',
  consent: 'yes',
  form_elapsed_ms: '9000',
  jobId: 'frontend-developer',
  role: 'Frontend Developer',
};

afterEach(() => vi.unstubAllGlobals());

describe('careers form', () => {
  it('needs a name, a way to reach them, consent, and a sensible resume', () => {
    const e = validateApplication(readApplication(new FormData()), { name: 'cv.exe', size: 10 });
    expect(Object.keys(e).sort()).toEqual(['consent', 'email', 'name', 'resume']);
    const fd = new FormData();
    for (const [k, v] of Object.entries(ok)) fd.set(k, v);
    expect(validateApplication(readApplication(fd), { name: 'cv.docx', size: 200_000 })).toEqual(
      {},
    );
    expect(
      validateApplication(readApplication(fd), { name: 'cv.pdf', size: 6 * 1024 * 1024 }).resume,
    ).toBeDefined();
  });

  it('sends the application and resume to the CRM with the site token', async () => {
    const crm = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>(async () =>
      Response.json({ id: 'a1', created: true }),
    );
    vi.stubGlobal('fetch', crm);
    const res = await worker.fetch(
      apply(ok, new File([pdf], 'Ravi CV.pdf', { type: 'application/pdf' })),
      env,
      ctx,
    );
    expect(await res.json()).toEqual({ status: 'success' });
    const [url, init] = crm.mock.calls[0]!;
    expect(url).toBe('https://crm.test/api/v1/applications');
    expect((init!.headers as Record<string, string>).authorization).toBe('Bearer cm_site_x');
    const sent = init!.body as FormData;
    expect(sent.get('name')).toBe('Ravi Kumar');
    expect(sent.get('role')).toBe('Frontend Developer');
    expect((sent.get('resume') as File).name).toBe('Ravi CV.pdf');
    expect(String(sent.get('ref'))).toMatch(/^app-/);
  });

  it('keeps the application (resume included) when the CRM is down, and sends it later', async () => {
    const kv = memKV();
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('down', { status: 503 })),
    );
    const res = await worker.fetch(
      apply(ok, new File([pdf], 'cv.pdf')),
      { ...env, ENQUIRY_QUEUE: kv },
      ctx,
    );
    expect(await res.json()).toEqual({ status: 'success' });
    expect(kv.data.size).toBe(1);
    const crm = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>(async () =>
      Response.json({ id: 'a1' }),
    );
    vi.stubGlobal('fetch', crm);
    expect(await flushApplications(kv, env)).toBe(1);
    expect(kv.data.size).toBe(0);
    const file = (crm.mock.calls[0]![1]!.body as FormData).get('resume') as File;
    expect(new Uint8Array(await file.arrayBuffer())).toEqual(pdf);
  });

  it('refuses posts from other sites', async () => {
    const r = new Request('https://codemindset.in/api/apply', {
      method: 'POST',
      body: new FormData(),
      headers: { origin: 'https://evil.example' },
    });
    expect((await worker.fetch(r, env, ctx)).status).toBe(403);
  });
});

describe('content published from the CRM', () => {
  it('reads safely when nothing is published', () => {
    expect(getJobs()).toEqual([]);
    expect(getTestimonials()).toEqual([]);
    expect(getCmsProjects()).toEqual([]);
  });

  it('maps job types for Google Jobs', () => {
    expect(employmentType('Full-time')).toBe('FULL_TIME');
    expect(employmentType('Internship')).toBe('INTERN');
    expect(employmentType('Freelance')).toBe('CONTRACTOR');
  });
});
