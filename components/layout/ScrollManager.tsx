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
 * Keep jumping to a position until it holds. The page may still be growing (images, lazy sections
 * whose real height replaces an estimate), so keep trying for up to about a second, and stop at
 * once if the visitor starts scrolling.
 */
function settle(target: () => number | null) {
  let frames = 0;
  let steady = 0;
  let cancelled = false;
  const stop = () => {
    cancelled = true;
  };
  const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
  events.forEach((e) => window.addEventListener(e, stop, { once: true, passive: true }));
  const done = () => events.forEach((e) => window.removeEventListener(e, stop));
  const tick = () => {
    if (cancelled) return;
    const y = target();
    if (y !== null) {
      jumpTo(y);
      steady = Math.abs(window.scrollY - Math.min(y, maxY())) <= 2 ? steady + 1 : 0;
    }
    if (steady < 8 && ++frames < 60) requestAnimationFrame(tick);
    else done();
  };
  requestAnimationFrame(tick);
}

const maxY = () => document.documentElement.scrollHeight - window.innerHeight;

/** Back/Forward: return to the saved spot. */
const restore = (y: number) => settle(() => y);

/**
 * A link to a #section on another page: go to that section ourselves. Safari does not always do it
 * after a client-side page change and leaves the old scroll position (often the footer).
 */
export function hashTarget(hash: string): number | null {
  let id = hash.slice(1);
  try {
    id = decodeURIComponent(id);
  } catch {
    /* use it as written */
  }
  const el = id ? document.getElementById(id) : null;
  if (!el) return null;
  // Same offset the browser would use: the page's scroll-padding (fixed header) plus the
  // section's own scroll-margin.
  const margin =
    (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0) +
    (parseFloat(getComputedStyle(el).scrollMarginTop) || 0);
  return Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY - margin));
}

const goToHash = (hash: string) => settle(() => hashTarget(hash));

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
      // Opened straight on a #section: lazy sections above it can shift it once drawn.
      if (location.hash) goToHash(location.hash);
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
    if (location.hash) {
      const hash = location.hash;
      // Start at the top so a missing section never leaves the visitor at the old position.
      if (hashTarget(hash) === null) jumpTo(0);
      goToHash(hash);
      return;
    }
    jumpTo(0);
    // Once more after the next paint, in case anything (a late image, momentum from a trackpad
    // flick) moved the page while the new content was being drawn.
    requestAnimationFrame(() => {
      if (window.scrollY > 0 && !location.hash) jumpTo(0);
    });
  }, [pathname]);

  return null;
}
