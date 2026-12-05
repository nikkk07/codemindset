import { useState } from 'react';
import { Link } from 'react-router';
import { db } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import { must, useLoad } from '../lib/useLoad';
import { addDays, date, today } from '../lib/format';
import type { Member, Task } from '../lib/types';
import { Btn, Empty, ErrorNote, Loading, Page, Segmented, run } from '../ui';

type Tab = 'due' | 'upcoming' | 'someday' | 'done';

export default function Tasks() {
  const [tab, setTab] = useState<Tab>('due');
  const [tick, setTick] = useState(0);
  return (
    <Page title="Tasks">
      <div className="card">
        <TaskQuickAdd onAdded={() => setTick((t) => t + 1)} withAssignee />
      </div>
      <div className="toolbar">
        <Segmented<Tab> value={tab} onChange={setTab} options={[
          { id: 'due', label: 'Today & overdue' }, { id: 'upcoming', label: 'Upcoming' }, { id: 'someday', label: 'No date' }, { id: 'done', label: 'Done' },
        ]} />
      </div>
      <div className="card"><TaskList tab={tab} key={tab + tick} showLinks /></div>
    </Page>
  );
}

const useTeam = () => useLoad(async () => must(await db.from('members').select('id,name,email,role').in('role', ['admin', 'staff']).eq('active', true)) as Member[]);

export function TaskQuickAdd(p: { onAdded: () => void; projectId?: string; clientId?: string; leadId?: string; withAssignee?: boolean }) {
  const { member } = useAuth();
  const team = useTeam();
  const [title, setTitle] = useState('');
  const [due, setDue] = useState(today());
  const [who, setWho] = useState('');
  const [busy, setBusy] = useState(false);
  return (
    <form className="inline-form task-add" onSubmit={async (e) => {
      e.preventDefault();
      if (!title.trim()) return;
      setBusy(true);
      const ok = await run(async () => must(await db.from('tasks').insert({
        title: title.trim(), due_date: due || null, assignee_id: who || member?.id,
        project_id: p.projectId ?? null, client_id: p.clientId ?? null, lead_id: p.leadId ?? null,
      })), 'Task added');
      setBusy(false);
      if (ok) { setTitle(''); p.onAdded(); }
    }}>
      <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Add a task…" maxLength={300} aria-label="Task" />
      <input type="date" value={due} onChange={(e) => setDue(e.target.value)} aria-label="Due date" />
      {p.withAssignee && (team.data?.length ?? 0) > 1 && (
        <select value={who} onChange={(e) => setWho(e.target.value)} aria-label="Assign to">
          <option value="">Me</option>
          {team.data?.filter((m) => m.id !== member?.id).map((m) => <option key={m.id} value={m.id}>{m.name || m.email}</option>)}
        </select>
      )}
      <Btn kind="primary" busy={busy} disabled={!title.trim()}>Add</Btn>
    </form>
  );
}

export function TaskList(p: { tab?: Tab; projectId?: string; clientId?: string; showLinks?: boolean }) {
  const t = today();
  const team = useTeam();
  const { data, loading, error, reload, setData } = useLoad(async () => {
    let r = db.from('tasks').select('*').limit(300);
    if (p.projectId) r = r.eq('project_id', p.projectId).order('done').order('due_date', { nullsFirst: false });
    else if (p.tab === 'done') r = r.eq('done', true).order('done_at', { ascending: false }).limit(100);
    else if (p.tab === 'upcoming') r = r.eq('done', false).gt('due_date', t).order('due_date');
    else if (p.tab === 'someday') r = r.eq('done', false).is('due_date', null).order('created_at');
    else r = r.eq('done', false).lte('due_date', t).order('due_date');
    return must(await r) as Task[];
  }, [p.tab, p.projectId]);

  const names = new Map((team.data ?? []).map((m) => [m.id, (m.name || m.email).split(' ')[0]]));
  const toggle = async (k: Task) => {
    const done = !k.done;
    setData((data ?? []).map((x) => (x.id === k.id ? { ...x, done } : x)));
    await run(async () => must(await db.from('tasks').update({ done, done_at: done ? new Date().toISOString() : null }).eq('id', k.id)));
  };

  return (
    <>
      {p.projectId && <TaskQuickAdd onAdded={reload} projectId={p.projectId} clientId={p.clientId} />}
      {loading && !data ? <Loading /> : error ? <ErrorNote msg={error} retry={reload} /> : (
        <ul className="tasks">
          {data?.length === 0 && <Empty title={p.tab === 'done' ? 'Nothing finished yet' : 'Nothing here'} />}
          {data?.map((k) => (
            <li key={k.id} className={k.done ? 'done' : ''}>
              <input type="checkbox" checked={k.done} onChange={() => toggle(k)} aria-label={`Mark “${k.title}” ${k.done ? 'not done' : 'done'}`} />
              <span className="task-title">{k.title}</span>
              {p.showLinks && k.project_id && <Link className="muted small" to={`/projects/${k.project_id}`}>project</Link>}
              {p.showLinks && !k.project_id && k.client_id && <Link className="muted small" to={`/clients/${k.client_id}`}>client</Link>}
              {p.showLinks && k.lead_id && <Link className="muted small" to={`/leads/${k.lead_id}`}>lead</Link>}
              {k.assignee_id && names.size > 1 && <span className="muted small">{names.get(k.assignee_id)}</span>}
              {k.due_date && !k.done && (
                <button className={`chip small${k.due_date < t ? ' late' : ''}`} title="Push to tomorrow"
                  onClick={async () => {
                    const d = addDays(1, k.due_date! < t ? t : k.due_date!);
                    if (await run(async () => must(await db.from('tasks').update({ due_date: d }).eq('id', k.id)), `Moved to ${date(d)}`)) reload();
                  }}>{k.due_date === t ? 'Today' : date(k.due_date)} ›</button>
              )}
              <button className="icon-btn" aria-label="Delete task" onClick={async () => {
                if (await run(async () => must(await db.from('tasks').delete().eq('id', k.id)))) setData((data ?? []).filter((x) => x.id !== k.id));
              }}>✕</button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
