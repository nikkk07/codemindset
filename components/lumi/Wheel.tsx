'use client';

import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';

export interface WheelItem {
  key: string;
  label: string;
  disabled?: boolean;
}

const ROW = 40;
const VISIBLE = 5;

/**
 * An iOS-style picker wheel: native scrolling with snap points, items curving away on a cylinder,
 * and a settle step that springs back from any greyed-out (unavailable) value, the way the iPhone
 * date picker does. Works with touch, mouse wheel, a tap on any row, and the arrow keys.
 */
export function Wheel({
  items,
  value,
  onChange,
  label,
  width,
}: {
  items: WheelItem[];
  value: number;
  onChange: (index: number) => void;
  label: string;
  width?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const settleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const user = useRef(false);
  const frame = useRef(0);

  /** Curves the rows like a cylinder; runs once per frame while scrolling. */
  const paint = useCallback(() => {
    frame.current = 0;
    const el = box.current;
    if (!el) return;
    const top = el.scrollTop;
    // The curve goes on the inner label: snap points stay on the untransformed row boxes.
    const rows = el.querySelectorAll<HTMLElement>('[data-row] > span');
    rows.forEach((r, i) => {
      const d = Math.max(-2.6, Math.min(2.6, (i * ROW - top) / ROW));
      r.style.transform = `rotateX(${d * -16}deg) translateZ(0)`;
      r.style.opacity = String(Math.max(0.18, 1 - Math.abs(d) * 0.3));
    });
  }, []);

  const nearestEnabled = useCallback(
    (i: number) => {
      if (!items[i]?.disabled) return i;
      for (let k = 1; k < items.length; k++) {
        if (items[i + k] && !items[i + k]!.disabled) return i + k;
        if (items[i - k] && !items[i - k]!.disabled) return i - k;
      }
      return i;
    },
    [items],
  );

  // Follow the value when it changes from outside (or on first paint).
  useLayoutEffect(() => {
    const el = box.current;
    if (!el || user.current) return;
    const target = value * ROW;
    if (Math.abs(el.scrollTop - target) > 1) {
      el.scrollTo({ top: target, behavior: el.dataset.ready ? 'smooth' : 'auto' });
    }
    el.dataset.ready = '1';
    paint();
  }, [value, items.length, paint]);

  const settle = useCallback(() => {
    const el = box.current;
    if (!el) return;
    user.current = false;
    const raw = Math.max(0, Math.min(items.length - 1, Math.round(el.scrollTop / ROW)));
    const i = nearestEnabled(raw);
    if (i !== raw || Math.abs(el.scrollTop - i * ROW) > 1)
      el.scrollTo({ top: i * ROW, behavior: 'smooth' });
    if (i !== value) onChange(i);
  }, [items.length, nearestEnabled, onChange, value]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const onScroll = () => {
      if (!frame.current) frame.current = requestAnimationFrame(paint);
      if (settleTimer.current) clearTimeout(settleTimer.current);
      settleTimer.current = setTimeout(settle, 140);
    };
    const mark = () => {
      user.current = true;
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    el.addEventListener('pointerdown', mark, { passive: true });
    el.addEventListener('touchstart', mark, { passive: true });
    el.addEventListener('wheel', mark, { passive: true });
    return () => {
      el.removeEventListener('scroll', onScroll);
      el.removeEventListener('pointerdown', mark);
      el.removeEventListener('touchstart', mark);
      el.removeEventListener('wheel', mark);
      if (settleTimer.current) clearTimeout(settleTimer.current);
      if (frame.current) cancelAnimationFrame(frame.current);
    };
  }, [paint, settle]);

  const step = (dir: 1 | -1) => {
    let i = value + dir;
    while (items[i]?.disabled) i += dir;
    if (items[i]) onChange(i);
  };

  const current = items[value];
  return (
    <div
      ref={box}
      className="wheel"
      style={{ width, height: ROW * VISIBLE }}
      role="spinbutton"
      tabIndex={0}
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={items.length - 1}
      aria-valuetext={current?.label}
      onKeyDown={(e) => {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          step(1);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          step(-1);
        }
      }}
    >
      <div className="wheel__pad" aria-hidden="true" />
      {items.map((it, i) => (
        <div
          key={it.key}
          data-row
          className="wheel__row"
          data-on={i === value || undefined}
          data-off={it.disabled || undefined}
          aria-hidden="true"
          onClick={() => {
            if (it.disabled) return;
            user.current = false;
            onChange(i);
          }}
        >
          <span>{it.label}</span>
        </div>
      ))}
      <div className="wheel__pad" aria-hidden="true" />
    </div>
  );
}
