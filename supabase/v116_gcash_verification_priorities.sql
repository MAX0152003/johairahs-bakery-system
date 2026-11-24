-- V116: reference and amount are primary; bank names, alternate references and trace IDs are supporting records.
CREATE OR REPLACE FUNCTION app_private.gcash_bank_recipient(p_bank text, p_name text, p_number text, p_wallet text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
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
  if upper(btrim(coalesce(p_wallet,''))) not in ('GCASH','G-XCHANGE, INC (GCASH)','G-XCHANGE, INC.') or coalesce(f.receiving_number,'')='' then return jsonb_build_object('receipt_recipient_unreadable',true,'receipt_recipient_match',false,'receipt_recipient_mismatch',false);end if;
  if n<>right(f.receiving_number,4) then return jsonb_build_object('receipt_recipient_mismatch',true,'receipt_recipient_match',false,'receipt_recipient_unreadable',false);end if;
  return jsonb_build_object('receipt_recipient_partial',true,'receipt_recipient_match',false,'receipt_recipient_mismatch',false,'receipt_recipient_unreadable',false);
 end if;
 -- Bank destination names are informational only; do not validate them.
 return app_private.gcash_recipient_check('',p_number);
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
end $function$;