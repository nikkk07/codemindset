/**
 * The Careers form: checks shared by the browser and the Worker, and delivery to the CodeMindset
 * CRM. The resume (any common format, up to 5 MB) goes to the CRM's storage, never by email.
 * If the CRM can't be reached, the whole application (resume included) waits in Cloudflare KV and
 * the hourly job sends it later, so nothing is lost.
 */
import { checkSpam } from '../enquiry/spam';
import type { QueueKV } from '../enquiry/crm';

export const MAX_RESUME = 5 * 1024 * 1024;
export const RESUME_ACCEPT = '.pdf,.doc,.docx,.odt,.rtf,.txt,.pages,.png,.jpg,.jpeg';
const EXTENSIONS = RESUME_ACCEPT.split(',').map((e) => e.slice(1));
export const EXPERIENCE = [
  'Fresher',
  'Under 1 year',
  '1 to 3 years',
  '3 to 5 years',
  '5 to 8 years',
  'More than 8 years',
] as const;

export interface Application {
  jobId: string;
  role: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  experience: string;
  links: string;
  message: string;
  consent: boolean;
}
export type ApplyField = 'name' | 'email' | 'phone' | 'resume' | 'consent' | 'links' | 'experience';
export type ApplyErrors = Partial<Record<ApplyField, string>>;

const one = (v: FormDataEntryValue | null, max: number) =>
  typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '';

export function readApplication(fd: FormData): Application {
  return {
    jobId: one(fd.get('jobId'), 70),
    role: one(fd.get('role'), 120),
    name: one(fd.get('name'), 120),
    email: one(fd.get('email'), 200).toLowerCase(),
    phone: one(fd.get('phone'), 40),
    location: one(fd.get('location'), 120),
    experience: one(fd.get('experience'), 60),
    links: one(fd.get('links'), 600),
    message:
      typeof fd.get('message') === 'string'
        ? String(fd.get('message')).replace(/\r\n?/g, '\n').trim().slice(0, 3000)
        : '',
    consent: fd.get('consent') === 'yes',
  };
}

export function resumeProblem(file: { name: string; size: number } | null): string | null {
  if (!file || !file.size) return null;
  const ext = (file.name.split('.').pop() ?? '').toLowerCase();
  if (!EXTENSIONS.includes(ext)) return 'Use a PDF, Word, ODT, RTF, TXT, Pages or image file.';
  if (file.size > MAX_RESUME) return 'Keep the resume under 5 MB.';
  return null;
}

export function validateApplication(
  a: Application,
  file: { name: string; size: number } | null,
): ApplyErrors {
  const e: ApplyErrors = {};
  if (a.name.length < 2 || /\d/.test(a.name)) e.name = 'Enter your name.';
  if (!a.email && !a.phone) e.email = 'Enter an email or a phone number.';
  else if (a.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(a.email))
    e.email = 'Check the email address.';
  if (a.phone && (a.phone.replace(/\D/g, '').length < 8 || a.phone.replace(/\D/g, '').length > 15))
    e.phone = 'Enter a phone number with 8 to 15 digits.';
  if (a.experience && !(EXPERIENCE as readonly string[]).includes(a.experience))
    e.experience = 'Choose an option from the list.';
  if ((a.links.match(/https?:\/\//gi) ?? []).length > 4) e.links = 'Add up to 4 links.';
  const r = resumeProblem(file);
  if (r) e.resume = r;
  if (!a.consent) e.consent = 'Please agree so we can keep your application.';
  return e;
}

export type ApplyState =
  | { status: 'idle' }
  | { status: 'invalid'; errors: ApplyErrors }
  | { status: 'success' }
  | { status: 'error' };

interface CrmEnv {
  CRM_URL?: string;
  CRM_TOKEN?: string;
}

/** Sends one application (with its resume) to the CRM. */
async function deliver(
  env: CrmEnv,
  a: Application & { ref: string; attribution: string },
  file: File | null,
) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(a)) if (typeof v === 'string') fd.set(k, v);
  if (file && file.size) fd.set('resume', file, file.name);
  const res = await fetch(`${env.CRM_URL!.replace(/\/+$/, '')}/api/v1/applications`, {
    method: 'POST',
    headers: { authorization: `Bearer ${env.CRM_TOKEN}` },
    body: fd,
    signal: AbortSignal.timeout(20000),
  });
  if (res.ok) return 'ok' as const;
  return res.status >= 400 && res.status < 500 && res.status !== 401
    ? ('rejected' as const)
    : ('failed' as const);
}

const QUEUE = 'apply:';

/** Runs in the Worker behind POST /api/apply. */
export async function processApplication(
  fd: FormData,
  env: CrmEnv,
  queue?: QueueKV,
): Promise<ApplyState> {
  const a = readApplication(fd);
  const raw = fd.get('resume');
  const file =
    raw && typeof raw === 'object' && 'size' in raw && (raw as File).size ? (raw as File) : null;
  const errors = validateApplication(a, file);
  if (Object.keys(errors).length) return { status: 'invalid', errors };
  if (checkSpam(fd, `${a.message} ${a.links}`).spam) return { status: 'error' };
  if (!env.CRM_URL || !env.CRM_TOKEN) return { status: 'error' };
  const payload = {
    ...a,
    ref: `app-${crypto.randomUUID()}`,
    attribution: typeof fd.get('ctx') === 'string' ? String(fd.get('ctx')).slice(0, 4000) : '',
  };
  const r = await deliver(env, payload, file).catch(() => 'failed' as const);
  if (r === 'ok') return { status: 'success' };
  if (r === 'rejected')
    return {
      status: 'invalid',
      errors: { resume: 'This file couldn’t be accepted. Save it as a PDF and try again.' },
    };
  // CRM unreachable: keep everything for the hourly retry.
  if (queue) {
    try {
      const bytes = file ? new Uint8Array(await file.arrayBuffer()) : null;
      let bin = '';
      if (bytes)
        for (let i = 0; i < bytes.length; i += 0x8000)
          bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
      await queue.put(
        `${QUEUE}${Date.now()}-${payload.ref.slice(-8)}`,
        JSON.stringify({
          a: payload,
          file: file ? { name: file.name, type: file.type, b64: btoa(bin) } : null,
        }),
        { expirationTtl: 60 * 60 * 24 * 30 },
      );
      return { status: 'success' };
    } catch {
      /* fall through */
    }
  }
  return { status: 'error' };
}

/** Hourly: sends applications that waited while the CRM was down. */
export async function flushApplications(queue: QueueKV | undefined, env: CrmEnv): Promise<number> {
  if (!queue || !env.CRM_URL || !env.CRM_TOKEN) return 0;
  const { keys } = await queue.list({ prefix: QUEUE, limit: 10 });
  let sent = 0;
  for (const { name } of keys) {
    const raw = await queue.get(name);
    if (!raw) continue;
    const item = JSON.parse(raw) as {
      a: Application & { ref: string; attribution: string };
      file: { name: string; type: string; b64: string } | null;
    };
    const file = item.file
      ? new File([Uint8Array.from(atob(item.file.b64), (c) => c.charCodeAt(0))], item.file.name, {
          type: item.file.type,
        })
      : null;
    const r = await deliver(env, item.a, file).catch(() => 'failed' as const);
    if (r === 'failed') break;
    await queue.delete(name);
    if (r === 'ok') sent++;
  }
  return sent;
}
