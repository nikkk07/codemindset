import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { db } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import { must, useLoad } from '../lib/useLoad';
import { addDays, date, label, phoneDigits, waLink, ago } from '../lib/format';
import { LEAD_SOURCES, LEAD_STAGES, SERVICES, type Lead, type LeadStage } from '../lib/types';
import { Badge, Btn, Card, ErrorNote, Field, LinkBtn, Loading, Page, Timeline, formData, logStatus, run } from '../ui';

export default function LeadDetail() {
  const { id = '' } = useParams();
  const nav = useNavigate();
  const { member } = useAuth();
  const { data: lead, loading, error, reload, setData } = useLoad(
    async () => must(await db.from('leads').select('*').eq('id', id).single()) as Lead, [id]);
  const [busy, setBusy] = useState(false);
  const [lostReason, setLostReason] = useState<string | null>(null);

  if (loading && !lead) return <Loading />;
  if (error || !lead) return <ErrorNote msg={error ?? 'Lead not found'} retry={reload} />;

  const patch = async (p: Partial<Lead>, ok = 'Saved') => {
    const prev = lead;
    setData({ ...lead, ...p });
    const r = await run(async () => must(await db.from('leads').update(p).eq('id', id).select('*').single()) as Lead, ok);
    if (r) setData(r); else setData(prev);
    return r;
  };

  const setStage = async (s: LeadStage, reason?: string) => {
    if (s === 'lost' && reason == null) { setLostReason(''); return; }
    const p: Partial<Lead> = { stage: s, lost_reason: s === 'lost' ? reason || null : null };
    if (s === 'won' || s === 'lost') p.next_follow_up = null;
    if (await patch(p, `Moved to ${LEAD_STAGES.find((x) => x.id === s)?.label}`)) {
      await logStatus('lead', id, `Stage → ${LEAD_STAGES.find((x) => x.id === s)?.label}${reason ? ` (${reason})` : ''}`, member?.id);
      setLostReason(null);
    }
  };

  const convert = async () => {
    setBusy(true);
    const c = await run(async () => {
      const client = must(await db.from('clients').insert({
        name: lead.name, company: lead.company, phone: lead.phone, email: lead.email,
        notes: lead.message ? `From enquiry: ${lead.message}` : null,
      }).select('id').single()) as { id: string };
      must(await db.from('leads').update({ client_id: client.id, stage: 'won', next_follow_up: null }).eq('id', id));
      await logStatus('lead', id, 'Converted to client', member?.id);
      await logStatus('client', client.id, `Created from lead “${lead.name}”`, member?.id);
      return client;
    }, 'Client created');
    setBusy(false);
    if (c) nav(`/clients/${c.id}`);
  };

  const hi = `Hi ${lead.name.split(' ')[0]}, this is CodeMindset regarding your ${lead.service ? lead.service.toLowerCase() + ' ' : ''}enquiry.`;

  return (
    <Page title={lead.name} back="/leads"
      sub={<><Badge s={lead.stage} /> {label(lead.source)} · {ago(lead.created_at)}{lead.page && <> · from {lead.page}</>}</>}
      actions={<>
        {lead.phone && <a className="btn btn-ghost" href={`tel:+${phoneDigits(lead.phone)}`}>Call</a>}
        {lead.phone && <a className="btn btn-ghost" href={waLink(lead.phone, hi)} target="_blank" rel="noopener">WhatsApp</a>}
        {lead.email && <a className="btn btn-ghost" href={`mailto:${lead.email}`}>Email</a>}
      </>}>
      <div className="grid-2">
        <div className="stack">
          <Card title="Stage">
            <div className="chips">
              {LEAD_STAGES.map((s) => (
                <button key={s.id} className={`chip${lead.stage === s.id ? ' on' : ''}`} onClick={() => lead.stage !== s.id && setStage(s.id)}>{s.label}</button>
              ))}
            </div>
            {lostReason != null && (
              <form className="inline-form" onSubmit={(e) => { e.preventDefault(); void setStage('lost', lostReason); }}>
                <input autoFocus placeholder="Why lost? (optional) e.g. budget, went elsewhere" value={lostReason} onChange={(e) => setLostReason(e.target.value)} />
                <Btn kind="primary">Mark lost</Btn>
                <Btn type="button" onClick={() => setLostReason(null)}>Cancel</Btn>
              </form>
            )}
            {lead.stage === 'lost' && lead.lost_reason && <p className="muted">Reason: {lead.lost_reason}</p>}
          </Card>

          {!['won', 'lost'].includes(lead.stage) && (
            <Card title="Next follow-up">
              <div className="inline-form">
                <input type="date" value={lead.next_follow_up ?? ''} onChange={(e) => patch({ next_follow_up: e.target.value || null })} aria-label="Follow-up date" />
                {!lead.next_follow_up && <span className="muted">Not set</span>}
              </div>
              <div className="chips">
                {[['Tomorrow', 1], ['In 3 days', 3], ['Next week', 7], ['In 2 weeks', 14]].map(([l, n]) => (
                  <button key={l} className="chip" onClick={() => patch({ next_follow_up: addDays(n as number) }, `Follow-up: ${date(addDays(n as number))}`)}>{l}</button>
                ))}
              </div>
            </Card>
          )}

          <Card title="Next step">
            {lead.client_id ? (
              <div className="btn-row">
                <LinkBtn to={`/clients/${lead.client_id}`}>Open client</LinkBtn>
                <LinkBtn kind="primary" to={`/quotes/new?client=${lead.client_id}&lead=${id}`}>New quote</LinkBtn>
              </div>
            ) : (
              <div className="btn-row">
                <LinkBtn to={`/quotes/new?lead=${id}`}>New quote</LinkBtn>
                <Btn kind="primary" busy={busy} onClick={convert}>Convert to client</Btn>
              </div>
            )}
          </Card>

          <Card title="Details">
            <form className="form" key={lead.id + lead.name} onSubmit={async (e) => {
              const f = formData(e);
              await patch({
                name: f.name ?? lead.name, phone: f.phone, email: f.email, company: f.company, service: f.service,
                source: (f.source ?? 'other') as Lead['source'], value_inr: f.value_inr ? Number(f.value_inr) : null, message: f.message,
              });
            }}>
              <Field label="Name"><input name="name" defaultValue={lead.name} required /></Field>
              <Field label="Phone"><input name="phone" type="tel" defaultValue={lead.phone ?? ''} /></Field>
              <Field label="Email"><input name="email" type="email" defaultValue={lead.email ?? ''} /></Field>
              <Field label="Business"><input name="company" defaultValue={lead.company ?? ''} /></Field>
              <Field label="Needs">
                <select name="service" defaultValue={lead.service ?? ''}>
                  {Array.from(new Set(['', ...SERVICES, lead.service ?? ''])).map((s) => <option key={s} value={s}>{s || '—'}</option>)}
                </select>
              </Field>
              <Field label="Came from">
                <select name="source" defaultValue={lead.source}>{LEAD_SOURCES.map((s) => <option key={s} value={s}>{label(s)}</option>)}</select>
              </Field>
              <Field label="Likely value (₹)"><input name="value_inr" type="number" min="0" defaultValue={lead.value_inr ?? ''} /></Field>
              <Field label="Message" wide><textarea name="message" rows={4} defaultValue={lead.message ?? ''} /></Field>
              <div className="form-actions">
                <Btn type="button" kind="danger" onClick={async () => {
                  if (!confirm('Delete this lead and its notes? This cannot be undone.')) return;
                  const ok = await run(async () => {
                    must(await db.from('activities').delete().eq('entity', 'lead').eq('entity_id', id));
                    must(await db.from('leads').delete().eq('id', id));
                    return true;
                  }, 'Lead deleted');
                  if (ok) nav('/leads');
                }}>Delete</Btn>
                <Btn kind="primary">Save</Btn>
              </div>
            </form>
          </Card>
        </div>
        <div className="stack">
          {lead.message && <Card title="Enquiry"><p className="pre">{lead.message}</p></Card>}
          <Timeline entity="lead" id={id} />
          {lead.client_id && <p className="muted">Linked client: <Link to={`/clients/${lead.client_id}`}>open</Link></p>}
        </div>
      </div>
    </Page>
  );
}
