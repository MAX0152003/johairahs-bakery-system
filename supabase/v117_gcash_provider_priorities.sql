
-- V117: prioritize confirmed reference and amount, apply provider-specific destination checks.
create or replace function app_private.gcash_bank_recipient(p_bank text,p_name text,p_number text,p_wallet text) returns jsonb language plpgsql set search_path='' as $$
declare f public.gcash_settings; n text; wallet text; missing text[]:=array[]::text[]; mismatch boolean:=false; partial boolean:=false;
begin
 if coalesce(p_bank,'')='' then return jsonb_build_object('receipt_recipient_mismatch',false,'receipt_recipient_match',false,'receipt_recipient_unreadable',false);end if;
 if p_bank not in ('landbank','gotyme') then raise exception 'Unknown bank receipt type';end if;
 select * into f from public.gcash_settings where id;
 wallet:=regexp_replace(upper(coalesce(p_wallet,'')),'[^A-Z0-9]','','g');
 if wallet='' then missing:=array_append(missing,'GCash destination provider');
 elsif wallet not in ('GCASH','GXCHANGEINCGCASH','GXCHANGEINC') then mismatch:=true;end if;
 n:=regexp_replace(coalesce(p_number,''),'[^0-9]','','g');
 if n like '639%' then n:='0'||substring(n from 3);end if;
 if coalesce(f.receiving_number,'')='' then missing:=array_append(missing,'Registered account configuration');
 elsif btrim(coalesce(p_number,''))='' then missing:=array_append(missing,'Destination account number');
 elsif p_bank='gotyme' and (p_number ~ '^[•●*xX]{3,}[ ]*[0-9]{4}$' or p_number ~ '^[0-9]{4}$') then
  partial:=true;if n<>right(f.receiving_number,4) then mismatch:=true;end if;
 elsif p_number ~ '^[+0-9 ().-]+$' and n ~ '^09[0-9]{9}$' then
  if n<>f.receiving_number then mismatch:=true;end if;
 else missing:=array_append(missing,'Readable destination account number');end if;
 -- Names are supporting information for all three providers.
 return jsonb_build_object('receipt_recipient_mismatch',mismatch,'receipt_recipient_unreadable',cardinality(missing)>0,'receipt_recipient_match',not mismatch and cardinality(missing)=0 and not partial,'receipt_recipient_partial',not mismatch and cardinality(missing)=0 and partial,'receipt_missing_fields',to_jsonb(missing));
end $$;
revoke all on function app_private.gcash_bank_recipient(text,text,text,text) from public,anon,authenticated;
CREATE OR REPLACE FUNCTION public.gcash_mark_receipt_test_claimed(p_ref text, p_amount bigint, p_time timestamp with time zone, p_contact_name text, p_contact_number text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare checks jsonb;
begin
 if auth.uid() is null or not app_private.is_team_member() then raise exception 'Team access required' using errcode='42501';end if;
 return public.gcash_mark_test_claimed(p_ref,p_amount,p_time);
end $function$;
CREATE OR REPLACE FUNCTION public.gcash_verify_bank_receipt(p_ref text, p_amount bigint, p_time timestamp with time zone, p_test boolean, p_contact_name text, p_contact_number text, p_bank text, p_backup_ref text, p_trace_id text, p_wallet text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare result jsonb; checks jsonb; n text;
begin
 if auth.uid() is null or not app_private.is_team_member() then raise exception 'Team access required' using errcode='42501';end if;
 if coalesce(p_bank,'')='' then return public.gcash_verify_receipt(p_ref,p_amount,p_time,p_test,p_contact_name,p_contact_number);end if;
 if coalesce(p_backup_ref,'')<>'' and p_backup_ref !~ '^[A-Z0-9]{8,40}$' then p_backup_ref:='';end if;
 if coalesce(p_trace_id,'')<>'' and p_trace_id !~ '^[0-9]{4,12}$' then p_trace_id:='';end if;
 result:=public.gcash_verify(p_ref,p_amount,p_time,p_test);
 if result->>'status' not in ('unclaimed','reserved') then return result;end if;
 checks:=app_private.gcash_bank_recipient(p_bank,p_contact_name,p_contact_number,p_wallet);
 if (checks->>'receipt_recipient_mismatch')::boolean then return jsonb_build_object('status','suspicious','test',p_test,'claim_allowed',false)||checks;end if;
 if p_bank='landbank' and p_ref !~ '^[0-9]{8,24}$' then return jsonb_build_object('status','pending','test',p_test,'claim_allowed',false,'receipt_primary_missing',true,'receipt_missing_fields',jsonb_build_array('InstaPay reference number'));end if;
 if p_time is null or (checks->>'receipt_recipient_unreadable')::boolean then
  return jsonb_build_object('status','pending','test',p_test,'claim_allowed',false,'receipt_primary_missing',true,'receipt_missing_fields',coalesce(checks->'receipt_missing_fields','[]'::jsonb)||case when p_time is null then jsonb_build_array('Transaction date and time') else '[]'::jsonb end);
 end if;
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
end $function$;
CREATE OR REPLACE FUNCTION public.gcash_verify_receipt(p_ref text, p_amount bigint, p_time timestamp with time zone, p_test boolean, p_contact_name text, p_contact_number text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare result jsonb; checks jsonb; n text; label text;
begin
 if auth.uid() is null or not app_private.is_team_member() then raise exception 'Team access required' using errcode='42501';end if;
 result:=public.gcash_verify(p_ref,p_amount,p_time,p_test);
 if result->>'status' not in ('unclaimed','reserved') then return result;end if;
 checks:=jsonb_build_object('receipt_recipient_mismatch',false,'receipt_recipient_match',false,'receipt_recipient_unreadable',false);
 if result->>'status' in ('unclaimed','reserved') and result ? 'id' then
  label:=left(btrim(coalesce(p_contact_name,'')),100);
  n:=regexp_replace(coalesce(p_contact_number,''),'[^0-9]','','g');
  if n like '639%' then n:='0'||substring(n from 3);end if;
  if n !~ '^09[0-9]{9}$' then n:='';end if;
  update public.gcash_transactions set
   receipt_contact_name=case when receipt_contact_name='' then label else receipt_contact_name end,
   receipt_contact_number=case when receipt_contact_number='' then n else receipt_contact_number end
  where id=(result->>'id')::uuid and verified and amount_cents=p_amount and is_test=p_test and claim_state in ('unclaimed','reserved')
   and (p_time is null or abs(extract(epoch from occurred_at-p_time))<=300)
   and ((receipt_contact_name='' and label<>'') or (receipt_contact_number='' and n<>''));
 end if;
 return result||checks;
end $function$;