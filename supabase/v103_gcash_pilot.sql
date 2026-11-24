
-- V103: isolated GCash pilot. Live payouts deliberately disabled.
create table if not exists public.gcash_settings (
 id boolean primary key default true check(id),
 fee_bps integer not null default 0 check(fee_bps between 0 and 10000),
 min_fee_cents bigint not null default 0 check(min_fee_cents between 0 and 100000),
 recipient_label text not null default '' check(length(recipient_label)<=100)
);
insert into public.gcash_settings(id) values(true) on conflict do nothing;
create table if not exists public.gcash_transactions (
 id uuid primary key default gen_random_uuid(),
 reference text not null check(reference ~ '^[0-9]{8,24}$'),
 amount_cents bigint not null check(amount_cents between 1 and 100000000),
 occurred_at timestamptz,
 sender_label text not null default '' check(length(sender_label)<=100),
 source text not null check(source in ('sms','email','history','owner','test')),
 is_test boolean not null default false,
 verified boolean not null default false,
 created_at timestamptz not null default now(),
 claim_state text not null default 'unclaimed' check(claim_state in ('unclaimed','reserved','claimed')),
 claim_by uuid,
 claim_at timestamptz,
 fee_cents bigint,
 archive_at timestamptz,
 unique(reference,is_test)
);
create table if not exists app_private.gcash_receipt_keys (
 fingerprint text not null, is_test boolean not null, primary key(fingerprint,is_test)
);
create table if not exists app_private.gcash_import_key (
 singleton boolean primary key default true check(singleton),
 digest text not null, rotated_at timestamptz not null default now()
);
alter table public.gcash_settings enable row level security;
alter table public.gcash_transactions enable row level security;
alter table app_private.gcash_receipt_keys enable row level security;
alter table app_private.gcash_import_key enable row level security;
revoke all on public.gcash_settings,public.gcash_transactions from public,anon,authenticated;
revoke all on app_private.gcash_receipt_keys,app_private.gcash_import_key from public,anon,authenticated;
grant select on public.gcash_settings,public.gcash_transactions to authenticated;
create policy gcash_settings_team_read on public.gcash_settings for select to authenticated using ((select app_private.is_team_member()));
create policy gcash_owner_read on public.gcash_transactions for select to authenticated using ((select app_private.is_owner()));
create function public.gcash_configure(p_bps integer,p_min bigint,p_recipient text) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not app_private.is_owner() then raise exception 'Owner required' using errcode='42501';end if;
 update public.gcash_settings set fee_bps=p_bps,min_fee_cents=p_min,recipient_label=left(btrim(p_recipient),100) where id;
end $$;
create function public.gcash_rotate_import_key() returns text language plpgsql security definer set search_path='' as $$
declare k text;
begin
 if auth.uid() is null or not app_private.is_owner() then raise exception 'Owner required' using errcode='42501';end if;
 k:=encode(extensions.gen_random_bytes(32),'hex');
 insert into app_private.gcash_import_key(singleton,digest) values(true,encode(extensions.digest(k,'sha256'),'hex'))
 on conflict(singleton) do update set digest=excluded.digest,rotated_at=now();
 return k;
