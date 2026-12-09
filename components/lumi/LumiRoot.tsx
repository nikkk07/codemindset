'use client';

import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { OPEN_LUMI, OPEN_SCHEDULER, type ScheduleDetail } from '@/lib/lumi/client';
import type { LumiData } from './LumiPanel';

// Loaded on first open only, so pages stay as light as they are today.
const LumiPanel = lazy(() => import('./LumiPanel').then((m) => ({ default: m.LumiPanel })));
const Scheduler = lazy(() => import('./Scheduler').then((m) => ({ default: m.Scheduler })));

/**
 * Lumi's button and windows, once per page. On phones the button lives in the quick-contact bar
 * (see ActionBar), so nothing floats over content; from 720px up it floats bottom-right and steps
 * up whenever the footer reaches it.
 */
export function LumiRoot({ data }: { data: LumiData }) {
  const [open, setOpen] = useState<HTMLElement | null | false>(false);
  const [sched, setSched] = useState<ScheduleDetail | null>(null);
  const fab = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onLumi = (e: Event) =>
      setOpen((e as CustomEvent<{ from?: HTMLElement | null }>).detail?.from ?? fab.current);
    const onSched = (e: Event) =>
      setSched({
        from: document.activeElement as HTMLElement | null,
        ...(e as CustomEvent<ScheduleDetail>).detail,
      });
    window.addEventListener(OPEN_LUMI, onLumi);
    window.addEventListener(OPEN_SCHEDULER, onSched);
    return () => {
      window.removeEventListener(OPEN_LUMI, onLumi);
      window.removeEventListener(OPEN_SCHEDULER, onSched);
    };
  }, []);

  // Fetch the chat window's code ahead of the first tap, without competing with page load: as soon
  // as a finger or pointer comes near a Lumi button, or a few quiet seconds after the page loaded.
  useEffect(() => {
    let done = false;
    const warm = () => {
      if (done) return;
      done = true;
      void import('./LumiPanel');
    };
    const near = (e: Event) => {
      if ((e.target as Element | null)?.closest?.('.lumi-fab, .action-bar__lumi')) warm();
    };
    const opts = { passive: true, capture: true } as const;
    window.addEventListener('pointerover', near, opts);
    window.addEventListener('touchstart', near, opts);
    window.addEventListener('focusin', near, true);
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: object) => number };
    const later = () =>
      w.requestIdleCallback ? w.requestIdleCallback(warm, { timeout: 4000 }) : warm();
    const t = window.setTimeout(later, 6000);
    return () => {
      clearTimeout(t);
      window.removeEventListener('pointerover', near, opts);
      window.removeEventListener('touchstart', near, opts);
      window.removeEventListener('focusin', near, true);
    };
  }, []);

  // Keep the floating button clear of the footer: lift it by however much the footer shows.
  useEffect(() => {
    const footer = document.querySelector('.site-footer');
    let queued = false;
    const place = () => {
      queued = false;
      const el = fab.current;
      if (!el || !footer) return;
      const overlap = Math.max(0, window.innerHeight - footer.getBoundingClientRect().top);
      el.style.setProperty('--lift', `${overlap}px`);
    };
    const onScroll = () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(place);
      }
    };
    place();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <>
      <button
        ref={fab}
        type="button"
        className="lumi-fab"
        aria-label="Ask Lumi, our AI assistant"
        aria-haspopup="dialog"
        aria-expanded={open !== false}
        data-hidden={open !== false || undefined}
        onClick={() => setOpen(fab.current)}
      >
        <span className="lumi__orb" aria-hidden="true" />
        <span className="lumi-fab__label">Ask Lumi</span>
      </button>
      <Suspense fallback={null}>
        {open !== false ? (
          <LumiPanel data={data} from={open} onClosed={() => setOpen(false)} />
        ) : null}
        {sched ? (
          <Scheduler
            services={data.services}
            service={sched.service}
            from={sched.from ?? null}
            onClosed={() => setSched(null)}
          />
        ) : null}
      </Suspense>
    </>
  );
}
