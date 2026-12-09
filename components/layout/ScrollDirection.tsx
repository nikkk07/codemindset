'use client';

import { useEffect } from 'react';

/**
 * Marks the page while the visitor reads downwards, so the quick-contact bar can step aside and
 * come back the moment they scroll up. One passive listener, at most one update per frame.
 */
export function ScrollDirection() {
  useEffect(() => {
    const root = document.documentElement;
    let last = window.scrollY;
    let queued = false;
    const update = () => {
      queued = false;
      const y = window.scrollY;
      const delta = y - last;
      if (Math.abs(delta) < 8) return;
      root.classList.toggle('is-scrolling-down', delta > 0 && y > 160);
      last = y;
    };
    const onScroll = () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(update);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      root.classList.remove('is-scrolling-down');
    };
  }, []);
  return null;
}
