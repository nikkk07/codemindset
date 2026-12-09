'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

export interface FlipCardProps {
  href: string;
  name: string;
  meta: string;
  headline: string;
  before: string;
  after: { value: string; label: string }[];
  built: string[];
  confidential: boolean;
  visual: React.ReactNode;
  detailed?: boolean;
}

/**
 * A case story that flips on tap: the front shows what it is, the back shows Before (the problem)
 * and After (what was built and the measured results), with the link to the full story.
 * Front and back share one grid cell, so the card never changes height. Motion-sensitive visitors
 * get a crossfade instead of the 3D turn.
 */
export function FlipCard(p: FlipCardProps) {
  const [flipped, setFlipped] = useState(false);
  const front = useRef<HTMLButtonElement>(null);
  const more = useRef<HTMLAnchorElement>(null);
  const touched = useRef(false);
  // Keyboard and screen-reader users land on the side that just turned to face them.
  useEffect(() => {
    if (!touched.current) return;
    (flipped ? more : front).current?.focus({ preventScroll: true });
  }, [flipped]);
  const turn = (v: boolean) => {
    touched.current = true;
    setFlipped(v);
  };
  return (
    <div className="flip" data-flipped={flipped || undefined}>
      <div className="flip__inner">
        <div className="flip__face flip__front" aria-hidden={flipped}>
          <button
            type="button"
            className="flip__hit"
            aria-label={`${p.name}: show before and after`}
            aria-pressed={flipped}
            tabIndex={flipped ? -1 : 0}
            ref={front}
            onClick={() => turn(true)}
          />
          <div className="case-card__visual">
            {p.visual}
            {p.confidential ? <span className="case-card__lock">Name withheld</span> : null}
          </div>
          <div className="case-card__body">
            <p className="proj__meta">{p.meta}</p>
            <h3>{p.name}</h3>
            <p className="case-card__headline">{p.headline}</p>
            {p.detailed && p.after[0] ? (
              <p className="case-card__metric">
                <b>{p.after[0].value}</b> {p.after[0].label}
              </p>
            ) : null}
            <span className="flip__hint" aria-hidden="true">
              <i>↻</i> Tap for before &amp; after
            </span>
          </div>
        </div>

        <div className="flip__face flip__back" aria-hidden={!flipped}>
          <div className="flip__half flip__half--before">
            <p className="flip__tag">Before</p>
            <p className="flip__text">{p.before}</p>
          </div>
          <div className="flip__half flip__half--after">
            <p className="flip__tag flip__tag--after">After</p>
            {p.after.length ? (
              <ul className="flip__stats">
                {p.after.slice(0, 2).map((m) => (
                  <li key={m.label}>
                    <b>{m.value}</b>
                    <span>{m.label}</span>
                  </li>
                ))}
              </ul>
            ) : null}
            {p.built.length ? (
              <p className="flip__text flip__text--small">{p.built.slice(0, 2).join(' · ')}</p>
            ) : null}
          </div>
          <div className="flip__actions">
            <Link href={p.href} ref={more} className="flip__more" tabIndex={flipped ? 0 : -1}>
              Read the full story <span aria-hidden="true">›</span>
            </Link>
            <button
              type="button"
              className="flip__back-btn"
              aria-label={`${p.name}: show the front again`}
              tabIndex={flipped ? 0 : -1}
              onClick={() => turn(false)}
            >
              ↺
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
