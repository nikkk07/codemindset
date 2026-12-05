const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 2 });
export const money = (n: number | null | undefined) => (n == null ? '—' : inr.format(Number(n)));

const dFmt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
export const date = (d: string | null | undefined) => (d ? dFmt.format(new Date(d.length === 10 ? d + 'T00:00:00' : d)) : '—');

/** Today as YYYY-MM-DD in the viewer's local time. */
export const today = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};
export const addDays = (n: number, from = today()) => {
  const d = new Date(from + 'T00:00:00');
  d.setDate(d.getDate() + n);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

export const ago = (iso: string) => {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 86400 * 7) return `${Math.floor(s / 86400)} d ago`;
  return date(iso);
};

/** Digits only, with India's 91 added to 10-digit numbers — for tel: and wa.me links. */
export const phoneDigits = (p: string | null | undefined) => {
  const d = (p ?? '').replace(/\D/g, '');
  return d.length === 10 ? '91' + d : d;
};
export const waLink = (p: string | null | undefined, text = '') =>
  `https://wa.me/${phoneDigits(p)}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

export const itemsTotal = (items: { qty: number; rate: number }[]) =>
  Math.round(items.reduce((s, i) => s + (Number(i.qty) || 0) * (Number(i.rate) || 0), 0) * 100) / 100;

export const label = (s: string) => s.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
