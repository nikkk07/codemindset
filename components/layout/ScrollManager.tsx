'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef } from 'react';

const KEY = 'cm-scroll';

/**
 * Jumps (never glides) to a position. The site uses CSS smooth scrolling for in-page links, so it is
 * switched off for this one call. Uses the two-number form of scrollTo, which every browser
 * supports (older Safari rejects `behavior: 'instant'`).
 */
function jumpTo(y: number) {
  const root = document.documentElement;
  const prev = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto';
  window.scrollTo(0, y);
  root.style.scrollBehavior = prev;
}

function readPositions(): Record<string, number> {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? '{}') as Record<string, number>;
  } catch {
    return {};
  }
}

/**
 * Back/Forward: return to the saved spot. The page may still be growing (images, lazy sections),
 * so keep trying for up to about a second, and stop at once if the visitor starts scrolling.
 */
function restore(y: number) {
  let frames = 0;
  let cancelled = false;
  const stop = () => {
    cancelled = true;
  };
  const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
  events.forEach((e) => window.addEventListener(e, stop, { once: true, passive: true }));
  const tick = () => {
    if (cancelled) return;
    jumpTo(y);
    if (Math.abs(window.scrollY - y) > 2 && ++frames < 60) requestAnimationFrame(tick);
    else events.forEach((e) => window.removeEventListener(e, stop));
  };
  requestAnimationFrame(tick);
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

  // Layout effect: the jump happens before the new page is painted, so it never flashes mid-page.
  useLayoutEffect(() => {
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
      restore(readPositions()[pathname] ?? 0);
      return;
    }
    if (location.hash) return;
    jumpTo(0);
    // Once more after the next paint, in case anything (a late image, momentum from a trackpad
    // flick) moved the page while the new content was being drawn.
    requestAnimationFrame(() => {
      if (window.scrollY > 0 && !location.hash) jumpTo(0);
    });
  }, [pathname]);

  return null;
}
