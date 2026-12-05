import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { db } from '../lib/supabase';
import { useIsAdmin } from '../lib/auth';
import { must, useLoad } from '../lib/useLoad';
import { date, money, phoneDigits, today, waLink } from '../lib/format';
import type { Client, Doc, Member, Project } from '../lib/types';
import { Badge, Btn, Card, Empty, ErrorNote, Loading, LinkBtn, Page, Row, Timeline, formData, run } from '../ui';
import { ClientFields } from './Clients';
import { ProjectForm } from './Projects';

interface Bal { id: string; due_inr: number; paid_inr: number }

export default function ClientDetail() {
  const { id = '' } = useParams();
  const nav = useNavigate();
  const admin = useIsAdmin();
  const [newProject, setNewProject] = useState(false);
  const [edit, setEdit] = useState(false);
  const { data, loading, error, reload } = useLoad(async () => {
    const [c, p, q, i, b, m] = await Promise.all([
      db.from('clients').select('*').eq('id', id).single(),
      db.from('projects').select('*').eq('client_id', id).order('created_at', { ascending: false }),
      db.from('quotes').select('id,number,status,issue_date,total_inr').eq('client_id', id).order('created_at', { ascending: false }),
      db.from('invoices').select('id,number,status,issue_date,due_date,total_inr').eq('client_id', id).order('created_at', { ascending: false }),
      db.from('invoice_balances').select('id,due_inr,paid_inr').eq('client_id', id),
      db.from('members').select('*').eq('client_id', id),
    ]);
    return {
      client: must(c) as Client, projects: must(p) as Project[], quotes: must(q) as Doc[],
      invoices: must(i) as Doc[], bal: must(b) as Bal[], members: must(m) as Member[],
    };
  }, [id]);

  if (loading && !data) return <Loading />;
  if (error || !data) return <ErrorNote msg={error ?? 'Client not found'} retry={reload} />;
  const { client: c } = data;
  const bal = new Map(data.bal.map((b) => [b.id, b]));
  const due = data.bal.reduce((s, b) => s + Number(b.due_inr), 0);
  const paid = data.bal.reduce((s, b) => s + Number(b.paid_inr), 0);
  const t = today();

  return (
    <Page title={c.name} back="/clients" sub={[c.company, c.phone, c.email].filter(Boolean).join(' · ')}
      actions={<>
        {c.phone && <a className="btn btn-ghost" href={`tel:+${phoneDigits(c.phone)}`}>Call</a>}
        {c.phone && <a className="btn btn-ghost" href={waLink(c.phone)} target="_blank" rel="noopener">WhatsApp</a>}
        <Btn onClick={() => setEdit((v) => !v)}>{edit ? 'Close' : 'Edit'}</Btn>
      </>}>
      <div className="stats">
        <div className="stat"><span>{data.projects.length}</span>Projects</div>
        <div className="stat"><span>{money(paid)}</span>Received</div>
        <div className="stat"><span className={due > 0 ? 'late' : ''}>{money(due)}</span>Due</div>
      </div>

      {edit && (
        <Card title="Edit client">
          <form className="form" onSubmit={async (e) => {
            const f = formData(e);
            if (await run(async () => must(await db.from('clients').update(f).eq('id', id)), 'Saved')) { setEdit(false); reload(); }
          }}>
            <ClientFields c={c} />
            <div className="form-actions">
              <Btn type="button" kind="danger" onClick={async () => {
                if (!confirm(`Delete ${c.name} with their projects and tasks? Invoices must be deleted first. This cannot be undone.`)) return;
                if (await run(async () => must(await db.from('clients').delete().eq('id', id)), 'Client deleted')) nav('/clients');
              }}>Delete</Btn>
              <Btn kind="primary">Save</Btn>
            </div>
          </form>
        </Card>
      )}

      <div className="grid-2">
        <div className="stack">
          <Card title="Projects" actions={<Btn small onClick={() => setNewProject(true)}>+ Project</Btn>}>
            {data.projects.length === 0 ? <Empty title="No projects yet" /> : data.projects.map((p) => (
              <Row key={p.id} to={`/projects/${p.id}`} title={p.title} sub={[p.service, p.due_date && `Due ${date(p.due_date)}`].filter(Boolean).join(' · ')} right={<Badge s={p.stage} />} />
            ))}
          </Card>
          <Card title="Quotes" actions={<LinkBtn small to={`/quotes/new?client=${id}`}>+ Quote</LinkBtn>}>
            {data.quotes.length === 0 ? <Empty title="No quotes yet" /> : data.quotes.map((q) => (
              <Row key={q.id} to={`/quotes/${q.id}`} title={q.number} sub={date(q.issue_date)} right={<><strong>{money(q.total_inr)}</strong> <Badge s={q.status} /></>} />
            ))}
          </Card>
          <Card title="Invoices" actions={<LinkBtn small to={`/invoices/new?client=${id}`}>+ Invoice</LinkBtn>}>
            {data.invoices.length === 0 ? <Empty title="No invoices yet" /> : data.invoices.map((i) => {
              const b = bal.get(i.id);
              const overdue = i.status === 'sent' && i.due_date && i.due_date < t;
              return (
                <Row key={i.id} to={`/invoices/${i.id}`} title={i.number}
                  sub={`${date(i.issue_date)}${b && Number(b.due_inr) > 0 && i.status === 'sent' ? ` · ${money(b.due_inr)} due` : ''}`}
                  right={<><strong>{money(i.total_inr)}</strong> <Badge s={overdue ? 'overdue' : i.status} /></>} />
              );
            })}
          </Card>
        </div>
        <div className="stack">
          <PortalAccess client={c} members={data.members} admin={admin} onChange={reload} />
          {c.notes && <Card title="Notes"><p className="pre">{c.notes}</p></Card>}
          <Timeline entity="client" id={id} />
        </div>
      </div>
      <ProjectForm open={newProject} clientId={id} onClose={() => setNewProject(false)} />
    </Page>
  );
}

