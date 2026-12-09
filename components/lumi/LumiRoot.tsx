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

  // Fetch the chat window's code once the page is idle, so the first open is instant.
  useEffect(() => {
    const warm = () => {
      void import('./LumiPanel');
    };
    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number };
    const id = w.requestIdleCallback ? w.requestIdleCallback(warm) : window.setTimeout(warm, 2500);
    return () => {
      if (!w.requestIdleCallback) clearTimeout(id);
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
