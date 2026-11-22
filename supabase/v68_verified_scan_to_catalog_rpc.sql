-- V68: Server-only conservative copy of a verified saved-scan GTIN into
-- a unique approved catalog item. Preserves name, sale price, inventory and SKU.
CREATE OR REPLACE FUNCTION public.apply_saved_scan_catalog_fusion_v68(
 p_token text,p_barcode_key text,p_product_id uuid,
 p_reference_code text,p_reference_name text,p_reference_pack text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
DECLARE
 p public.products%rowtype;s public.saved_barcode_scans%rowtype;
 source_terms text[];target_terms text[];word text;
 n1 integer:=0;n2 integer:=0;common integer:=0;dropped integer:=0;
BEGIN
 IF NOT app_private.valid_barcode_worker_token(p_token) THEN
  RAISE EXCEPTION 'Invalid worker token' USING ERRCODE='42501';
 END IF;
 SELECT * INTO s FROM public.saved_barcode_scans
 WHERE barcode_key=p_barcode_key FOR UPDATE;
 SELECT * INTO p FROM public.products WHERE id=p_product_id FOR UPDATE;
 IF s.barcode IS NULL OR s.status='catalog' OR p.id IS NULL
   OR NOT p.active OR p.merged_into IS NOT NULL OR p.barcode IS NOT NULL
   OR app_private.barcode_scan_key(s.barcode) IS DISTINCT FROM
      app_private.barcode_scan_key(p_reference_code)
   OR app_private.barcode_scan_key(s.barcode) IS DISTINCT FROM p_barcode_key
   OR nullif(btrim(p.pack_size),'') IS NULL
   OR regexp_replace(lower(coalesce(p.pack_size,'')),'[^a-z0-9]','','g') <>
      regexp_replace(lower(coalesce(p_reference_pack,'')),'[^a-z0-9]','','g') THEN
  RETURN false;
 END IF;
 SELECT array_agg(DISTINCT token) INTO source_terms FROM (
  SELECT token FROM regexp_split_to_table(
   regexp_replace(lower(p_reference_name),'[^a-z0-9]',' ','g'),'\s+') token
  WHERE length(token)>=3
 ) x;
 SELECT array_agg(DISTINCT token) INTO target_terms FROM (
  SELECT token FROM regexp_split_to_table(
   regexp_replace(lower(p.name),'[^a-z0-9]',' ','g'),'\s+') token
  WHERE length(token)>=3
 ) x;
 n1:=coalesce(array_length(source_terms,1),0);
 n2:=coalesce(array_length(target_terms,1),0);
 IF n1<3 OR n2<3 THEN RETURN false;END IF;
 SELECT count(*) INTO common FROM unnest(source_terms) t WHERE t=ANY(target_terms);
 IF common<3 OR common::numeric/n1<0.84 OR common::numeric/n2<0.66 THEN RETURN false;END IF;
 IF EXISTS(
  SELECT 1 FROM public.products other
  WHERE other.id<>p.id AND other.active AND other.merged_into IS NULL
   AND other.barcode IS NULL
   AND regexp_replace(lower(other.name),'[^a-z0-9]','','g')=
       regexp_replace(lower(p.name),'[^a-z0-9]','','g')
   AND regexp_replace(lower(coalesce(other.pack_size,'')),'[^a-z0-9]','','g')=
       regexp_replace(lower(coalesce(p.pack_size,'')),'[^a-z0-9]','','g')
 ) THEN RETURN false;END IF;
 UPDATE public.products SET barcode=s.barcode,metadata_enriched_at=now()
 WHERE id=p.id AND barcode IS NULL;
 GET DIAGNOSTICS dropped=ROW_COUNT;
 IF dropped<>1 THEN RETURN false;END IF;
 -- Existing product trigger resolves the scan, so no duplicate approval record.
 IF NOT EXISTS(
  SELECT 1 FROM public.saved_barcode_scans
  WHERE barcode_key=p_barcode_key AND status='catalog' AND product_id=p.id
 ) THEN RAISE EXCEPTION 'Catalog trigger failed to resolve scan';END IF;
 INSERT INTO public.catalog_enrichment_events
  (product_id,actor_id,source_name,source_barcode,source_url,changes)
 VALUES(p.id,NULL,'Verified saved-scan name + package match',s.barcode,
  NULL,jsonb_build_object('barcode',
   jsonb_build_object('from',null,'to',s.barcode),
   'saved_scan_resolved',true,'evidence_name',p_reference_name));
 RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.apply_saved_scan_catalog_fusion_v68(text,text,uuid,text,text,text)
 FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.apply_saved_scan_catalog_fusion_v68(text,text,uuid,text,text,text)
 TO service_role;
