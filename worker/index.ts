/**
 * CodeMindset on Cloudflare Workers.
 *
 * Every page is a pre-built static file served straight from Cloudflare's network (free, unlimited,
 * never counted as a Worker request). This script only runs for the two paths listed in
 * wrangler.jsonc → assets.run_worker_first: the enquiry form and the IndexNow key — plus one
 * hourly job that retries any enquiry the CRM couldn't take and keeps the CRM database awake.
 */
import { BOT_UA } from '../lib/crm-collect';
import { routeCrmThroughBinding } from '../lib/crm-binding';
import { flushQueue, pingCrm, readCrmConfig, type QueueKV } from '../lib/enquiry/crm';
import { processEnquiry } from '../lib/enquiry/handle';
import { flushApplications, processApplication } from '../lib/careers/apply';
import { searchDomains } from '../lib/domains';
import { answer, type LumiEnv } from '../lib/lumi/handle';
import type { Knowledge } from '../lib/lumi/knowledge';
import {
  indexNowKey,
  reportKeys,
  syncFromCrm,
  vaultKeys,
  type SyncKV,
} from '../lib/lumi/vault-keys';

interface Env extends LumiEnv {
  ASSETS: { fetch: (req: Request) => Promise<Response> };
  ENQUIRY_QUEUE?: QueueKV;
  [key: string]: unknown;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** A plain page for visitors without JavaScript, whose browser posted the form directly. */
function noScriptReply(state: Awaited<ReturnType<typeof processEnquiry>>): Response {
  const page = (title: string, body: string, status: number) =>
    new Response(
      `<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title} | CodeMindset</title><style>body{font:16px/1.6 system-ui,sans-serif;max-width:640px;margin:48px auto;padding:0 20px;color:#1f1b2d}h1{font-size:28px}a{color:#6d28d9}</style></head><body>${body}</body></html>`,
      {
        status,
        headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
      },
    );
  if (state.status === 'success')
    return page(
      'Thank you',
      '<h1>Thank you. We have your enquiry.</h1><p>We will reply quickly with a clear, written quote.</p><p><a href="/">Back to the home page</a></p>',
      200,
    );
  if (state.status === 'invalid') {
    const items = Object.values(state.errors)
      .map((m) => `<li>${esc(String(m))}</li>`)
      .join('');
    return page(
      'Please check the form',
      `<h1>Please check the form</h1><div data-testid="enquiry-error-summary" role="alert"><ul>${items}</ul></div><p><a href="javascript:history.back()">Go back to the form</a> or <a href="/contact/">start again</a>.</p>`,
      400,
    );
  }
  return page(
    'Not sent',
    '<h1>Sorry, your enquiry was not sent.</h1><p>Please call us, WhatsApp us or email info@codemindset.in instead.</p><p><a href="/contact/">Back to contact</a></p>',
    502,
  );
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

/** Lumi's knowledge, read once per Worker instance from the static build. */
let knowledge: Knowledge | null = null;
async function loadKnowledge(env: Env, origin: string): Promise<Knowledge | null> {
  if (knowledge) return knowledge;
  const r = await env.ASSETS.fetch(new Request(`${origin}/_lumi/knowledge.json`)).catch(() => null);
  if (!r || !r.ok) return null;
  knowledge = (await r.json()) as Knowledge;
  return knowledge;
}

/**
 * A small per-visitor limit, kept in Cloudflare's free edge cache: 10 messages a minute and 80 a
 * day per IP address. Approximate by design; it stops scripts, not real conversations.
 */
async function overLimit(ip: string, scope = 'lumi'): Promise<boolean> {
  const cache = (caches as unknown as { default: Cache }).default;
  const now = Date.now();
  // Domain search runs as people type, so it gets a roomier allowance than Lumi.
  const [perMin, perDay] = scope === 'domain' ? [40, 400] : [10, 80];
  const windows: [string, number, number][] = [
    [`m/${Math.floor(now / 60000)}`, perMin, 70],
    [`d/${new Date(now).toISOString().slice(0, 10)}`, perDay, 86400],
  ];
  for (const [w, max, ttl] of windows) {
    const key = new Request(`https://${scope}-limit.internal/${encodeURIComponent(ip)}/${w}`);
    const hit = await cache.match(key);
    const count = hit ? Number(await hit.text()) || 0 : 0;
    if (count >= max) return true;
    await cache.put(
      key,
      new Response(String(count + 1), { headers: { 'cache-control': `max-age=${ttl}` } }),
    );
  }
  return false;
}

const worker = {
  async fetch(request: Request, env: Env, ctx: { waitUntil: (p: Promise<unknown>) => void }) {
    routeCrmThroughBinding(env);
    const url = new URL(request.url);

    // One address for everyone: the old workers.dev host and the bare domain go to
    // https://www.codemindset.in with the same path (http → https is forced by Cloudflare).
    const moved = canonicalRedirect(url, request.method);
    if (moved) return moved;

    // Google Search Console ownership file: must stay at this exact address, with no redirect.
    if (url.pathname === '/googlea0e06ef1f839a452.html')
      return new Response('google-site-verification: googlea0e06ef1f839a452.html', {
        headers: { 'content-type': 'text/html; charset=utf-8' },
      });

    // Cookie-free page-view counter: checked here, then counted in the CodeMindset CRM.
    if (url.pathname === '/api/collect') {
      if (request.method !== 'POST') return json({ error: 'method not allowed' }, 405);
      const origin = request.headers.get('origin');
      if (origin && origin !== url.origin) return new Response(null, { status: 204 });
      if (Number(request.headers.get('content-length') ?? 0) > 2000)
        return new Response(null, { status: 204 });
      const ua = request.headers.get('user-agent') ?? '';
      const crm = crmEnv(env);
      if (crm.CRM_URL && crm.CRM_TOKEN && ua && !BOT_UA.test(ua)) {
        const text = await request.text().catch(() => '');
        ctx.waitUntil(
          fetch(`${crm.CRM_URL.replace(/\/+$/, '')}/api/v1/collect`, {
            method: 'POST',
            headers: {
              authorization: `Bearer ${crm.CRM_TOKEN}`,
              'content-type': 'application/json',
            },
            body: text.slice(0, 2000),
            signal: AbortSignal.timeout(5000),
          }).catch(() => undefined),
        );
      }
      return new Response(null, { status: 204, headers: { 'cache-control': 'no-store' } });
    }

    // The Careers form: application + resume, delivered to the CodeMindset CRM.
    if (url.pathname === '/api/apply' || url.pathname === '/api/apply/') {
      if (request.method !== 'POST') return json({ error: 'method not allowed' }, 405);
      const origin = request.headers.get('origin');
      if (origin && origin !== url.origin) return json({ error: 'forbidden' }, 403);
      if (Number(request.headers.get('content-length') ?? 0) > 7 * 1024 * 1024)
        return json({ status: 'invalid', errors: { resume: 'Keep the resume under 5 MB.' } }, 413);
      let form: FormData;
      try {
        form = await request.formData();
      } catch {
        return json({ error: 'bad request' }, 400);
      }
      const state = await processApplication(form, crmEnv(env), env.ENQUIRY_QUEUE);
      if ((request.headers.get('accept') ?? '').includes('application/json')) return json(state);
      return noScriptReply(
        state.status === 'success'
          ? { status: 'success' }
          : state.status === 'invalid'
            ? { status: 'invalid', errors: state.errors as never, values: {} as never }
            : { status: 'error', reason: 'failed', values: {} as never },
      );
    }

    if (url.pathname === '/api/enquiry' || url.pathname === '/api/enquiry/') {
      if (request.method !== 'POST') return json({ error: 'method not allowed' }, 405);
      // Same-origin posts only: the forms live on this site.
      const origin = request.headers.get('origin');
      if (origin && origin !== url.origin) return json({ error: 'forbidden' }, 403);
      let form: FormData;
      try {
        form = await request.formData();
      } catch {
        return json({ error: 'bad request' }, 400);
      }
      const state = await processEnquiry(
        form,
        env as unknown as NodeJS.ProcessEnv,
        env.ENQUIRY_QUEUE,
      );
      if ((request.headers.get('accept') ?? '').includes('application/json')) return json(state);
      return noScriptReply(state);
    }

    // Domain search on /pricing/: live registry (RDAP) checks, cached for 30 minutes per name.
    if (url.pathname === '/api/domain' || url.pathname === '/api/domain/') {
      if (request.method !== 'GET') return json({ error: 'method not allowed' }, 405);
      const q = (url.searchParams.get('q') ?? '').slice(0, 100);
      if (!q) return json({ error: 'missing name' }, 400);
      const cache = (caches as unknown as { default: Cache }).default;
      const key = new Request(
        `https://domain-cache.internal/${encodeURIComponent(q.toLowerCase())}`,
      );
      const hit = await cache.match(key);
      if (hit) return json(await hit.json());
      const ip = request.headers.get('cf-connecting-ip') ?? 'unknown';
      if (await overLimit(ip, 'domain').catch(() => false))
        return json({ error: 'slow down' }, 429);
      const out = await searchDomains(q);
      if (!out) return json({ error: 'invalid name' }, 400);
      const known = out.results.every((r) => r.status !== 'unknown');
      if (known)
        ctx.waitUntil(
          cache.put(
            key,
            new Response(JSON.stringify(out), { headers: { 'cache-control': 'max-age=1800' } }),
          ),
        );
      return json(out);
    }

    if (url.pathname === '/api/lumi' || url.pathname === '/api/lumi/') {
      if (request.method !== 'POST') return json({ error: 'method not allowed' }, 405);
      const origin = request.headers.get('origin');
      if (!origin || origin !== url.origin) return json({ error: 'forbidden' }, 403);
      if (Number(request.headers.get('content-length') ?? 0) > 8000)
        return json({ error: 'too large' }, 413);
      const ip = request.headers.get('cf-connecting-ip') ?? 'unknown';
      if (await overLimit(ip).catch(() => false)) return json({ error: 'slow down' }, 429);
      let body: unknown;
      try {
        body = await request.json();
      } catch {
        return json({ error: 'bad request' }, 400);
      }
      const k = await loadKnowledge(env, url.origin);
      if (!k) return json({ error: 'unavailable' }, 503);
      const results: { id: string; ok: boolean; error?: string }[] = [];
      const crm = crmEnv(env);
      const out = await answer((body ?? {}) as Record<string, unknown>, k, {
        ...env,
        keySet: await vaultKeys(crm),
        onKeyResult: (r) => results.push(r),
      });
      if (results.length) ctx.waitUntil(reportKeys(crm, results));
      if ('error' in out) return json(out, 400);
      console.log(`[lumi] via=${out.via} escalate=${out.escalate}`);
      return json({ ...out, via: undefined });
    }

    if (url.pathname === '/indexnow-key.txt') {
      // The IndexNow key lives in the CodeMindset CRM (Settings); cached at the edge for an hour.
      // Until that CRM is connected (CRM_URL + CRM_TOKEN), the old source is used.
      const cache = (caches as unknown as { default: Cache }).default;
      const hit = await cache.match(request);
      if (hit) return hit;
      const crm = crmEnv(env);
      let key: string | null = null;
      if (crm.CRM_URL && crm.CRM_TOKEN) key = await indexNowKey(crm);
      else {
        const r = await fetch(
          'https://crm.socialscalex.in/api/indexnow-key?domain=codemindset.in',
          {
            signal: AbortSignal.timeout(4000),
          },
        ).catch(() => null);
        key = r && r.ok ? (await r.text()).trim() : null;
      }
      if (!key) return new Response('not configured', { status: 404 });
      const res = new Response(key, {
        headers: {
          'content-type': 'text/plain; charset=utf-8',
          'cache-control': 'public, max-age=3600',
        },
      });
      ctx.waitUntil(cache.put(request, res.clone()));
      return res;
    }

    // Next.js segment files for dynamic routes have a "$" in their name (e.g. __next.services.$d$hub…).
    // Browsers request "$" as is, the asset server redirects to "%24", and the browser turns that
    // back into "$": an endless redirect, so in-site prefetching failed. Serve the encoded file directly.
    if (url.pathname.includes('__next.')) {
      const fixed = new URL(url);
      fixed.pathname = url.pathname.replaceAll('$', '%24');
      let res = await env.ASSETS.fetch(new Request(fixed, { headers: request.headers }));
      // Follow one canonical-path redirect inside the Worker, never in the browser.
      const loc = res.status >= 300 && res.status < 400 ? res.headers.get('location') : null;
      if (loc)
        res = await env.ASSETS.fetch(new Request(new URL(loc, url), { headers: request.headers }));
      const out = new Response(res.body, res);
      out.headers.set('x-cm-asset', 'fixed');
      return out;
    }

    return env.ASSETS.fetch(request);
  },

  /**
   * Hourly: retry queued enquiries, then a tiny query so the free database never pauses.
   * Once a night (20:17 UTC, 01:47 IST) it also saves a full CRM backup.
   */
  async scheduled(event: { scheduledTime?: number }, env: Env) {
    routeCrmThroughBinding(env);
    const at0 = new Date(event.scheduledTime ?? Date.now());
    // Twice a day (00:17 and 12:17 UTC): copy Lumi's keys and the IndexNow key from the CRM.
    if (at0.getUTCHours() % 12 === 0)
      console.log(`[cron] CRM copy: ${await syncFromCrm(crmEnv(env))}`);
    const crm = readCrmConfig(env);
    const saved = await flushQueue(env.ENQUIRY_QUEUE, crm).catch(() => 0);
    if (saved) console.log(`[cron] saved ${saved} queued enquiries`);
    const apps = await flushApplications(env.ENQUIRY_QUEUE, crmEnv(env)).catch(() => 0);
    if (apps) console.log(`[cron] sent ${apps} queued job applications`);
    if (!(await pingCrm(crm))) console.warn('[cron] CRM ping failed');
  },
};

/** The CodeMindset CRM connection, with the KV that holds the twice-daily copy. */
function crmEnv(env: Env) {
  return {
    CRM_URL: env.CRM_URL as string | undefined,
    CRM_TOKEN: env.CRM_TOKEN as string | undefined,
    SYNC_KV: env.ENQUIRY_QUEUE as unknown as SyncKV | undefined,
  };
}

/** 301 from codemindset.in or *.workers.dev to https://www.codemindset.in, for page requests only. */
export function canonicalRedirect(url: URL, method: string) {
  const host = url.hostname;
  const old = host === 'codemindset.in' || host.endsWith('.workers.dev');
  if (!old || (method !== 'GET' && method !== 'HEAD') || url.pathname.startsWith('/api/'))
    return null;
  return Response.redirect(`https://www.codemindset.in${url.pathname}${url.search}`, 301);
}

export default worker;
