-- V119: diagnostic flags only; preserve verification decisions.
CREATE OR REPLACE FUNCTION app_private.gcash_bank_recipient(p_bank text, p_name text, p_number text, p_wallet text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare f public.gcash_settings; n text; wallet text; missing text[]:=array[]::text[]; mismatch boolean:=false; partial boolean:=false; wrong text[]:=array[]::text[];
begin
 if coalesce(p_bank,'')='' then return jsonb_build_object('receipt_recipient_mismatch',false,'receipt_recipient_match',false,'receipt_recipient_unreadable',false);end if;
 if p_bank not in ('landbank','gotyme') then raise exception 'Unknown bank receipt type';end if;
 select * into f from public.gcash_settings where id;
 wallet:=regexp_replace(upper(coalesce(p_wallet,'')),'[^A-Z0-9]','','g');
 if wallet='' then missing:=array_append(missing,'GCash destination provider');
 elsif wallet not in ('GCASH','GXCHANGEINCGCASH','GXCHANGEINC') then mismatch:=true;wrong:=array_append(wrong,'Destination wallet / provider');end if;
 n:=regexp_replace(coalesce(p_number,''),'[^0-9]','','g');
 if n like '639%' then n:='0'||substring(n from 3);end if;
 if coalesce(f.receiving_number,'')='' then missing:=array_append(missing,'Registered account configuration');
 elsif btrim(coalesce(p_number,''))='' then missing:=array_append(missing,'Destination account number');
 elsif p_bank='gotyme' and (p_number ~ '^[•●*xX]{3,}[ ]*[0-9]{4}$' or p_number ~ '^[0-9]{4}$') then
  partial:=true;if n<>right(f.receiving_number,4) then mismatch:=true;wrong:=array_append(wrong,'Destination account ending');end if;
 elsif p_number ~ '^[+0-9 ().-]+$' and n ~ '^09[0-9]{9}$' then
  if n<>f.receiving_number then mismatch:=true;wrong:=array_append(wrong,'Destination account number');end if;
 else missing:=array_append(missing,'Readable destination account number');end if;
 -- Names are supporting information for all three providers.
 return jsonb_build_object('receipt_recipient_mismatch',mismatch,'receipt_recipient_unreadable',cardinality(missing)>0,'receipt_recipient_match',not mismatch and cardinality(missing)=0 and not partial,'receipt_recipient_partial',not mismatch and cardinality(missing)=0 and partial,'receipt_missing_fields',to_jsonb(missing),'receipt_mismatch_fields',to_jsonb(wrong));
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
  return jsonb_build_object('status','pending','test',p_test,'reference_not_found',true);
 end if;
 if t.claim_state='claimed' then return jsonb_build_object('status','claimed','test',p_test);end if;
 if t.amount_cents<>p_amount then return jsonb_build_object('status','suspicious','test',p_test,'receipt_amount_mismatch',true);end if;
 if not t.verified or t.occurred_at is null then return jsonb_build_object('status','pending','test',p_test,'incoming_unconfirmed',true);end if;
 if p_time is not null and abs(extract(epoch from t.occurred_at-p_time))>300 then return jsonb_build_object('status','suspicious','test',p_test,'receipt_time_mismatch',true);end if;
 select * into f from public.gcash_settings where id;
 fee:=case when t.claim_state='reserved' and t.fee_cents is not null then t.fee_cents else app_private.gcash_fixed_fee(t.amount_cents) end;
 return jsonb_build_object('status',t.claim_state,'test',p_test,'amount_cents',t.amount_cents,'fee_cents',fee,'net_cents',greatest(0,t.amount_cents-fee),'reference',t.reference,'occurred_at',t.occurred_at,'recipient',f.recipient_label,'receiving_number',f.receiving_number,'receipt_time_mismatch',coalesce(abs(extract(epoch from t.occurred_at-p_time))>300,false),'id',t.id,'claim_allowed',p_test and t.claim_state='unclaimed' and fee<t.amount_cents);
end $function$;