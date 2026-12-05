-- 0003: website enquiries also carry the visitor's business name.
drop function if exists public.submit_enquiry(text, text, text, text, text, text, text, text);

create or replace function public.submit_enquiry(
  p_token text, p_name text, p_phone text, p_email text, p_service text,
  p_message text, p_page text, p_source text default 'website', p_company text default null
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
  insert into public.leads (name, phone, email, company, service, message, page, source, next_follow_up)
  values (trim(p_name), nullif(trim(p_phone), ''), nullif(trim(p_email), ''), left(nullif(trim(p_company), ''), 160),
          left(nullif(trim(p_service), ''), 120), left(p_message, 4000), left(p_page, 300),
          case when p_source in ('website', 'whatsapp', 'call', 'referral', 'social', 'other')
               then p_source::public.lead_source else 'website' end,
          current_date)
  returning id into v_id;
  return v_id;
end $$;

revoke execute on function public.submit_enquiry(text, text, text, text, text, text, text, text, text) from public, authenticated;
grant execute on function public.submit_enquiry(text, text, text, text, text, text, text, text, text) to anon;
