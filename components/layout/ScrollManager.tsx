'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

const KEY = 'cm-scroll';

function readPositions(): Record<string, number> {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? '{}') as Record<string, number>;
  } catch {
    return {};
  }
}

/**
 * Predictable scrolling between pages, like a native app:
 * - a new page always opens at the top (unless the link points to a #section);
 * - Back and Forward return you to exactly where you were on that page.
 * Renders nothing.
 */
export function ScrollManager() {
  const pathname = usePathname();
  const first = useRef(true);
  const fromHistory = useRef(false);
  const current = useRef(pathname);

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    const save = () => {
      const all = readPositions();
      all[current.current] = Math.round(window.scrollY);
      try {
        sessionStorage.setItem(KEY, JSON.stringify(all));
      } catch {
        /* storage unavailable: nothing to restore later */
      }
    };
    const onPop = () => {
      fromHistory.current = true;
    };
    // Remember the position just before any navigation away (link click or Back/Forward).
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a');
      if (a && a.origin === location.origin) save();
    };
    window.addEventListener('popstate', onPop);
    window.addEventListener('pagehide', save);
    document.addEventListener('click', onClick, true);
    return () => {
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('pagehide', save);
      document.removeEventListener('click', onClick, true);
    };
  }, []);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      current.current = pathname;
      return;
    }
    const prev = current.current;
    current.current = pathname;
    if (prev === pathname) return;
    if (fromHistory.current) {
      fromHistory.current = false;
      const y = readPositions()[pathname] ?? 0;
      // Wait one frame so the restored page has its full height.
      requestAnimationFrame(() => window.scrollTo({ top: y, left: 0, behavior: 'instant' }));
      return;
    }
    if (location.hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);

  return null;
}
