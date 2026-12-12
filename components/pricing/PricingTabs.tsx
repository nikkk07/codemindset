'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { INTENTS, type IntentId, rememberIntent } from '@/content/pricing-hub';

/** The slim switcher on every pricing page: one tap to another price, and it remembers the pick. */
export function PricingTabs({ current }: { current: IntentId }) {
  useEffect(() => rememberIntent(current), [current]);
  return (
    <nav className="ptabs" aria-label="Pricing">
      <div className="container">
        <ul>
          {INTENTS.filter((i) => i.href).map((i) => (
            <li key={i.id}>
              <Link
                href={i.href as string}
                aria-current={i.id === current ? 'page' : undefined}
                className={i.id === current ? 'is-on' : undefined}
              >
                <span className="ptabs__icon" aria-hidden="true">
                  {i.logos
                    ? i.logos.map((src) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img key={src} src={src} alt="" width={18} height={18} />
                      ))
                    : i.icon}
                </span>{' '}
                {i.tab}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
