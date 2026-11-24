
-- V115: bank receipt reference support; alternate identifiers require owner confirmation.
alter table public.gcash_transactions drop constraint gcash_transactions_reference_check;
alter table public.gcash_transactions add constraint gcash_transactions_reference_check check(reference ~ '^[A-Z0-9]{8,40}$' and reference ~ '[0-9]');
alter table public.gcash_fraud_reports drop constraint gcash_fraud_reports_reference_check;
alter table public.gcash_fraud_reports add constraint gcash_fraud_reports_reference_check check(reference ~ '^[A-Z0-9]{8,40}$' and reference ~ '[0-9]');
alter table public.gcash_transactions add column receipt_bank text not null default '' check(receipt_bank in ('','landbank','gotyme'));
alter table public.gcash_transactions add column receipt_backup_ref text not null default '' check(receipt_backup_ref='' or receipt_backup_ref ~ '^[A-Z0-9]{8,40}$');
alter table public.gcash_transactions add column receipt_trace_id text not null default '' check(receipt_trace_id='' or receipt_trace_id ~ '^[0-9]{4,12}$');
alter table public.gcash_transactions add column receipt_destination text not null default '' check(length(receipt_destination)<=100);
create table app_private.gcash_verified_aliases(
 alias text not null check(alias ~ '^[A-Z0-9]{8,40}$' and alias ~ '[0-9]'),
 is_test boolean not null,
 transaction_id uuid not null references public.gcash_transactions(id) on delete cascade,
 primary key(alias,is_test)
);
alter table app_private.gcash_verified_aliases enable row level security;
revoke all on app_private.gcash_verified_aliases from public,anon,authenticated;
create function app_private.gcash_resolve_reference(p_ref text,p_test boolean) returns text language sql stable set search_path='' as $$
 select coalesce((select t.reference from app_private.gcash_verified_aliases a join public.gcash_transactions t on t.id=a.transaction_id where a.alias=p_ref and a.is_test=p_test),p_ref)
