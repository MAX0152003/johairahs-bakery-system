
-- V111: claim simulation and independent suspicious-attempt reports.
-- No live payout authorization is introduced.
create table public.gcash_fraud_reports (
 id uuid primary key default gen_random_uuid(),
 reference text not null check(reference ~ '^[0-9]{8,24}$'),
 amount_cents bigint not null check(amount_cents between 1 and 100000000),
 is_test boolean not null,
 reason text not null check(reason in ('recipient_mismatch','amount_mismatch','not_confirmed','other')),
 reported_by uuid not null,
 reported_at timestamptz not null default now(),
 reviewed_at timestamptz,
 unique(reference,amount_cents,is_test,reason,reported_by)
);
alter table public.gcash_fraud_reports enable row level security;
revoke all on public.gcash_fraud_reports from public,anon,authenticated;
grant select on public.gcash_fraud_reports to authenticated;
create policy gcash_fraud_owner_read on public.gcash_fraud_reports for select to authenticated using ((select app_private.is_owner()));
create function public.gcash_report_suspicious(p_ref text,p_amount bigint,p_test boolean,p_reason text) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not app_private.is_team_member() then raise exception 'Team access required' using errcode='42501';end if;
 if p_ref is null or p_ref !~ '^[0-9]{8,24}$' or p_amount is null or p_amount not between 1 and 100000000 or p_test is null or p_reason is null or p_reason not in ('recipient_mismatch','amount_mismatch','not_confirmed','other') then raise exception 'Invalid report';end if;
 insert into public.gcash_fraud_reports(reference,amount_cents,is_test,reason,reported_by)
 values(p_ref,p_amount,p_test,p_reason,auth.uid())
 on conflict(reference,amount_cents,is_test,reason,reported_by) do nothing;
end $$;
create function public.gcash_review_report(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not app_private.is_owner() then raise exception 'Owner required' using errcode='42501';end if;
 update public.gcash_fraud_reports set reviewed_at=now() where id=p_id and reviewed_at is null;
end $$;
create function public.gcash_mark_test_claimed(p_ref text,p_amount bigint,p_time timestamptz) returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not app_private.is_team_member() then raise exception 'Team access required' using errcode='42501';end if;
 -- The existing row lock and claim checks operate in the same transaction.
 perform public.gcash_test_claim(p_ref,p_amount,p_time,false);
 return public.gcash_test_claim(p_ref,p_amount,p_time,true);
end $$;
revoke all on function public.gcash_report_suspicious(text,bigint,boolean,text),public.gcash_review_report(uuid),public.gcash_mark_test_claimed(text,bigint,timestamptz) from public,anon,authenticated;
grant execute on function public.gcash_report_suspicious(text,bigint,boolean,text),public.gcash_review_report(uuid),public.gcash_mark_test_claimed(text,bigint,timestamptz) to authenticated;
create or replace function app_private.gcash_prune() returns void language plpgsql security definer set search_path='' as $$
begin
 insert into app_private.gcash_receipt_keys(fingerprint,is_test)
 select encode(extensions.digest(reference,'sha256'),'hex'),is_test from public.gcash_transactions where claim_state='claimed' and claim_at<now()-interval '5 days' and archive_at is not null on conflict do nothing;
 delete from public.gcash_transactions where claim_state='claimed' and claim_at<now()-interval '5 days' and archive_at is not null;
 delete from public.gcash_fraud_reports where reviewed_at<now()-interval '5 days';
end $$;
