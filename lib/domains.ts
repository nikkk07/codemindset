import { domainPrices } from '@/content/pricing';

/**
 * Domain search: turns what a visitor types into a valid name, and checks each extension against
 * its official registry over RDAP (the IANA-listed successor to WHOIS). 404 = not registered.
 * Servers from https://data.iana.org/rdap/dns.json (checked 2026-12-10).
 */
export const RDAP: Record<string, string> = {
  in: 'https://rdap.nixiregistry.in/rdap/',
  'co.in': 'https://rdap.nixiregistry.in/rdap/',
  com: 'https://rdap.verisign.com/com/v1/',
  net: 'https://rdap.verisign.com/net/v1/',
  org: 'https://rdap.publicinterestregistry.org/rdap/',
  app: 'https://pubapi.registry.google/rdap/',
  online: 'https://rdap.radix.host/rdap/',
  store: 'https://rdap.radix.host/rdap/',
};

export const TLDS = domainPrices.map((d) => d.tld);

/**
 * "My Shop.in", "https://www.myshop.com/" or "myshop" → { label: 'myshop', tld: 'in' | null }.
 * Returns null when nothing usable is left. Labels follow the DNS rules (a–z, 0–9, hyphens inside).
 */
export function parseDomain(input: string): { label: string; tld: string | null } | null {
  let s = input.trim().toLowerCase();
  s = s
    .replace(/^[a-z]+:\/\//, '')
    .replace(/^www\./, '')
    .replace(/\s+/g, '');
  s = s.split(/[/?#\s]/)[0] ?? '';
  let tld: string | null = null;
  for (const t of [...TLDS].sort((a, b) => b.length - a.length)) {
    if (s.endsWith(`.${t}`)) {
      tld = t;
      s = s.slice(0, -(t.length + 1));
      break;
    }
  }
  // Anything still dotted (an unsupported extension, or a subdomain) keeps only its first label.
  if (s.includes('.')) s = s.split('.')[0] ?? '';
  const label = s
    .replace(/[^a-z0-9-]/g, '')
    .replace(/^-+|-+$/g, '')
    .slice(0, 63);
  if (label.length < 2) return null;
  return { label, tld };
}

export type Availability = 'available' | 'taken' | 'unknown';

export interface DomainResult {
  domain: string;
  tld: string;
  price: number;
  status: Availability;
}

/** One RDAP lookup. Never throws: registry outages report "unknown". */
export async function checkDomain(
  domain: string,
  tld: string,
  fetcher: typeof fetch = fetch,
): Promise<Availability> {
  const base = RDAP[tld];
  if (!base) return 'unknown';
  try {
    const res = await fetcher(`${base}domain/${encodeURIComponent(domain)}`, {
      headers: { accept: 'application/rdap+json' },
      signal: AbortSignal.timeout(4000),
      redirect: 'follow',
    });
    if (res.status === 404) return 'available';
    if (res.ok) return 'taken';
    return 'unknown';
  } catch {
    return 'unknown';
  }
}

/** Checks the requested extension first, then the rest, in parallel. */
export async function searchDomains(
  input: string,
  fetcher: typeof fetch = fetch,
): Promise<{ label: string; results: DomainResult[] } | null> {
  const parsed = parseDomain(input);
  if (!parsed) return null;
  const order = parsed.tld ? [parsed.tld, ...TLDS.filter((t) => t !== parsed.tld)] : TLDS;
  const results = await Promise.all(
    order.map(async (tld) => {
      const domain = `${parsed.label}.${tld}`;
      const price = domainPrices.find((d) => d.tld === tld)?.price ?? 0;
      return { domain, tld, price, status: await checkDomain(domain, tld, fetcher) };
    }),
  );
  return { label: parsed.label, results };
}
