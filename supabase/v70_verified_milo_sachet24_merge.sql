-- V70: One auditable MILO 24g record. Official Nestle identity and packaging confirmed.
-- No transaction, stock, cost, approved price or historical ledger row is deleted.
DO $$
DECLARE
 keep uuid:='83e32152-f50f-4ff6-af85-87f707b37e81';
 donor uuid:='19163ffe-bc7a-42cd-8e05-f6ff1921fdd7';
 barcode_value text:='4800361413480';
 official_page text:='https://www.milo.com.ph/powder-sachet-24g';
 official_photo text:='https://www.milo.com.ph/sites/default/files/2025-05/Powder_Sachet%2024g_Front_3.png';
 a public.products%rowtype;b public.products%rowtype;
BEGIN
 SELECT * INTO a FROM public.products WHERE id=keep FOR UPDATE;
 SELECT * INTO b FROM public.products WHERE id=donor FOR UPDATE;
 IF a.id IS NULL OR b.id IS NULL OR NOT a.active OR NOT b.active
  OR a.merged_into IS NOT NULL OR b.merged_into IS NOT NULL
  OR a.barcode IS NOT NULL OR b.barcode<>barcode_value
  OR a.selling_price<>b.selling_price
  OR a.selling_price<>13
  OR lower(regexp_replace(a.pack_size,'\s+','','g'))<>'24g'
  OR lower(regexp_replace(b.pack_size,'\s+','','g'))<>'24g'
  OR a.name<>'Milo Sachet (24g)' OR b.name<>'milo 24g'
  OR EXISTS(SELECT 1 FROM public.products p WHERE p.id NOT IN (keep,donor)
   AND p.active AND p.merged_into IS NULL AND p.barcode=barcode_value)
  OR EXISTS(SELECT 1 FROM public.product_photos WHERE product_id IN (keep,donor))
  OR EXISTS(SELECT 1 FROM public.sale_items WHERE product_id=donor)
  OR EXISTS(SELECT 1 FROM public.purchase_items WHERE product_id=donor)
  OR EXISTS(SELECT 1 FROM public.stock_movements WHERE product_id=donor)
  OR EXISTS(SELECT 1 FROM public.stock_balances WHERE product_id=donor AND on_hand<>0)
  OR EXISTS(SELECT 1 FROM public.stock_balances WHERE product_id=keep AND on_hand<>0)
 THEN RAISE EXCEPTION 'MILO identity, transaction or packaging changed. Abort safe merge';END IF;
 UPDATE public.products SET active=false,merged_into=keep,barcode=NULL WHERE id=donor;
 -- products.barcode is globally UNIQUE, including inactive records; the former
 -- barcode remains available in the immutable enrichment event below.
 UPDATE public.products SET
  name='Nestlé MILO Powder Sachet 24g',
  barcode=barcode_value,
  brand='Nestlé MILO',
  category='Chocolate & Malt Drinks',category_manual=false,
  aliases=array(select distinct x from unnest(coalesce(a.aliases,'{}')||
    coalesce(b.aliases,'{}')||array[a.name,b.name,'Milo Sachet 24g','Milo Active-Go 24g']) x where x<>'' ),
  merged_skus=array(select distinct x from unnest(coalesce(a.merged_skus,'{}')||
    coalesce(b.merged_skus,'{}')||array[b.sku]) x where x<>''),
  image_url=official_photo,image_source_url=official_page,
  metadata_source='Nestlé MILO (official)',metadata_source_url=official_page,metadata_enriched_at=now(),
  description=coalesce(nullif(btrim(a.description),''),'Powdered chocolate malt milk drink sachet, 24g')
 WHERE id=keep;
 UPDATE public.saved_barcode_scans SET product_id=keep,status='catalog',
  checked_at=now(),updated_at=now(),lease_id=NULL
 WHERE barcode_key=app_private.barcode_scan_key(barcode_value) AND (product_id IS DISTINCT FROM keep OR status<>'catalog');
 INSERT INTO public.catalog_enrichment_events(product_id,source_name,source_url,source_barcode,changes)
 VALUES(keep,'Nestlé MILO (official)',official_page,barcode_value,
 jsonb_build_object('merged_product',donor,'merged_sku',b.sku,'barcode',barcode_value,
 'old_names',jsonb_build_array(a.name,b.name),'retained_selling_price',a.selling_price));
 INSERT INTO public.catalog_photo_changes_v65(product_id,old_image_url,old_source_url,
 new_image_url,new_source_url,changed_by,action,origin)
 VALUES(keep,a.image_url,a.image_source_url,official_photo,official_page,NULL,'apply','background');
END $$;