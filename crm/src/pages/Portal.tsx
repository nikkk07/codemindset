import { db } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import { must, useLoad } from '../lib/useLoad';
import { date, money, phoneDigits, today, waLink } from '../lib/format';
import { PROJECT_STAGES, type Client, type Doc, type Project, type Settings } from '../lib/types';
import { Badge, Btn, Card, Empty, ErrorNote, Loading, Row } from '../ui';

interface Bal { id: string; number: string; status: string; issue_date: string; due_date: string | null; total_inr: number; due_inr: number }
const STEPS = PROJECT_STAGES.filter((s) => ['planning', 'in_progress', 'review', 'delivered'].includes(s.id));

export default function Portal() {
  const { member, signOut } = useAuth();
  const t = today();
  const { data, loading, error, reload } = useLoad(async () => {
    const [c, s, p, q, i] = await Promise.all([
      db.from('clients').select('*').eq('id', member!.client_id!).single(),
      db.from('settings').select('*').single(),
      db.from('projects').select('*').order('created_at', { ascending: false }),
      db.from('quotes').select('id,number,status,issue_date,total_inr,valid_until').order('created_at', { ascending: false }),
      db.from('invoice_balances').select('*').order('issue_date', { ascending: false }),
    ]);
    return { c: must(c) as Client, s: must(s) as Settings, projects: must(p) as Project[], quotes: must(q) as Doc[], invoices: must(i) as Bal[] };
  });

  if (loading && !data) return <div className="splash"><Loading /></div>;
  if (error || !data) return <div className="portal"><ErrorNote msg={error ?? 'Could not load'} retry={reload} /></div>;
  const { s } = data;
  const due = data.invoices.filter((i) => i.status === 'sent').reduce((a, i) => a + Number(i.due_inr), 0);
  const pending = data.quotes.filter((q) => q.status === 'sent');

  return (
    <div className="portal">
      <header className="portal-head">
        <div className="brand"><span className="logo">{'</>'}</span> {s.company_name}</div>
        <Btn small onClick={signOut}>Sign out</Btn>
      </header>
      <h1>Hi {data.c.name.split(' ')[0]}</h1>
      <p className="muted">Your projects, quotations and invoices with {s.company_name}.</p>

      {(pending.length > 0 || due > 0) && (
        <div className="stats">
          {pending.length > 0 && <div className="stat"><span>{pending.length}</span>Quote{pending.length > 1 ? 's' : ''} to review</div>}
          {due > 0 && <div className="stat"><span>{money(due)}</span>Balance due</div>}
        </div>
      )}

      <Card title="Projects">
        {data.projects.length === 0 ? <Empty title="No projects yet" /> : data.projects.map((p) => {
          const at = STEPS.findIndex((x) => x.id === p.stage);
          return (
            <div key={p.id} className="portal-project">
              <div className="row-title">{p.title} <Badge s={p.stage} /></div>
              {at >= 0 && (
                <ol className="steps" aria-label="Progress">
                  {STEPS.map((x, n) => <li key={x.id} className={n <= at ? 'on' : ''}>{x.label}</li>)}
                </ol>
              )}
              <p className="muted small">{[p.start_date && `Started ${date(p.start_date)}`, p.due_date && `Target ${date(p.due_date)}`].filter(Boolean).join(' · ')}</p>
              {p.description && <p className="pre small">{p.description}</p>}
            </div>
          );
        })}
      </Card>

      <div className="grid-2">
        <Card title="Quotations">
          {data.quotes.length === 0 ? <Empty title="No quotations" /> : data.quotes.map((q) => (
            <Row key={q.id} to={`/print/quote/${q.id}`} title={q.number} sub={date(q.issue_date)}
              right={<><strong>{money(q.total_inr)}</strong> <Badge s={q.status}>{q.status === 'sent' ? 'review' : q.status}</Badge></>} />
          ))}
        </Card>
        <Card title="Invoices">
          {data.invoices.length === 0 ? <Empty title="No invoices" /> : data.invoices.map((i) => {
            const overdue = i.status === 'sent' && i.due_date && i.due_date < t;
            return (
              <Row key={i.id} to={`/print/invoice/${i.id}`} title={i.number}
                sub={i.status === 'sent' ? `${money(i.due_inr)} due${i.due_date ? ` by ${date(i.due_date)}` : ''}` : date(i.issue_date)}
                right={<><strong>{money(i.total_inr)}</strong> <Badge s={overdue ? 'overdue' : i.status} /></>} />
            );
          })}
        </Card>
      </div>

      {due > 0 && s.payment_details && <Card title="How to pay"><p className="pre">{s.payment_details}</p></Card>}

      <Card title="Need help?">
        <div className="btn-row">
          {s.phone && <a className="btn btn-primary" href={waLink(s.phone, `Hi ${s.company_name}, this is ${data.c.name}.`)} target="_blank" rel="noopener">WhatsApp us</a>}
          {s.phone && <a className="btn btn-ghost" href={`tel:+${phoneDigits(s.phone)}`}>Call</a>}
          {s.email && <a className="btn btn-ghost" href={`mailto:${s.email}`}>Email</a>}
        </div>
      </Card>
      <p className="fine muted">Signed in as {member?.email}. <button className="link" onClick={reload}>Refresh</button></p>
    </div>
  );
}
