-- CodeMindset CRM: core schema (v1).
-- Simple by design: members & roles, leads (+ follow-ups), clients, projects, tasks,
-- quotes, invoices, payments, one activity timeline and one settings row.
-- Security: Row Level Security on every table. Staff/admin see everything; a client sees
-- only their own client record, projects, sent quotes/invoices and payments.
-- Performance: role checks are wrapped in (select …) so Postgres evaluates them once per
-- query, not once per row.

create extension if not exists citext;

-- ---------- Types ----------
create type public.member_role as enum ('admin', 'staff', 'client');
create type public.lead_stage as enum ('new', 'contacted', 'quote_sent', 'won', 'lost');
create type public.lead_source as enum ('website', 'whatsapp', 'call', 'referral', 'social', 'other');
create type public.project_stage as enum ('planning', 'in_progress', 'review', 'delivered', 'maintenance', 'on_hold');
create type public.quote_status as enum ('draft', 'sent', 'accepted', 'declined');
create type public.invoice_status as enum ('draft', 'sent', 'paid', 'void');
create type public.pay_method as enum ('upi', 'bank', 'cash', 'card', 'other');

-- ---------- Shared helpers ----------
create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;

-- ---------- Settings (single row) ----------
create table public.settings (
  id boolean primary key default true check (id),
  company_name text not null default 'CodeMindset',
  address text,
  phone text,
  email text,
  website text,
  payment_details text,          -- UPI ID / bank details printed on invoices
  quote_prefix text not null default 'CM-Q-',
  invoice_prefix text not null default 'CM-INV-',
  next_quote_no int not null default 1,
  next_invoice_no int not null default 1,
  invoice_terms text default 'Payment due within 7 days of the invoice date.',
  updated_at timestamptz not null default now()
);
insert into public.settings (id) values (true);

-- ---------- Clients ----------
create table public.clients (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 1 and 160),
  company text,
  phone text,
  email citext,
  address text,
  gstin text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger clients_touch before update on public.clients for each row execute function public.touch_updated_at();

-- ---------- Members (team + client logins) ----------
-- Access is by invitation: an admin adds an email + role. Signing in with Google links the
-- account to that row. Unknown emails get no access at all.
create table public.members (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users (id) on delete set null,
  email citext not null unique,
  name text,
  role public.member_role not null,
  client_id uuid references public.clients (id) on delete cascade,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint client_role_has_client check ((role = 'client') = (client_id is not null))
);
create index members_client_idx on public.members (client_id);

-- Role helpers (security definer so policies can read members without recursion).
create or replace function public.my_role() returns public.member_role
language sql stable security definer set search_path = '' as $$
  select m.role from public.members m where m.user_id = auth.uid() and m.active limit 1
$$;
create or replace function public.is_team() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.members m
                 where m.user_id = auth.uid() and m.active and m.role in ('admin', 'staff'))
$$;
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.members m
                 where m.user_id = auth.uid() and m.active and m.role = 'admin')
$$;
create or replace function public.my_client_id() returns uuid
language sql stable security definer set search_path = '' as $$
  select m.client_id from public.members m
  where m.user_id = auth.uid() and m.active and m.role = 'client' limit 1
$$;

-- Link a signed-in user to their invitation (by verified email) on first sign-in.
create or replace function public.link_member() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.members set user_id = new.id
  where email = new.email::citext and user_id is null;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.link_member();

-- Callable after sign-in too (covers users who existed before their invitation).
create or replace function public.claim_membership() returns public.member_role
language plpgsql security definer set search_path = '' as $$
declare v_email text; v_role public.member_role;
begin
  select u.email into v_email from auth.users u where u.id = auth.uid();
  if v_email is null then return null; end if;
  update public.members set user_id = auth.uid()
  where email = v_email::citext and user_id is null;
  select m.role into v_role from public.members m where m.user_id = auth.uid() and m.active;
  return v_role;
end $$;

