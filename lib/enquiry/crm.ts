/**
 * Saves a website enquiry as a lead in the CRM. The browser never talks to the CRM directly.
 *
 * Two routes, chosen by configuration:
 * - CodeMindset CRM (crm.codemindset.in): CRM_URL + CRM_TOKEN. Preferred whenever set.
 * - Legacy Supabase CRM: CRM_SUPABASE_URL + CRM_SUPABASE_KEY + CRM_ENQUIRY_TOKEN, used only until
 *   the CodeMindset CRM is connected.
 */
export interface CrmConfig {
  url?: string;
  key?: string;
  token?: string;
  /** CodeMindset CRM base URL and site token. */
  apiUrl?: string;
  apiToken?: string;
}

export interface CrmLead {
  name: string;
  phone: string;
  email: string;
  company: string;
  service: string;
  message: string;
  page: string;
  /** Sent once per enquiry, so a retried delivery is stored once. */
  ref?: string;
  whatsapp?: string;
  contactPref?: string;
  /** A call request's chosen time (ISO, UTC). */
  callAtIso?: string;
  /** Which form: project, callback or call (Lumi's scheduler). */
  form?: string;
  /** Optional answers: timeframe, budget, location, what they use now. */
  details?: Record<string, unknown>;
  /** Visit context from the browser: first/this visit source, device, pages. */
  attribution?: unknown;
  /** The Lumi chat, when the visitor chose to attach it. */
  lumiChat?: unknown;
}

/** The fields both delivery routes send, so the CRM gets the same lead either way. */
const leadBody = (lead: CrmLead) => ({
  ref: lead.ref,
  kind: lead.callAtIso ? 'call' : 'project',
  name: lead.name.slice(0, 120),
  phone: lead.phone,
  whatsapp: lead.whatsapp ?? '',
  email: lead.email,
  company: lead.company,
  service: lead.service,
  message: lead.message.slice(0, 4000),
  source: lead.page.slice(0, 300),
  contactPref: lead.contactPref ?? '',
  callAtIso: lead.callAtIso ?? '',
  form: lead.form ?? '',
  details: lead.details ?? {},
  attribution: lead.attribution ?? {},
  lumiChat: lead.lumiChat ?? [],
});

export type CrmResult =
  { ok: true } | { ok: false; reason: 'not-configured' | 'rejected' | 'failed' };

type Env = Record<string, unknown>;
const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : undefined);

export function readCrmConfig(env: Env): CrmConfig & { backupToken?: string } {
  return {
    url: str(env.CRM_SUPABASE_URL),
    key: str(env.CRM_SUPABASE_KEY),
    token: str(env.CRM_ENQUIRY_TOKEN),
    backupToken: str(env.CRM_BACKUP_TOKEN),
    apiUrl: str(env.CRM_URL)?.replace(/\/+$/, ''),
    apiToken: str(env.CRM_TOKEN),
  };
}

export const usesCodeMindsetCrm = (c: CrmConfig) => Boolean(c.apiUrl && c.apiToken);
export const crmConfigured = (c: CrmConfig) =>
  usesCodeMindsetCrm(c) || Boolean(c.url && c.key && c.token);

async function saveToCodeMindsetCrm(lead: CrmLead, c: CrmConfig): Promise<CrmResult> {
  try {
    const res = await fetch(`${c.apiUrl}/api/v1/leads`, {
      method: 'POST',
      headers: { authorization: `Bearer ${c.apiToken}`, 'content-type': 'application/json' },
      body: JSON.stringify(leadBody(lead)),
      signal: AbortSignal.timeout(6000),
    });
    if (res.ok) return { ok: true };
    return { ok: false, reason: res.status >= 400 && res.status < 500 ? 'rejected' : 'failed' };
  } catch {
    return { ok: false, reason: 'failed' };
  }
}

