-- V58: archive approved items from actionable saved-scan and staff-estimate queues.
-- Preserve original audit rows, price approval and all transaction references.
CREATE OR REPLACE FUNCTION app_private.mark_approved_barcode_scans()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE canon text;
BEGIN
 IF NEW.active IS NOT TRUE OR NEW.merged_into IS NOT NULL
   OR NULLIF(btrim(NEW.barcode),'') IS NULL THEN RETURN NEW; END IF;
 canon:=app_private.barcode_scan_key(NEW.barcode);
 IF canon IS NULL THEN RETURN NEW; END IF;
 UPDATE public.saved_barcode_scans s
 SET status='catalog',product_id=NEW.id,
     checked_at=now(),updated_at=now(),next_check_at=NULL,lease_id=NULL
 WHERE s.barcode_key=canon
   AND (s.status IS DISTINCT FROM 'catalog' OR s.product_id IS DISTINCT FROM NEW.id);
 RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION app_private.mark_approved_barcode_scans() FROM PUBLIC,anon,authenticated;
DROP TRIGGER IF EXISTS catalogue_scans_approved_v58 ON public.products;
CREATE TRIGGER catalogue_scans_approved_v58
 AFTER INSERT OR UPDATE OF barcode,active,merged_into ON public.products
 FOR EACH ROW EXECUTE FUNCTION app_private.mark_approved_barcode_scans();

CREATE OR REPLACE FUNCTION app_private.collapse_approved_staff_estimates()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
 IF NEW.status <> 'approved' OR NEW.catalog_product_id IS NULL THEN RETURN NEW; END IF;
 UPDATE public.staff_price_estimates e
 SET status='merged',catalog_product_id=NEW.catalog_product_id,
     reviewed_by=NEW.reviewed_by,reviewed_at=now()
 WHERE e.id<>NEW.id AND e.status='pending'
 AND e.submission_action='explicit_staff_estimate'
 AND (
  (nullif(btrim(NEW.barcode),'') IS NOT NULL
   AND nullif(btrim(e.barcode),'') IS NOT NULL AND e.barcode=NEW.barcode)
  OR (
   coalesce(btrim(NEW.barcode),'')='' AND coalesce(btrim(e.barcode),'')=''
   AND coalesce(btrim(NEW.pack_size),'')<>''
   AND regexp_replace(lower(btrim(e.product_name)),'[^a-z0-9]','','g')=
       regexp_replace(lower(btrim(NEW.product_name)),'[^a-z0-9]','','g')
   AND regexp_replace(lower(btrim(e.pack_size)),'[^a-z0-9]','','g')=
       regexp_replace(lower(btrim(NEW.pack_size)),'[^a-z0-9]','','g')
   AND regexp_replace(lower(btrim(coalesce(e.brand,''))),'[^a-z0-9]','','g')=
       regexp_replace(lower(btrim(coalesce(NEW.brand,''))),'[^a-z0-9]','','g')
  )
 );
 RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION app_private.collapse_approved_staff_estimates() FROM PUBLIC,anon,authenticated;
DROP TRIGGER IF EXISTS staff_estimate_approved_collapse_v58 ON public.staff_price_estimates;
CREATE TRIGGER staff_estimate_approved_collapse_v58
 AFTER UPDATE OF status ON public.staff_price_estimates
 FOR EACH ROW WHEN (NEW.status='approved')
 EXECUTE FUNCTION app_private.collapse_approved_staff_estimates();
