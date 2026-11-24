
-- V114: optional receipt recipient checks; independent confirmed payment still required.
alter table public.gcash_settings add column if not exists recipient_masked_label text not null default '' check(length(recipient_masked_label)<=100);
create or replace function app_private.gcash_name_key(v text) returns text language sql immutable set search_path='' as $$
 select regexp_replace(regexp_replace(upper(btrim(coalesce(v,''))),'[•●∙·…*]+','~','g'),'[[:space:].]+','','g')
$$;
revoke all on function app_private.gcash_name_key(text) from public,anon,authenticated;
create or replace function app_private.gcash_recipient_check(p_name text,p_number text) returns jsonb language plpgsql security invoker set search_path='' as $$
declare f public.gcash_settings; n text; k text; fullkey text; maskedkey text; name_result text:='not_provided'; number_result text:='not_provided';
begin
 select * into f from public.gcash_settings where id;
 if length(btrim(coalesce(p_number,'')))>0 then
  n:=regexp_replace(p_number,'[^0-9]','','g');
  if n like '639%' then n:='0'||substring(n from 3);end if;
  if p_number !~ '^[+0-9 ().-]+$' or n !~ '^09[0-9]{9}$' then number_result:='unreadable';
  elsif coalesce(f.receiving_number,'')='' then number_result:='unreadable';
  elsif n=f.receiving_number then number_result:='match';
  else number_result:='mismatch';end if;
 end if;
 if length(btrim(coalesce(p_name,'')))>0 then
  k:=app_private.gcash_name_key(p_name);fullkey:=app_private.gcash_name_key(f.recipient_label);maskedkey:=app_private.gcash_name_key(f.recipient_masked_label);
  if length(k)<2 or coalesce(fullkey,'')='' then name_result:='unreadable';
  elsif k=fullkey or (maskedkey<>'' and k=maskedkey) then name_result:='match';
  else name_result:='mismatch';end if;
 end if;
 return jsonb_build_object('receipt_recipient_mismatch',name_result='mismatch' or number_result='mismatch','receipt_recipient_unreadable',name_result='unreadable' or number_result='unreadable','receipt_recipient_match',(name_result='match' or number_result='match') and name_result in ('match','not_provided') and number_result in ('match','not_provided'));
end $$;
revoke all on function app_private.gcash_recipient_check(text,text) from public,anon,authenticated;
create or replace function public.gcash_verify_receipt(p_ref text,p_amount bigint,p_time timestamptz,p_test boolean,p_contact_name text,p_contact_number text) returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb; checks jsonb; n text; label text;
begin
 if auth.uid() is null or not app_private.is_team_member() then raise exception 'Team access required' using errcode='42501';end if;
 result:=public.gcash_verify(p_ref,p_amount,p_time,p_test);
 if result->>'status'='claimed' then return result;end if;
 checks:=app_private.gcash_recipient_check(p_contact_name,p_contact_number);
 if (checks->>'receipt_recipient_mismatch')::boolean or (checks->>'receipt_recipient_unreadable')::boolean then
  return jsonb_build_object('status','suspicious','test',p_test,'claim_allowed',false)||checks||jsonb_build_object('receipt_time_mismatch',coalesce((result->>'receipt_time_mismatch')::boolean,false));
 end if;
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
end $$;
create or replace function public.gcash_mark_receipt_test_claimed(p_ref text,p_amount bigint,p_time timestamptz,p_contact_name text,p_contact_number text) returns jsonb language plpgsql security definer set search_path='' as $$
declare checks jsonb;
begin
 if auth.uid() is null or not app_private.is_team_member() then raise exception 'Team access required' using errcode='42501';end if;
 checks:=app_private.gcash_recipient_check(p_contact_name,p_contact_number);
 if (checks->>'receipt_recipient_mismatch')::boolean or (checks->>'receipt_recipient_unreadable')::boolean then raise exception 'Receipt recipient verification failed';end if;
 return public.gcash_mark_test_claimed(p_ref,p_amount,p_time);
end $$;
revoke all on function public.gcash_verify_receipt(text,bigint,timestamptz,boolean,text,text),public.gcash_mark_receipt_test_claimed(text,bigint,timestamptz,text,text) from public,anon,authenticated;
grant execute on function public.gcash_verify_receipt(text,bigint,timestamptz,boolean,text,text),public.gcash_mark_receipt_test_claimed(text,bigint,timestamptz,text,text) to authenticated;
