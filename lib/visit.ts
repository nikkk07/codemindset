/**
 * Where an enquiry came from, kept in the visitor's own browser (no cookies, nothing sent until
 * they enquire): the first visit's page and referrer (90 days, local storage), this visit's
 * (tab, session storage), the device type and how many pages they viewed. Attached to an enquiry
 * so the CRM can show which page, search, AI assistant or campaign brought the lead.
 */
const FIRST = 'cm-first';
const VISIT = 'cm-visit';
const FIRST_DAYS = 90;
const UTM = ['source', 'medium', 'campaign', 'term', 'content'] as const;
const CLICK_IDS: [string, string][] = [
  ['gclid', 'google'],
  ['gbraid', 'google'],
  ['wbraid', 'google'],
  ['fbclid', 'meta'],
  ['msclkid', 'microsoft'],
  ['li_fat_id', 'linkedin'],
];

export interface Touch {
  landing: string;
  referrer: string;
  utm: Record<(typeof UTM)[number], string>;
  clickId: string;
  at: number;
}

const read = <T>(store: Storage, key: string): T | null => {
  try {
    return JSON.parse(store.getItem(key) ?? 'null') as T | null;
  } catch {
    return null;
  }
};
const write = (store: Storage, key: string, v: unknown) => {
  try {
    store.setItem(key, JSON.stringify(v));
  } catch {
    /* private mode or storage full: the enquiry still works without it */
  }
};

/** Only the referring site's address, never its path or query (they can hold personal data). */
function referrerOrigin(): string {
  try {
    if (!document.referrer) return '';
    const r = new URL(document.referrer);
    return r.host === location.host ? '' : `${r.protocol}//${r.host}/`;
  } catch {
    return '';
  }
}

function touchNow(): Touch {
  const q = new URLSearchParams(location.search);
  const utm = Object.fromEntries(
    UTM.map((k) => [k, (q.get(`utm_${k}`) ?? '').slice(0, 150)]),
  ) as Touch['utm'];
  return {
    landing: location.pathname.slice(0, 200),
    referrer: referrerOrigin(),
    utm,
    clickId: CLICK_IDS.find(([p]) => q.has(p))?.[1] ?? '',
    at: Date.now(),
  };
}

const isNewSource = (t: Touch) => !!(t.referrer || t.clickId || Object.values(t.utm).some(Boolean));

/** Call on every page view (including in-app navigation). */
export function recordPageView() {
  if (typeof window === 'undefined') return;
  const now = touchNow();
  const visit = read<Touch & { pages: number }>(sessionStorage, VISIT);
  if (!visit) write(sessionStorage, VISIT, { ...now, pages: 1 });
  else write(sessionStorage, VISIT, { ...visit, pages: (visit.pages || 0) + 1 });
  const first = read<Touch>(localStorage, FIRST);
  if (!first || now.at - first.at > FIRST_DAYS * 86_400_000) write(localStorage, FIRST, now);
  // A new campaign or referral mid-visit becomes "this visit" (the first visit stays).
  else if (visit && isNewSource(now))
    write(sessionStorage, VISIT, { ...now, pages: visit.pages + 1 });
}

function device(): string {
  const ua = navigator.userAgent;
  if (/iPad|Tablet|PlayBook|Silk|(Android(?!.*Mobile))/i.test(ua)) return 'tablet';
  if (/Mobi|iPhone|Android/i.test(ua)) return 'mobile';
  return 'desktop';
}

/** The visit context sent with an enquiry. */
export function visitContext(): string {
  const visit = read<Touch & { pages: number }>(sessionStorage, VISIT);
  const first = read<Touch>(localStorage, FIRST);
  return JSON.stringify({
    first,
    last: visit,
    device: device(),
    pages: visit?.pages ?? 1,
  });
}

/** True when this tab has a chat with Lumi that could be attached. */
export function hasLumiChat(): boolean {
  return lumiChat() !== '[]';
}

/** The tab's Lumi chat, as role and text only (no links or ids). */
export function lumiChat(): string {
  const raw = read<{ role?: string; text?: string }[]>(sessionStorage, 'cm-lumi');
  if (!Array.isArray(raw)) return '[]';
  return JSON.stringify(
    raw
      .filter((m) => m && typeof m.text === 'string' && m.text.trim())
      .slice(-30)
      .map((m) => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        text: m.text!.slice(0, 600),
      })),
  );
}

/** Adds the visit context (and the chat, if the visitor left it ticked) to a form submission. */
export function addContext(fd: FormData) {
  if (typeof window === 'undefined') return;
  fd.set('ctx', visitContext());
  if (fd.get('attachChat') === 'yes') fd.set('lumiChat', lumiChat());
}
