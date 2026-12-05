import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { db } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import { must, useLoad } from '../lib/useLoad';
import { addDays, date, itemsTotal, label, money, today, waLink } from '../lib/format';
import type { Client, Doc, Item, Payment, PayMethod } from '../lib/types';
import { Badge, Btn, Card, Empty, ErrorNote, Field, LinkBtn, Loading, Page, Row, Sheet, Timeline, formData, logStatus, run, toast } from '../ui';

type Kind = 'quote' | 'invoice';
const blank: Item = { desc: '', qty: 1, rate: 0 };

export default function DocEditor({ kind }: { kind: Kind }) {
  const { id = 'new' } = useParams();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const { member } = useAuth();
  const isNew = id === 'new';
  const table = kind === 'quote' ? 'quotes' : 'invoices';
  const Name = kind === 'quote' ? 'Quote' : 'Invoice';

  const { data, loading, error, reload } = useLoad(async () => {
    const [clients, existing, from, lead] = await Promise.all([
      db.from('clients').select('id,name,phone,email').order('name').limit(1000),
      isNew ? Promise.resolve({ data: null, error: null }) : db.from(table).select('*').eq('id', id).single(),
      isNew && params.get('from') ? db.from('quotes').select('*').eq('id', params.get('from')!).single() : Promise.resolve({ data: null, error: null }),
      params.get('lead') ? db.from('leads').select('id,name,phone,service').eq('id', params.get('lead')!).single() : Promise.resolve({ data: null, error: null }),
    ]);
    let doc = must(existing) as Doc | null;
    if (!doc) {
      const q = must(from) as Doc | null;
      const l = must(lead) as { name: string; service: string | null } | null;
      doc = {
        id: '', number: '', status: 'draft', issue_date: today(), total_inr: 0, created_at: '',
        client_id: q?.client_id ?? params.get('client'), discount_inr: q?.discount_inr ?? 0,
        items: q?.items?.length ? q.items : [{ ...blank, desc: l?.service ? `${l.service} — design & development` : '' }],
        notes: q?.notes ?? null,
        ...(kind === 'quote'
          ? { lead_id: params.get('lead'), valid_until: addDays(15) }
          : { project_id: params.get('project'), quote_id: q?.id ?? null, due_date: addDays(7) }),
      };
    }
    return { clients: must(clients) as Pick<Client, 'id' | 'name' | 'phone' | 'email'>[], doc, leadName: (must(lead) as { name: string } | null)?.name };
  }, [id, kind]);

  const [doc, setDoc] = useState<Doc | null>(null);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (data) { setDoc(data.doc); setDirty(false); } }, [data]);

  if (loading && !doc) return <Loading />;
  if (error || !data || !doc) return <ErrorNote msg={error ?? `${Name} not found`} retry={reload} />;

  const up = (p: Partial<Doc>) => { setDoc({ ...doc, ...p }); setDirty(true); };
  const setItem = (i: number, p: Partial<Item>) => up({ items: doc.items.map((it, j) => (j === i ? { ...it, ...p } : it)) });
  const sub = itemsTotal(doc.items);
  const total = Math.max(sub - Number(doc.discount_inr || 0), 0);
  const client = data.clients.find((c) => c.id === doc.client_id);
  const locked = doc.status === 'paid' || doc.status === 'void';

  const save = async (status?: string) => {
    const items = doc.items.filter((i) => i.desc.trim() || Number(i.rate)).map((i) => ({ desc: i.desc.trim(), qty: Number(i.qty) || 0, rate: Number(i.rate) || 0 }));
    if (!items.length) { toast('Add at least one item', true); return; }
    if (kind === 'invoice' && !doc.client_id) { toast('Choose a client', true); return; }
    if (kind === 'quote' && !doc.client_id && !doc.lead_id) { toast('Choose a client', true); return; }
    setBusy(true);
    const payload: Record<string, unknown> = {
      client_id: doc.client_id || null, status: status ?? doc.status, issue_date: doc.issue_date, items,
      discount_inr: Number(doc.discount_inr) || 0, notes: doc.notes || null,
      ...(kind === 'quote'
        ? { lead_id: doc.lead_id ?? null, valid_until: doc.valid_until || null }
        : { project_id: doc.project_id ?? null, quote_id: doc.quote_id ?? null, due_date: doc.due_date || null }),
    };
    const saved = await run(async () => {
      if (isNew) {
        const number = must(await db.rpc('next_doc_number', { kind })) as string;
        const row = must(await db.from(table).insert({ ...payload, number }).select('id').single()) as { id: string };
        await logStatus(kind, row.id, `${Name} ${number} created`, member?.id);
        return row.id;
      }
      must(await db.from(table).update(payload).eq('id', id));
      if (status && status !== doc.status) await logStatus(kind, id, `Marked ${status}`, member?.id);
      return id;
    }, status ? `Marked ${status}` : 'Saved');
    setBusy(false);
    if (saved) {
      if (isNew) nav(`/${table}/${saved}`, { replace: true });
      else reload();
    }
  };

  const share = () => {
    const msg = `Hi ${client?.name.split(' ')[0] ?? ''}, please find ${kind === 'quote' ? 'our quotation' : 'the invoice'} ${doc.number} for ${money(total)}${kind === 'invoice' && doc.due_date ? `, due on ${date(doc.due_date)}` : ''}. — CodeMindset`;
    window.open(waLink(client?.phone, msg), '_blank', 'noopener');
  };

  return (
    <Page title={isNew ? `New ${kind}` : doc.number} back="/money"
      sub={!isNew && <><Badge s={doc.status} /> {client ? <Link to={`/clients/${client.id}`}>{client.name}</Link> : data.leadName}</>}
      actions={!isNew && <>
        <LinkBtn to={`/print/${kind}/${id}`}>PDF / Print</LinkBtn>
        {client?.phone && <Btn onClick={share}>WhatsApp</Btn>}
        {kind === 'quote' && doc.client_id && <LinkBtn to={`/invoices/new?from=${id}`}>Make invoice</LinkBtn>}
      </>}>
      <div className="grid-2 wide-left">
        <div className="stack">
          <Card title="Details">
            <div className="form">
              <Field label="Client">
                <select value={doc.client_id ?? ''} onChange={(e) => up({ client_id: e.target.value || null })} disabled={locked}>
                  <option value="">{data.leadName ? `Lead: ${data.leadName} (no client yet)` : 'Choose…'}</option>
                  {data.clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </Field>
              <Field label="Date"><input type="date" value={doc.issue_date} onChange={(e) => up({ issue_date: e.target.value })} disabled={locked} /></Field>
              {kind === 'quote'
                ? <Field label="Valid until"><input type="date" value={doc.valid_until ?? ''} onChange={(e) => up({ valid_until: e.target.value || null })} /></Field>
                : <Field label="Payment due"><input type="date" value={doc.due_date ?? ''} onChange={(e) => up({ due_date: e.target.value || null })} disabled={locked} /></Field>}
            </div>
          </Card>

          <Card title="Items">
            <div className="items">
              <div className="items-head"><span>Description</span><span>Qty</span><span>Rate (₹)</span><span>Amount</span><span /></div>
              {doc.items.map((it, i) => (
                <div className="items-row" key={i}>
                  <textarea rows={2} value={it.desc} placeholder="e.g. 5-page business website" onChange={(e) => setItem(i, { desc: e.target.value })} disabled={locked} aria-label="Description" />
                  <input type="number" min="0" step="any" value={it.qty} onChange={(e) => setItem(i, { qty: e.target.value as unknown as number })} disabled={locked} aria-label="Quantity" />
                  <input type="number" min="0" step="any" value={it.rate} onChange={(e) => setItem(i, { rate: e.target.value as unknown as number })} disabled={locked} aria-label="Rate" />
                  <span className="amt">{money((Number(it.qty) || 0) * (Number(it.rate) || 0))}</span>
                  <button className="icon-btn" aria-label="Remove item" disabled={locked || doc.items.length === 1} onClick={() => up({ items: doc.items.filter((_, j) => j !== i) })}>✕</button>
                </div>
              ))}
              {!locked && <button className="link add-item" onClick={() => up({ items: [...doc.items, { ...blank }] })}>+ Add item</button>}
            </div>
            <div className="totals">
              <div><span>Subtotal</span><span>{money(sub)}</span></div>
              <div><span>Discount</span><input type="number" min="0" step="any" value={doc.discount_inr} onChange={(e) => up({ discount_inr: e.target.value as unknown as number })} disabled={locked} aria-label="Discount" /></div>
              <div className="grand"><span>Total</span><span>{money(total)}</span></div>
            </div>
          </Card>

          <Card title="Notes for the client">
            <textarea rows={3} value={doc.notes ?? ''} onChange={(e) => up({ notes: e.target.value })} placeholder={kind === 'quote' ? 'Scope, what’s included, timeline…' : 'Anything the client should know'} />
          </Card>

          <div className="btn-row sticky-actions">
            {!isNew && doc.status === 'draft' && (
              <Btn kind="danger" onClick={async () => {
                if (!confirm(`Delete this draft ${kind}?`)) return;
                if (await run(async () => must(await db.from(table).delete().eq('id', id)), 'Deleted')) nav('/money');
              }}>Delete draft</Btn>
            )}
            <span className="spacer" />
            {dirty && !isNew && <span className="muted small">Unsaved changes</span>}
            <Btn busy={busy} onClick={() => save()} kind={doc.status === 'draft' ? 'ghost' : 'primary'}>Save</Btn>
            {doc.status === 'draft' && <Btn kind="primary" busy={busy} onClick={() => save('sent')}>Save & mark sent</Btn>}
          </div>
        </div>

        {!isNew && (
          <div className="stack">
            <Card title="Status">
              <div className="chips">
                {(kind === 'quote' ? ['draft', 'sent', 'accepted', 'declined'] : ['draft', 'sent', 'void']).map((s) => (
                  <button key={s} className={`chip${doc.status === s ? ' on' : ''}`} disabled={doc.status === s} onClick={() => save(s)}>{label(s)}</button>
                ))}
                {kind === 'invoice' && doc.status === 'paid' && <span className="chip on">Paid</span>}
              </div>
              <p className="muted small">{kind === 'invoice' ? 'Becomes “paid” automatically when payments cover the total.' : 'Clients with portal access can accept or decline a sent quote.'}</p>
            </Card>
            {kind === 'invoice' && <Payments invoiceId={id} total={Number(data.doc.total_inr)} onChange={reload} />}
            <Timeline entity={kind} id={id} />
          </div>
        )}
      </div>
    </Page>
  );
}

