-- V109: reference + exact amount are sufficient for staff verification.
alter table public.gcash_settings add column if not exists receiving_number text not null default '' check(receiving_number='' or receiving_number ~ '^09[0-9]{9}$');
create or replace function public.gcash_set_receiving_account(p_name text,p_number text) returns void language plpgsql security definer set search_path='' as $$
declare n text;
begin
 if auth.uid() is null or not app_private.is_owner() then raise exception 'Owner required' using errcode='42501';end if;
 if p_name is null or length(btrim(p_name)) not between 1 and 100 then raise exception 'Enter receiving account name';end if;
 n:=regexp_replace(coalesce(p_number,''),'[^0-9]','','g');
 if n like '639%' then n:='0'||substring(n from 3);end if;
 if n<>'' and n !~ '^09[0-9]{9}$' then raise exception 'Enter a valid Philippine mobile number';end if;
 update public.gcash_settings set recipient_label=btrim(p_name),receiving_number=n where id;
end $$;
revoke all on function public.gcash_set_receiving_account(text,text) from public,anon,authenticated;
grant execute on function public.gcash_set_receiving_account(text,text) to authenticated;
-- V108: reference and amount suffice for matching a trusted confirmed record. Timestamp is advisory. Real payouts remain disabled.
CREATE OR REPLACE FUNCTION public.gcash_test_claim(p_ref text, p_amount bigint, p_time timestamp with time zone, p_complete boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare t public.gcash_transactions; f public.gcash_settings; fee bigint;
begin
 if auth.uid() is null or not app_private.is_team_member() then raise exception 'Team access required' using errcode='42501';end if;
 if p_ref is null or p_amount is null or p_complete is null or p_ref !~ '^[0-9]{8,24}$' or p_amount not between 1 and 100000000 then raise exception 'Check reference and amount';end if;
 -- Test only. Cannot touch a live transaction.
 select * into t from public.gcash_transactions where reference=p_ref and is_test for update;
 if not found or not t.verified or t.amount_cents<>p_amount or t.occurred_at is null then raise exception 'Test verification failed';end if;
 if p_complete then
  if t.claim_state<>'reserved' or t.claim_by is distinct from auth.uid() then raise exception 'No reservation for this staff member';end if;
  update public.gcash_transactions set claim_state='claimed',claim_at=now() where id=t.id;
  insert into app_private.gcash_receipt_keys(fingerprint,is_test) values(encode(extensions.digest(p_ref,'sha256'),'hex'),true) on conflict do nothing;
  return jsonb_build_object('status','claimed','test',true);
 end if;
 if t.claim_state<>'unclaimed' then raise exception 'Already reserved or claimed';end if;
 select * into f from public.gcash_settings where id;
 fee:=app_private.gcash_fixed_fee(t.amount_cents);
 if fee>=t.amount_cents then raise exception 'Invalid fee';end if;
 update public.gcash_transactions set claim_state='reserved',claim_by=auth.uid(),claim_at=now(),fee_cents=fee where id=t.id;
 return jsonb_build_object('status','reserved','test',true);
end $function$;
CREATE OR REPLACE FUNCTION public.gcash_verify(p_ref text, p_amount bigint, p_time timestamp with time zone, p_test boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare t public.gcash_transactions; f public.gcash_settings; fee bigint;
begin
 if auth.uid() is null or not app_private.is_team_member() then raise exception 'Team access required' using errcode='42501';end if;
 if p_ref is null or p_amount is null or p_ref !~ '^[0-9]{8,24}$' or p_amount not between 1 and 100000000 or p_test is null then raise exception 'Check reference and amount';end if;
 select * into t from public.gcash_transactions where reference=p_ref and is_test=p_test;
 if not found then
  if exists(select 1 from app_private.gcash_receipt_keys where fingerprint=encode(extensions.digest(p_ref,'sha256'),'hex') and is_test=p_test) then return jsonb_build_object('status','claimed','test',p_test);end if;
  return jsonb_build_object('status','pending','test',p_test);
 end if;
 if t.claim_state='claimed' then return jsonb_build_object('status','claimed','test',p_test);end if;
 if t.amount_cents<>p_amount then return jsonb_build_object('status','suspicious','test',p_test);end if;
 if not t.verified or t.occurred_at is null then return jsonb_build_object('status','pending','test',p_test);end if;
 select * into f from public.gcash_settings where id;
 fee:=case when t.claim_state='reserved' and t.fee_cents is not null then t.fee_cents else app_private.gcash_fixed_fee(t.amount_cents) end;
 return jsonb_build_object('status',t.claim_state,'test',p_test,'amount_cents',t.amount_cents,'fee_cents',fee,'net_cents',greatest(0,t.amount_cents-fee),'reference',t.reference,'occurred_at',t.occurred_at,'recipient',f.recipient_label,'receiving_number',f.receiving_number,'receipt_time_mismatch',coalesce(abs(extract(epoch from t.occurred_at-p_time))>300,false),'id',t.id,'claim_allowed',p_test and t.claim_state='unclaimed' and fee<t.amount_cents);
end $function$;