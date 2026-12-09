import type { KeySet } from './providers';

/**
 * Lumi's keys from the CodeMindset CRM's Keys Vault (GET /api/v1/keys with the site token).
 * Kept in memory for 5 minutes; if the CRM can't be reached, the last good set is used for up to
 * a day, so a CRM outage never silences Lumi.
 */
const FRESH_MS = 5 * 60_000;
const STALE_MS = 24 * 60 * 60_000;
let cache: { at: number; set: KeySet } | null = null;

export function resetVaultCache() {
  cache = null;
}

export async function vaultKeys(
  env: { CRM_URL?: string; CRM_TOKEN?: string },
  f: typeof fetch = fetch,
  now = Date.now(),
): Promise<KeySet | null> {
  if (!env.CRM_URL || !env.CRM_TOKEN) return null;
  if (cache && now - cache.at < FRESH_MS) return cache.set;
  try {
    const r = await f(`${env.CRM_URL.replace(/\/+$/, '')}/api/v1/keys`, {
      headers: { authorization: `Bearer ${env.CRM_TOKEN}` },
      signal: AbortSignal.timeout(3000),
    });
    if (!r.ok) throw new Error(`crm ${r.status}`);
    const set = (await r.json()) as KeySet;
    if (!Array.isArray(set.order) || typeof set.keys !== 'object') throw new Error('bad shape');
    cache = { at: now, set };
    return set;
  } catch (e) {
    console.warn(`[lumi] vault keys unavailable: ${e instanceof Error ? e.message : 'error'}`);
    return cache && now - cache.at < STALE_MS ? cache.set : null;
  }
}

/** Sends how each key did back to the vault (fire and forget). */
export function reportKeys(
  env: { CRM_URL?: string; CRM_TOKEN?: string },
  items: { id: string; ok: boolean; error?: string }[],
  f: typeof fetch = fetch,
): Promise<unknown> {
  if (!env.CRM_URL || !env.CRM_TOKEN || !items.length) return Promise.resolve();
  return f(`${env.CRM_URL.replace(/\/+$/, '')}/api/v1/keys/report`, {
    method: 'POST',
    headers: { authorization: `Bearer ${env.CRM_TOKEN}`, 'content-type': 'application/json' },
    body: JSON.stringify({ items }),
    signal: AbortSignal.timeout(3000),
  }).catch(() => undefined);
}
