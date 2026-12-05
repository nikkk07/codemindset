-- 0002: move citext out of public, make email matching safe under an empty
-- search_path, and merge overlapping RLS policies (one policy per action).

create schema if not exists extensions;
alter extension citext set schema extensions;

-- Email matching without relying on citext operators being on the search_path.
create or replace function public.link_member() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.members set user_id = new.id
  where lower(email::text) = lower(new.email) and user_id is null;
  return new;
end $$;

create or replace function public.claim_membership() returns public.member_role
language plpgsql security definer set search_path = '' as $$
declare v_email text; v_role public.member_role;
begin
  select u.email into v_email from auth.users u where u.id = auth.uid();
  if v_email is null then return null; end if;
  update public.members set user_id = auth.uid()
  where lower(email::text) = lower(v_email) and user_id is null;
  select m.role into v_role from public.members m where m.user_id = auth.uid() and m.active;
  return v_role;
end $$;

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
  if coalesce(trim(p_phone), '') = '' and coalesce(trim(p_email), '') = '' then raise exception 'no contact'; end if;
  select count(*) into v_recent from public.leads
  where created_at > now() - interval '1 day'
    and ((coalesce(trim(p_phone), '') <> '' and phone = trim(p_phone))
      or (coalesce(trim(p_email), '') <> '' and lower(email::text) = lower(trim(p_email))));
  if v_recent >= 3 then raise exception 'too many'; end if;
  insert into public.leads (name, phone, email, service, message, page, source)
  values (trim(p_name), nullif(trim(p_phone), ''), nullif(trim(p_email), ''),
          left(nullif(trim(p_service), ''), 120), left(p_message, 4000), left(p_page, 300),
          case when p_source in ('website', 'whatsapp', 'call', 'referral', 'social', 'other')
               then p_source::public.lead_source else 'website' end)
  returning id into v_id;
  return v_id;
end $$;

-- One SELECT policy per table (team OR own client); writes stay team-only.
do $$
declare t text;
begin
  foreach t in array array['clients', 'projects', 'quotes', 'invoices', 'payments'] loop
    execute format('drop policy if exists team_all on public.%I', t);
    execute format('drop policy if exists client_read on public.%I', t);
    execute format('create policy team_insert on public.%I for insert to authenticated with check ((select public.is_team()))', t);
    execute format('create policy team_update on public.%I for update to authenticated using ((select public.is_team())) with check ((select public.is_team()))', t);
    execute format('create policy team_delete on public.%I for delete to authenticated using ((select public.is_team()))', t);
  end loop;
end $$;

create policy read_rows on public.clients for select to authenticated
  using ((select public.is_team()) or id = (select public.my_client_id()));
create policy read_rows on public.projects for select to authenticated
  using ((select public.is_team()) or client_id = (select public.my_client_id()));
create policy read_rows on public.quotes for select to authenticated
  using ((select public.is_team()) or (client_id = (select public.my_client_id()) and status <> 'draft'));
create policy read_rows on public.invoices for select to authenticated
  using ((select public.is_team()) or (client_id = (select public.my_client_id()) and status <> 'draft'));
create policy read_rows on public.payments for select to authenticated
  using ((select public.is_team()) or exists (
    select 1 from public.invoices i where i.id = invoice_id
      and i.client_id = (select public.my_client_id()) and i.status <> 'draft'));

drop policy if exists admin_all on public.members;
drop policy if exists read_self on public.members;
create policy read_rows on public.members for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_team()));
create policy admin_insert on public.members for insert to authenticated with check ((select public.is_admin()));
create policy admin_update on public.members for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy admin_delete on public.members for delete to authenticated using ((select public.is_admin()));
