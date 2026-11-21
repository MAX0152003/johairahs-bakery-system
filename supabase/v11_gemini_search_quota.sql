-- Protected AI usage log and quota. Migration already applied in live Supabase.
create table if not exists app_private.ai_product_search_log (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);
create index if not exists ai_product_search_log_by_user_time
  on app_private.ai_product_search_log(user_id, created_at desc);
create index if not exists ai_product_search_log_by_time
  on app_private.ai_product_search_log(created_at desc);
alter table app_private.ai_product_search_log enable row level security;
revoke all on app_private.ai_product_search_log from public, anon, authenticated;
create or replace function public.claim_product_search_quota()
returns boolean language plpgsql security definer set search_path=''
as $$
declare uid uuid := (select auth.uid());
begin
  if uid is null or not exists (
    select 1 from public.profiles p where p.user_id=uid and p.active and p.role in ('owner', 'staff')
  ) then raise exception 'Active account required'; end if;
  perform pg_catalog.pg_advisory_xact_lock(728042021);
  if (select count(*) from app_private.ai_product_search_log
      where user_id=uid and created_at>now()-interval '1 hour') >= 12 then
    raise exception 'AI search hourly limit reached';
  end if;
  if (select count(*) from app_private.ai_product_search_log
      where created_at>now()-interval '24 hours') >= 200 then
    raise exception 'AI search daily quota reached';
  end if;
  insert into app_private.ai_product_search_log(user_id) values(uid);
  return true;
end;
$$;
revoke all on function public.claim_product_search_quota() from public, anon;
grant execute on function public.claim_product_search_quota() to authenticated;