end $$;
create function public.gcash_import_message(p_key text,p_source text,p_message text) returns jsonb language plpgsql security definer set search_path='' as $$
declare ref text; amt text; cents bigint; fp text;
begin
 -- This narrow, write-only endpoint accepts a revocable integration key.
 -- No messages, account secrets, balances, or transaction history are returned.
 if p_key is null or p_key !~ '^[a-f0-9]{64}$' or not exists(select 1 from app_private.gcash_import_key k where k.digest=encode(extensions.digest(p_key,'sha256'),'hex')) then raise exception 'Invalid integration key' using errcode='42501';end if;
 if p_source not in ('sms','email') or p_message is null or length(p_message)>4000 then return jsonb_build_object('accepted',false);end if;
 if p_message !~* '\m(you (have )?received|received (php|₱|p[0-9])|money received|received from)\M' or p_message ~* '\m(otp|mpin|verification code|one.time password|failed|reversed|declined|you (have )?sent|you paid|payment request|request money|pending)\M' then return jsonb_build_object('accepted',false);end if;
 ref:=substring(p_message from '(?i)(?:ref(?:erence)?[ .]*(?:no[.]?|number|#)?|transaction id)[ :#]*([0-9]{8,24})');
 amt:=substring(p_message from '(?i)(?:received[ :]+)(?:PHP[ ]*|₱[ ]*|P[ ]*)([0-9][0-9,]*(?:[.][0-9]{1,2})?)');
 if ref is null or amt is null then return jsonb_build_object('accepted',false);end if;
 cents:=round(replace(amt,',','')::numeric*100);
 if cents not between 1 and 100000000 then return jsonb_build_object('accepted',false);end if;
 fp:=encode(extensions.digest(ref,'sha256'),'hex');
 if exists(select 1 from app_private.gcash_receipt_keys where fingerprint=fp and not is_test) then return jsonb_build_object('accepted',true);end if;
 insert into public.gcash_transactions(reference,amount_cents,source) values(ref,cents,p_source) on conflict(reference,is_test) do nothing;
 return jsonb_build_object('accepted',true);
exception when numeric_value_out_of_range or invalid_text_representation then return jsonb_build_object('accepted',false);
end $$;
create function public.gcash_owner_record(p_ref text,p_amount bigint,p_time timestamptz,p_sender text,p_source text,p_test boolean) returns uuid language plpgsql security definer set search_path='' as $$
declare ident uuid; fp text;
begin
 if auth.uid() is null or not app_private.is_owner() then raise exception 'Owner required' using errcode='42501';end if;
 if p_ref !~ '^[0-9]{8,24}$' or p_amount not between 1 and 100000000 or p_time is null or p_time>now()+interval '5 minutes' or p_source not in ('owner','history','test') or (p_test is distinct from (p_source='test')) then raise exception 'Invalid incoming transaction';end if;
 fp:=encode(extensions.digest(p_ref,'sha256'),'hex');
 if exists(select 1 from app_private.gcash_receipt_keys where fingerprint=fp and is_test=p_test) then raise exception 'Already claimed or archived';end if;
 insert into public.gcash_transactions(reference,amount_cents,occurred_at,sender_label,source,is_test,verified)
 values(p_ref,p_amount,p_time,left(coalesce(p_sender,''),100),p_source,p_test,true)
 on conflict(reference,is_test) do update set occurred_at=excluded.occurred_at,sender_label=excluded.sender_label,verified=true
 where not gcash_transactions.verified and gcash_transactions.amount_cents=excluded.amount_cents and gcash_transactions.claim_state='unclaimed'
 returning id into ident;
 if ident is null then raise exception 'Duplicate reference or amount conflict; review existing record';end if;
 return ident;
end $$;
create function public.gcash_verify(p_ref text,p_amount bigint,p_time timestamptz,p_test boolean) returns jsonb language plpgsql security definer set search_path='' as $$
declare t public.gcash_transactions; f public.gcash_settings; fee bigint;
begin
 if auth.uid() is null or not app_private.is_team_member() then raise exception 'Team access required' using errcode='42501';end if;
 if p_ref !~ '^[0-9]{8,24}$' or p_amount not between 1 and 100000000 or p_test is null then raise exception 'Check reference and amount';end if;
 select * into t from public.gcash_transactions where reference=p_ref and is_test=p_test;
 if not found then
  if exists(select 1 from app_private.gcash_receipt_keys where fingerprint=encode(extensions.digest(p_ref,'sha256'),'hex') and is_test=p_test) then return jsonb_build_object('status','claimed','test',p_test);end if;
  return jsonb_build_object('status','pending','test',p_test);
 end if;
 if t.claim_state='claimed' then return jsonb_build_object('status','claimed','test',p_test);end if;
 if t.amount_cents<>p_amount or (t.occurred_at is not null and p_time is not null and abs(extract(epoch from t.occurred_at-p_time))>300) then return jsonb_build_object('status','suspicious','test',p_test);end if;
 if not t.verified or t.occurred_at is null or p_time is null then return jsonb_build_object('status','pending','test',p_test);end if;
 select * into f from public.gcash_settings where id;
 fee:=greatest(f.min_fee_cents,round(t.amount_cents::numeric*f.fee_bps/10000)::bigint);
 return jsonb_build_object('status',t.claim_state,'test',p_test,'amount_cents',t.amount_cents,'fee_cents',fee,'net_cents',greatest(0,t.amount_cents-fee),'reference',t.reference,'occurred_at',t.occurred_at,'recipient',f.recipient_label,'id',t.id,'claim_allowed',p_test and t.claim_state='unclaimed' and fee<t.amount_cents);