async function rpc(c: CrmConfig, fn: string, body: unknown, timeoutMs = 5000): Promise<Response> {
  return fetch(`${c.url}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: { apikey: c.key!, 'content-type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });
}

/**
 * Fallback when the CodeMindset CRM Worker can't be reached: the lead goes straight into the CRM's
 * Supabase inbox (RPC submit_lead, checked against the same site token). The CRM moves it into D1
 * on its next twice-daily run.
 */
async function saveToSupabaseInbox(lead: CrmLead, c: CrmConfig): Promise<CrmResult> {
  if (!c.url || !c.key || !c.apiToken) return { ok: false, reason: 'failed' };
  try {
    const res = await rpc(c, 'submit_lead', {
      p_token: c.apiToken,
      p_payload: leadBody(lead),
    });
    // A refused token here means the inbox isn't set up yet: keep the lead queued, don't drop it.
    return res.ok ? { ok: true } : { ok: false, reason: 'failed' };
  } catch {
    return { ok: false, reason: 'failed' };
  }
}

export async function saveLead(lead: CrmLead, c: CrmConfig): Promise<CrmResult> {
  if (usesCodeMindsetCrm(c)) {
    const r = await saveToCodeMindsetCrm(lead, c);
    if (r.ok || r.reason === 'rejected') return r;
    return saveToSupabaseInbox(lead, c);
  }
  if (!crmConfigured(c)) return { ok: false, reason: 'not-configured' };
  try {
    const res = await rpc(c, 'submit_enquiry', {
      p_token: c.token,
      p_name: lead.name.slice(0, 160),
      p_phone: lead.phone,
      p_email: lead.email,
      p_company: lead.company,
      p_service: lead.service,
      p_message: lead.message.slice(0, 4000),
      p_page: lead.page.slice(0, 300),
      p_source: 'website',
    });
    if (res.ok) return { ok: true };
    // 4xx from the database function = the data was refused (e.g. repeat submissions); retrying won't help.
    return { ok: false, reason: res.status >= 400 && res.status < 500 ? 'rejected' : 'failed' };
  } catch {
    return { ok: false, reason: 'failed' };
  }
}

/** Touches the CRM database so the free project never pauses for inactivity. */
export async function pingCrm(c: CrmConfig): Promise<boolean> {
  // The CodeMindset CRM runs on Cloudflare D1, which never pauses: nothing to keep awake.
  if (usesCodeMindsetCrm(c)) return true;
  if (!c.url || !c.key) return false;
  try {
    return (await rpc(c, 'ping', {}, 8000)).ok;
  } catch {
    return false;
  }
}

/** Minimal KV surface used for the fallback queue. */
export interface QueueKV {
  put(key: string, value: string, opts?: { expirationTtl?: number }): Promise<void>;
  get(key: string): Promise<string | null>;
  delete(key: string): Promise<void>;
  list(opts: { prefix: string; limit?: number }): Promise<{ keys: { name: string }[] }>;
}

const QUEUE_PREFIX = 'lead:';
const QUEUE_TTL = 60 * 60 * 24 * 30; // keep a failed enquiry for 30 days

/** Parks an enquiry that couldn't be saved, so the hourly job can retry it. */
export async function queueLead(kv: QueueKV | undefined, lead: CrmLead): Promise<boolean> {
  if (!kv) return false;
  try {
    await kv.put(
      `${QUEUE_PREFIX}${Date.now()}-${crypto.randomUUID().slice(0, 8)}`,
      JSON.stringify(lead),
      {
        expirationTtl: QUEUE_TTL,
      },
    );
    return true;
  } catch {
    return false;
  }
}

/** Retries queued enquiries (oldest first, at most 20 per run). Returns how many were saved. */
export async function flushQueue(kv: QueueKV | undefined, c: CrmConfig): Promise<number> {
  if (!kv || !crmConfigured(c)) return 0;
  const { keys } = await kv.list({ prefix: QUEUE_PREFIX, limit: 20 });
  let saved = 0;
  for (const { name } of keys) {
    const raw = await kv.get(name);
    if (!raw) continue;
    const r = await saveLead(JSON.parse(raw) as CrmLead, c);
    if (r.ok || r.reason === 'rejected') {
      await kv.delete(name);
      if (r.ok) saved++;
    } else break; // CRM still down: stop and try again next hour
  }
  return saved;
}

const BACKUP_DAYS = 14;

/**
 * Nightly safety copy: the whole CRM as JSON, kept for 14 days in Cloudflare KV (separate from
 * Supabase, so a problem there can't take the copy with it). Returns the key written, or null.
 */
export async function backupCrm(
  kv: Pick<QueueKV, 'put'> | undefined,
  c: CrmConfig & { backupToken?: string },
  now = new Date(),
): Promise<string | null> {
  // The CodeMindset CRM keeps its own history (Cloudflare D1); this copy is for the legacy route.
  if (usesCodeMindsetCrm(c) || !kv || !c.url || !c.key || !c.backupToken) return null;
  try {
    const res = await rpc(c, 'export_backup', { p_token: c.backupToken }, 20000);
    if (!res.ok) return null;
    const body = await res.text();
    if (!body.includes('"codemindset-crm-backup"')) return null;
    const key = `backup:${now.toISOString().slice(0, 10)}`;
    await kv.put(key, body, { expirationTtl: 60 * 60 * 24 * BACKUP_DAYS });
    return key;
  } catch {
    return null;
  }
}
