-- V122: synchronized five-day financial summary; never delete or reset claim state.
create or replace function app_private.gcash_cycle_totals(p_now timestamptz,p_test boolean) returns jsonb
language sql stable set search_path='' as $$
 with cycle as (
  select date_bin(interval '5 days',p_now,'2026-11-24 00:00:00+08'::timestamptz) as starts
 ), records as (
  select t.*,c.starts,c.starts+interval '120 hours' as ends
  from public.gcash_transactions t cross join cycle c where t.is_test=p_test
 ), aggregate as (
  select
   coalesce(sum(amount_cents) filter(where verified and occurred_at>=starts and occurred_at<ends and occurred_at<=p_now),0) as received,
   count(*) filter(where verified and occurred_at>=starts and occurred_at<ends and occurred_at<=p_now) as verified_count,
   count(*) filter(where verified and claim_state='unclaimed' and occurred_at>=starts and occurred_at<ends and occurred_at<=p_now) as unclaimed,
   count(*) filter(where verified and claim_state='claimed' and claim_at>=starts and claim_at<ends and claim_at<=p_now) as claimed,
   coalesce(sum(fee_cents) filter(where verified and claim_state='claimed' and claim_at>=starts and claim_at<ends and claim_at<=p_now),0) as fees,
   coalesce(sum(amount_cents) filter(where not verified and created_at>=starts and created_at<ends and created_at<=p_now),0) as unreceived,
   coalesce(sum(amount_cents) filter(where verified and claim_state in ('unclaimed','reserved') and occurred_at>=starts and occurred_at<ends and occurred_at<=p_now),0) as unclaimed_amount,
   count(*) filter(where verified and claim_state in ('unclaimed','reserved') and (occurred_at<starts or occurred_at is null)) as carried_count,
   coalesce(sum(amount_cents) filter(where verified and claim_state in ('unclaimed','reserved') and (occurred_at<starts or occurred_at is null)),0) as carried_amount
  from records
 )
 select to_jsonb(a)||jsonb_build_object('cycle_start',c.starts,'cycle_end',c.starts+interval '120 hours','server_now',p_now)
 from aggregate a cross join cycle c
$$;
revoke all on function app_private.gcash_cycle_totals(timestamptz,boolean) from public,anon,authenticated;
create or replace function public.gcash_cycle_summary() returns jsonb
language plpgsql stable security definer set search_path='' as $$
begin
 if auth.uid() is null or not app_private.is_owner() then raise exception 'Owner required' using errcode='42501';end if;
 return jsonb_build_object('actual',app_private.gcash_cycle_totals(now(),false),'test',app_private.gcash_cycle_totals(now(),true));
end $$;
revoke all on function public.gcash_cycle_summary() from public,anon,authenticated;
grant execute on function public.gcash_cycle_summary() to authenticated;
