create table if not exists app_private.gcash_import_health_state (
 singleton boolean primary key default true check(singleton), last_accepted timestamptz, last_rejected timestamptz, last_reason text
);
alter table app_private.gcash_import_health_state enable row level security;
revoke all on app_private.gcash_import_health_state from public,anon,authenticated;
create or replace function public.gcash_check_import_key(p_key text)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not app_private.is_owner() then raise exception 'Owner required' using errcode='42501'; end if;
 p_key:=btrim(coalesce(p_key,''));
 return p_key ~ '^[a-f0-9]{64}$' and exists(select 1 from app_private.gcash_import_key k where k.digest=encode(extensions.digest(p_key,'sha256'),'hex'));
end $$;
create or replace function public.gcash_import_health()
returns jsonb language plpgsql security definer set search_path='' as $$
declare h app_private.gcash_import_health_state; sms bigint; email bigint;
begin
 if auth.uid() is null or not app_private.is_owner() then raise exception 'Owner required' using errcode='42501';end if;
 select * into h from app_private.gcash_import_health_state where singleton;
 select count(*) filter(where source='sms'),count(*) filter(where source='email') into sms,email from public.gcash_transactions where not is_test;
 return jsonb_build_object('configured',exists(select 1 from app_private.gcash_import_key),'last_accepted',h.last_accepted,'last_rejected',h.last_rejected,'last_reason',h.last_reason,'sms_count',sms,'email_count',email);
end $$;
revoke all on function public.gcash_check_import_key(text),public.gcash_import_health() from public,anon;
grant execute on function public.gcash_check_import_key(text),public.gcash_import_health() to authenticated;
create or replace function app_private.gcash_import_outcome(p_accepted boolean,p_reason text)
returns jsonb language plpgsql set search_path='' as $$
begin
 insert into app_private.gcash_import_health_state(singleton,last_accepted,last_rejected,last_reason) values(true,case when p_accepted then now() end,case when not p_accepted then now() end,case when not p_accepted then p_reason end)
 on conflict(singleton) do update set last_accepted=coalesce(excluded.last_accepted,gcash_import_health_state.last_accepted),last_rejected=coalesce(excluded.last_rejected,gcash_import_health_state.last_rejected),last_reason=coalesce(excluded.last_reason,gcash_import_health_state.last_reason);
 return jsonb_build_object('accepted',p_accepted,'reason',p_reason);
end $$;
revoke all on function app_private.gcash_import_outcome(boolean,text) from public,anon,authenticated;
create or replace function public.gcash_import_message(p_key text,p_source text,p_message text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare ref text; amt text; cents bigint; fp text; existing_amount bigint;
begin
 p_key:=btrim(coalesce(p_key,''));
 if p_key !~ '^[a-f0-9]{64}$' or not exists(select 1 from app_private.gcash_import_key k where k.digest=encode(extensions.digest(p_key,'sha256'),'hex')) then raise exception 'Invalid integration key' using errcode='42501';end if;
 if p_source is null or p_source not in ('sms','email') or p_message is null or length(p_message)>4000 then return app_private.gcash_import_outcome(false,'invalid_message');end if;
 p_message:=regexp_replace(replace(p_message,chr(160),' '),'[[:space:]]+',' ','g');
 if p_message !~* '\m(you (have )?received|received (php|₱|p[0-9])|money received|received from)\M' or p_message ~* '\m(otp|mpin|verification code|one.time password|failed|reversed|declined|you (have )?sent|you paid|payment request|request money|pending)\M' then return app_private.gcash_import_outcome(false,'not_incoming_payment');end if;
 ref:=upper(substring(p_message from '(?i)(?:ref(?:erence)?[ .]*(?:no[.]?|number|#)?|transaction id)[ :#]*([A-Z0-9]{8,40})(?![A-Z0-9])'));
 amt:=substring(p_message from '(?i)(?:received[ :]+)(?:PHP[ ]*|₱[ ]*|P[ ]*)([0-9][0-9,]*(?:[.][0-9]{1,2})?)');
 if ref is null or ref !~ '[0-9]' then return app_private.gcash_import_outcome(false,'reference_missing');end if;
 if amt is null then return app_private.gcash_import_outcome(false,'amount_missing');end if;
 cents:=round(replace(amt,',','')::numeric*100);
 if cents not between 1 and 100000000 then return app_private.gcash_import_outcome(false,'invalid_amount');end if;
 perform pg_advisory_xact_lock(115123);
 if exists(select 1 from app_private.gcash_verified_aliases where alias=ref and not is_test) then return app_private.gcash_import_outcome(true,'already_recorded');end if;
 fp:=encode(extensions.digest(ref,'sha256'),'hex');
 if exists(select 1 from app_private.gcash_receipt_keys where fingerprint=fp and not is_test) then return app_private.gcash_import_outcome(true,'already_recorded');end if;
 select amount_cents into existing_amount from public.gcash_transactions where reference=ref and not is_test;
 if found then
  if existing_amount<>cents then return app_private.gcash_import_outcome(false,'reference_amount_conflict');end if;
  return app_private.gcash_import_outcome(true,'already_recorded');
 end if;
 insert into public.gcash_transactions(reference,amount_cents,source) values(ref,cents,p_source) on conflict(reference,is_test) do nothing;
 return app_private.gcash_import_outcome(true,'pending_confirmation');
exception when numeric_value_out_of_range or invalid_text_representation then return app_private.gcash_import_outcome(false,'invalid_amount');
end $$;