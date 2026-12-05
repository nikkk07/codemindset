import { Link, useNavigate, useParams } from 'react-router';
import { db } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import { must, useLoad } from '../lib/useLoad';
import { date, money } from '../lib/format';
import { PROJECT_STAGES, SERVICES, type Doc, type Project, type ProjectStage } from '../lib/types';
import { Badge, Btn, Card, Empty, ErrorNote, Field, LinkBtn, Loading, Page, Row, Timeline, formData, logStatus, run } from '../ui';
import { TaskList } from './Tasks';

export default function ProjectDetail() {
  const { id = '' } = useParams();
  const nav = useNavigate();
  const { member } = useAuth();
  const { data, loading, error, reload, setData } = useLoad(async () => {
    const [p, inv] = await Promise.all([
      db.from('projects').select('*, clients(name)').eq('id', id).single(),
      db.from('invoices').select('id,number,status,total_inr,issue_date').eq('project_id', id).order('created_at', { ascending: false }),
    ]);
    return { p: must(p) as Project, inv: must(inv) as Doc[] };
  }, [id]);

  if (loading && !data) return <Loading />;
  if (error || !data) return <ErrorNote msg={error ?? 'Project not found'} retry={reload} />;
  const p = data.p;

  const setStage = async (s: ProjectStage) => {
    const ok = await run(async () => must(await db.from('projects').update({ stage: s }).eq('id', id)), 'Stage updated');
    if (ok !== undefined) {
      setData({ ...data, p: { ...p, stage: s } });
      await logStatus('project', id, `Stage → ${PROJECT_STAGES.find((x) => x.id === s)?.label}`, member?.id);
    }
  };

  return (
    <Page title={p.title} back="/projects"
      sub={<><Badge s={p.stage} /> <Link to={`/clients/${p.client_id}`}>{p.clients?.name}</Link>{p.due_date && <> · due {date(p.due_date)}</>}</>}
      actions={<LinkBtn to={`/invoices/new?client=${p.client_id}&project=${id}`}>+ Invoice</LinkBtn>}>
      <div className="grid-2">
        <div className="stack">
          <Card title="Stage">
            <div className="chips">
              {PROJECT_STAGES.map((s) => (
                <button key={s.id} className={`chip${p.stage === s.id ? ' on' : ''}`} onClick={() => p.stage !== s.id && setStage(s.id)}>{s.label}</button>
              ))}
            </div>
            <p className="muted small">The client sees this stage in their portal.</p>
          </Card>
          <Card title="Tasks"><TaskList projectId={id} clientId={p.client_id} /></Card>
          <Card title="Invoices">
            {data.inv.length === 0 ? <Empty title="No invoices for this project" /> : data.inv.map((i) => (
              <Row key={i.id} to={`/invoices/${i.id}`} title={i.number} sub={date(i.issue_date)} right={<><strong>{money(i.total_inr)}</strong> <Badge s={i.status} /></>} />
            ))}
          </Card>
        </div>
        <div className="stack">
          <Card title="Details">
            <form className="form" onSubmit={async (e) => {
              const f = formData(e);
              const ok = await run(async () => must(await db.from('projects').update({
                title: f.title ?? p.title, service: f.service, start_date: f.start_date, due_date: f.due_date,
                value_inr: f.value_inr ? Number(f.value_inr) : null, description: f.description,
              }).eq('id', id)), 'Saved');
              if (ok !== undefined) reload();
            }}>
              <Field label="Project name"><input name="title" defaultValue={p.title} required /></Field>
              <Field label="Service">
                <select name="service" defaultValue={p.service ?? ''}>{Array.from(new Set(['', ...SERVICES, p.service ?? ''])).map((s) => <option key={s} value={s}>{s || '—'}</option>)}</select>
              </Field>
              <Field label="Start"><input name="start_date" type="date" defaultValue={p.start_date ?? ''} /></Field>
              <Field label="Due"><input name="due_date" type="date" defaultValue={p.due_date ?? ''} /></Field>
              <Field label="Value (₹)"><input name="value_inr" type="number" min="0" defaultValue={p.value_inr ?? ''} /></Field>
              <Field label="Scope / notes (visible to the client)" wide><textarea name="description" rows={4} defaultValue={p.description ?? ''} /></Field>
              <div className="form-actions">
                <Btn type="button" kind="danger" onClick={async () => {
                  if (!confirm('Delete this project and its tasks? This cannot be undone.')) return;
                  if (await run(async () => must(await db.from('projects').delete().eq('id', id)), 'Project deleted') !== undefined) nav('/projects');
                }}>Delete</Btn>
                <Btn kind="primary">Save</Btn>
              </div>
            </form>
          </Card>
          <Timeline entity="project" id={id} />
        </div>
      </div>
    </Page>
  );
}
