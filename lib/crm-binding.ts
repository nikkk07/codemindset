/**
 * Cloudflare doesn't let one Worker call another Worker's workers.dev address on the same account
 * (error 1042), so every call from this site to the CodeMindset CRM goes through a service binding
 * (env.CRM) instead: direct, private and free. All CRM calls in this codebase use plain fetch() to
 * CRM_URL; this routes exactly those requests through the binding and leaves everything else
 * untouched. Without the binding (tests, local dev, or once the CRM is on its own domain) fetch
 * works as normal.
 */
interface Fetcher {
  fetch: (req: Request) => Promise<Response>;
}

let original: typeof fetch | null = null;
let route: { origin: string; crm: Fetcher } | null = null;

export function routeCrmThroughBinding(env: Record<string, unknown>) {
  const crm = env.CRM as Fetcher | undefined;
  if (!crm || typeof crm.fetch !== 'function' || typeof env.CRM_URL !== 'string') return;
  let origin: string;
  try {
    origin = new URL(env.CRM_URL).origin;
  } catch {
    return;
  }
  route = { origin, crm };
  if (original) return;
  original = globalThis.fetch.bind(globalThis);
  globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
    const req = new Request(input, init);
    return route && new URL(req.url).origin === route.origin
      ? route.crm.fetch(req)
      : original!(req);
  }) as typeof fetch;
}
