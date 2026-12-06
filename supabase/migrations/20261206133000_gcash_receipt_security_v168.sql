create table if not exists app_private.gcash_image_keys_v168(hash text primary key check(hash ~ '^[0-9a-f]{64}$'),reference text not null,signature bit(64),amount_cents bigint not null,created_at timestamptz not null default now());
alter table app_private.gcash_image_keys_v168 enable row level security;
revoke all on app_private.gcash_image_keys_v168 from public,anon,authenticated;
create index if not exists gcash_image_amount_v168 on app_private.gcash_image_keys_v168(amount_cents,created_at desc);
create table if not exists app_private.gcash_incidents_v168(id bigint generated always as identity primary key,reference text not null,amount_cents bigint not null,kind text not null,reason text not null,actor uuid not null,happened_at timestamptz not null default now());
alter table app_private.gcash_incidents_v168 enable row level security;
revoke all on app_private.gcash_incidents_v168 from public,anon,authenticated;
create index if not exists gcash_incidents_date_v168 on app_private.gcash_incidents_v168(happened_at desc);
create or replace function public.gcash_check_receipt_v168(p_ref text,p_amount bigint,p_time timestamptz,p_contact_name text,p_contact_number text,p_bank text,p_backup_ref text,p_trace_id text,p_wallet text,p_commit boolean,p_image_hash text default '',p_image_signature text default '')
returns jsonb language plpgsql security definer set search_path='' as $$
declare r jsonb; ref text; canonical text; prior text; sig bit(64); visual_match boolean:=false; state text; why text; event_kind text;
begin
 if auth.uid() is null or not app_private.is_team_member() then raise exception 'Team access required' using errcode='42501';end if;
 ref:=upper(regexp_replace(coalesce(p_ref,''),'[[:space:]-]','','g'));
 if ref !~ '^[A-Z0-9]{8,40}$' or ref !~ '[0-9]' or p_amount is null or p_amount not between 1 and 100000000 or p_time is null or p_time>now()+interval '5 minutes' or p_commit is null then raise exception 'Check reference, amount and actual receipt date/time';end if;
 if coalesce(p_image_hash,'')<>'' and p_image_hash !~ '^[0-9a-f]{64}$' then raise exception 'Invalid image fingerprint';end if;
 if coalesce(p_image_signature,'')<>'' and p_image_signature !~ '^[01]{64}$' then raise exception 'Invalid visual fingerprint';end if;
 if p_image_signature ~ '^[01]{64}$' then sig:=p_image_signature::bit(64);end if;
 perform pg_advisory_xact_lock(115123);
 canonical:=app_private.gcash_resolve_reference(ref,false);
 select k.reference into prior from app_private.gcash_image_keys_v168 k where k.hash=p_image_hash;
 if prior is not null and app_private.gcash_resolve_reference(prior,false)<>canonical then
  r:=jsonb_build_object('status','suspicious','reference',canonical,'reason','Identical receipt image previously submitted under a different reference.');
 else
  if sig is not null and bit_count(sig) between 8 and 56 and p_image_hash ~ '^[0-9a-f]{64}$' then
   select exists(select 1 from (select k.signature,k.reference from app_private.gcash_image_keys_v168 k where k.amount_cents=p_amount and k.created_at>=now()-interval '90 days' and k.signature is not null order by k.created_at desc limit 500) x where app_private.gcash_resolve_reference(x.reference,false)<>canonical and bit_count(x.signature # sig)<=3) into visual_match;
  end if;
  r:=public.gcash_record_receipt(ref,p_amount,p_time,p_contact_name,p_contact_number,p_bank,p_backup_ref,p_trace_id,p_wallet,p_commit);
  if r->>'status' in ('recorded','recorded_claim','already_claimed') and p_image_hash ~ '^[0-9a-f]{64}$' then insert into app_private.gcash_image_keys_v168(hash,reference,signature,amount_cents) values(p_image_hash,canonical,sig,p_amount) on conflict(hash) do nothing;end if;
 end if;
 state:=r->>'status';
 if state in ('already_claimed','suspicious','conflict') or (visual_match and state='recorded') then
  event_kind:=case when visual_match and state='recorded' then 'visual_warning' else state end;
  why:=coalesce(r->>'reason',case state when 'already_claimed' then 'Previously claimed reference scanned again' when 'conflict' then 'Conflicting receipt amount or timestamp' else 'Similar receipt image under another reference; review only' end);
  insert into app_private.gcash_incidents_v168(reference,amount_cents,kind,reason,actor)
  select canonical,p_amount,event_kind,left(why,240),auth.uid()
  where not exists(select 1 from app_private.gcash_incidents_v168 i where i.reference=canonical and i.actor=auth.uid() and i.kind=event_kind and i.happened_at>=now()-interval '30 seconds');
 end if;
 return r||jsonb_build_object('visual_warning',visual_match and state='recorded');
end $$;
revoke all on function public.gcash_check_receipt_v168(text,bigint,timestamptz,text,text,text,text,text,text,boolean,text,text) from public,anon;
grant execute on function public.gcash_check_receipt_v168(text,bigint,timestamptz,text,text,text,text,text,text,boolean,text,text) to authenticated;
create or replace function public.gcash_security_summary_v168() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb; epoch timestamptz;
begin
 if auth.uid() is null or not app_private.is_owner() then raise exception 'Owner required' using errcode='42501';end if;
 select started_at into epoch from app_private.gcash_active_epoch where singleton;
 select jsonb_build_object('count',count(*),'duplicate_attempts',count(*) filter(where kind='already_claimed'),'suspicious',count(*) filter(where kind in ('suspicious','conflict')),'visual_warnings',count(*) filter(where kind='visual_warning')) into result from app_private.gcash_incidents_v168 where happened_at>=epoch;
 return result||jsonb_build_object('incidents',coalesce((select jsonb_agg(to_jsonb(t) order by t.happened_at desc) from (select i.reference,i.amount_cents,i.kind,i.reason,i.happened_at,coalesce(p.full_name,'Team member') actor_name from app_private.gcash_incidents_v168 i left join public.profiles p on p.user_id=i.actor where i.happened_at>=epoch order by i.happened_at desc limit 100) t),'[]'::jsonb));
end $$;
revoke all on function public.gcash_security_summary_v168() from public,anon;
grant execute on function public.gcash_security_summary_v168() to authenticated;
