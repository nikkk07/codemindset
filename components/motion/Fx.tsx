'use client';

import { useEffect } from 'react';

const fine = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Lenis inertial smooth scroll on desktop, loaded only after the first wheel turn, so it never
 * costs anything at load. Phones keep native scrolling, which is the smoothest there.
 * Nothing runs for reduced motion.
 */
export function Fx() {
  // Smooth scroll: one instance for the whole visit.
  useEffect(() => {
    if (calm() || !fine()) return;
    let lenis: {
      raf: (t: number) => void;
      destroy: () => void;
      stop: () => void;
      start: () => void;
    } | null = null;
    let raf = 0;
    let mo: MutationObserver | null = null;
    const boot = () => {
      window.removeEventListener('wheel', boot);
      import('lenis').then(({ default: Lenis }) => {
        const l = new Lenis({
          lerp: 0.1,
          smoothWheel: true,
          syncTouch: false,
          allowNestedScroll: true,
          stopInertiaOnNavigate: true,
        });
        lenis = l;
        const loop = (t: number) => {
          l.raf(t);
          raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);
        // The mobile menu locks scrolling with body overflow; pause while it is open.
        mo = new MutationObserver(() =>
          document.body.style.overflow === 'hidden' ? l.stop() : l.start(),
        );
        mo.observe(document.body, { attributes: true, attributeFilter: ['style'] });
      });
    };
    window.addEventListener('wheel', boot, { once: true, passive: true });
    return () => {
      window.removeEventListener('wheel', boot);
      cancelAnimationFrame(raf);
      mo?.disconnect();
      lenis?.destroy();
    };
  }, []);

  return null;
}