function Payments({ invoiceId, total, onChange }: { invoiceId: string; total: number; onChange: () => void }) {
  const { data, reload } = useLoad(async () => must(await db.from('payments').select('*').eq('invoice_id', invoiceId).order('paid_on')) as Payment[], [invoiceId]);
  const [open, setOpen] = useState(false);
  const paid = (data ?? []).reduce((s, p) => s + Number(p.amount_inr), 0);
  const left = Math.max(total - paid, 0);
  const refresh = () => { reload(); onChange(); };
  return (
    <Card title="Payments" actions={left > 0 && <Btn small kind="primary" onClick={() => setOpen(true)}>+ Payment</Btn>}>
      {data?.length === 0 && <Empty title="No payments yet" />}
      {data?.map((p) => (
        <Row key={p.id} title={money(p.amount_inr)} sub={`${date(p.paid_on)} · ${p.method.toUpperCase()}${p.reference ? ` · ${p.reference}` : ''}`}
          right={<button className="icon-btn" aria-label="Remove payment" onClick={async () => {
            if (confirm('Remove this payment?') && await run(async () => must(await db.from('payments').delete().eq('id', p.id)), 'Payment removed')) refresh();
          }}>✕</button>} />
      ))}
      <div className="totals compact">
        <div><span>Paid</span><span>{money(paid)}</span></div>
        <div className="grand"><span>Balance</span><span className={left > 0 ? 'late' : ''}>{money(left)}</span></div>
      </div>
      <Sheet open={open} onClose={() => setOpen(false)} title="Record payment">
        <form className="form" onSubmit={async (e) => {
          const f = formData(e);
          const ok = await run(async () => must(await db.from('payments').insert({
            invoice_id: invoiceId, amount_inr: Number(f.amount_inr), paid_on: f.paid_on, method: (f.method ?? 'upi') as PayMethod, reference: f.reference,
          })), 'Payment recorded');
          if (ok) { setOpen(false); refresh(); }
        }}>
          <Field label="Amount (₹)"><input name="amount_inr" type="number" min="1" step="any" defaultValue={left} required autoFocus /></Field>
          <Field label="Date"><input name="paid_on" type="date" defaultValue={today()} required /></Field>
          <Field label="Method">
            <select name="method" defaultValue="upi">{['upi', 'bank', 'cash', 'card', 'other'].map((m) => <option key={m} value={m}>{m.toUpperCase()}</option>)}</select>
          </Field>
          <Field label="Reference (UTR / note)"><input name="reference" /></Field>
          <div className="form-actions"><Btn type="button" onClick={() => setOpen(false)}>Cancel</Btn><Btn kind="primary">Save</Btn></div>
        </form>
      </Sheet>
    </Card>
  );
}
