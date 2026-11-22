-- V63: autonomous catalog maintenance refreshes incomplete items with measured backoff.
CREATE OR REPLACE FUNCTION public.claim_catalog_maintenance(p_token text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  merged integer;
  jobs jsonb;
begin
  if not app_private.valid_barcode_worker_token(p_token) then
    raise exception 'Invalid worker token' using errcode = '42501';
  end if;
  merged := app_private.merge_catalog_duplicates();
  with due as (
    select p.id from public.products p left join app_private.catalog_photo_checks c on c.product_id = p.id
    where p.active and (c.product_id is null or c.next_check_at <= now())
    order by (nullif(trim(p.brand),'') is null) desc,
      (coalesce(p.image_url,'') ~* 'google.com/aclk|encrypted-tbn[0-9]*.gstatic.com') desc,
      (nullif(trim(p.metadata_source),'') is null) desc,
      c.next_check_at nulls first, p.created_at, p.id
    limit 3 for update of p skip locked
  ), claim as (
    insert into app_private.catalog_photo_checks (product_id,next_check_at,lease_id)
    select id, now() + interval '10 minutes', gen_random_uuid() from due
    on conflict (product_id) do update set next_check_at = excluded.next_check_at, lease_id = excluded.lease_id
    where app_private.catalog_photo_checks.next_check_at <= now()
    returning product_id, lease_id
  ) select coalesce(jsonb_agg(to_jsonb(claim)), '[]'::jsonb) into jobs from claim;
  return jsonb_build_object('merged', merged, 'jobs', jobs);
end $function$
;
CREATE OR REPLACE FUNCTION public.finish_catalog_maintenance(p_id uuid, p_lease uuid, p_retry boolean)
 RETURNS boolean
 LANGUAGE sql
 SET search_path TO ''
AS $function$
  with finished as (
    update app_private.catalog_photo_checks
    set next_check_at = now() + case
        when p_retry then interval '3 hours'
        when exists(select 1 from public.products p
          where p.id=p_id and p.active=true and (
           nullif(trim(p.brand),'') is null OR
           nullif(trim(p.pack_size),'') is null OR
           nullif(trim(p.metadata_source),'') is null OR
           coalesce(p.image_url,'') ~* 'google.com/aclk|encrypted-tbn[0-9]*.gstatic.com'
          )) then interval '18 hours'
        else interval '3 days' end,
      lease_id = null where product_id = p_id and lease_id = p_lease returning 1
  ) select exists(select 1 from finished)
$function$
;
-- Recheck the most clearly incomplete or bad-image records promptly.
WITH affected AS (
 SELECT c.product_id FROM app_private.catalog_photo_checks c
 JOIN public.products p ON p.id=c.product_id
 WHERE p.active=true AND c.lease_id IS NULL AND c.next_check_at>now()
 AND (nullif(trim(p.brand),'') IS NULL OR nullif(trim(p.metadata_source),'') IS NULL OR
  coalesce(p.image_url,'') ~* 'google.com/aclk|encrypted-tbn[0-9]*.gstatic.com')
 ORDER BY c.next_check_at DESC LIMIT 45
)
UPDATE app_private.catalog_photo_checks c SET next_check_at=now()
FROM affected a WHERE c.product_id=a.product_id;
