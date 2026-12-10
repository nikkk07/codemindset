'use client';

import { useEffect, useState } from 'react';

/** Measured in the visitor's own browser: how fast this page loaded for them. */
export function SpeedProof() {
  const [s, setS] = useState<string | null>(null);
  useEffect(() => {
    const read = () => {
      const nav = performance.getEntriesByType('navigation')[0] as
        PerformanceNavigationTiming | undefined;
      const ms = nav?.domContentLoadedEventEnd || nav?.responseEnd;
      if (ms && ms > 0) setS((ms / 1000).toFixed(1));
    };
    if (document.readyState === 'complete') read();
    else window.addEventListener('load', read, { once: true });
  }, []);
  return (
    <div className="proof__item">
      <b>{s ? `${s}s` : '⚡'}</b>
      <span>
        This page loaded for you{s ? '' : ' in a blink'}. Your website gets the same build.
      </span>
    </div>
  );
}
