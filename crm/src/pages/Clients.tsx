import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { db } from '../lib/supabase';
import { must, useLoad } from '../lib/useLoad';
import { ago } from '../lib/format';
import type { Client } from '../lib/types';
import { Btn, Empty, ErrorNote, Field, Loading, Page, Row, Sheet, formData, run } from '../ui';

export default function Clients() {
  const [q, setQ] = useState('');
  const [query, setQuery] = useState('');
  const [adding, setAdding] = useState(false);
  useEffect(() => { const h = setTimeout(() => setQuery(q.trim()), 300); return () => clearTimeout(h); }, [q]);

  const { data, loading, error, reload } = useLoad(async () => {
    let r = db.from('clients').select('*').order('created_at', { ascending: false }).limit(500);
    if (query) {
      const s = query.replace(/[%,()]/g, ' ');
      r = r.or(`name.ilike.%${s}%,company.ilike.%${s}%,phone.ilike.%${s}%,email.ilike.%${s}%`);
    }
    return must(await r) as Client[];
  }, [query]);

  return (
    <Page title="Clients" actions={<Btn kind="primary" onClick={() => setAdding(true)}>+ New client</Btn>}>
      <div className="toolbar">
        <input className="search" type="search" placeholder="Search clients…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {loading && !data ? <Loading /> : error ? <ErrorNote msg={error} retry={reload} /> : (
        <div className="list">
          {data?.length === 0 && <Empty title={query ? 'No matches' : 'No clients yet'}>Convert a won lead, or add one here.</Empty>}
          {data?.map((c) => (
            <Row key={c.id} to={`/clients/${c.id}`} title={<>{c.name}{c.company && <span className="muted"> · {c.company}</span>}</>}
              sub={[c.phone, c.email].filter(Boolean).join(' · ')} right={<small className="muted">{ago(c.created_at)}</small>} />
          ))}
        </div>
      )}
      <ClientForm open={adding} onClose={() => setAdding(false)} />
    </Page>
  );
}

export function ClientFields({ c }: { c?: Partial<Client> }) {
  return (
    <>
      <Field label="Name"><input name="name" defaultValue={c?.name ?? ''} required maxLength={160} /></Field>
      <Field label="Business"><input name="company" defaultValue={c?.company ?? ''} /></Field>
      <Field label="Phone / WhatsApp"><input name="phone" type="tel" defaultValue={c?.phone ?? ''} /></Field>
      <Field label="Email"><input name="email" type="email" defaultValue={c?.email ?? ''} /></Field>
      <Field label="Address" wide><textarea name="address" rows={2} defaultValue={c?.address ?? ''} /></Field>
      <Field label="GSTIN (optional)"><input name="gstin" defaultValue={c?.gstin ?? ''} maxLength={15} /></Field>
      <Field label="Notes" wide><textarea name="notes" rows={3} defaultValue={c?.notes ?? ''} /></Field>
    </>
  );
}

function ClientForm(p: { open: boolean; onClose: () => void }) {
  const nav = useNavigate();
  const [busy, setBusy] = useState(false);
  return (
    <Sheet open={p.open} onClose={p.onClose} title="New client">
      <form className="form" onSubmit={async (e) => {
        const f = formData(e);
        setBusy(true);
        const row = await run(async () => must(await db.from('clients').insert(f as never).select('id').single()) as { id: string }, 'Client added');
        setBusy(false);
        if (row) { p.onClose(); nav(`/clients/${row.id}`); }
      }}>
        <ClientFields />
        <div className="form-actions"><Btn type="button" onClick={p.onClose}>Cancel</Btn><Btn kind="primary" busy={busy}>Add client</Btn></div>
      </form>
    </Sheet>
  );
}
