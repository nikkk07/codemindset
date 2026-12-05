import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { db } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import { must, useLoad } from '../lib/useLoad';
import { addDays, ago, date, money, today, label } from '../lib/format';
import { LEAD_SOURCES, SERVICES, type Lead, type LeadStage } from '../lib/types';
import { Badge, Btn, Empty, ErrorNote, Field, Loading, Page, Row, Segmented, Sheet, formData, run } from '../ui';

type Tab = 'open' | LeadStage | 'all';
const OPEN = ['new', 'contacted', 'quote_sent'];

export default function Leads() {
  const [params, setParams] = useSearchParams();
  const tab = (params.get('tab') as Tab) ?? 'open';
  const [q, setQ] = useState(params.get('q') ?? '');
  const [query, setQuery] = useState(q);
  const [adding, setAdding] = useState(false);
  const t = today();

  useEffect(() => { const h = setTimeout(() => setQuery(q.trim()), 300); return () => clearTimeout(h); }, [q]);

  const { data, loading, error, reload } = useLoad(async () => {
    let r = db.from('leads').select('*').order('created_at', { ascending: false }).limit(300);
    if (tab === 'open') r = r.in('stage', OPEN);
    else if (tab !== 'all') r = r.eq('stage', tab);
    if (query) {
      const s = query.replace(/[%,()]/g, ' ');
      r = r.or(`name.ilike.%${s}%,phone.ilike.%${s}%,email.ilike.%${s}%,company.ilike.%${s}%`);
    }
    return must(await r) as Lead[];
  }, [tab, query]);

  const setTab = (v: Tab) => setParams((p) => { p.set('tab', v); return p; }, { replace: true });

  return (
    <Page title="Leads" actions={<Btn kind="primary" onClick={() => setAdding(true)}>+ New lead</Btn>}>
      <div className="toolbar">
        <Segmented<Tab> value={tab} onChange={setTab} options={[
          { id: 'open', label: 'Open' }, { id: 'new', label: 'New' }, { id: 'contacted', label: 'Contacted' },
          { id: 'quote_sent', label: 'Quote sent' }, { id: 'won', label: 'Won' }, { id: 'lost', label: 'Lost' }, { id: 'all', label: 'All' },
        ]} />
        <input className="search" type="search" placeholder="Search name, phone, email…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {loading && !data ? <Loading /> : error ? <ErrorNote msg={error} retry={reload} /> : (
        <div className="list">
          {data?.length === 0 && <Empty title={query ? 'No matches' : 'No leads here yet'}>Website enquiries arrive here automatically.</Empty>}
          {data?.map((l) => {
            const late = l.next_follow_up && l.next_follow_up < t && OPEN.includes(l.stage);
            return (
              <Row key={l.id} to={`/leads/${l.id}`}
                title={<>{l.name}{l.company && <span className="muted"> · {l.company}</span>}</>}
                sub={[l.service, label(l.source), ago(l.created_at), l.value_inr ? money(l.value_inr) : null].filter(Boolean).join(' · ')}
                right={<>
                  {l.next_follow_up && OPEN.includes(l.stage) && <small className={late ? 'late' : 'muted'}>{l.next_follow_up === t ? 'Today' : date(l.next_follow_up)}</small>}
                  <Badge s={l.stage} />
                </>} />
            );
          })}
        </div>
      )}
      <LeadForm open={adding} onClose={() => setAdding(false)} onSaved={reload} />
    </Page>
  );
}

export function LeadForm(p: { open: boolean; onClose: () => void; onSaved?: () => void }) {
  const nav = useNavigate();
  const { member } = useAuth();
  const [busy, setBusy] = useState(false);
  return (
    <Sheet open={p.open} onClose={p.onClose} title="New lead">
      <form className="form" onSubmit={async (e) => {
        const f = formData(e);
        if (!f.phone && !f.email) { alert('Add a phone number or an email.'); return; }
        setBusy(true);
        const row = await run(async () => must(await db.from('leads').insert({
          name: f.name, phone: f.phone, email: f.email, company: f.company, service: f.service,
          source: f.source ?? 'other', message: f.message, value_inr: f.value_inr ? Number(f.value_inr) : null,
          next_follow_up: f.next_follow_up, owner_id: member?.id,
        }).select('id').single()) as { id: string }, 'Lead added');
        setBusy(false);
        if (row) { p.onClose(); p.onSaved?.(); nav(`/leads/${row.id}`); }
      }}>
        <Field label="Name"><input name="name" required maxLength={160} autoFocus /></Field>
        <Field label="Phone / WhatsApp"><input name="phone" type="tel" inputMode="tel" /></Field>
        <Field label="Email"><input name="email" type="email" /></Field>
        <Field label="Business"><input name="company" /></Field>
        <Field label="Needs">
          <select name="service" defaultValue="">{['', ...SERVICES].map((s) => <option key={s} value={s}>{s || '—'}</option>)}</select>
        </Field>
        <Field label="Came from">
          <select name="source" defaultValue="whatsapp">{LEAD_SOURCES.map((s) => <option key={s} value={s}>{label(s)}</option>)}</select>
        </Field>
        <Field label="Likely value (₹)"><input name="value_inr" type="number" min="0" step="1" inputMode="numeric" /></Field>
        <Field label="Follow up on"><input name="next_follow_up" type="date" defaultValue={addDays(1)} /></Field>
        <Field label="What they need" wide><textarea name="message" rows={3} maxLength={4000} /></Field>
        <div className="form-actions"><Btn type="button" onClick={p.onClose}>Cancel</Btn><Btn kind="primary" busy={busy}>Add lead</Btn></div>
      </form>
    </Sheet>
  );
}
