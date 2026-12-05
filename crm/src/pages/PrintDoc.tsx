import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router';
import { db } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import { must, useLoad } from '../lib/useLoad';
import { date, money } from '../lib/format';
import type { Client, Doc, Payment, Settings } from '../lib/types';
import { Btn, ErrorNote, Loading, run } from '../ui';

export default function PrintDoc() {
  const { kind = 'invoice', id = '' } = useParams();
  const nav = useNavigate();
  const { member } = useAuth();
  const isQuote = kind === 'quote';
  const team = member?.role !== 'client';

  const { data, loading, error, reload } = useLoad(async () => {
    const [d, s, p] = await Promise.all([
      db.from(isQuote ? 'quotes' : 'invoices').select('*, clients(*)').eq('id', id).single(),
      db.from('settings').select('*').single(),
      isQuote ? Promise.resolve({ data: [], error: null }) : db.from('payments').select('*').eq('invoice_id', id),
    ]);
    const doc = must(d) as Doc & { clients: Client | null };
    let lead: { name: string; company: string | null; phone: string | null; email: string | null } | null = null;
    if (!doc.clients && doc.lead_id && team) lead = must(await db.from('leads').select('name,company,phone,email').eq('id', doc.lead_id).single());
    return { doc, settings: must(s) as Settings, payments: must(p) as Payment[], lead };
  }, [id, kind]);

  useEffect(() => {
    if (data) document.title = `${data.doc.number} — ${data.settings.company_name}`;
    return () => { document.title = 'CodeMindset CRM'; };
  }, [data]);

  if (loading && !data) return <Loading />;
  if (error || !data) return <ErrorNote msg={error ?? 'Not found'} retry={reload} />;
  const { doc, settings: s, payments } = data;
  const to = doc.clients ?? data.lead;
  const sub = doc.items.reduce((a, i) => a + Number(i.qty) * Number(i.rate), 0);
  const paid = payments.reduce((a, p) => a + Number(p.amount_inr), 0);
  const balance = Math.max(Number(doc.total_inr) - paid, 0);

  const respond = async (accept: boolean) => {
    if (!confirm(accept ? 'Accept this quotation?' : 'Decline this quotation?')) return;
    if (await run(async () => must(await db.rpc('respond_to_quote', { p_quote: id, p_accept: accept })), accept ? 'Thank you! We’ll be in touch.' : 'Noted.')) reload();
  };

  return (
    <div className="print-wrap">
      <div className="print-bar no-print">
        <Btn onClick={() => (history.length > 1 ? nav(-1) : nav('/'))}>‹ Back</Btn>
        <span className="spacer" />
        {!team && isQuote && doc.status === 'sent' && <>
          <Btn kind="danger" onClick={() => respond(false)}>Decline</Btn>
          <Btn kind="primary" onClick={() => respond(true)}>Accept quotation</Btn>
        </>}
        <Btn kind={team || !isQuote || doc.status !== 'sent' ? 'primary' : 'ghost'} onClick={() => window.print()}>Print / Save PDF</Btn>
      </div>

      <article className="paper">
        <header className="paper-head">
          <div>
            <div className="paper-brand"><span className="logo">{'</>'}</span> {s.company_name}</div>
            <p className="muted pre">{[s.address, s.phone, s.email, s.website?.replace(/^https?:\/\//, '')].filter(Boolean).join('\n')}</p>
          </div>
          <div className="paper-meta">
            <h1>{isQuote ? 'Quotation' : 'Invoice'}</h1>
            <dl>
              <dt>No.</dt><dd>{doc.number}</dd>
              <dt>Date</dt><dd>{date(doc.issue_date)}</dd>
              {isQuote && doc.valid_until && <><dt>Valid until</dt><dd>{date(doc.valid_until)}</dd></>}
              {!isQuote && doc.due_date && <><dt>Due</dt><dd>{date(doc.due_date)}</dd></>}
              <dt>Status</dt><dd className="cap">{doc.status}</dd>
            </dl>
          </div>
        </header>

        {to && (
          <section className="paper-to">
            <small className="muted">{isQuote ? 'Prepared for' : 'Bill to'}</small>
            <strong>{to.name}</strong>
            <p className="pre">{[to.company, 'address' in to ? to.address : null, to.phone, to.email, 'gstin' in to && to.gstin ? `GSTIN: ${to.gstin}` : null].filter(Boolean).join('\n')}</p>
          </section>
        )}

        <table className="paper-items">
          <thead><tr><th>#</th><th>Description</th><th className="num">Qty</th><th className="num">Rate</th><th className="num">Amount</th></tr></thead>
          <tbody>
            {doc.items.map((i, n) => (
              <tr key={n}><td>{n + 1}</td><td className="pre">{i.desc}</td><td className="num">{i.qty}</td><td className="num">{money(i.rate)}</td><td className="num">{money(Number(i.qty) * Number(i.rate))}</td></tr>
            ))}
          </tbody>
        </table>

        <div className="paper-totals">
          <div><span>Subtotal</span><span>{money(sub)}</span></div>
          {Number(doc.discount_inr) > 0 && <div><span>Discount</span><span>− {money(doc.discount_inr)}</span></div>}
          <div className="grand"><span>Total</span><span>{money(doc.total_inr)}</span></div>
          {!isQuote && paid > 0 && <><div><span>Paid</span><span>{money(paid)}</span></div><div className="grand"><span>Balance due</span><span>{money(balance)}</span></div></>}
        </div>

        {doc.notes && <section className="paper-note"><h3>Notes</h3><p className="pre">{doc.notes}</p></section>}
        {!isQuote && s.payment_details && balance > 0 && <section className="paper-note"><h3>How to pay</h3><p className="pre">{s.payment_details}</p></section>}
        {!isQuote && s.invoice_terms && <section className="paper-note"><h3>Terms</h3><p className="pre">{s.invoice_terms}</p></section>}
        <footer className="paper-foot">Thank you for choosing {s.company_name}.</footer>
      </article>
    </div>
  );
}
