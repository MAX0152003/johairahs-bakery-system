-- V74: keep missing product-photo provenance and reference URLs in the autonomous queue.
-- This changes only the cadence/priority of rechecks. It does NOT modify prices,
-- images, brand names, stock levels or product costs.
CREATE OR REPLACE FUNCTION public.claim_catalog_maintenance(p_token text)
RETURNS jsonb LANGUAGE plpgsql SET search_path TO ''
AS $function$
DECLARE jobs jsonb; merged integer;
BEGIN
 IF NOT app_private.valid_barcode_worker_token(p_token) THEN
   RAISE EXCEPTION 'Invalid worker token' USING ERRCODE='42501';
 END IF;
 merged:=app_private.merge_catalog_duplicates();
 WITH due AS (
  SELECT p.id FROM public.products p
  LEFT JOIN app_private.catalog_photo_checks c ON c.product_id=p.id
  WHERE p.active AND p.merged_into IS NULL
    AND (c.product_id IS NULL OR c.next_check_at<=now())
  ORDER BY
   ((nullif(btrim(p.brand),'') IS NULL)::int+
    (nullif(btrim(p.pack_size),'') IS NULL)::int+
    (nullif(btrim(p.description),'') IS NULL)::int+
    ((p.category IN ('Other','General') AND NOT COALESCE(p.category_manual,false)))::int+
    (nullif(btrim(p.metadata_source),'') IS NULL)::int+
    ((p.name=lower(p.name) OR p.name ~* 'unknown|unidentified|item [0-9]+'))::int) DESC,
   (nullif(btrim(p.metadata_source_url),'') IS NULL) DESC,
   (coalesce(p.image_url,'')='' OR
    coalesce(p.image_url,'') ~* 'google.com/aclk|encrypted-tbn[0-9]*.gstatic.com') DESC,
   (nullif(btrim(p.image_source_url),'') IS NULL) DESC,
   c.next_check_at NULLS FIRST,p.created_at,p.id
  LIMIT 4 FOR UPDATE OF p SKIP LOCKED
 ), claim AS (
  INSERT INTO app_private.catalog_photo_checks(product_id,next_check_at,lease_id)
  SELECT id,now()+interval '10 minutes',gen_random_uuid() FROM due
  ON CONFLICT (product_id) DO UPDATE SET
    next_check_at=EXCLUDED.next_check_at,lease_id=EXCLUDED.lease_id
  WHERE app_private.catalog_photo_checks.next_check_at<=now()
  RETURNING product_id,lease_id
 )
 SELECT COALESCE(jsonb_agg(to_jsonb(claim)),'[]'::jsonb) INTO jobs FROM claim;
 RETURN jsonb_build_object('merged',merged,'jobs',jobs,'priority','verified_identity_and_photo_provenance');
END $function$;

CREATE OR REPLACE FUNCTION public.finish_catalog_maintenance(p_id uuid,p_lease uuid,p_retry boolean)
RETURNS boolean LANGUAGE sql SET search_path TO ''
AS $function$
 WITH finished AS (
  UPDATE app_private.catalog_photo_checks
  SET next_check_at=now()+CASE
    WHEN p_retry THEN interval '3 hours'
    WHEN EXISTS(SELECT 1 FROM public.products p WHERE p.id=p_id AND p.active
      AND (nullif(btrim(p.brand),'') IS NULL OR
       nullif(btrim(p.pack_size),'') IS NULL OR
       nullif(btrim(p.description),'') IS NULL OR
       (p.category IN ('Other','General') AND NOT COALESCE(p.category_manual,false))))
      THEN interval '6 hours'
    WHEN EXISTS(SELECT 1 FROM public.products p WHERE p.id=p_id AND p.active
      AND nullif(btrim(p.metadata_source_url),'') IS NULL)
      THEN interval '12 hours'
    WHEN EXISTS(SELECT 1 FROM public.products p WHERE p.id=p_id AND p.active
      AND (nullif(btrim(p.image_url),'') IS NULL OR
      coalesce(p.image_url,'') ~* 'google.com/aclk|encrypted-tbn[0-9]*.gstatic.com' OR
      nullif(btrim(p.image_source_url),'') IS NULL))
      THEN interval '18 hours'
    ELSE interval '3 days'
    END,lease_id=null
  WHERE product_id=p_id AND lease_id=p_lease RETURNING 1
 )
 SELECT EXISTS(SELECT 1 FROM finished)
$function$;
