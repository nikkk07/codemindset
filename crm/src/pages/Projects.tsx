import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { db } from '../lib/supabase';
import { must, useLoad } from '../lib/useLoad';
import { date, today } from '../lib/format';
import { PROJECT_STAGES, SERVICES, type Project, type ProjectStage } from '../lib/types';
import { Badge, Btn, Empty, ErrorNote, Field, Loading, Page, Row, Segmented, Sheet, formData, run } from '../ui';

type Tab = 'active' | ProjectStage | 'all';
const ACTIVE: ProjectStage[] = ['planning', 'in_progress', 'review'];

export default function Projects() {
  const [params, setParams] = useSearchParams();
  const tab = (params.get('tab') as Tab) ?? 'active';
  const [adding, setAdding] = useState(false);
  const t = today();
  const { data, loading, error, reload } = useLoad(async () => {
    let r = db.from('projects').select('*, clients(name)').order('due_date', { ascending: true, nullsFirst: false }).limit(500);
    if (tab === 'active') r = r.in('stage', ACTIVE);
    else if (tab !== 'all') r = r.eq('stage', tab);
    return must(await r) as Project[];
  }, [tab]);

  return (
    <Page title="Projects" actions={<Btn kind="primary" onClick={() => setAdding(true)}>+ New project</Btn>}>
      <div className="toolbar">
        <Segmented<Tab> value={tab} onChange={(v) => setParams({ tab: v }, { replace: true })}
          options={[{ id: 'active', label: 'Active' }, ...PROJECT_STAGES.filter((s) => !ACTIVE.includes(s.id)), { id: 'all', label: 'All' }]} />
      </div>
      {loading && !data ? <Loading /> : error ? <ErrorNote msg={error} retry={reload} /> : (
        <div className="list">
          {data?.length === 0 && <Empty title="No projects here" />}
          {data?.map((p) => {
            const late = p.due_date && p.due_date < t && ACTIVE.includes(p.stage);
            return (
              <Row key={p.id} to={`/projects/${p.id}`} title={p.title}
                sub={[p.clients?.name, p.service].filter(Boolean).join(' · ')}
                right={<>{p.due_date && <small className={late ? 'late' : 'muted'}>{date(p.due_date)}</small>}<Badge s={p.stage} /></>} />
            );
          })}
        </div>
      )}
      <ProjectForm open={adding} onClose={() => setAdding(false)} />
    </Page>
  );
}

export function ProjectForm(p: { open: boolean; onClose: () => void; clientId?: string }) {
  const nav = useNavigate();
  const [busy, setBusy] = useState(false);
  const { data: clients } = useLoad(async () =>
    p.open && !p.clientId ? (must(await db.from('clients').select('id,name').order('name').limit(1000)) as { id: string; name: string }[]) : [], [p.open]);
  return (
    <Sheet open={p.open} onClose={p.onClose} title="New project">
      <form className="form" onSubmit={async (e) => {
        const f = formData(e);
        setBusy(true);
        const row = await run(async () => must(await db.from('projects').insert({
          client_id: p.clientId ?? f.client_id, title: f.title, service: f.service, stage: 'planning',
          start_date: f.start_date, due_date: f.due_date, value_inr: f.value_inr ? Number(f.value_inr) : null, description: f.description,
        }).select('id').single()) as { id: string }, 'Project created');
        setBusy(false);
        if (row) { p.onClose(); nav(`/projects/${row.id}`); }
      }}>
        {!p.clientId && (
          <Field label="Client">
            <select name="client_id" required defaultValue="">
              <option value="" disabled>Choose…</option>
              {clients?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
        )}
        <Field label="Project name"><input name="title" required maxLength={200} placeholder="e.g. Restaurant website" /></Field>
        <Field label="Service"><select name="service" defaultValue="">{['', ...SERVICES].map((s) => <option key={s} value={s}>{s || '—'}</option>)}</select></Field>
        <Field label="Value (₹)"><input name="value_inr" type="number" min="0" /></Field>
        <Field label="Start"><input name="start_date" type="date" defaultValue={today()} /></Field>
        <Field label="Due"><input name="due_date" type="date" /></Field>
        <Field label="Scope / notes" wide><textarea name="description" rows={3} /></Field>
        <div className="form-actions"><Btn type="button" onClick={p.onClose}>Cancel</Btn><Btn kind="primary" busy={busy}>Create</Btn></div>
      </form>
    </Sheet>
  );
}
