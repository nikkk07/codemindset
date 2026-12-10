'use client';

import { useEffect, useRef } from 'react';

/**
 * An Apple-style number picker: a row of numbers that snaps to the centre, with − and + buttons
 * and arrow keys. The big number above always shows the current choice.
 */
export function NumberWheel({
  values,
  value,
  unit,
  suggested,
  suggestedLabel,
  onChange,
}: {
  values: number[];
  value: number;
  unit: string;
  suggested?: number;
  suggestedLabel: string;
  onChange: (n: number) => void;
}) {
  const row = useRef<HTMLDivElement>(null);
  const settle = useRef<ReturnType<typeof setTimeout> | null>(null);
  const programmatic = useRef(false);
  const index = Math.max(
    0,
    values.reduce(
      (best, v, i) => (Math.abs(v - value) < Math.abs(values[best]! - value) ? i : best),
      0,
    ),
  );

  // Keep the chosen number centred.
  useEffect(() => {
    const el = row.current?.children[index] as HTMLElement | undefined;
    if (!el || !row.current) return;
    programmatic.current = true;
    row.current.scrollTo({
      left: el.offsetLeft - row.current.clientWidth / 2 + el.clientWidth / 2,
      behavior: 'smooth',
    });
    const t = setTimeout(() => (programmatic.current = false), 400);
    return () => clearTimeout(t);
  }, [index]);

  function onScroll() {
    if (programmatic.current || !row.current) return;
    if (settle.current) clearTimeout(settle.current);
    settle.current = setTimeout(() => {
      const r = row.current;
      if (!r) return;
      const mid = r.scrollLeft + r.clientWidth / 2;
      let best = 0;
      let dist = Infinity;
      Array.from(r.children).forEach((c, i) => {
        const el = c as HTMLElement;
        const d = Math.abs(el.offsetLeft + el.clientWidth / 2 - mid);
        if (d < dist) {
          dist = d;
          best = i;
        }
      });
      if (values[best] !== value) onChange(values[best]!);
    }, 90);
  }

  const step = (d: number) =>
    onChange(values[Math.min(values.length - 1, Math.max(0, index + d))]!);

  return (
    <div className="wheel">
      <div className="wheel__value" aria-live="polite">
        <b>{values[index]}</b> {unit}
        {suggested && suggested === values[index] ? (
          <span className="wheel__badge">{suggestedLabel}</span>
        ) : null}
      </div>
      <div className="wheel__track">
        <button type="button" className="wheel__btn" onClick={() => step(-1)} aria-label="Fewer">
          −
        </button>
        <div
          className="wheel__row"
          ref={row}
          onScroll={onScroll}
          role="listbox"
          tabIndex={0}
          aria-label={unit}
          aria-activedescendant={`wheel-${values[index]}`}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') step(1);
            if (e.key === 'ArrowLeft') step(-1);
          }}
        >
          {values.map((v, i) => (
            <button
              type="button"
              key={v}
              id={`wheel-${v}`}
              role="option"
              aria-selected={i === index}
              className={`wheel__item${i === index ? ' is-on' : ''}${Math.abs(i - index) === 1 ? ' is-near' : ''}`}
              onClick={() => onChange(v)}
              tabIndex={-1}
            >
              {v}
            </button>
          ))}
        </div>
        <button type="button" className="wheel__btn" onClick={() => step(1)} aria-label="More">
          +
        </button>
      </div>
    </div>
  );
}
