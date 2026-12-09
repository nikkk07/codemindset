import type { KeySet } from './providers';

/**
 * Lumi's keys and the IndexNow key come from the CodeMindset CRM (Keys Vault and Settings), but the
 * website does not ask the CRM on every message. Twice a day (cron, 00:17 and 12:17 UTC) it copies
 * them into Cloudflare KV; requests read that copy (held in memory for 10 minutes). Only if the copy
 * is missing, for example right after the first deploy, is the CRM asked directly, once.
 * If the CRM can't be reached, the last good copy keeps working, so a CRM outage never silences Lumi.
 */
export interface SyncKV {
  get(key: string): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
}
export interface CrmEnv {
  CRM_URL?: string;
  CRM_TOKEN?: string;
  /** KV that holds the twice-daily copy (the website's ENQUIRY_QUEUE namespace, key "cfg:crm"). */
  SYNC_KV?: SyncKV;
}
interface Copy {
  at: number;
  keys: KeySet | null;
  indexnow: string | null;
}

const KEY = 'cfg:crm';
const MEMORY_MS = 10 * 60_000;
/** Without KV (tests, local dev), a direct fetch is reused this long. */
const DIRECT_MS = 12 * 60 * 60_000;
let memory: { at: number; copy: Copy } | null = null;

export function resetVaultCache() {
  memory = null;
  reported.clear();
}

const base = (env: CrmEnv) => env.CRM_URL!.replace(/\/+$/, '');
const configured = (env: CrmEnv) => !!env.CRM_URL && !!env.CRM_TOKEN;

async function fetchCopy(env: CrmEnv, f: typeof fetch, now: number): Promise<Copy> {
  const auth = { authorization: `Bearer ${env.CRM_TOKEN}` };
  const [k, ix] = await Promise.all([
    f(`${base(env)}/api/v1/keys`, { headers: auth, signal: AbortSignal.timeout(4000) }),
    f(`${base(env)}/api/v1/indexnow-key`, {
      headers: auth,
      signal: AbortSignal.timeout(4000),
    }).catch(() => null),
  ]);
  if (!k.ok) throw new Error(`crm ${k.status}`);
  const keys = (await k.json()) as KeySet;
  if (!Array.isArray(keys.order) || typeof keys.keys !== 'object') throw new Error('bad shape');
  const indexnow = ix && ix.ok ? (await ix.text()).trim() || null : null;
  return { at: now, keys, indexnow };
}

/** The twice-daily copy from the CRM into KV. Returns what happened, for the cron log. */
export async function syncFromCrm(
  env: CrmEnv,
  f: typeof fetch = fetch,
  now = Date.now(),
): Promise<'synced' | 'not-configured' | 'failed'> {
  if (!configured(env) || !env.SYNC_KV) return 'not-configured';
  try {
    const copy = await fetchCopy(env, f, now);
    await env.SYNC_KV.put(KEY, JSON.stringify(copy));
    memory = { at: now, copy };
    return 'synced';
  } catch (e) {
    console.warn(`[sync] CRM copy failed: ${e instanceof Error ? e.message : 'error'}`);
    return 'failed';
  }
}

async function current(env: CrmEnv, f: typeof fetch, now: number): Promise<Copy | null> {
  if (!configured(env)) return null;
  const ttl = env.SYNC_KV ? MEMORY_MS : DIRECT_MS;
  if (memory && now - memory.at < ttl) return memory.copy;
  if (env.SYNC_KV) {
    const raw = await env.SYNC_KV.get(KEY).catch(() => null);
    if (raw) {
      const copy = JSON.parse(raw) as Copy;
      memory = { at: now, copy };
      return copy;
    }
    // No copy yet (first deploy): make one now.
    await syncFromCrm(env, f, now);
    return memory?.copy ?? null;
  }
  try {
    const copy = await fetchCopy(env, f, now);
    memory = { at: now, copy };
    return copy;
  } catch (e) {
    console.warn(`[lumi] vault keys unavailable: ${e instanceof Error ? e.message : 'error'}`);
    return memory && now - memory.at < 2 * DIRECT_MS ? memory.copy : null;
  }
}

export async function vaultKeys(
  env: CrmEnv,
  f: typeof fetch = fetch,
  now = Date.now(),
): Promise<KeySet | null> {
  return (await current(env, f, now))?.keys ?? null;
}

export async function indexNowKey(
  env: CrmEnv,
  f: typeof fetch = fetch,
  now = Date.now(),
): Promise<string | null> {
  return (await current(env, f, now))?.indexnow ?? null;
}

/**
 * Tells the vault how each key did, without a call per message: a failure is reported at most once
 * every 10 minutes per key, a success at most once every 6 hours per key.
 */
const reported = new Map<string, { ok: boolean; at: number }>();
export function reportKeys(
  env: CrmEnv,
  items: { id: string; ok: boolean; error?: string }[],
  f: typeof fetch = fetch,
  now = Date.now(),
): Promise<unknown> {
  if (!configured(env)) return Promise.resolve();
  const due = items.filter((it) => {
    const last = reported.get(it.id);
    const gap = it.ok ? 6 * 60 * 60_000 : 10 * 60_000;
    return !last || last.ok !== it.ok || now - last.at >= gap;
  });
  if (!due.length) return Promise.resolve();
  for (const it of due) reported.set(it.id, { ok: it.ok, at: now });
  return f(`${base(env)}/api/v1/keys/report`, {
    method: 'POST',
    headers: { authorization: `Bearer ${env.CRM_TOKEN}`, 'content-type': 'application/json' },
    body: JSON.stringify({ items: due }),
    signal: AbortSignal.timeout(3000),
  }).catch(() => undefined);
}
