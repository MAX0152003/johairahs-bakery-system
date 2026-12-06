create table if not exists app_private.gcash_receipt_log (
 reference text primary key check(reference ~ '^[A-Z0-9]{8,40}$'),
 submitted_reference text not null,
 amount_cents bigint not null check(amount_cents between 1 and 100000000),
 receipt_at timestamptz not null,
 first_scan_at timestamptz not null default now(),
 scan_by uuid not null,
 claim_at timestamptz,
 claim_by uuid,
 contact_name text not null default '',
 contact_number text not null default '',
 bank text not null default '',
 backup_ref text not null default '',
 trace_id text not null default '',
 wallet text not null default '',
 verified_payment boolean not null default false,
 check ((claim_at is null)=(claim_by is null))
);
alter table app_private.gcash_receipt_log enable row level security;
revoke all on app_private.gcash_receipt_log from public,anon,authenticated;
create or replace function public.gcash_record_receipt(p_ref text,p_amount bigint,p_time timestamptz,p_contact_name text,p_contact_number text,p_bank text,p_backup_ref text,p_trace_id text,p_wallet text,p_commit boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare canonical text; r app_private.gcash_receipt_log; t public.gcash_transactions; confirmed boolean:=false; fp text;
begin
 if auth.uid() is null or not app_private.is_team_member() then raise exception 'Team access required' using errcode='42501';end if;
 p_ref:=upper(regexp_replace(coalesce(p_ref,''),'[[:space:]-]','','g'));
 if p_ref !~ '^[A-Z0-9]{8,40}$' or p_ref !~ '[0-9]' or p_amount is null or p_amount not between 1 and 100000000 or p_time is null or p_time>now()+interval '5 minutes' or p_commit is null then raise exception 'Check reference, amount and actual receipt date/time';end if;
 if coalesce(p_bank,'') not in ('','landbank','gotyme') then raise exception 'Invalid receipt provider';end if;
 perform pg_advisory_xact_lock(115123);
 canonical:=app_private.gcash_resolve_reference(p_ref,false);
 select * into t from public.gcash_transactions where reference=canonical and not is_test for update;
 select * into r from app_private.gcash_receipt_log where reference=canonical or submitted_reference=p_ref order by (claim_at is not null) desc limit 1 for update;
 if t.claim_state='claimed' or r.claim_at is not null then
  return jsonb_build_object('status','already_claimed','reference',canonical,'claim_at',coalesce(r.claim_at,t.claim_at),'receipt_at',coalesce(r.receipt_at,t.occurred_at),'first_scan_at',r.first_scan_at,'amount_cents',coalesce(r.amount_cents,t.amount_cents),'verified_payment',coalesce(r.verified_payment,t.verified,false));
 end if;
 fp:=encode(extensions.digest(canonical,'sha256'),'hex');
 if exists(select 1 from app_private.gcash_receipt_keys where not is_test and fingerprint in (fp,encode(extensions.digest(p_ref,'sha256'),'hex'))) then
  return jsonb_build_object('status','already_claimed','reference',canonical,'archived',true);
 end if;
 if t.claim_state='reserved' then return jsonb_build_object('status','reserved','reference',canonical);end if;
 if (r.reference is not null and (r.amount_cents<>p_amount or abs(extract(epoch from r.receipt_at-p_time))>300)) or (t.id is not null and (t.amount_cents<>p_amount or (t.occurred_at is not null and abs(extract(epoch from t.occurred_at-p_time))>300))) then
  return jsonb_build_object('status','conflict','reference',canonical);
 end if;
 confirmed:=coalesce(t.verified,false) and t.occurred_at is not null;
 if r.reference is null then
  insert into app_private.gcash_receipt_log(reference,submitted_reference,amount_cents,receipt_at,scan_by,contact_name,contact_number,bank,backup_ref,trace_id,wallet,verified_payment)
  values(canonical,p_ref,p_amount,p_time,auth.uid(),left(coalesce(p_contact_name,''),100),left(coalesce(p_contact_number,''),20),coalesce(p_bank,''),left(coalesce(p_backup_ref,''),40),left(coalesce(p_trace_id,''),12),left(coalesce(p_wallet,''),40),confirmed)
  returning * into r;
 end if;
 if p_commit then
  if t.id is not null then
   update public.gcash_transactions set claim_state='claimed',claim_at=now(),claim_by=auth.uid(),fee_cents=app_private.gcash_fixed_fee(p_amount)
   where id=t.id and claim_state='unclaimed' and amount_cents=p_amount;
   if not found then raise exception 'Claim changed; check again';end if;
  end if;
  update app_private.gcash_receipt_log set claim_at=now(),claim_by=auth.uid(),verified_payment=confirmed
  where reference=r.reference and claim_at is null returning * into r;
  if not found then raise exception 'Already claimed';end if;
  insert into app_private.gcash_receipt_keys(fingerprint,is_test)
  select encode(extensions.digest(ref,'sha256'),'hex'),false from (select canonical as ref union select p_ref union select alias from app_private.gcash_verified_aliases where transaction_id=t.id and not is_test) keys on conflict do nothing;
 end if;
 return jsonb_build_object('status',case when p_commit then 'recorded_claim' else 'recorded' end,'reference',canonical,'amount_cents',r.amount_cents,'receipt_at',r.receipt_at,'first_scan_at',r.first_scan_at,'claim_at',r.claim_at,'verified_payment',confirmed);
end $$;
revoke all on function public.gcash_record_receipt(text,bigint,timestamptz,text,text,text,text,text,text,boolean) from public,anon;
grant execute on function public.gcash_record_receipt(text,bigint,timestamptz,text,text,text,text,text,text,boolean) to authenticated;
create or replace function public.gcash_receipt_log_summary()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 if auth.uid() is null or not app_private.is_owner() then raise exception 'Owner required' using errcode='42501';end if;
 select jsonb_build_object('scanned',count(*),'claimed',count(*) filter(where claim_at is not null),'unclaimed',count(*) filter(where claim_at is null),'claim_amount',coalesce(sum(amount_cents) filter(where claim_at is not null),0),'unverified_claim_amount',coalesce(sum(amount_cents) filter(where claim_at is not null and not verified_payment),0)) into result from app_private.gcash_receipt_log;
 return result||jsonb_build_object('records',coalesce((select jsonb_agg(to_jsonb(q) order by q.first_scan_at desc) from (select reference,submitted_reference,amount_cents,receipt_at,first_scan_at,scan_by,claim_at,claim_by,contact_name,contact_number,bank,backup_ref,trace_id,wallet,verified_payment from app_private.gcash_receipt_log order by first_scan_at desc limit 500) q),'[]'::jsonb));
end $$;
revoke all on function public.gcash_receipt_log_summary() from public,anon;
grant execute on function public.gcash_receipt_log_summary() to authenticated;