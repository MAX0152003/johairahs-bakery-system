-- One-time first Owner signup migration template.
-- The live bakery database has already received this migration.
-- For a new Supabase project, replace REPLACE_WITH_RANDOM_SHA256_HASH with the
-- SHA-256 hex digest of a newly generated 24+-byte random setup code.
-- Never store the plain setup code in the public app, GitHub, or SQL migrations.
create schema if not exists app_private;
create table if not exists app_private.owner_bootstrap (
 singleton boolean primary key default true check(singleton),
 code_hash text not null,
 used_at timestamptz,
 used_by uuid references auth.users(id)
);
alter table app_private.owner_bootstrap enable row level security;
revoke all on app_private.owner_bootstrap from public, anon, authenticated;
insert into app_private.owner_bootstrap(singleton,code_hash)
values (true, 'REPLACE_WITH_RANDOM_SHA256_HASH')
on conflict (singleton) do nothing;
create table if not exists public.setup_state (
 singleton boolean primary key default true check(singleton),
 owner_registration_open boolean not null default true
);
insert into public.setup_state(singleton,owner_registration_open)
values(true,true) on conflict(singleton) do nothing;
alter table public.setup_state enable row level security;
revoke all on public.setup_state from anon,authenticated;
grant select on public.setup_state to anon,authenticated;
create policy public_read_setup_state on public.setup_state
for select to anon,authenticated using(true);
create or replace function public.claim_first_owner(p_setup_code text,p_full_name text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare v_user uuid := (select auth.uid()); v_name text := trim(coalesce(p_full_name,'')); v_usable boolean;
begin
 if v_user is null then raise exception 'Sign in with your verified email before finishing Owner setup'; end if;
 if char_length(v_name)<2 or char_length(v_name)>80 then raise exception 'Name must be between 2 and 80 characters'; end if;
 if not exists(select 1 from auth.users where id=v_user and email_confirmed_at is not null) then
  raise exception 'Confirm your email before activating your Owner account'; end if;
 perform pg_catalog.pg_advisory_xact_lock(918265211);
 if exists(select 1 from public.profiles where role='owner') then raise exception 'Owner account is already configured'; end if;
 select exists(select 1 from app_private.owner_bootstrap where singleton and used_at is null
  and code_hash=pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(coalesce(p_setup_code,''),'UTF8')),'hex'))
 into v_usable;
 if not v_usable then raise exception 'Invalid or expired Owner setup code'; end if;
 insert into public.profiles(user_id,full_name,role,active) values(v_user,v_name,'owner',true);
 update app_private.owner_bootstrap set used_at=now(),used_by=v_user where singleton and used_at is null;
 update public.setup_state set owner_registration_open=false where singleton;
 return jsonb_build_object('success',true,'role','owner');
end;$$;
revoke all on function public.claim_first_owner(text,text) from public,anon;
grant execute on function public.claim_first_owner(text,text) to authenticated;