function PortalAccess(p: { client: Client; members: Member[]; admin: boolean; onChange: () => void }) {
  const [email, setEmail] = useState(p.client.email ?? '');
  const [busy, setBusy] = useState(false);
  const url = location.origin;
  return (
    <Card title="Client portal">
      <p className="muted">The client signs in with Google at {url.replace('https://', '')} to see their projects, quotes and invoices.</p>
      {p.members.map((m) => (
        <Row key={m.id} title={m.email} sub={m.user_id ? 'Has signed in' : 'Invited — not signed in yet'}
          right={p.admin && <Btn small kind="plain" onClick={async () => {
            if (await run(async () => must(await db.from('members').update({ active: !m.active }).eq('id', m.id)), m.active ? 'Access paused' : 'Access restored')) p.onChange();
          }}>{m.active ? 'Pause' : 'Restore'}</Btn>} />
      ))}
      {p.admin ? (
        <form className="inline-form" onSubmit={async (e) => {
          e.preventDefault();
          if (!email.trim()) return;
          setBusy(true);
          const ok = await run(async () => must(await db.from('members').insert({ email: email.trim().toLowerCase(), name: p.client.name, role: 'client', client_id: p.client.id })), 'Invited');
          setBusy(false);
          if (ok) {
            p.onChange();
            if (p.client.phone && confirm('Send the sign-in link on WhatsApp?')) {
              window.open(waLink(p.client.phone, `Hi ${p.client.name.split(' ')[0]}, you can now track your project, quotes and invoices with CodeMindset here: ${url} (sign in with Google using ${email.trim()}).`), '_blank', 'noopener');
            }
          }
        }}>
          <input type="email" placeholder="Client’s Google email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <Btn kind="primary" busy={busy}>Invite</Btn>
        </form>
      ) : <p className="muted">Only an admin can invite.</p>}
    </Card>
  );
}
