-- V626: only service role can access notification endpoints or keys.
create table public.native_push_subscriptions_v626 (
 endpoint text primary key check(length(endpoint) between 20 and 2000),
 user_id uuid not null references auth.users(id) on delete cascade,
 p256dh text not null check(length(p256dh)=87),
 auth_key text not null check(length(auth_key)=22),
 last_event_at timestamptz not null default now(),
 next_check_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.native_push_subscriptions_v626 enable row level security;
revoke all on public.native_push_subscriptions_v626 from public,anon,authenticated;
grant all on public.native_push_subscriptions_v626 to service_role;
create index native_push_due_v626 on public.native_push_subscriptions_v626(next_check_at);
create or replace function public.native_push_keys_v626(p_public text default null,p_private text default null)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare result jsonb;
begin
 perform pg_advisory_xact_lock(626630);
 select decrypted_secret::jsonb into result from vault.decrypted_secrets where name='bakery_native_vapid_v626';
 if result is null and p_public ~ '^[A-Za-z0-9_-]{87}$' and p_private ~ '^[A-Za-z0-9_-]{43}$' then
  result=jsonb_build_object('publicKey',p_public,'privateKey',p_private);
  perform vault.create_secret(result::text,'bakery_native_vapid_v626','V626 private Web Push signing key');
 end if;
 return result;
end $$;
revoke all on function public.native_push_keys_v626(text,text) from public,anon,authenticated;
grant execute on function public.native_push_keys_v626(text,text) to service_role;
create or replace function public.claim_native_push_v626(p_token text)
returns setof public.native_push_subscriptions_v626 language plpgsql security invoker set search_path='' as $$
begin
 if p_token is null or not exists(select 1 from vault.decrypted_secrets where name='bakery_native_push_worker_v626' and decrypted_secret=p_token) then raise exception 'Unauthorized' using errcode='42501'; end if;
 return query with selected as (select endpoint from public.native_push_subscriptions_v626 s where next_check_at<=now() order by next_check_at limit 8 for update skip locked)
 update public.native_push_subscriptions_v626 s set next_check_at=now()+interval '10 minutes' from selected where s.endpoint=selected.endpoint returning s.*;
end $$;
revoke all on function public.claim_native_push_v626(text) from public,anon,authenticated;
grant execute on function public.claim_native_push_v626(text) to service_role;
select vault.create_secret(encode(extensions.gen_random_bytes(32),'hex'),'bakery_native_push_worker_v626') where not exists(select 1 from vault.secrets where name='bakery_native_push_worker_v626');
