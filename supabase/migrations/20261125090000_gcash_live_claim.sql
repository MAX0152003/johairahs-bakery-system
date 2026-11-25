create or replace function public.gcash_live_bank_receipt(p_ref text,p_amount bigint,p_time timestamptz,p_contact_name text,p_contact_number text,p_bank text,p_backup_ref text,p_trace_id text,p_wallet text,p_commit boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb; t public.gcash_transactions; canonical text; fee bigint;
begin
 if auth.uid() is null or not app_private.is_team_member() then raise exception 'Team access required' using errcode='42501'; end if;
 if p_commit is null or p_ref is null or p_ref !~ '^[A-Z0-9]{8,40}$' or p_amount is null or p_amount not between 1 and 100000000 then raise exception 'Check reference and amount'; end if;
 if p_commit then
  perform pg_advisory_xact_lock(115123);
  canonical:=app_private.gcash_resolve_reference(p_ref,false);
  select * into t from public.gcash_transactions where reference=canonical and is_test=false for update;
 end if;
 result:=public.gcash_verify_bank_receipt(p_ref,p_amount,p_time,false,p_contact_name,p_contact_number,p_bank,p_backup_ref,p_trace_id,p_wallet);
 fee:=coalesce((result->>'fee_cents')::bigint,p_amount);
 if result->>'status' is distinct from 'unclaimed' or fee>=p_amount or fee<0 then
  return result||jsonb_build_object('claim_allowed',false,'release_authorized',false);
 end if;
 if not p_commit then return result||jsonb_build_object('claim_allowed',true,'release_authorized',false); end if;
 if t.id is null or t.id is distinct from (result->>'id')::uuid or not t.verified or t.claim_state<>'unclaimed' or t.amount_cents<>p_amount then raise exception 'Payment no longer available; do not release cash'; end if;
 update public.gcash_transactions set claim_state='claimed',claim_by=auth.uid(),claim_at=now(),fee_cents=fee where id=t.id and is_test=false and verified and claim_state='unclaimed';
 if not found then raise exception 'Payment no longer available; do not release cash'; end if;
 insert into app_private.gcash_receipt_keys(fingerprint,is_test)
 select encode(extensions.digest(ref,'sha256'),'hex'),false from (select canonical as ref union select alias from app_private.gcash_verified_aliases where transaction_id=t.id and is_test=false) q on conflict do nothing;
 return result||jsonb_build_object('status','claimed','claim_allowed',false,'release_authorized',true,'test',false);
end $$;
revoke all on function public.gcash_live_bank_receipt(text,bigint,timestamptz,text,text,text,text,text,text,boolean) from public,anon;
grant execute on function public.gcash_live_bank_receipt(text,bigint,timestamptz,text,text,text,text,text,text,boolean) to authenticated;