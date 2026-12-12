'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { INTENTS, type Intent, readIntent } from '@/content/pricing-hub';
import { openLumi } from '@/lib/lumi/client';

/**
 * "What are you looking for?": six big tiles, one tap to the right price. A returning visitor also
 * sees a one-tap way back to the calculator they used last.
 */
export function PricingHub() {
  const [last, setLast] = useState<Intent | null>(null);
  useEffect(() => {
    const id = readIntent();
    const t = setTimeout(
      () => setLast(INTENTS.find((i) => i.id === id && id !== 'website') ?? null),
      0,
    );
    return () => clearTimeout(t);
  }, []);

  return (
    <div>
      {last?.href ? (
        <Link href={last.href} className="hub-resume">
          ↻ Continue: {last.tab} <span aria-hidden="true">→</span>
        </Link>
      ) : null}
      <div className="hub" role="list" aria-label="What are you looking for?">
        {INTENTS.map((i) => {
          const inner = (
            <>
              {i.badge ? <span className="hub__badge">⭐ {i.badge}</span> : null}
              <span className="hub__icon" aria-hidden="true">
                {i.icon}
              </span>
              <span className="hub__title">{i.title}</span>
              <span className="hub__line">{i.line}</span>
              <span className="hub__go">
                {i.cta} <span aria-hidden="true">→</span>
              </span>
            </>
          );
          const cls = `hub__tile${i.badge ? ' hub__tile--top' : ''}${i.href ? '' : ' hub__tile--soft'}`;
          return (
            <div role="listitem" key={i.id}>
              {i.href ? (
                <Link href={i.href} className={cls}>
                  {inner}
                </Link>
              ) : (
                <button
                  type="button"
                  className={cls}
                  aria-haspopup="dialog"
                  onClick={(e) => openLumi(e.currentTarget)}
                >
                  {inner}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
