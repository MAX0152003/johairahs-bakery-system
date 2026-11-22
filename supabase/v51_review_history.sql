-- V51: keep completed review history, clear visibility on Owner request, and merge exact pending duplicates.
ALTER TABLE public.product_discoveries
  ADD COLUMN IF NOT EXISTS hidden_from_review boolean NOT NULL DEFAULT false;

CREATE OR REPLACE FUNCTION public.clear_product_review_history(p_status text)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE v_count integer := 0;
BEGIN
 IF (SELECT auth.uid()) IS NULL OR NOT EXISTS
  (SELECT 1 FROM public.profiles WHERE user_id=(SELECT auth.uid())
   AND role='owner' AND active IS TRUE) THEN
   RAISE EXCEPTION 'Active Owner access required';
 END IF;
 IF p_status IS NULL OR p_status NOT IN ('published','rejected','merged') THEN
   RAISE EXCEPTION 'Only completed review tabs may be cleared';
 END IF;
 UPDATE public.product_discoveries
 SET hidden_from_review=true
 WHERE status=p_status AND hidden_from_review=false;
 GET DIAGNOSTICS v_count=ROW_COUNT;
 RETURN v_count;
END $function$
;
REVOKE ALL ON FUNCTION public.clear_product_review_history(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.clear_product_review_history(text) TO authenticated;

CREATE OR REPLACE FUNCTION app_private.normalized_review_text(input text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$ SELECT pg_catalog.regexp_replace(pg_catalog.lower(coalesce(input,'')),'[^a-z0-9]','','g') $function$
;
REVOKE ALL ON FUNCTION app_private.normalized_review_text(text) FROM PUBLIC, anon;

CREATE OR REPLACE FUNCTION public.auto_merge_product_reviews()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
 v_catalog integer := 0;
 v_merged integer := 0;
 v_candidate record;
 v_keep uuid;
BEGIN
 IF (SELECT auth.uid()) IS NULL OR NOT EXISTS
  (SELECT 1 FROM public.profiles WHERE user_id=(SELECT auth.uid())
   AND role='owner' AND active IS TRUE) THEN
  RAISE EXCEPTION 'Active Owner access required';
 END IF;
 -- Shared lock with manual discovery merging to avoid competing writes.
 PERFORM pg_catalog.pg_advisory_xact_lock(41500289);
 -- A pending discovery already present in the approved catalog is not another product.
 -- Match by barcode, or by exact normalized name+size only if the draft has no barcode.
 WITH duplicates AS (
  SELECT d.id,
   (SELECT p.id FROM public.products p
    WHERE p.active IS TRUE AND
     ((nullif(trim(d.barcode),'') IS NOT NULL AND trim(d.barcode)=p.barcode)
     OR (nullif(trim(d.barcode),'') IS NULL
       AND app_private.normalized_review_text(d.product_name)<>''
       AND app_private.normalized_review_text(d.pack_size)<>''
       AND app_private.normalized_review_text(d.product_name)=app_private.normalized_review_text(p.name)
       AND app_private.normalized_review_text(d.pack_size)=app_private.normalized_review_text(p.pack_size)))
    ORDER BY p.created_at,p.id LIMIT 1) AS product_id
  FROM public.product_discoveries d WHERE d.status='pending'
 )
 UPDATE public.product_discoveries d
 SET status='merged',catalog_product_id=x.product_id,
     reviewed_by=(SELECT auth.uid()),reviewed_at=now()
 FROM duplicates x
 WHERE d.id=x.id AND x.product_id IS NOT NULL AND d.status='pending';
 GET DIAGNOSTICS v_catalog=ROW_COUNT;

 -- Process weaker drafts first. Winner keeps its preferred metadata;
 -- move source evidence and aggregate search history without deleting loser audit rows.
 FOR v_candidate IN
  SELECT d.id,d.first_seen,
   (CASE WHEN nullif(trim(d.barcode),'') IS NOT NULL THEN 20 ELSE 0 END+
    CASE WHEN app_private.normalized_review_text(d.pack_size)<>'' THEN 7 ELSE 0 END+
    CASE WHEN app_private.normalized_review_text(d.brand)<>'' THEN 5 ELSE 0 END+
    CASE WHEN nullif(trim(d.image_url),'') IS NOT NULL THEN 4 ELSE 0 END+
    CASE WHEN nullif(trim(d.description),'') IS NOT NULL THEN 2 ELSE 0 END+
    LEAST(5,(SELECT count(*) FROM public.product_discovery_sources s WHERE s.discovery_id=d.id))) AS quality
  FROM public.product_discoveries d
  WHERE d.status='pending'
  ORDER BY quality ASC,d.first_seen DESC,d.id DESC
 LOOP
  v_keep:=NULL;
  SELECT preferred.id INTO v_keep FROM (
   SELECT k.id,k.first_seen,
    (CASE WHEN nullif(trim(k.barcode),'') IS NOT NULL THEN 20 ELSE 0 END+
     CASE WHEN app_private.normalized_review_text(k.pack_size)<>'' THEN 7 ELSE 0 END+
     CASE WHEN app_private.normalized_review_text(k.brand)<>'' THEN 5 ELSE 0 END+
     CASE WHEN nullif(trim(k.image_url),'') IS NOT NULL THEN 4 ELSE 0 END+
     CASE WHEN nullif(trim(k.description),'') IS NOT NULL THEN 2 ELSE 0 END+
     LEAST(5,(SELECT count(*) FROM public.product_discovery_sources s WHERE s.discovery_id=k.id))) AS quality
   FROM public.product_discoveries k
   JOIN public.product_discoveries d ON d.id=v_candidate.id
   WHERE d.status='pending' AND k.status='pending' AND k.id<>d.id
   AND (
    -- The same barcode, with no conflicting known brand or package size.
    (nullif(trim(d.barcode),'') IS NOT NULL AND trim(d.barcode)=trim(k.barcode)
     AND (app_private.normalized_review_text(d.pack_size)='' OR app_private.normalized_review_text(k.pack_size)=''
          OR app_private.normalized_review_text(d.pack_size)=app_private.normalized_review_text(k.pack_size))
     AND (app_private.normalized_review_text(d.brand)='' OR app_private.normalized_review_text(k.brand)=''
          OR app_private.normalized_review_text(d.brand)=app_private.normalized_review_text(k.brand)))
    OR
    -- Exact variant including name, brand and pack; never merge conflicting barcodes.
    (app_private.normalized_review_text(d.product_name)<>''
     AND app_private.normalized_review_text(d.pack_size)<>''
     AND app_private.normalized_review_text(d.product_name)=app_private.normalized_review_text(k.product_name)
     AND app_private.normalized_review_text(d.pack_size)=app_private.normalized_review_text(k.pack_size)
     AND app_private.normalized_review_text(d.brand)=app_private.normalized_review_text(k.brand)
     AND (nullif(trim(d.barcode),'') IS NULL OR nullif(trim(k.barcode),'') IS NULL OR trim(d.barcode)=trim(k.barcode)))
   )
  ) preferred
  WHERE preferred.quality>v_candidate.quality
   OR (preferred.quality=v_candidate.quality AND
       (preferred.first_seen<v_candidate.first_seen OR
        (preferred.first_seen=v_candidate.first_seen AND preferred.id::text<v_candidate.id::text)))
  ORDER BY preferred.quality DESC,preferred.first_seen ASC,preferred.id ASC
  LIMIT 1;

  IF v_keep IS NOT NULL THEN
   PERFORM public.merge_discovered_products(v_keep,v_candidate.id);
   v_merged:=v_merged+1;
  END IF;
 END LOOP;

 RETURN pg_catalog.jsonb_build_object('catalog_matches',v_catalog,'duplicates_merged',v_merged);
END $function$
;
REVOKE ALL ON FUNCTION public.auto_merge_product_reviews() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.auto_merge_product_reviews() TO authenticated;
