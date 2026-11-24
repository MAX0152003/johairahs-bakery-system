-- V123: gross claimed amount follows claim completion date, fees remain separate.
CREATE OR REPLACE FUNCTION app_private.gcash_cycle_totals(p_now timestamp with time zone, p_test boolean)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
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
   coalesce(sum(amount_cents) filter(where verified and claim_state='claimed' and claim_at>=starts and claim_at<ends and claim_at<=p_now),0) as claimed_money,
   coalesce(sum(fee_cents) filter(where verified and claim_state='claimed' and claim_at>=starts and claim_at<ends and claim_at<=p_now),0) as fees,
   coalesce(sum(amount_cents) filter(where not verified and created_at>=starts and created_at<ends and created_at<=p_now),0) as unreceived,
   coalesce(sum(amount_cents) filter(where verified and claim_state in ('unclaimed','reserved') and occurred_at>=starts and occurred_at<ends and occurred_at<=p_now),0) as unclaimed_amount,
   count(*) filter(where verified and claim_state in ('unclaimed','reserved') and (occurred_at<starts or occurred_at is null)) as carried_count,
   coalesce(sum(amount_cents) filter(where verified and claim_state in ('unclaimed','reserved') and (occurred_at<starts or occurred_at is null)),0) as carried_amount
  from records
 )
 select to_jsonb(a)||jsonb_build_object('cycle_start',c.starts,'cycle_end',c.starts+interval '120 hours','server_now',p_now)
 from aggregate a cross join cycle c
$function$;
revoke all on function app_private.gcash_cycle_totals(timestamptz,boolean) from public,anon,authenticated;
