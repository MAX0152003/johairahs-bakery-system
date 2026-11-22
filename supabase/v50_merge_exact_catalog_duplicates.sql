-- V50: Exact staff suggestions matching live catalog products should not enter Owner approvals.
-- Keep historical records, linking them to their existing catalog product.
ALTER TABLE public.staff_price_estimates
  DROP CONSTRAINT IF EXISTS staff_price_estimates_status_check;
ALTER TABLE public.staff_price_estimates
  ADD CONSTRAINT staff_price_estimates_status_check
  CHECK (status IN ('pending','approved','rejected','merged'));

CREATE OR REPLACE FUNCTION public.resolve_existing_staff_estimates()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE v_count integer := 0;
BEGIN
  IF (SELECT auth.uid()) IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE user_id=(SELECT auth.uid()) AND role='owner' AND active=true
  ) THEN RAISE EXCEPTION 'Active Owner access required'; END IF;

  WITH matches AS (
    SELECT e.id AS estimate_id,
      (SELECT p.id FROM public.products p
       WHERE p.active IS TRUE AND (
         (NULLIF(TRIM(e.barcode),'') IS NOT NULL AND p.barcode=TRIM(e.barcode))
         OR (
           COALESCE(TRIM(e.barcode),'')=''
           AND COALESCE(TRIM(e.pack_size),'')<>''
           AND regexp_replace(lower(TRIM(p.name)),'[^a-z0-9]','','g')
               = regexp_replace(lower(TRIM(e.product_name)),'[^a-z0-9]','','g')
           AND regexp_replace(lower(TRIM(COALESCE(p.pack_size,''))),'[^a-z0-9]','','g')
               = regexp_replace(lower(TRIM(e.pack_size)),'[^a-z0-9]','','g')
         )
       ) ORDER BY p.created_at,p.id LIMIT 1) AS product_id
    FROM public.staff_price_estimates e
    WHERE e.status='pending' AND e.submission_action='explicit_staff_estimate'
  )
  UPDATE public.staff_price_estimates e
  SET status='merged',catalog_product_id=matches.product_id,
      reviewed_by=(SELECT auth.uid()),reviewed_at=now()
  FROM matches
  WHERE e.id=matches.estimate_id AND matches.product_id IS NOT NULL AND e.status='pending';
  GET DIAGNOSTICS v_count=ROW_COUNT;
  RETURN v_count;
END $$;

REVOKE ALL ON FUNCTION public.resolve_existing_staff_estimates() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.resolve_existing_staff_estimates() TO authenticated;