$$;
revoke all on function app_private.gcash_resolve_reference(text,boolean) from public,anon,authenticated;
CREATE OR REPLACE FUNCTION public.gcash_import_message(p_key text, p_source text, p_message text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare ref text; amt text; cents bigint; fp text;
begin
 -- This narrow, write-only endpoint accepts a revocable integration key.
 -- No messages, account secrets, balances, or transaction history are returned.
 if p_key is null or p_key !~ '^[a-f0-9]{64}$' or not exists(select 1 from app_private.gcash_import_key k where k.digest=encode(extensions.digest(p_key,'sha256'),'hex')) then raise exception 'Invalid integration key' using errcode='42501';end if;
 if p_source not in ('sms','email') or p_message is null or length(p_message)>4000 then return jsonb_build_object('accepted',false);end if;
 if p_message !~* '\m(you (have )?received|received (php|₱|p[0-9])|money received|received from)\M' or p_message ~* '\m(otp|mpin|verification code|one.time password|failed|reversed|declined|you (have )?sent|you paid|payment request|request money|pending)\M' then return jsonb_build_object('accepted',false);end if;
 ref:=substring(p_message from '(?i)(?:ref(?:erence)?[ .]*(?:no[.]?|number|#)?|transaction id)[ :#]*([A-Z0-9]{8,40})(?![A-Z0-9])');
 amt:=substring(p_message from '(?i)(?:received[ :]+)(?:PHP[ ]*|₱[ ]*|P[ ]*)([0-9][0-9,]*(?:[.][0-9]{1,2})?)');
 ref:=upper(ref);
 if ref is null or ref !~ '[0-9]' or amt is null then return jsonb_build_object('accepted',false);end if;
 cents:=round(replace(amt,',','')::numeric*100);
 if cents not between 1 and 100000000 then return jsonb_build_object('accepted',false);end if;
 perform pg_advisory_xact_lock(115123);
 if exists(select 1 from app_private.gcash_verified_aliases where alias=ref and not is_test) then return jsonb_build_object('accepted',true);end if;
 fp:=encode(extensions.digest(ref,'sha256'),'hex');
 if exists(select 1 from app_private.gcash_receipt_keys where fingerprint=fp and not is_test) then return jsonb_build_object('accepted',true);end if;
 insert into public.gcash_transactions(reference,amount_cents,source) values(ref,cents,p_source) on conflict(reference,is_test) do nothing;
 return jsonb_build_object('accepted',true);
exception when numeric_value_out_of_range or invalid_text_representation then return jsonb_build_object('accepted',false);
end $function$;
CREATE OR REPLACE FUNCTION public.gcash_owner_record(p_ref text, p_amount bigint, p_time timestamp with time zone, p_sender text, p_source text, p_test boolean)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare ident uuid; fp text;
begin
 if auth.uid() is null or not app_private.is_owner() then raise exception 'Owner required' using errcode='42501';end if;
 if p_ref !~ '^[A-Z0-9]{8,40}$' or p_amount not between 1 and 100000000 or p_time is null or p_time>now()+interval '5 minutes' or p_source not in ('owner','history','test') or (p_test is distinct from (p_source='test')) then raise exception 'Invalid incoming transaction';end if;
 perform pg_advisory_xact_lock(115123);
 if exists(select 1 from app_private.gcash_verified_aliases where alias=p_ref and is_test=p_test) then raise exception 'Reference already linked to an existing transaction';end if;
 fp:=encode(extensions.digest(p_ref,'sha256'),'hex');
 if exists(select 1 from app_private.gcash_receipt_keys where fingerprint=fp and is_test=p_test) then raise exception 'Already claimed or archived';end if;
 insert into public.gcash_transactions(reference,amount_cents,occurred_at,sender_label,source,is_test,verified)
 values(p_ref,p_amount,p_time,left(coalesce(p_sender,''),100),p_source,p_test,true)
 on conflict(reference,is_test) do update set occurred_at=excluded.occurred_at,sender_label=excluded.sender_label,verified=true
 where not gcash_transactions.verified and gcash_transactions.amount_cents=excluded.amount_cents and gcash_transactions.claim_state='unclaimed'
 returning id into ident;
 if ident is null then raise exception 'Duplicate reference or amount conflict; review existing record';end if;
 return ident;
end $function$;
CREATE OR REPLACE FUNCTION public.gcash_report_suspicious(p_ref text, p_amount bigint, p_test boolean, p_reason text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 if auth.uid() is null or not app_private.is_team_member() then raise exception 'Team access required' using errcode='42501';end if;
 if p_ref is null or p_ref !~ '^[A-Z0-9]{8,40}$' or p_amount is null or p_amount not between 1 and 100000000 or p_test is null or p_reason is null or p_reason not in ('recipient_mismatch','amount_mismatch','not_confirmed','other') then raise exception 'Invalid report';end if;
 insert into public.gcash_fraud_reports(reference,amount_cents,is_test,reason,reported_by)
 values(p_ref,p_amount,p_test,p_reason,auth.uid())
 on conflict(reference,amount_cents,is_test,reason,reported_by) do nothing;
end $function$;
CREATE OR REPLACE FUNCTION public.gcash_test_claim(p_ref text, p_amount bigint, p_time timestamp with time zone, p_complete boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare t public.gcash_transactions; f public.gcash_settings; fee bigint;
begin
 if auth.uid() is null or not app_private.is_team_member() then raise exception 'Team access required' using errcode='42501';end if;
 if p_ref is null or p_amount is null or p_complete is null or p_ref !~ '^[A-Z0-9]{8,40}$' or p_amount not between 1 and 100000000 then raise exception 'Check reference and amount';end if;
 -- Test only. Cannot touch a live transaction.
 p_ref:=app_private.gcash_resolve_reference(p_ref,true);
 select * into t from public.gcash_transactions where reference=p_ref and is_test for update;
 if not found or not t.verified or t.amount_cents<>p_amount or t.occurred_at is null or (p_time is not null and abs(extract(epoch from t.occurred_at-p_time))>300) then raise exception 'Test verification failed';end if;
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
 if p_ref is null or p_amount is null or p_ref !~ '^[A-Z0-9]{8,40}$' or p_amount not between 1 and 100000000 or p_test is null then raise exception 'Check reference and amount';end if;
 p_ref:=app_private.gcash_resolve_reference(p_ref,p_test);
 select * into t from public.gcash_transactions where reference=p_ref and is_test=p_test;
 if not found then
  if exists(select 1 from app_private.gcash_receipt_keys where fingerprint=encode(extensions.digest(p_ref,'sha256'),'hex') and is_test=p_test) then return jsonb_build_object('status','claimed','test',p_test);end if;
  return jsonb_build_object('status','pending','test',p_test);
 end if;
 if t.claim_state='claimed' then return jsonb_build_object('status','claimed','test',p_test);end if;
 if t.amount_cents<>p_amount then return jsonb_build_object('status','suspicious','test',p_test);end if;
 if not t.verified or t.occurred_at is null then return jsonb_build_object('status','pending','test',p_test);end if;
 if p_time is not null and abs(extract(epoch from t.occurred_at-p_time))>300 then return jsonb_build_object('status','suspicious','test',p_test,'receipt_time_mismatch',true);end if;
 select * into f from public.gcash_settings where id;
 fee:=case when t.claim_state='reserved' and t.fee_cents is not null then t.fee_cents else app_private.gcash_fixed_fee(t.amount_cents) end;
 return jsonb_build_object('status',t.claim_state,'test',p_test,'amount_cents',t.amount_cents,'fee_cents',fee,'net_cents',greatest(0,t.amount_cents-fee),'reference',t.reference,'occurred_at',t.occurred_at,'recipient',f.recipient_label,'receiving_number',f.receiving_number,'receipt_time_mismatch',coalesce(abs(extract(epoch from t.occurred_at-p_time))>300,false),'id',t.id,'claim_allowed',p_test and t.claim_state='unclaimed' and fee<t.amount_cents);
end $function$;
create function public.gcash_owner_record_bank(p_ref text,p_alias text,p_amount bigint,p_time timestamptz,p_sender text,p_source text,p_test boolean) returns uuid language plpgsql security definer set search_path='' as $$
declare t public.gcash_transactions; ident uuid;
begin
 if auth.uid() is null or not app_private.is_owner() then raise exception 'Owner required' using errcode='42501';end if;
 if p_ref is null or p_ref !~ '^[A-Z0-9]{8,40}$' or p_ref !~ '[0-9]' or p_amount is null or p_amount not between 1 and 100000000 or p_time is null or p_time>now()+interval '5 minutes' or p_test is null or p_source not in ('owner','history','test') or (p_test is distinct from (p_source='test')) then raise exception 'Invalid incoming transaction';end if;
 perform pg_advisory_xact_lock(115123);
 select * into t from public.gcash_transactions where reference=p_ref and is_test=p_test;
 if found and t.verified then
  if t.amount_cents<>p_amount or t.occurred_at is null or abs(extract(epoch from t.occurred_at-p_time))>300 then raise exception 'Existing payment details differ';end if;
  ident:=t.id;
 else
  ident:=public.gcash_owner_record(p_ref,p_amount,p_time,p_sender,p_source,p_test);
 end if;
 if coalesce(p_alias,'')<>'' and p_alias<>p_ref then
  if p_alias !~ '^[A-Z0-9]{8,40}$' or p_alias !~ '[0-9]' then raise exception 'Invalid alternate reference';end if;
  if exists(select 1 from public.gcash_transactions where reference=p_alias and is_test=p_test) or exists(select 1 from app_private.gcash_receipt_keys where fingerprint=encode(extensions.digest(p_alias,'sha256'),'hex') and is_test=p_test) then raise exception 'Alternate reference already exists; owner reconciliation required';end if;
  insert into app_private.gcash_verified_aliases(alias,is_test,transaction_id) values(p_alias,p_test,ident) on conflict(alias,is_test) do nothing;
  if not exists(select 1 from app_private.gcash_verified_aliases where alias=p_alias and is_test=p_test and transaction_id=ident) then raise exception 'Alternate reference already linked';end if;
 end if;
 return ident;
end $$;
create function app_private.gcash_bank_recipient(p_bank text,p_name text,p_number text,p_wallet text) returns jsonb language plpgsql set search_path='' as $$
declare f public.gcash_settings; n text; result jsonb; partial boolean:=false;
begin
 if coalesce(p_bank,'')='' then return app_private.gcash_recipient_check(p_name,p_number);end if;
 if p_bank not in ('landbank','gotyme') then raise exception 'Unknown bank receipt type';end if;
 select * into f from public.gcash_settings where id;
 if coalesce(p_wallet,'')<>'' and upper(btrim(p_wallet)) not in ('GCASH','G-XCHANGE, INC (GCASH)','G-XCHANGE, INC.') then return jsonb_build_object('receipt_recipient_mismatch',true,'receipt_recipient_match',false,'receipt_recipient_unreadable',false);end if;
 -- A bank label is not the recipient's legal name. LandBank's displayed short name
 -- is accepted only with the exact full destination number, as supplied by the owner.
 n:=regexp_replace(coalesce(p_number,''),'[^0-9]','','g');
 if n like '639%' then n:='0'||substring(n from 3);end if;
 if p_bank='gotyme' and coalesce(p_number,'') ~ '^[•●*xX]{3,}[ ]*[0-9]{4}$' then
  if upper(btrim(coalesce(p_wallet,'')))<>'GCASH' or coalesce(f.receiving_number,'')='' then return jsonb_build_object('receipt_recipient_unreadable',true,'receipt_recipient_match',false,'receipt_recipient_mismatch',false);end if;
  if n<>right(f.receiving_number,4) then return jsonb_build_object('receipt_recipient_mismatch',true,'receipt_recipient_match',false,'receipt_recipient_unreadable',false);end if;
  if upper(btrim(coalesce(p_name,''))) not in ('','GCASH') then
   result:=app_private.gcash_recipient_check(p_name,'');
   if (result->>'receipt_recipient_mismatch')::boolean or (result->>'receipt_recipient_unreadable')::boolean then return result;end if;
  end if;
  return jsonb_build_object('receipt_recipient_partial',true,'receipt_recipient_match',false,'receipt_recipient_mismatch',false,'receipt_recipient_unreadable',false);
 end if;
 if p_bank='landbank' and upper(btrim(coalesce(p_name,'')))='JOHAYRA' and n=f.receiving_number and upper(btrim(coalesce(p_wallet,'')))='GCASH' then
  return app_private.gcash_recipient_check('',p_number);
 end if;
 return app_private.gcash_recipient_check(case when upper(btrim(coalesce(p_name,'')))='GCASH' then '' else p_name end,p_number);
end $$;
revoke all on function app_private.gcash_bank_recipient(text,text,text,text) from public,anon,authenticated;
create function public.gcash_verify_bank_receipt(p_ref text,p_amount bigint,p_time timestamptz,p_test boolean,p_contact_name text,p_contact_number text,p_bank text,p_backup_ref text,p_trace_id text,p_wallet text) returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb; checks jsonb; n text;
begin
 if auth.uid() is null or not app_private.is_team_member() then raise exception 'Team access required' using errcode='42501';end if;
 if coalesce(p_bank,'')='' then return public.gcash_verify_receipt(p_ref,p_amount,p_time,p_test,p_contact_name,p_contact_number);end if;
 if coalesce(p_backup_ref,'')<>'' and p_backup_ref !~ '^[A-Z0-9]{8,40}$' then raise exception 'Check bank reference';end if;
 if coalesce(p_trace_id,'')<>'' and p_trace_id !~ '^[0-9]{4,12}$' then raise exception 'Check trace ID';end if;
 result:=public.gcash_verify(p_ref,p_amount,p_time,p_test);
 if result->>'status'='claimed' then return result;end if;
 checks:=app_private.gcash_bank_recipient(p_bank,p_contact_name,p_contact_number,p_wallet);
 if (checks->>'receipt_recipient_mismatch')::boolean or (checks->>'receipt_recipient_unreadable')::boolean then return jsonb_build_object('status','suspicious','test',p_test,'claim_allowed',false)||checks;end if;
 if result->>'status' in ('unclaimed','reserved') and result ? 'id' then
  n:=regexp_replace(coalesce(p_contact_number,''),'[^0-9]','','g');if n like '639%' then n:='0'||substring(n from 3);end if;
  update public.gcash_transactions set
   receipt_bank=case when receipt_bank='' then p_bank else receipt_bank end,
   receipt_backup_ref=case when receipt_backup_ref='' then coalesce(p_backup_ref,'') else receipt_backup_ref end,
   receipt_trace_id=case when receipt_trace_id='' then coalesce(p_trace_id,'') else receipt_trace_id end,
   receipt_destination=case when receipt_destination='' then left(concat_ws(' · ',nullif(p_wallet,''),nullif(p_contact_number,'')),100) else receipt_destination end,
   receipt_contact_name=case when receipt_contact_name='' then left(coalesce(p_contact_name,''),100) else receipt_contact_name end,
   receipt_contact_number=case when receipt_contact_number='' and n ~ '^09[0-9]{9}$' then n else receipt_contact_number end
  where id=(result->>'id')::uuid and verified and amount_cents=p_amount and is_test=p_test and claim_state in ('unclaimed','reserved');
 end if;
 return result||checks;
end $$;
create function public.gcash_mark_bank_test_claimed(p_ref text,p_amount bigint,p_time timestamptz,p_contact_name text,p_contact_number text,p_bank text,p_backup_ref text,p_trace_id text,p_wallet text) returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb;
begin
 if auth.uid() is null or not app_private.is_team_member() then raise exception 'Team access required' using errcode='42501';end if;
 result:=public.gcash_verify_bank_receipt(p_ref,p_amount,p_time,true,p_contact_name,p_contact_number,p_bank,p_backup_ref,p_trace_id,p_wallet);
 if result->>'status'<>'unclaimed' or not coalesce((result->>'claim_allowed')::boolean,false) then raise exception 'Test verification failed';end if;
 return public.gcash_mark_test_claimed(p_ref,p_amount,p_time);
end $$;
revoke all on function public.gcash_owner_record_bank(text,text,bigint,timestamptz,text,text,boolean),public.gcash_verify_bank_receipt(text,bigint,timestamptz,boolean,text,text,text,text,text,text),public.gcash_mark_bank_test_claimed(text,bigint,timestamptz,text,text,text,text,text,text) from public,anon,authenticated;
grant execute on function public.gcash_owner_record_bank(text,text,bigint,timestamptz,text,text,boolean),public.gcash_verify_bank_receipt(text,bigint,timestamptz,boolean,text,text,text,text,text,text),public.gcash_mark_bank_test_claimed(text,bigint,timestamptz,text,text,text,text,text,text) to authenticated;
create or replace function app_private.gcash_prune() returns void language plpgsql security definer set search_path='' as $$
begin
 insert into app_private.gcash_receipt_keys(fingerprint,is_test)
 select encode(extensions.digest(reference,'sha256'),'hex'),is_test from public.gcash_transactions where claim_state='claimed' and claim_at<now()-interval '5 days' and archive_at is not null on conflict do nothing;
 insert into app_private.gcash_receipt_keys(fingerprint,is_test)
 select encode(extensions.digest(a.alias,'sha256'),'hex'),a.is_test from app_private.gcash_verified_aliases a join public.gcash_transactions t on t.id=a.transaction_id where t.claim_state='claimed' and t.claim_at<now()-interval '5 days' and t.archive_at is not null on conflict do nothing;
 delete from public.gcash_transactions where claim_state='claimed' and claim_at<now()-interval '5 days' and archive_at is not null;
 delete from public.gcash_fraud_reports where reviewed_at<now()-interval '5 days';
end $$;
