import { useState } from 'react';
import { Link } from 'react-router';
import { db } from '../lib/supabase';
import { must, useLoad } from '../lib/useLoad';
import { date, money, today, ago } from '../lib/format';
import { Badge, Btn, Card, Empty, ErrorNote, Loading, Page, Row } from '../ui';
import { LeadForm } from './Leads';
import { TaskQuickAdd } from './Tasks';
import type { Lead, Task } from '../lib/types';

interface Balance { id: string; number: string; client_id: string; due_date: string | null; due_inr: number; status: string }

export default function Today() {
  const t = today();
  const [newLead, setNewLead] = useState(false);
  const { data, loading, error, reload } = useLoad(async () => {
    const [follow, fresh, tasks, dues, openLeads, active] = await Promise.all([
      db.from('leads').select('*').not('stage', 'in', '(won,lost)').lte('next_follow_up', t).order('next_follow_up').limit(50),
      db.from('leads').select('*').eq('stage', 'new').order('created_at', { ascending: false }).limit(10),
      db.from('tasks').select('*').eq('done', false).lte('due_date', t).order('due_date').limit(50),
      db.from('invoice_balances').select('id,number,client_id,due_date,due_inr,status').eq('status', 'sent').gt('due_inr', 0),
      db.from('leads').select('id', { count: 'exact', head: true }).not('stage', 'in', '(won,lost)'),
      db.from('projects').select('id', { count: 'exact', head: true }).in('stage', ['planning', 'in_progress', 'review']),
    ]);
    const due = must(dues) as Balance[];
    return {
      follow: must(follow) as Lead[],
      fresh: must(fresh) as Lead[],
      tasks: must(tasks) as Task[],
      due,
      overdue: due.filter((d) => d.due_date && d.due_date < t),
      openLeads: openLeads.count ?? 0,
      active: active.count ?? 0,
    };
  });

  const hour = new Date().getHours();
  const hello = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <Page
      title={hello}
      sub={new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())}
      actions={<Btn kind="primary" onClick={() => setNewLead(true)}>+ Lead</Btn>}
    >
      {loading && !data ? <Loading /> : error ? <ErrorNote msg={error} retry={reload} /> : data && (
        <>
          <div className="stats">
            <Link className="stat" to="/leads"><span>{data.openLeads}</span>Open leads</Link>
            <Link className="stat" to="/projects"><span>{data.active}</span>Active projects</Link>
            <Link className="stat" to="/money?tab=invoices"><span>{money(data.due.reduce((s, d) => s + Number(d.due_inr), 0))}</span>To collect</Link>
          </div>

          <div className="grid-2">
            <Card title={`Follow up today${data.follow.length ? ` · ${data.follow.length}` : ''}`}>
              {data.follow.length === 0 ? <Empty title="All caught up">No follow-ups due.</Empty> : data.follow.map((l) => (
                <Row key={l.id} to={`/leads/${l.id}`} title={l.name}
                  sub={[l.service, l.phone].filter(Boolean).join(' · ')}
                  right={<span className={l.next_follow_up! < t ? 'late' : ''}>{l.next_follow_up === t ? 'Today' : date(l.next_follow_up)}</span>} />
              ))}
            </Card>

            <Card title={`New enquiries${data.fresh.length ? ` · ${data.fresh.length}` : ''}`}>
              {data.fresh.length === 0 ? <Empty title="No new enquiries" /> : data.fresh.map((l) => (
                <Row key={l.id} to={`/leads/${l.id}`} title={l.name} sub={[l.service, l.source].filter(Boolean).join(' · ')} right={<small className="muted">{ago(l.created_at)}</small>} />
              ))}
            </Card>

            <Card title="Tasks due">
              <TaskQuickAdd onAdded={reload} />
              {data.tasks.length === 0 ? <Empty title="Nothing due" /> : data.tasks.map((k) => (
                <Row key={k.id} to="/tasks" title={k.title} right={<span className={k.due_date! < t ? 'late' : ''}>{k.due_date === t ? 'Today' : date(k.due_date)}</span>} />
              ))}
            </Card>

            <Card title="Overdue invoices">
              {data.overdue.length === 0 ? <Empty title="Nothing overdue" /> : data.overdue.map((b) => (
                <Row key={b.id} to={`/invoices/${b.id}`} title={b.number} sub={`Due ${date(b.due_date)}`} right={<><strong>{money(b.due_inr)}</strong> <Badge s="overdue" /></>} />
              ))}
            </Card>
          </div>
        </>
      )}
      <LeadForm open={newLead} onClose={() => setNewLead(false)} onSaved={reload} />
    </Page>
  );
}
