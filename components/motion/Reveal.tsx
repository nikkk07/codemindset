'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/** Content that fades and rises in as it scrolls into view. */
const TARGETS = [
  'main .ap-tile__copy',
  'main .ap-head',
  'main .ap-more__grid > li',
  'main .proj',
  'main .ap-steps > li',
  'main .ap-reasons > li',
  'main .gcard-grid > *',
  'main .faq',
  'main .brand-duo',
  'main .section-head',
  'main .page-hero ~ section .card',
].join(',');

/**
 * Subtle scroll reveals with no animation library: one IntersectionObserver plus CSS transitions
 * (opacity and transform only, so the compositor does the work).
 * - Never hides what is already on screen, so nothing flashes and LCP is untouched.
 * - Off for prefers-reduced-motion.
 * - Opacity only (never visibility), so hidden content stays focusable and findable, and anything
 *   that receives keyboard focus appears at once.
 */
/** Endless animations (the hero story, demo boards): paused whenever they are off screen. */
const LOOPS = 'main .hs, main .demo-crm, main .float-chip';

export function Reveal() {
  const pathname = usePathname();

  // Looping animations only run while visible, so phones don't spend battery and processor time
  // animating things nobody can see (and scrolling stays smooth).
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!('IntersectionObserver' in window)) return;
    const els = document.querySelectorAll<HTMLElement>(LOOPS);
    if (els.length === 0) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => e.target.classList.toggle('is-paused', !e.isIntersecting));
    });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  // Ambient motion (glows, project strip) waits until the page has loaded and gone idle.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const start = () => {
      const go = () => document.documentElement.classList.add('lux-live');
      if (typeof window.requestIdleCallback === 'function')
        window.requestIdleCallback(go, { timeout: 3000 });
      else setTimeout(go, 1200);
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => window.removeEventListener('load', start);
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!('IntersectionObserver' in window)) return;
    let io: IntersectionObserver | null = null;
    let onFocus: ((e: FocusEvent) => void) | null = null;
    // Measuring every block forces a layout pass, so wait until the browser is idle.
    const scan = () => {
      const vh = window.innerHeight;
      const els = Array.from(document.querySelectorAll<HTMLElement>(TARGETS)).filter(
        (el) => !el.dataset.reveal && el.getBoundingClientRect().top > vh * 0.95,
      );
      if (els.length === 0) return;
      els.forEach((el) => (el.dataset.reveal = 'pending'));

      const show = (el: HTMLElement) => (el.dataset.reveal = 'in');
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (!e.isIntersecting) return;
            show(e.target as HTMLElement);
            io?.unobserve(e.target);
          });
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
      );
      els.forEach((el) => io?.observe(el));

      onFocus = (e: FocusEvent) => {
        const el = (e.target as Element | null)?.closest?.<HTMLElement>('[data-reveal="pending"]');
        if (el) show(el);
      };
      document.addEventListener('focusin', onFocus);
    };
    const id =
      typeof window.requestIdleCallback === 'function'
        ? window.requestIdleCallback(scan, { timeout: 2000 })
        : (setTimeout(scan, 600) as unknown as number);
    return () => {
      if (typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(id);
      else clearTimeout(id);
      io?.disconnect();
      if (onFocus) document.removeEventListener('focusin', onFocus);
    };
  }, [pathname]);

  return null;
}
