'use client';

import { useEffect, useRef } from 'react';

/**
 * A footer column that folds into a tap-to-open section on phones, so the footer stays short.
 * It starts open (desktop, no JavaScript and search engines see every link) and closes on phones.
 */
export function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 699px)');
    const sync = () => {
      if (ref.current) ref.current.open = !mq.matches;
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);
  return (
    <details className="footer__col footer__fold" open ref={ref}>
      <summary>
        <h2>{title}</h2>
      </summary>
      <div className="footer__links">{children}</div>
    </details>
  );
}
