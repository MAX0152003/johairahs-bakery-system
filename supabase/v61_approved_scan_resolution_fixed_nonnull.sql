-- V61: Fix V58 NULL scheduling bug and continuously reconcile approved barcodes.
CREATE OR REPLACE FUNCTION app_private.mark_approved_barcode_scans()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE canon text;
BEGIN
 IF NEW.active IS NOT TRUE OR NEW.merged_into IS NOT NULL OR nullif(btrim(NEW.barcode),'') IS NULL THEN RETURN NEW; END IF;
 canon:=app_private.barcode_scan_key(NEW.barcode);
 IF canon IS NULL THEN RETURN NEW; END IF;
 UPDATE public.saved_barcode_scans s SET
  status='catalog',product_id=NEW.id,checked_at=now(),updated_at=now(),
  next_check_at=now(),lease_id=NULL
 WHERE s.barcode_key=canon AND
  (s.status IS DISTINCT FROM 'catalog' OR s.product_id IS DISTINCT FROM NEW.id);
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION app_private.mark_approved_barcode_scans() FROM PUBLIC,anon,authenticated;

CREATE OR REPLACE FUNCTION app_private.auto_resolve_approved_scan_v61()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
DECLARE approved_id uuid;
BEGIN
 IF NEW.barcode_key IS NULL OR NEW.status='catalog' THEN RETURN NEW; END IF;
 SELECT p.id INTO approved_id FROM public.products p
 WHERE p.active=true AND p.merged_into IS NULL AND app_private.barcode_scan_key(p.barcode)=NEW.barcode_key
 ORDER BY p.created_at ASC LIMIT 1;
 IF approved_id IS NOT NULL THEN
  NEW.status:='catalog';
  NEW.product_id:=approved_id;
  NEW.checked_at:=now();
  NEW.updated_at:=now();
  NEW.next_check_at:=now();
  NEW.lease_id:=NULL;
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION app_private.auto_resolve_approved_scan_v61() FROM PUBLIC,anon,authenticated;
DROP TRIGGER IF EXISTS auto_resolve_approved_scan_v61 ON public.saved_barcode_scans;
CREATE TRIGGER auto_resolve_approved_scan_v61
 BEFORE INSERT OR UPDATE OF status,barcode_key ON public.saved_barcode_scans
 FOR EACH ROW EXECUTE FUNCTION app_private.auto_resolve_approved_scan_v61();

UPDATE public.saved_barcode_scans s SET
 status='catalog',product_id=p.id,checked_at=now(),updated_at=now(),
 next_check_at=now(),lease_id=NULL
FROM public.products p
WHERE p.active=true AND p.merged_into IS NULL
 AND app_private.barcode_scan_key(p.barcode)=s.barcode_key
 AND (s.status IS DISTINCT FROM 'catalog' OR s.product_id IS DISTINCT FROM p.id);
