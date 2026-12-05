import { useSearchParams } from 'react-router';
import { db } from '../lib/supabase';
import { must, useLoad } from '../lib/useLoad';
import { date, money, today } from '../lib/format';
import type { Doc } from '../lib/types';
import { Badge, Empty, ErrorNote, LinkBtn, Loading, Page, Row, Segmented } from '../ui';

type Tab = 'quotes' | 'invoices';
type Filter = 'open' | 'all' | 'draft' | 'paid';
interface Bal { id: string; due_inr: number; paid_inr: number }

export default function Money() {
  const [params, setParams] = useSearchParams();
  const tab = (params.get('tab') as Tab) ?? 'invoices';
  const filter = (params.get('f') as Filter) ?? 'open';
  const t = today();
  const month = t.slice(0, 8) + '01';

  const { data, loading, error, reload } = useLoad(async () => {
    let r = db.from(tab).select('id,number,status,issue_date,total_inr,client_id,clients(name)' + (tab === 'invoices' ? ',due_date' : ',valid_until,lead_id'))
      .order('created_at', { ascending: false }).limit(300);
    if (filter === 'open') r = r.in('status', ['draft', 'sent']);
    else if (filter === 'draft') r = r.eq('status', 'draft');
    else if (filter === 'paid') r = r.in('status', tab === 'invoices' ? ['paid'] : ['accepted']);
    const [docs, bal, pays] = await Promise.all([
      r,
      tab === 'invoices' ? db.from('invoice_balances').select('id,due_inr,paid_inr').eq('status', 'sent') : Promise.resolve({ data: [], error: null }),
      tab === 'invoices' ? db.from('payments').select('amount_inr').gte('paid_on', month) : Promise.resolve({ data: [], error: null }),
    ]);
    return {
      docs: must(docs) as unknown as Doc[],
      bal: must(bal) as Bal[],
      month: (must(pays) as { amount_inr: number }[]).reduce((s, p) => s + Number(p.amount_inr), 0),
    };
  }, [tab, filter]);

  const set = (k: string, v: string) => setParams((p) => { p.set(k, v); return p; }, { replace: true });
  const due = new Map((data?.bal ?? []).map((b) => [b.id, Number(b.due_inr)]));
  const outstanding = [...due.values()].reduce((a, b) => a + b, 0);

  return (
    <Page title="Money" actions={<LinkBtn kind="primary" to={`/${tab}/new`}>+ New {tab === 'quotes' ? 'quote' : 'invoice'}</LinkBtn>}>
      <div className="toolbar">
        <Segmented<Tab> value={tab} onChange={(v) => set('tab', v)} options={[{ id: 'invoices', label: 'Invoices' }, { id: 'quotes', label: 'Quotes' }]} />
        <Segmented<Filter> value={filter} onChange={(v) => set('f', v)} options={[
          { id: 'open', label: 'Open' }, { id: 'draft', label: 'Drafts' }, { id: 'paid', label: tab === 'invoices' ? 'Paid' : 'Accepted' }, { id: 'all', label: 'All' },
        ]} />
      </div>
      {tab === 'invoices' && data && (
        <div className="stats">
          <div className="stat"><span>{money(outstanding)}</span>To collect</div>
          <div className="stat"><span>{money(data.month)}</span>Received this month</div>
        </div>
      )}
      {loading && !data ? <Loading /> : error ? <ErrorNote msg={error} retry={reload} /> : (
        <div className="list">
          {data?.docs.length === 0 && <Empty title={`No ${tab} here`} />}
          {data?.docs.map((d) => {
            const overdue = tab === 'invoices' && d.status === 'sent' && d.due_date && d.due_date < t;
            const left = due.get(d.id);
            return (
              <Row key={d.id} to={`/${tab}/${d.id}`} title={<>{d.number} <span className="muted">· {d.clients?.name ?? 'Lead'}</span></>}
                sub={`${date(d.issue_date)}${d.due_date ? ` · due ${date(d.due_date)}` : ''}${left && left < Number(d.total_inr) ? ` · ${money(left)} left` : ''}`}
                right={<><strong>{money(d.total_inr)}</strong> <Badge s={overdue ? 'overdue' : d.status} /></>} />
            );
          })}
        </div>
      )}
    </Page>
  );
}
