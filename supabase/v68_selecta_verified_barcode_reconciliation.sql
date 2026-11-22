-- V68: Manufacturer-verified Selecta barcode reconciliation.
-- Official product: https://www.selectaphilippines.com/p/supreme-double-dutch-ice-cream-750ml.html/04800086040879
-- Requires the existing approved 750ml product, missing barcode and exact saved scan.
-- Preserves price, SKU, stock, receipts, category and sales history.
DO $$
DECLARE
 target_id uuid := '98f55980-4f43-4261-a2b5-f0ab580825ca';
 gtin text := '4800086040879';
 updated_products integer; updated_scans integer;
 original public.products%rowtype;
BEGIN
 SELECT * INTO original FROM public.products WHERE id=target_id FOR UPDATE;
 IF original.id IS NULL OR original.active IS DISTINCT FROM true OR original.merged_into IS NOT NULL
   OR original.barcode IS NOT NULL OR original.name <> 'Selecta Supreme Double Dutch Ice Cream'
   OR lower(regexp_replace(original.pack_size,'\s+','','g')) <> '750ml'
   OR original.selling_price <> 200 THEN
  RAISE EXCEPTION 'Catalog entry changed; reconciliation canceled';
 END IF;
 IF EXISTS (
  SELECT 1 FROM public.products
  WHERE id<>target_id AND barcode IS NOT NULL
  AND ltrim(barcode,'0')=ltrim(gtin,'0') AND active=true AND merged_into IS NULL
 ) THEN RAISE EXCEPTION 'Barcode already assigned to another active product'; END IF;
 IF NOT EXISTS (SELECT 1 FROM public.saved_barcode_scans
   WHERE barcode=gtin AND status<>'catalog') THEN
  RAISE EXCEPTION 'Expected unresolved scan is absent; reconciliation canceled';
 END IF;
 UPDATE public.products
 SET barcode=gtin,brand='Selecta',
     description=COALESCE(NULLIF(btrim(description),''),'Vanilla ice cream with cashews, chocolate chips and marshmallows'),
     metadata_source='Selecta Philippines',
     metadata_source_url='https://www.selectaphilippines.com/p/supreme-double-dutch-ice-cream-750ml.html/04800086040879',
     metadata_enriched_at=now()
 WHERE id=target_id AND barcode IS NULL AND active=true AND merged_into IS NULL;
 GET DIAGNOSTICS updated_products=ROW_COUNT;
 IF updated_products<>1 THEN RAISE EXCEPTION 'Product changed; reconciliation canceled';END IF;
 UPDATE public.saved_barcode_scans
 SET status='catalog',product_id=target_id,checked_at=now(),updated_at=now(),next_check_at=now(),lease_id=NULL
 WHERE barcode=gtin AND status<>'catalog';
 GET DIAGNOSTICS updated_scans=ROW_COUNT;
 -- Existing product-update trigger may have resolved the scan automatically.
 IF updated_scans<>1 AND NOT EXISTS (
   SELECT 1 FROM public.saved_barcode_scans WHERE barcode=gtin AND status='catalog' AND product_id=target_id
 ) THEN RAISE EXCEPTION 'Scan changed; reconciliation canceled';END IF;
 INSERT INTO public.catalog_enrichment_events
 (product_id,actor_id,source_name,source_url,source_barcode,changes)
 VALUES (target_id,NULL,'Selecta Philippines (manufacturer verified)',
 'https://www.selectaphilippines.com/p/supreme-double-dutch-ice-cream-750ml.html/04800086040879',
 gtin,jsonb_build_object(
 'barcode',jsonb_build_object('from',null,'to',gtin),
 'brand',jsonb_build_object('from',original.brand,'to','Selecta'),
 'description',jsonb_build_object('from',original.description,'to','Vanilla ice cream with cashews, chocolate chips and marshmallows'),
 'saved_scan_resolved',true));
END $$;