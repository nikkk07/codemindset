/**
 * A Genie-style open and close: the window pours out of the button it came from and back into it.
 * Built from a clip-path funnel plus a gentle scale, on the compositor (transform, opacity,
 * clip-path) so it stays smooth on phones. Motion-sensitive visitors get a plain fade.
 */
const reduce = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Where the funnel narrows to, as percentages of the panel box. */
export function originOf(panel: HTMLElement, from?: HTMLElement | null): { x: number; y: number } {
  const p = panel.getBoundingClientRect();
  if (!from || !p.width || !p.height) return { x: 90, y: 100 };
  const b = from.getBoundingClientRect();
  const cx = ((b.left + b.width / 2 - p.left) / p.width) * 100;
  const cy = ((b.top + b.height / 2 - p.top) / p.height) * 100;
  return { x: Math.max(4, Math.min(96, cx)), y: Math.max(60, Math.min(110, cy)) };
}

function frames(o: { x: number; y: number }): Keyframe[] {
  const w = 6;
  const tight = `polygon(${o.x - w}% ${o.y - 6}%, ${o.x + w}% ${o.y - 6}%, ${o.x + 2}% ${o.y}%, ${o.x - 2}% ${o.y}%)`;
  const funnel = `polygon(${Math.max(0, o.x - 55)}% 34%, ${Math.min(100, o.x + 40)}% 22%, ${o.x + 10}% ${o.y}%, ${o.x - 14}% ${o.y}%)`;
  const full = 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)';
  return [
    { clipPath: tight, transform: 'scale(0.96, 0.6)', opacity: 0.2, offset: 0 },
    { clipPath: funnel, transform: 'scale(0.98, 0.9)', opacity: 1, offset: 0.55 },
    { clipPath: full, transform: 'none', opacity: 1, offset: 1 },
  ];
}

export function genieOpen(panel: HTMLElement, from?: HTMLElement | null): Animation | null {
  if (reduce())
    return panel.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: 'ease-out' });
  const o = originOf(panel, from);
  panel.style.transformOrigin = `${o.x}% ${Math.min(o.y, 100)}%`;
  return panel.animate(frames(o), { duration: 560, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
}

export function genieClose(panel: HTMLElement, from?: HTMLElement | null): Promise<void> {
  const anim = reduce()
    ? panel.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: 'ease-in' })
    : (() => {
        const o = originOf(panel, from);
        panel.style.transformOrigin = `${o.x}% ${Math.min(o.y, 100)}%`;
        return panel.animate(
          [...frames(o)].reverse().map((f, i) => ({ ...f, offset: [0, 0.45, 1][i] })),
          {
            duration: 420,
            easing: 'cubic-bezier(0.64, 0, 0.78, 0)',
            fill: 'forwards',
          },
        );
      })();
  return anim.finished.then(
    () => undefined,
    () => undefined,
  );
}