-- ---------- Leads ----------
create table public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 1 and 160),
  phone text,
  email citext,
  company text,
  service text,
  source public.lead_source not null default 'other',
  message text check (length(message) <= 4000),
  stage public.lead_stage not null default 'new',
  value_inr numeric(12, 2) check (value_inr >= 0),
  next_follow_up date,
  owner_id uuid references public.members (id) on delete set null,
  lost_reason text,
  client_id uuid references public.clients (id) on delete set null,
  page text,                      -- website page the enquiry came from
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger leads_touch before update on public.leads for each row execute function public.touch_updated_at();
create index leads_stage_idx on public.leads (stage, created_at desc);
create index leads_follow_idx on public.leads (next_follow_up) where stage not in ('won', 'lost');
create index leads_owner_idx on public.leads (owner_id);
create index leads_client_idx on public.leads (client_id);

-- ---------- Projects ----------
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  title text not null check (length(title) between 1 and 200),
  service text,
  stage public.project_stage not null default 'planning',
  start_date date,
  due_date date,
  value_inr numeric(12, 2) check (value_inr >= 0),
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger projects_touch before update on public.projects for each row execute function public.touch_updated_at();
create index projects_client_idx on public.projects (client_id);
create index projects_stage_idx on public.projects (stage);

-- ---------- Tasks ----------
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(title) between 1 and 300),
  due_date date,
  done boolean not null default false,
  assignee_id uuid references public.members (id) on delete set null,
  lead_id uuid references public.leads (id) on delete cascade,
  client_id uuid references public.clients (id) on delete cascade,
  project_id uuid references public.projects (id) on delete cascade,
  created_at timestamptz not null default now(),
  done_at timestamptz
);
create index tasks_open_idx on public.tasks (due_date) where not done;
create index tasks_assignee_idx on public.tasks (assignee_id);
create index tasks_lead_idx on public.tasks (lead_id);
create index tasks_client_idx on public.tasks (client_id);
create index tasks_project_idx on public.tasks (project_id);

-- ---------- Quotes & invoices ----------
-- items: [{ "description": text, "qty": number, "rate": number }]
create or replace function public.items_total(items jsonb) returns numeric
language sql immutable set search_path = '' as $$
  select coalesce(round(sum((i->>'qty')::numeric * (i->>'rate')::numeric), 2), 0)
  from jsonb_array_elements(coalesce(items, '[]'::jsonb)) i
$$;

create table public.quotes (
  id uuid primary key default gen_random_uuid(),
  number text not null unique,
  client_id uuid references public.clients (id) on delete set null,
  lead_id uuid references public.leads (id) on delete set null,
  status public.quote_status not null default 'draft',
  issue_date date not null default current_date,
  valid_until date,
  items jsonb not null default '[]'::jsonb check (jsonb_typeof(items) = 'array'),
  discount_inr numeric(12, 2) not null default 0 check (discount_inr >= 0),
  total_inr numeric(12, 2) generated always as (greatest(public.items_total(items) - discount_inr, 0)) stored,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint quote_has_party check (client_id is not null or lead_id is not null)
);
create trigger quotes_touch before update on public.quotes for each row execute function public.touch_updated_at();
create index quotes_client_idx on public.quotes (client_id);
create index quotes_lead_idx on public.quotes (lead_id);

create table public.invoices (
  id uuid primary key default gen_random_uuid(),
  number text not null unique,
  client_id uuid not null references public.clients (id) on delete restrict,
  project_id uuid references public.projects (id) on delete set null,
  quote_id uuid references public.quotes (id) on delete set null,
  status public.invoice_status not null default 'draft',
  issue_date date not null default current_date,
  due_date date,
  items jsonb not null default '[]'::jsonb check (jsonb_typeof(items) = 'array'),
  discount_inr numeric(12, 2) not null default 0 check (discount_inr >= 0),
  total_inr numeric(12, 2) generated always as (greatest(public.items_total(items) - discount_inr, 0)) stored,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger invoices_touch before update on public.invoices for each row execute function public.touch_updated_at();
create index invoices_client_idx on public.invoices (client_id);
create index invoices_project_idx on public.invoices (project_id);
create index invoices_quote_idx on public.invoices (quote_id);
create index invoices_open_idx on public.invoices (due_date) where status = 'sent';

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices (id) on delete cascade,
  amount_inr numeric(12, 2) not null check (amount_inr > 0),
  paid_on date not null default current_date,
  method public.pay_method not null default 'upi',
  reference text,
  created_at timestamptz not null default now()
);
create index payments_invoice_idx on public.payments (invoice_id);

