-- 0004: backups.
-- export_backup(token): the whole CRM as one JSON document, for the nightly backup jobs.
-- restore_backup(data): loads such a document into an empty CRM (run from the SQL editor only).

create or replace function public.export_backup(p_token text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if p_token is null or p_token <> (select value from private.config where key = 'backup_token') then
    raise exception 'not allowed';
  end if;
  return jsonb_build_object(
    'format', 'codemindset-crm-backup',
    'version', 1,
    'exported_at', now(),
    'settings',   (select coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb) from public.settings t),
    'members',    (select coalesce(jsonb_agg(to_jsonb(t) order by t.created_at), '[]'::jsonb) from public.members t),
    'clients',    (select coalesce(jsonb_agg(to_jsonb(t) order by t.created_at), '[]'::jsonb) from public.clients t),
    'leads',      (select coalesce(jsonb_agg(to_jsonb(t) order by t.created_at), '[]'::jsonb) from public.leads t),
    'projects',   (select coalesce(jsonb_agg(to_jsonb(t) order by t.created_at), '[]'::jsonb) from public.projects t),
    'tasks',      (select coalesce(jsonb_agg(to_jsonb(t) order by t.created_at), '[]'::jsonb) from public.tasks t),
    'quotes',     (select coalesce(jsonb_agg(to_jsonb(t) order by t.created_at), '[]'::jsonb) from public.quotes t),
    'invoices',   (select coalesce(jsonb_agg(to_jsonb(t) order by t.created_at), '[]'::jsonb) from public.invoices t),
    'payments',   (select coalesce(jsonb_agg(to_jsonb(t) order by t.created_at), '[]'::jsonb) from public.payments t),
    'activities', (select coalesce(jsonb_agg(to_jsonb(t) order by t.id), '[]'::jsonb) from public.activities t)
  );
end $$;

revoke execute on function public.export_backup(text) from public, authenticated;
grant execute on function public.export_backup(text) to anon;

create or replace function public.restore_backup(p_data jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  if p_data->>'format' is distinct from 'codemindset-crm-backup' then
    raise exception 'This is not a CodeMindset CRM backup';
  end if;
  if exists (select 1 from public.clients) or exists (select 1 from public.leads) then
    raise exception 'The CRM already has data. Restore only into an empty CRM.';
  end if;

  update public.settings s set
    company_name = b.company_name, address = b.address, phone = b.phone, email = b.email,
    website = b.website, payment_details = b.payment_details, quote_prefix = b.quote_prefix,
    invoice_prefix = b.invoice_prefix, next_quote_no = b.next_quote_no,
    next_invoice_no = b.next_invoice_no, invoice_terms = b.invoice_terms
  from jsonb_populate_record(null::public.settings, p_data->'settings'->0) b
  where s.id;

  insert into public.clients select * from jsonb_populate_recordset(null::public.clients, p_data->'clients');
  -- Sign-in accounts don't move between projects: members re-link by email at their next sign-in.
  insert into public.members (id, user_id, email, name, role, client_id, active, created_at)
    select id, null, email, name, role, client_id, active, created_at
    from jsonb_populate_recordset(null::public.members, p_data->'members')
  on conflict (email) do update set role = excluded.role, client_id = excluded.client_id, active = excluded.active;
  insert into public.leads select * from jsonb_populate_recordset(null::public.leads, p_data->'leads');
  insert into public.projects select * from jsonb_populate_recordset(null::public.projects, p_data->'projects');
  insert into public.tasks select * from jsonb_populate_recordset(null::public.tasks, p_data->'tasks');
  insert into public.quotes (id, number, client_id, lead_id, status, issue_date, valid_until, items, discount_inr, notes, created_at, updated_at)
    select id, number, client_id, lead_id, status, issue_date, valid_until, items, discount_inr, notes, created_at, updated_at
    from jsonb_populate_recordset(null::public.quotes, p_data->'quotes');
  insert into public.invoices (id, number, client_id, project_id, quote_id, status, issue_date, due_date, items, discount_inr, notes, created_at, updated_at)
    select id, number, client_id, project_id, quote_id, status, issue_date, due_date, items, discount_inr, notes, created_at, updated_at
    from jsonb_populate_recordset(null::public.invoices, p_data->'invoices');
  insert into public.payments select * from jsonb_populate_recordset(null::public.payments, p_data->'payments');
  insert into public.activities overriding system value
    select * from jsonb_populate_recordset(null::public.activities, p_data->'activities');
  perform setval(pg_get_serial_sequence('public.activities', 'id'), greatest((select max(id) from public.activities), 1));

  select count(*) into n from public.leads;
  return format('Restored: %s leads, %s clients, %s invoices', n,
    (select count(*) from public.clients), (select count(*) from public.invoices));
end $$;

-- Only the database owner (the Supabase SQL editor) can restore.
revoke execute on function public.restore_backup(jsonb) from public, anon, authenticated;
