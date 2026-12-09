'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { CRM_COLLECT } from '@/lib/crm-collect';
import { recordPageView } from '@/lib/visit';

/**
 * On every page view: remembers the visit's source in this browser (for enquiries), and in
 * production sends one cookie-free beacon (path, referrer site, campaign tags, screen width) to the
 * site's counter. Never blocks the page.
 */
export function CrmBeacon({ beacon = true }: { beacon?: boolean }) {
  const pathname = usePathname();
  useEffect(() => {
    recordPageView();
    if (!beacon || !pathname || typeof navigator.sendBeacon !== 'function') return;
    const q = new URLSearchParams(location.search);
    let r: string | undefined;
    try {
      const ref = document.referrer ? new URL(document.referrer) : null;
      r = ref && ref.host !== location.host ? `${ref.protocol}//${ref.host}/` : undefined;
    } catch {
      r = undefined;
    }
    const body = JSON.stringify({
      p: pathname,
      r,
      u: q.get('utm_source') ?? undefined,
      m: q.get('utm_medium') ?? undefined,
      c: ['gclid', 'gbraid', 'wbraid', 'fbclid', 'msclkid'].some((k) => q.has(k)) || undefined,
      w: innerWidth,
    });
    try {
      navigator.sendBeacon(CRM_COLLECT, new Blob([body], { type: 'text/plain' }));
    } catch {
      /* never break the page */
    }
  }, [pathname, beacon]);
  return null;
}
