'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

const fine = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Pointer effects (desktop only, all CSS-variable driven, one rAF per frame at most):
 * - hero spotlight: a soft gold light follows the cursor (.lux-hero --mx/--my)
 * - card tilt + glare: [data-tilt] cards lean toward the cursor (--rx/--ry/--gx/--gy)
 * - magnetic buttons: [data-magnetic] lean a few px toward the cursor
 * Plus Lenis inertial smooth scroll on desktop, loaded only after the first wheel/pointer move.
 * Phones keep native scrolling, which is the smoothest there. Nothing runs for reduced motion.
 */
export function Fx() {
  const pathname = usePathname();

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

  // Pointer effects, re-bound per page.
  useEffect(() => {
    if (calm() || !fine()) return;
    let frame = 0;
    let last: PointerEvent | null = null;
    let tilted: HTMLElement | null = null;
    let magnet: HTMLElement | null = null;

    const apply = () => {
      frame = 0;
      const e = last;
      if (!e) return;
      const t = e.target as Element | null;

      const hero = t?.closest?.<HTMLElement>('.lux-hero');
      if (hero) {
        const r = hero.getBoundingClientRect();
        hero.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
        hero.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
      }

      const card = t?.closest?.<HTMLElement>('[data-tilt]') ?? null;
      if (tilted && tilted !== card) {
        tilted.style.removeProperty('--rx');
        tilted.style.removeProperty('--ry');
        tilted.classList.remove('is-lit');
      }
      if (card) {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        card.style.setProperty('--rx', `${((0.5 - py) * 7).toFixed(2)}deg`);
        card.style.setProperty('--ry', `${((px - 0.5) * 9).toFixed(2)}deg`);
        card.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
        card.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
        card.classList.add('is-lit');
      }
      tilted = card;

      const btn = t?.closest?.<HTMLElement>('[data-magnetic]') ?? null;
      if (magnet && magnet !== btn) magnet.style.removeProperty('--mag');
      if (btn) {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.18;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.28;
        btn.style.setProperty('--mag', `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`);
      }
      magnet = btn;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      last = e;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const onLeave = () => {
      tilted?.style.removeProperty('--rx');
      tilted?.style.removeProperty('--ry');
      tilted?.classList.remove('is-lit');
      magnet?.style.removeProperty('--mag');
      tilted = magnet = null;
    };
    document.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [pathname]);

  return null;
}
