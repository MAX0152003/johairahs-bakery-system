-- V65: conservative owner-only queue reconciliation and dated expiry batches.
-- Keep approved prices, inventory, supplier receipts and historical records intact.
CREATE TABLE IF NOT EXISTS public.product_expiry_batches_v65 (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
 batch_code text NOT NULL DEFAULT '' CHECK(length(batch_code)<=70),
 quantity integer NOT NULL CHECK(quantity BETWEEN 1 AND 1000000),
 expiry_date date NOT NULL CHECK(expiry_date >= date '2000-01-01'),
 created_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS expiry_batches_by_date_v65 ON public.product_expiry_batches_v65(expiry_date,product_id);
ALTER TABLE public.product_expiry_batches_v65 ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.product_expiry_batches_v65 FROM PUBLIC,anon,authenticated;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.product_expiry_batches_v65 TO authenticated;
DROP POLICY IF EXISTS bakery_expiry_read_v65 ON public.product_expiry_batches_v65;
CREATE POLICY bakery_expiry_read_v65 ON public.product_expiry_batches_v65
 FOR SELECT TO authenticated USING ((SELECT app_private.is_team_member()));
DROP POLICY IF EXISTS bakery_expiry_create_v65 ON public.product_expiry_batches_v65;
CREATE POLICY bakery_expiry_create_v65 ON public.product_expiry_batches_v65
 FOR INSERT TO authenticated WITH CHECK ((SELECT app_private.is_team_member()) AND created_by=(SELECT auth.uid()));
DROP POLICY IF EXISTS bakery_expiry_owner_update_v65 ON public.product_expiry_batches_v65;
CREATE POLICY bakery_expiry_owner_update_v65 ON public.product_expiry_batches_v65
 FOR UPDATE TO authenticated USING ((SELECT app_private.is_owner()))
 WITH CHECK ((SELECT app_private.is_owner()));
DROP POLICY IF EXISTS bakery_expiry_owner_delete_v65 ON public.product_expiry_batches_v65;
CREATE POLICY bakery_expiry_owner_delete_v65 ON public.product_expiry_batches_v65
 FOR DELETE TO authenticated USING ((SELECT app_private.is_owner()));

CREATE OR REPLACE FUNCTION public.reconcile_approved_work_items_v65()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
DECLARE merged_count integer := 0;resolved_scans integer := 0;
BEGIN
 IF (SELECT auth.uid()) IS NULL OR NOT (SELECT app_private.is_owner()) THEN
   RAISE EXCEPTION 'Active Owner access required' USING ERRCODE='42501';
 END IF;
 -- Name and pack must agree; barcodes must not conflict; exactly one approved target.
 WITH pairings AS (
  SELECT e.id AS eid,p.id AS pid,count(*) OVER(PARTITION BY e.id) AS matches
  FROM public.staff_price_estimates e
  JOIN public.products p ON p.active=true AND p.merged_into IS NULL
  WHERE e.status='pending' AND e.submission_action='explicit_staff_estimate'
   AND (
     (NULLIF(btrim(e.barcode),'') IS NOT NULL
      AND NULLIF(btrim(p.barcode),'') IS NOT NULL
      AND app_private.barcode_scan_key(e.barcode)=app_private.barcode_scan_key(p.barcode)
      AND app_private.barcode_scan_key(e.barcode) IS NOT NULL)
     OR
     (NULLIF(btrim(e.pack_size),'') IS NOT NULL
      AND NULLIF(btrim(p.pack_size),'') IS NOT NULL
      AND regexp_replace(lower(p.name),'[^a-z0-9]','','g')=
          regexp_replace(lower(e.product_name),'[^a-z0-9]','','g')
      AND regexp_replace(lower(p.pack_size),'[^a-z0-9]','','g')=
          regexp_replace(lower(e.pack_size),'[^a-z0-9]','','g')
      AND (NULLIF(btrim(e.barcode),'') IS NULL OR NULLIF(btrim(p.barcode),'') IS NULL)
      AND (NULLIF(btrim(e.brand),'') IS NULL OR NULLIF(btrim(p.brand),'') IS NULL OR
           regexp_replace(lower(e.brand),'[^a-z0-9]','','g')=
           regexp_replace(lower(p.brand),'[^a-z0-9]','','g'))
     )
   )
 ), unique_matches AS(SELECT eid,pid FROM pairings WHERE matches=1)
 UPDATE public.staff_price_estimates e SET status='merged',catalog_product_id=u.pid,
  reviewed_by=(SELECT auth.uid()),reviewed_at=now()
 FROM unique_matches u WHERE e.id=u.eid AND e.status='pending';
 GET DIAGNOSTICS merged_count=ROW_COUNT;
 -- Resolved barcode scans remain in the audit table but disappear from actionable queues.
 WITH pairings AS(
  SELECT s.barcode_key AS skey,p.id AS pid,count(*) OVER(PARTITION BY s.barcode_key) AS matches
  FROM public.saved_barcode_scans s JOIN public.products p
    ON p.active=true AND p.merged_into IS NULL
    AND app_private.barcode_scan_key(p.barcode)=s.barcode_key
  WHERE s.status<>'catalog'
 ), unique_matches AS(SELECT skey,pid FROM pairings WHERE matches=1)
 UPDATE public.saved_barcode_scans s SET status='catalog',product_id=u.pid,
  checked_at=now(),updated_at=now(),next_check_at=now(),lease_id=NULL
 FROM unique_matches u WHERE s.barcode_key=u.skey AND s.status<>'catalog';
 GET DIAGNOSTICS resolved_scans=ROW_COUNT;
 RETURN jsonb_build_object('merged_estimates',merged_count,'resolved_scans',resolved_scans);
END $$;
REVOKE ALL ON FUNCTION public.reconcile_approved_work_items_v65() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.reconcile_approved_work_items_v65() TO authenticated;
