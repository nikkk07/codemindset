'use client';

import { useEffect, useRef } from 'react';
import { motionAllowed, whenIdle } from '@/components/motion/MotionRoot';

/** Resolves right after the page has loaded and the browser has a spare moment (≤ 1.2 s). */
function afterLoad(): Promise<void> {
  return new Promise((resolve) => {
    const go = () => whenIdle(resolve, 1200);
    if (document.readyState === 'complete') go();
    else window.addEventListener('load', go, { once: true });
  });
}

/**
 * The hero's live </> field.
 *
 * First paint: the static dotted SVG mark, which draws itself in with CSS straight away, so the
 * brand mark is never late. Right after load (not after the first tap), the WebGL field starts,
 * its nodes fly in and land on the static mark, and only then does the static mark fade out.
 * Without WebGL2, with reduced motion or with Save-Data, the static mark simply stays.
 */
export function HeroField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const hero = canvas?.closest('section');
    if (!canvas || !hero || !motionAllowed()) return;

    let handle: { destroy: () => void } | null = null;
    let cancelled = false;
    const off = () => hero.classList.remove('field-on', 'field-formed');

    afterLoad()
      .then(() => import('@/lib/motion/field'))
      .then(({ startField }) => {
        if (cancelled || !motionAllowed()) return;
        handle = startField(
          canvas,
          hero,
          hero.querySelector<HTMLElement>('[data-field-anchor]'),
          () => hero.classList.add('field-on'),
          off,
          () => hero.classList.add('field-formed'),
        );
      })
      .catch((err: unknown) => {
        console.warn('[hero-field]', err);
        off();
      });

    return () => {
      cancelled = true;
      handle?.destroy();
      off();
    };
  }, []);

  return <canvas ref={ref} className="hero-field" aria-hidden="true" />;
}