-- Mark an invoice paid automatically once payments cover it (and back to sent if a payment is removed).
create or replace function public.sync_invoice_status() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_inv uuid := coalesce(new.invoice_id, old.invoice_id); v_paid numeric; v_total numeric; v_status public.invoice_status;
begin
  select coalesce(sum(amount_inr), 0) into v_paid from public.payments where invoice_id = v_inv;
  select total_inr, status into v_total, v_status from public.invoices where id = v_inv;
  if v_status <> 'void' then
    update public.invoices
    set status = case when v_paid >= v_total and v_total > 0 then 'paid'::public.invoice_status
                      when v_status = 'paid' then 'sent'::public.invoice_status
                      else v_status end
    where id = v_inv;
  end if;
  return null;
end $$;
create trigger payments_sync after insert or update or delete on public.payments
  for each row execute function public.sync_invoice_status();

-- Balance per invoice (respects the caller's row security).
create view public.invoice_balances with (security_invoker = true) as
  select i.id, i.number, i.client_id, i.status, i.issue_date, i.due_date, i.total_inr,
         coalesce(sum(p.amount_inr), 0) as paid_inr,
         greatest(i.total_inr - coalesce(sum(p.amount_inr), 0), 0) as due_inr
  from public.invoices i left join public.payments p on p.invoice_id = i.id
  group by i.id;

-- Next number for a quote or invoice, e.g. CM-INV-2026-0007 (atomic, team only).
create or replace function public.next_doc_number(kind text) returns text
language plpgsql security definer set search_path = '' as $$
declare v_no int; v_prefix text;
begin
  if not public.is_team() then raise exception 'not allowed'; end if;
  if kind = 'quote' then
    update public.settings set next_quote_no = next_quote_no + 1 where id
      returning next_quote_no - 1, quote_prefix into v_no, v_prefix;
  elsif kind = 'invoice' then
    update public.settings set next_invoice_no = next_invoice_no + 1 where id
      returning next_invoice_no - 1, invoice_prefix into v_no, v_prefix;
  else raise exception 'unknown kind';
  end if;
  return v_prefix || to_char(current_date, 'YYYY') || '-' || lpad(v_no::text, 4, '0');
end $$;

-- A client accepts or declines a quote that was sent to them.
create or replace function public.respond_to_quote(p_quote uuid, p_accept boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.quotes set status = case when p_accept then 'accepted'::public.quote_status else 'declined'::public.quote_status end
  where id = p_quote and status = 'sent' and client_id = public.my_client_id();
  if not found then raise exception 'quote not available'; end if;
  insert into public.activities (entity, entity_id, kind, body, author_id)
  values ('quote', p_quote, 'status', case when p_accept then 'Client accepted the quote' else 'Client declined the quote' end,
          (select id from public.members where user_id = auth.uid()));
end $$;

-- ---------- Activity timeline ----------
create table public.activities (
  id bigint generated always as identity primary key,
  entity text not null check (entity in ('lead', 'client', 'project', 'quote', 'invoice')),
  entity_id uuid not null,
  kind text not null default 'note' check (kind in ('note', 'call', 'whatsapp', 'email', 'meeting', 'status')),
  body text not null check (length(body) between 1 and 4000),
  author_id uuid references public.members (id) on delete set null,
  created_at timestamptz not null default now()
);
create index activities_entity_idx on public.activities (entity, entity_id, created_at desc);
create index activities_author_idx on public.activities (author_id);

-- ---------- Website enquiries → leads ----------
-- Called only by the website's Cloudflare Worker, which proves itself with a secret token kept in
-- the private schema. Validates input and limits repeats per phone/email per day.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
create table private.config (key text primary key, value text not null);

create or replace function public.submit_enquiry(
  p_token text, p_name text, p_phone text, p_email text, p_service text,
  p_message text, p_page text, p_source text default 'website'
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_id uuid; v_recent int;
begin
  if p_token is null or p_token <> (select value from private.config where key = 'enquiry_token') then
    raise exception 'not allowed';
  end if;
  if coalesce(length(trim(p_name)), 0) = 0 or length(p_name) > 160 then raise exception 'bad name'; end if;
  if coalesce(p_phone, '') = '' and coalesce(p_email, '') = '' then raise exception 'no contact'; end if;
  select count(*) into v_recent from public.leads
  where created_at > now() - interval '1 day'
    and ((p_phone <> '' and phone = p_phone) or (p_email <> '' and email = p_email::citext));
  if v_recent >= 3 then raise exception 'too many'; end if;
  insert into public.leads (name, phone, email, service, message, page, source)
  values (trim(p_name), nullif(trim(p_phone), ''), nullif(trim(p_email), '')::citext,
          left(nullif(trim(p_service), ''), 120), left(p_message, 4000), left(p_page, 300),
          case when p_source in ('website', 'whatsapp', 'call', 'referral', 'social', 'other')
               then p_source::public.lead_source else 'website' end)
  returning id into v_id;
  return v_id;
end $$;

-- Cheap keep-alive used by the hourly job (touches the database, reveals nothing).
create or replace function public.ping() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.settings)
$$;

-- ---------- Row Level Security ----------
alter table public.settings   enable row level security;
alter table public.clients    enable row level security;
alter table public.members    enable row level security;
alter table public.leads      enable row level security;
alter table public.projects   enable row level security;
alter table public.tasks      enable row level security;
alter table public.quotes     enable row level security;
alter table public.invoices   enable row level security;
alter table public.payments   enable row level security;
alter table public.activities enable row level security;

-- Team (admin + staff): full access to working data.
create policy team_all on public.leads      for all to authenticated using ((select public.is_team())) with check ((select public.is_team()));
create policy team_all on public.clients    for all to authenticated using ((select public.is_team())) with check ((select public.is_team()));
create policy team_all on public.projects   for all to authenticated using ((select public.is_team())) with check ((select public.is_team()));
create policy team_all on public.tasks      for all to authenticated using ((select public.is_team())) with check ((select public.is_team()));
create policy team_all on public.quotes     for all to authenticated using ((select public.is_team())) with check ((select public.is_team()));
create policy team_all on public.invoices   for all to authenticated using ((select public.is_team())) with check ((select public.is_team()));
create policy team_all on public.payments   for all to authenticated using ((select public.is_team())) with check ((select public.is_team()));
create policy team_all on public.activities for all to authenticated using ((select public.is_team())) with check ((select public.is_team()));

-- Settings: everyone signed in can read (needed for printed invoices); only admins change.
create policy read_all on public.settings for select to authenticated using ((select public.my_role()) is not null);
create policy admin_write on public.settings for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- Members: admins manage; everyone can read their own row; team can read the team list.
create policy admin_all on public.members for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy read_self on public.members for select to authenticated using (user_id = (select auth.uid()) or (select public.is_team()));

-- Clients (portal): only their own records, and never drafts.
create policy client_read on public.clients  for select to authenticated using (id = (select public.my_client_id()));
create policy client_read on public.projects for select to authenticated using (client_id = (select public.my_client_id()));
create policy client_read on public.quotes   for select to authenticated using (client_id = (select public.my_client_id()) and status <> 'draft');
create policy client_read on public.invoices for select to authenticated using (client_id = (select public.my_client_id()) and status <> 'draft');
create policy client_read on public.payments for select to authenticated
  using (exists (select 1 from public.invoices i where i.id = invoice_id
                 and i.client_id = (select public.my_client_id()) and i.status <> 'draft'));

-- ---------- Grants: nothing for anonymous visitors except the enquiry and ping functions ----------
revoke all on all tables in schema public from anon;
revoke execute on all functions in schema public from anon, public;
grant execute on function public.submit_enquiry(text, text, text, text, text, text, text, text) to anon;
grant execute on function public.ping() to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant select on public.invoice_balances to authenticated;
grant execute on function public.my_role(), public.is_team(), public.is_admin(), public.my_client_id(),
  public.claim_membership(), public.next_doc_number(text), public.respond_to_quote(uuid, boolean),
  public.items_total(jsonb) to authenticated;