end $$;
create function public.gcash_test_claim(p_ref text,p_amount bigint,p_time timestamptz,p_complete boolean) returns jsonb language plpgsql security definer set search_path='' as $$
declare t public.gcash_transactions; f public.gcash_settings; fee bigint;
begin
 if auth.uid() is null or not app_private.is_team_member() then raise exception 'Team access required' using errcode='42501';end if;
 -- Test only. Cannot touch a live transaction.
 select * into t from public.gcash_transactions where reference=p_ref and is_test for update;
 if not found or not t.verified or t.amount_cents<>p_amount or t.occurred_at is null or p_time is null or abs(extract(epoch from t.occurred_at-p_time))>300 then raise exception 'Test verification failed';end if;
 if p_complete then
  if t.claim_state<>'reserved' or t.claim_by is distinct from auth.uid() then raise exception 'No reservation for this staff member';end if;
  update public.gcash_transactions set claim_state='claimed',claim_at=now() where id=t.id;
  insert into app_private.gcash_receipt_keys(fingerprint,is_test) values(encode(extensions.digest(p_ref,'sha256'),'hex'),true) on conflict do nothing;
  return jsonb_build_object('status','claimed','test',true);
 end if;
 if t.claim_state<>'unclaimed' then raise exception 'Already reserved or claimed';end if;
 select * into f from public.gcash_settings where id;
 fee:=greatest(f.min_fee_cents,round(t.amount_cents::numeric*f.fee_bps/10000)::bigint);
 if fee>=t.amount_cents then raise exception 'Invalid fee';end if;
 update public.gcash_transactions set claim_state='reserved',claim_by=auth.uid(),claim_at=now(),fee_cents=fee where id=t.id;
 return jsonb_build_object('status','reserved','test',true);
end $$;
create function public.gcash_archive_ack(p_ids uuid[]) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not app_private.is_owner() then raise exception 'Owner required' using errcode='42501';end if;
 if cardinality(p_ids)>500 then raise exception 'Too many records';end if;
 update public.gcash_transactions set archive_at=now() where id=any(p_ids) and claim_state='claimed';
end $$;
create function app_private.gcash_prune() returns void language plpgsql security definer set search_path='' as $$
begin
 insert into app_private.gcash_receipt_keys(fingerprint,is_test)
 select encode(extensions.digest(reference,'sha256'),'hex'),is_test from public.gcash_transactions where claim_state='claimed' and claim_at<now()-interval '5 days' and archive_at is not null on conflict do nothing;
 delete from public.gcash_transactions where claim_state='claimed' and claim_at<now()-interval '5 days' and archive_at is not null;
end $$;
revoke all on function app_private.gcash_prune() from public,anon,authenticated;
revoke all on function public.gcash_configure(integer,bigint,text),public.gcash_rotate_import_key(),public.gcash_owner_record(text,bigint,timestamptz,text,text,boolean),public.gcash_verify(text,bigint,timestamptz,boolean),public.gcash_test_claim(text,bigint,timestamptz,boolean),public.gcash_archive_ack(uuid[]) from public,anon,authenticated;
grant execute on function public.gcash_configure(integer,bigint,text),public.gcash_rotate_import_key(),public.gcash_owner_record(text,bigint,timestamptz,text,text,boolean),public.gcash_verify(text,bigint,timestamptz,boolean),public.gcash_test_claim(text,bigint,timestamptz,boolean),public.gcash_archive_ack(uuid[]) to authenticated;
revoke all on function public.gcash_import_message(text,text,text) from public,anon,authenticated;
grant execute on function public.gcash_import_message(text,text,text) to anon,authenticated;
select cron.schedule('jhb-gcash-prune-v103','25 19 * * *','select app_private.gcash_prune()');
