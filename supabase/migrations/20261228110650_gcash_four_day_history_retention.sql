create or replace function app_private.gcash_prune()
returns void
language plpgsql
security definer
set search_path=''
as $function$
begin
  delete from app_private.gcash_receipt_log
  where first_scan_at < now() - interval '4 days';

  delete from app_private.gcash_incidents_v168
  where happened_at < now() - interval '4 days';

  delete from app_private.gcash_image_keys_v168
  where created_at < now() - interval '90 days';

  insert into app_private.gcash_receipt_keys(fingerprint,is_test)
  select encode(extensions.digest(reference,'sha256'),'hex'),is_test
  from public.gcash_transactions
  where claim_state='claimed'
    and claim_at < now() - interval '4 days'
    and archive_at is not null
  on conflict do nothing;

  insert into app_private.gcash_receipt_keys(fingerprint,is_test)
  select encode(extensions.digest(a.alias,'sha256'),'hex'),a.is_test
  from app_private.gcash_verified_aliases a
  join public.gcash_transactions t on t.id=a.transaction_id
  where t.claim_state='claimed'
    and t.claim_at < now() - interval '4 days'
    and t.archive_at is not null
  on conflict do nothing;

  delete from public.gcash_transactions
  where claim_state='claimed'
    and claim_at < now() - interval '4 days'
    and archive_at is not null;

  delete from public.gcash_fraud_reports
  where reviewed_at < now() - interval '4 days';
end
$function$;

revoke all on function app_private.gcash_prune() from public, anon, authenticated;
