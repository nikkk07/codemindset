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
 * A case story that turns to show Before (the problem) and After (what was built and the measured
 * results), with the link to the full story. No button: with a mouse it turns on hover; on phones
 * and tablets (no hover) it turns by itself while it sits in the middle of the screen, and turns
 * back as it scrolls away. Keyboard users turn it by tabbing to "Read the full story".
 * Front and back share one grid cell, so the card never changes height. Motion-sensitive visitors
 * get a crossfade instead of the 3D turn.
 */
export function FlipCard(p: FlipCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const touch = window.matchMedia('(hover: none)');
    let io: IntersectionObserver | null = null;
    const start = () => {
      io?.disconnect();
      io = null;
      setInView(false);
      if (!touch.matches) return;
      // The middle band of the screen: the card turns while it crosses it.
      io = new IntersectionObserver(([e]) => setInView(!!e?.isIntersecting), {
        rootMargin: '-38% 0px -38% 0px',
      });
      io.observe(el);
    };
    start();
    touch.addEventListener('change', start);
    return () => {
      io?.disconnect();
      touch.removeEventListener('change', start);
    };
  }, []);

  return (
    <div className="flip" ref={ref} data-flipped={inView || undefined}>
      <div className="flip__inner">
        <div className="flip__face flip__front">
          {/* Pointer and touch only; keyboard users reach the story from the back face. */}
          <Link href={p.href} className="flip__hit" tabIndex={-1} aria-hidden="true" />
          <div className="case-card__visual">
            {/* From Uiverse.io by EmmaxPlay - https://uiverse.io/EmmaxPlay/itchy-bobcat-50
                MIT License, Copyright (c) EmmaxPlay */}
            <div className="uv-window">
              <div className="uv-window__tools" aria-hidden="true">
                <div className="uv-window__circle">
                  <span className="uv-window__box uv-window__box--red" />
                </div>
                <div className="uv-window__circle">
                  <span className="uv-window__box uv-window__box--yellow" />
                </div>
                <div className="uv-window__circle">
                  <span className="uv-window__box uv-window__box--green" />
                </div>
              </div>
              <div className="uv-window__content">
                {p.visual}
                {p.confidential ? <span className="case-card__lock">Name withheld</span> : null}
              </div>
            </div>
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
          </div>
        </div>

        <div className="flip__face flip__back">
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
          <Link href={p.href} className="flip__more">
            Read the full story<span className="sr-only">: {p.name}</span>{' '}
            <span aria-hidden="true">›</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
