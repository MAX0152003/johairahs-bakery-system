-- Shared queue for barcode scans that do not resolve in the approved catalog.
create extension if not exists pg_cron;
create extension if not exists pg_net;

create table public.saved_barcode_scans (
  barcode_key text primary key,
  barcode text not null,
  hint text not null default '' check (char_length(hint) <= 100),
  created_by uuid references auth.users(id) on delete set null,
  status text not null default 'queued' check (status in ('queued','checking','catalog','reference','possible','no_match')),
  candidates jsonb not null default '[]'::jsonb check (jsonb_typeof(candidates) = 'array'),
  product_id uuid references public.products(id) on delete set null,
  attempts smallint not null default 0 check (attempts between 0 and 5),
  lease_id uuid,
  next_check_at timestamptz not null default now(),
  checked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index saved_barcode_scans_due on public.saved_barcode_scans (next_check_at)
  where status in ('queued','checking','possible');
create index saved_barcode_scans_recent on public.saved_barcode_scans (updated_at desc);
create index saved_barcode_scans_creator on public.saved_barcode_scans (created_by, created_at desc);

alter table public.saved_barcode_scans enable row level security;
revoke all on public.saved_barcode_scans from public, anon, authenticated;
grant select (barcode_key, barcode, hint, status, candidates, product_id, attempts, checked_at, updated_at)
  on public.saved_barcode_scans to authenticated;
grant select, update on public.saved_barcode_scans to service_role;
create policy read_saved_barcode_scans on public.saved_barcode_scans for select to authenticated
  using ((select app_private.is_team_member()));

create function app_private.barcode_scan_key(p_barcode text) returns text
language plpgsql immutable strict set search_path = '' as $$
declare looked_up text := btrim(p_barcode); total integer := 0; digit_position integer;
begin
  if looked_up !~ '^(\d{8}|\d{12,14})$' or looked_up ~ '^0+$' then return null; end if;
  for digit_position in 1..length(looked_up) loop
    total := total + substr(looked_up, length(looked_up) - digit_position + 1, 1)::int *
      case when digit_position % 2 = 0 then 3 else 1 end;
  end loop;
  if total % 10 <> 0 then return null; end if;
  return case when length(looked_up) = 8 then looked_up else lpad(looked_up, 14, '0') end;
end $$;
revoke all on function app_private.barcode_scan_key(text) from public, anon, authenticated;
grant usage on schema app_private to service_role;
grant execute on function app_private.barcode_scan_key(text) to service_role;

create function app_private.remember_barcode_scan(p_barcode text, p_hint text, p_retry boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  key text := app_private.barcode_scan_key(p_barcode);
  clue text := left(btrim(regexp_replace(coalesce(p_hint, ''), '[[:cntrl:]]', ' ', 'g')), 100);
  saved public.saved_barcode_scans;
begin
  if actor is null or not app_private.is_team_member() then
    raise exception 'Active bakery account required' using errcode = '42501';
  end if;
  if key is null then raise exception 'Scan a valid product barcode' using errcode = '22023'; end if;
  perform pg_advisory_xact_lock(hashtextextended(actor::text, 0));
  select * into saved from public.saved_barcode_scans where barcode_key = key for update;
  if not found then
    if (select count(*) from public.saved_barcode_scans where created_by = actor and created_at > now() - interval '1 hour') >= 40 then
      raise exception 'Hourly saved barcode limit reached' using errcode = '22023';
    end if;
    insert into public.saved_barcode_scans (barcode_key, barcode, created_by, hint)
      values (key, btrim(p_barcode), actor, clue) on conflict (barcode_key) do nothing;
    select * into saved from public.saved_barcode_scans where barcode_key = key;
  elsif saved.status in ('queued','checking','no_match','possible') and clue <> '' and clue <> saved.hint then
    update public.saved_barcode_scans set hint = clue, status = 'queued', next_check_at = now(),
      attempts = 0, lease_id = null, candidates = '[]', updated_at = now()
      where barcode_key = key returning * into saved;
  elsif coalesce(p_retry, false) and saved.status in ('no_match','possible')
    and saved.checked_at < now() - interval '15 minutes' then
    update public.saved_barcode_scans set status = 'queued', next_check_at = now(),
      attempts = 0, lease_id = null, candidates = '[]', updated_at = now()
      where barcode_key = key returning * into saved;
  elsif saved.status = 'catalog' and not exists (select 1 from public.products p where p.id = saved.product_id and p.active) then
    update public.saved_barcode_scans set status = 'queued', next_check_at = now(),
      attempts = 0, product_id = null, updated_at = now()
      where barcode_key = key returning * into saved;
  end if;
  return jsonb_build_object('barcode_key', saved.barcode_key, 'status', saved.status);
end $$;
revoke all on function app_private.remember_barcode_scan(text,text,boolean) from public, anon;
grant execute on function app_private.remember_barcode_scan(text,text,boolean) to authenticated;

create function public.remember_barcode_scan(p_barcode text, p_hint text default '', p_retry boolean default false) returns jsonb
language sql set search_path = '' as $$
  select app_private.remember_barcode_scan(p_barcode, p_hint, p_retry)
$$;
revoke all on function public.remember_barcode_scan(text,text,boolean) from public, anon;
grant execute on function public.remember_barcode_scan(text,text,boolean) to authenticated;

create function app_private.valid_barcode_worker_token(p_token text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from vault.decrypted_secrets
    where name = 'bakery_barcode_worker_token' and decrypted_secret = p_token)
$$;
revoke all on function app_private.valid_barcode_worker_token(text) from public, anon, authenticated;
grant execute on function app_private.valid_barcode_worker_token(text) to service_role;

create function public.claim_saved_barcode_scans(p_token text) returns jsonb
language plpgsql set search_path = '' as $$
declare claimed jsonb;
begin
  if not app_private.valid_barcode_worker_token(p_token) then
    raise exception 'Invalid worker token' using errcode = '42501';
  end if;
  update public.saved_barcode_scans set status = case when candidates = '[]' then 'no_match' else 'possible' end,
    lease_id = null, checked_at = now(), updated_at = now()
    where status = 'checking' and attempts = 5 and next_check_at <= now();
  with due as (
    select barcode_key from public.saved_barcode_scans
    where status in ('queued','checking','possible') and next_check_at <= now() and attempts < 5
    order by next_check_at, barcode_key limit 4 for update skip locked
  ), jobs as (
    update public.saved_barcode_scans s set status = 'checking', next_check_at = now() + interval '3 minutes',
      attempts = s.attempts + 1, lease_id = gen_random_uuid(), updated_at = now()
      from due where s.barcode_key = due.barcode_key
      returning s.barcode_key, s.barcode, s.hint, s.attempts, s.lease_id
  )
  select coalesce(jsonb_agg(to_jsonb(jobs) || jsonb_build_object('catalog_ids', (
    select coalesce(jsonb_agg(p.id), '[]'::jsonb) from public.products p
    where p.active and app_private.barcode_scan_key(p.barcode) = jobs.barcode_key
  ))), '[]'::jsonb) into claimed from jobs;
  return claimed;
end $$;
revoke all on function public.claim_saved_barcode_scans(text) from public, anon, authenticated;
grant execute on function public.claim_saved_barcode_scans(text) to service_role;

create function public.finish_saved_barcode_scan(p_key text, p_lease uuid, p_status text,
  p_candidates jsonb default '[]', p_product_id uuid default null) returns boolean
language sql set search_path = '' as $$
  with finished as (
    update public.saved_barcode_scans set
      status = case when p_status <> 'retry' then p_status when candidates <> '[]' then 'possible'
        when attempts = 5 then 'no_match' else 'queued' end,
      candidates = case when p_status = 'retry' then candidates else p_candidates end,
      product_id = p_product_id, lease_id = null, checked_at = now(), updated_at = now(),
      next_check_at = now() + (array[interval '15 minutes',interval '2 hours',interval '12 hours',interval '2 days',interval '2 days'])[attempts]
    where barcode_key = p_key and lease_id = p_lease and status = 'checking'
      and p_status in ('catalog','reference','possible','retry')
      and jsonb_typeof(p_candidates) = 'array' and jsonb_array_length(p_candidates) <= 3
    returning 1
  ) select exists (select 1 from finished)
$$;
revoke all on function public.finish_saved_barcode_scan(text,uuid,text,jsonb,uuid) from public, anon, authenticated;
grant execute on function public.finish_saved_barcode_scan(text,uuid,text,jsonb,uuid) to service_role;

create function app_private.dispatch_saved_barcode_scans(p_project_url text) returns bigint
language sql set search_path = '' as $$
  select net.http_post(
    url := p_project_url || '/functions/v1/barcode-recheck',
    headers := jsonb_build_object('Content-Type','application/json', 'X-Barcode-Worker', token.decrypted_secret),
    body := '{}'::jsonb, timeout_milliseconds := 40000)
  from vault.decrypted_secrets token
  where token.name = 'bakery_barcode_worker_token'
    and p_project_url ~ '^https://[a-z0-9]+\.supabase\.co$'
    and exists (select 1 from public.saved_barcode_scans where next_check_at <= now()
      and (status in ('queued','checking') or (status = 'possible' and attempts < 5)))
$$;
revoke all on function app_private.dispatch_saved_barcode_scans(text) from public, anon, authenticated;

select vault.create_secret(replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', ''),
  'bakery_barcode_worker_token', 'Token for the scheduled bakery barcode worker')
where not exists (select 1 from vault.secrets where name = 'bakery_barcode_worker_token');
