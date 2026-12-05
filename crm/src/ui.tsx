import { useEffect, useRef, useState, type ReactNode, type ButtonHTMLAttributes, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { db } from './lib/supabase';
import { useAuth } from './lib/auth';
import { must, useLoad, errText } from './lib/useLoad';
import { ago } from './lib/format';
import type { Activity, Entity } from './lib/types';

export function Page(p: { title: string; sub?: ReactNode; actions?: ReactNode; back?: string; children: ReactNode }) {
  const nav = useNavigate();
  return (
    <section className="page">
      <header className="page-head">
        <div>
          {p.back && (
            <button className="back" onClick={() => (history.length > 1 ? nav(-1) : nav(p.back!))}>
              ‹ Back
            </button>
          )}
          <h1>{p.title}</h1>
          {p.sub && <p className="muted">{p.sub}</p>}
        </div>
        {p.actions && <div className="actions">{p.actions}</div>}
      </header>
      {p.children}
    </section>
  );
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { kind?: 'primary' | 'ghost' | 'danger' | 'plain'; small?: boolean; busy?: boolean };
export function Btn({ kind = 'ghost', small, busy, className = '', children, disabled, ...rest }: BtnProps) {
  return (
    <button className={`btn btn-${kind}${small ? ' btn-sm' : ''} ${className}`} disabled={disabled || busy} {...rest}>
      {busy ? 'Saving…' : children}
    </button>
  );
}

export function LinkBtn(p: { to: string; kind?: 'primary' | 'ghost'; small?: boolean; children: ReactNode }) {
  return <Link to={p.to} className={`btn btn-${p.kind ?? 'ghost'}${p.small ? ' btn-sm' : ''}`}>{p.children}</Link>;
}

export const Field = (p: { label: string; children: ReactNode; wide?: boolean; hint?: string }) => (
  <label className={`field${p.wide ? ' wide' : ''}`}>
    <span>{p.label}</span>
    {p.children}
    {p.hint && <small className="muted">{p.hint}</small>}
  </label>
);

export const Card = (p: { title?: string; actions?: ReactNode; children: ReactNode; className?: string }) => (
  <div className={`card ${p.className ?? ''}`}>
    {(p.title || p.actions) && (
      <div className="card-head">
        {p.title && <h2>{p.title}</h2>}
        {p.actions}
      </div>
    )}
    {p.children}
  </div>
);

const TONES: Record<string, string> = {
  new: 'blue', contacted: 'amber', quote_sent: 'violet', won: 'green', lost: 'grey',
  planning: 'blue', in_progress: 'amber', review: 'violet', delivered: 'green', maintenance: 'teal', on_hold: 'grey',
  draft: 'grey', sent: 'blue', accepted: 'green', declined: 'red', paid: 'green', void: 'grey', overdue: 'red',
  admin: 'violet', staff: 'blue', client: 'teal',
};
export const Badge = ({ s, children }: { s: string; children?: ReactNode }) => (
  <span className={`badge tone-${TONES[s] ?? 'grey'}`}>{children ?? s.replace(/_/g, ' ')}</span>
);

export const Empty = (p: { title: string; children?: ReactNode }) => (
  <div className="empty">
    <p className="empty-title">{p.title}</p>
    {p.children && <div className="muted">{p.children}</div>}
  </div>
);

export const Loading = () => <div className="loading" aria-live="polite"><span /> Loading…</div>;
export const ErrorNote = ({ msg, retry }: { msg: string; retry?: () => void }) => (
  <div className="error" role="alert">
    {msg} {retry && <button className="link" onClick={retry}>Try again</button>}
  </div>
);

export function Row(p: { to?: string; title: ReactNode; sub?: ReactNode; right?: ReactNode; onClick?: () => void }) {
  const body = (
    <>
      <div className="row-main">
        <div className="row-title">{p.title}</div>
        {p.sub && <div className="row-sub">{p.sub}</div>}
      </div>
      {p.right && <div className="row-right">{p.right}</div>}
    </>
  );
  if (p.to) return <Link to={p.to} className="row">{body}</Link>;
  return <div className={`row${p.onClick ? ' clickable' : ''}`} onClick={p.onClick}>{body}</div>;
}

export function Segmented<T extends string>(p: { value: T; options: { id: T; label: string; count?: number }[]; onChange: (v: T) => void }) {
  return (
    <div className="seg" role="tablist">
      {p.options.map((o) => (
        <button key={o.id} role="tab" aria-selected={p.value === o.id} className={p.value === o.id ? 'on' : ''} onClick={() => p.onChange(o.id)}>
          {o.label}
          {o.count != null && <span className="seg-count">{o.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function Sheet(p: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (p.open && !d.open) d.showModal();
    if (!p.open && d.open) d.close();
  }, [p.open]);
  return (
    <dialog ref={ref} className="sheet" onClose={p.onClose} onClick={(e) => e.target === ref.current && p.onClose()}>
      <div className="sheet-body">
        <div className="sheet-head">
          <h2>{p.title}</h2>
          <button className="icon-btn" aria-label="Close" onClick={p.onClose}>✕</button>
        </div>
        {p.open && p.children}
      </div>
    </dialog>
  );
}

// Lightweight toast: call toast('Saved') from anywhere.
type ToastMsg = { id: number; text: string; bad?: boolean };
const listeners = new Set<(t: ToastMsg) => void>();
let seq = 0;
export const toast = (text: string, bad = false) => listeners.forEach((l) => l({ id: ++seq, text, bad }));
export function Toaster() {
  const [items, setItems] = useState<ToastMsg[]>([]);
  useEffect(() => {
    const on = (t: ToastMsg) => {
      setItems((x) => [...x, t]);
      setTimeout(() => setItems((x) => x.filter((i) => i.id !== t.id)), 3200);
    };
    listeners.add(on);
    return () => { listeners.delete(on); };
  }, []);
  return (
    <div className="toasts" aria-live="polite">
      {items.map((t) => <div key={t.id} className={`toast${t.bad ? ' bad' : ''}`}>{t.text}</div>)}
    </div>
  );
}

/** Runs a save, shows a toast, and reports errors in plain words. */
export async function run<T>(fn: () => Promise<T>, ok?: string): Promise<T | undefined> {
  try {
    const r = await fn();
    if (ok) toast(ok);
    // A save that returns nothing still counts as done, so callers can test `if (await run(...))`.
    return (r ?? true) as T;
  } catch (e) {
    toast(errText(e), true);
    return undefined;
  }
}

/** Form helper: reads named inputs into an object of trimmed strings (empty → null). */
export function formData(e: FormEvent<HTMLFormElement>) {
  e.preventDefault();
  const out: Record<string, string | null> = {};
  new FormData(e.currentTarget).forEach((v, k) => {
    const s = String(v).trim();
    out[k] = s === '' ? null : s;
  });
  return out;
}

const KINDS = [
  { id: 'note', label: 'Note' },
  { id: 'call', label: 'Call' },
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'email', label: 'Email' },
  { id: 'meeting', label: 'Meeting' },
];

/** Notes and history for one record. */
export function Timeline({ entity, id }: { entity: Entity; id: string }) {
  const { member } = useAuth();
  const { data, loading, error, reload } = useLoad(
    async () =>
      must(
        await db.from('activities').select('*').eq('entity', entity).eq('entity_id', id)
          .order('created_at', { ascending: false }).limit(100),
      ) as Activity[],
    [entity, id],
  );
  const [kind, setKind] = useState('note');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);

  const add = async (e: FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;
    setBusy(true);
    await run(async () => {
      must(await db.from('activities').insert({ entity, entity_id: id, kind, body: body.trim(), author_id: member?.id }));
      setBody('');
      reload();
    });
    setBusy(false);
  };

  return (
    <Card title="Notes & history">
      <form className="note-form" onSubmit={add}>
        <select value={kind} onChange={(e) => setKind(e.target.value)} aria-label="Type">
          {KINDS.map((k) => <option key={k.id} value={k.id}>{k.label}</option>)}
        </select>
        <input value={body} onChange={(e) => setBody(e.target.value)} placeholder="What happened? e.g. Called, will decide by Friday" maxLength={4000} />
        <Btn kind="primary" busy={busy} disabled={!body.trim()}>Add</Btn>
      </form>
      {loading && !data ? <Loading /> : error ? <ErrorNote msg={error} retry={reload} /> : (
        <ol className="timeline">
          {(data ?? []).map((a) => (
            <li key={a.id}>
              <span className={`dot k-${a.kind}`} />
              <div>
                <p>{a.body}</p>
                <small className="muted">{KINDS.find((k) => k.id === a.kind)?.label ?? 'Update'} · {ago(a.created_at)}</small>
              </div>
            </li>
          ))}
          {data?.length === 0 && <li className="muted">No notes yet.</li>}
        </ol>
      )}
    </Card>
  );
}

/** Adds a status line to a record's history (best effort). */
export async function logStatus(entity: Entity, id: string, body: string, authorId?: string) {
  await db.from('activities').insert({ entity, entity_id: id, kind: 'status', body, author_id: authorId ?? null });
}
