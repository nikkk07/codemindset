import { useState } from 'react';
import { db } from '../lib/supabase';
import { useAuth, useIsAdmin } from '../lib/auth';
import { must, useLoad } from '../lib/useLoad';
import { today } from '../lib/format';
import type { Member, Settings as S } from '../lib/types';
import { Badge, Btn, Card, ErrorNote, Field, Loading, Page, Row, formData, run } from '../ui';

export default function Settings() {
  const admin = useIsAdmin();
  const { member, session, signOut } = useAuth();
  const { data, loading, error, reload } = useLoad(async () => {
    const [s, m] = await Promise.all([
      db.from('settings').select('*').single(),
      db.from('members').select('*').in('role', ['admin', 'staff']).order('created_at'),
    ]);
    return { s: must(s) as S, team: must(m) as Member[] };
  });
  const [busy, setBusy] = useState(false);
  const [backing, setBacking] = useState(false);

  if (loading && !data) return <Loading />;
  if (error || !data) return <ErrorNote msg={error ?? 'Could not load settings'} retry={reload} />;
  const { s } = data;

  const backup = async () => {
    setBacking(true);
    await run(async () => {
      const tables = ['settings', 'members', 'clients', 'leads', 'projects', 'tasks', 'quotes', 'invoices', 'payments', 'activities'];
      const out: Record<string, unknown> = { exported_at: new Date().toISOString() };
      for (const t of tables) {
        const rows: unknown[] = [];
        for (let from = 0; ; from += 1000) {
          const page = must(await db.from(t).select('*').range(from, from + 999)) as unknown[];
          rows.push(...page);
          if (page.length < 1000) break;
        }
        out[t] = rows;
      }
      const url = URL.createObjectURL(new Blob([JSON.stringify(out, null, 1)], { type: 'application/json' }));
      const a = Object.assign(document.createElement('a'), { href: url, download: `codemindset-crm-backup-${today()}.json` });
      a.click();
      URL.revokeObjectURL(url);
    }, 'Backup downloaded');
    setBacking(false);
  };

  return (
    <Page title="Settings">
      <div className="grid-2">
        <Card title="Company details" actions={!admin && <small className="muted">Admins can edit</small>}>
          <p className="muted small">Shown on quotes, invoices and the client portal.</p>
          <form className="form" onSubmit={async (e) => {
            const f = formData(e);
            setBusy(true);
            if (await run(async () => must(await db.from('settings').update(f).eq('id', true)), 'Saved')) reload();
            setBusy(false);
          }}>
            <fieldset disabled={!admin}>
              <Field label="Company name"><input name="company_name" defaultValue={s.company_name} required /></Field>
              <Field label="Phone"><input name="phone" defaultValue={s.phone ?? ''} /></Field>
              <Field label="Email"><input name="email" type="email" defaultValue={s.email ?? ''} /></Field>
              <Field label="Website"><input name="website" defaultValue={s.website ?? ''} /></Field>
              <Field label="Address" wide><textarea name="address" rows={2} defaultValue={s.address ?? ''} /></Field>
              <Field label="How to pay (UPI ID, bank details)" wide><textarea name="payment_details" rows={3} defaultValue={s.payment_details ?? ''} placeholder={'UPI: yourname@bank\nBank: …  A/c: …  IFSC: …'} /></Field>
              <Field label="Invoice terms" wide><textarea name="invoice_terms" rows={2} defaultValue={s.invoice_terms ?? ''} /></Field>
              <Field label="Quote number prefix"><input name="quote_prefix" defaultValue={s.quote_prefix} required /></Field>
              <Field label="Invoice number prefix"><input name="invoice_prefix" defaultValue={s.invoice_prefix} required /></Field>
              {admin && <div className="form-actions"><Btn kind="primary" busy={busy}>Save</Btn></div>}
            </fieldset>
          </form>
        </Card>

        <div className="stack">
          <Card title="Team">
            {data.team.map((m) => (
              <Row key={m.id} title={<>{m.name || m.email} {!m.active && <Badge s="void">paused</Badge>}</>}
                sub={`${m.email}${m.user_id ? '' : ' · not signed in yet'}`}
                right={<>
                  <Badge s={m.role} />
                  {admin && m.id !== member?.id && (
                    <Btn small kind="plain" onClick={async () => {
                      if (await run(async () => must(await db.from('members').update({ active: !m.active }).eq('id', m.id)), m.active ? 'Paused' : 'Restored')) reload();
                    }}>{m.active ? 'Pause' : 'Restore'}</Btn>
                  )}
                </>} />
            ))}
            {admin && (
              <form className="inline-form wrap" onSubmit={async (e) => {
                const f = formData(e);
                const form = e.currentTarget;
                if (await run(async () => must(await db.from('members').insert({ email: f.email?.toLowerCase(), name: f.name, role: f.role ?? 'staff' })), 'Invited — they can sign in with Google now')) {
                  form.reset();
                  reload();
                }
              }}>
                <input name="name" placeholder="Name" />
                <input name="email" type="email" placeholder="Google email" required />
                <select name="role" defaultValue="staff" aria-label="Role"><option value="staff">Staff</option><option value="admin">Admin</option></select>
                <Btn kind="primary">Invite</Btn>
              </form>
            )}
            <p className="muted small">Staff see and edit everything except settings and team. Clients are invited from their client page.</p>
          </Card>

          <Card title="Backup">
            <p className="muted small">A full copy is saved automatically every night. Once a month, also download one and keep it in Google Drive.</p>
            <Btn busy={backing} onClick={backup}>Download backup</Btn>
          </Card>

          <Card title="Account">
            <p>{session?.user.email} · <Badge s={member?.role ?? 'staff'} /></p>
            <Btn onClick={signOut}>Sign out</Btn>
          </Card>
        </div>
      </div>
    </Page>
  );
}
