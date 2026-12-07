CREATE OR REPLACE FUNCTION public.reconcile_saved_scan_v487(p_barcode text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE s public.saved_barcode_scans%rowtype; r jsonb; k text; target uuid; matches uuid[]; pack text; lbl text; brand text; domain text;
BEGIN
 IF auth.uid() IS NULL OR NOT app_private.is_team_member() THEN RAISE EXCEPTION 'Active team member required' USING ERRCODE='42501'; END IF;
 k:=app_private.barcode_scan_key(p_barcode); IF k IS NULL THEN RETURN NULL; END IF;
 SELECT * INTO s FROM public.saved_barcode_scans WHERE barcode_key=k FOR UPDATE;
 IF NOT FOUND THEN RETURN NULL; END IF;
 IF s.status='catalog' AND EXISTS(SELECT 1 FROM public.products p WHERE p.id=s.product_id AND p.active AND p.merged_into IS NULL AND app_private.barcode_scan_key(p.barcode)=k) THEN RETURN s.product_id; END IF;
 IF s.status<>'reference' OR jsonb_array_length(s.candidates)<>1 THEN RETURN NULL; END IF;
 r:=s.candidates->0;
 IF app_private.barcode_scan_key(r->>'code') IS DISTINCT FROM k OR app_private.barcode_scan_key(s.barcode) IS DISTINCT FROM k THEN RETURN NULL; END IF;
 domain:=CASE r->>'source' WHEN 'Open Food Facts' THEN 'openfoodfacts.org' WHEN 'Open Beauty Facts' THEN 'openbeautyfacts.org' WHEN 'Open Products Facts' THEN 'openproductsfacts.org' WHEN 'Open Pet Food Facts' THEN 'openpetfoodfacts.org' ELSE NULL END;
 IF domain IS NULL OR r->>'source_url' IS DISTINCT FROM 'https://world.'||domain||'/product/'||(r->>'code') THEN RETURN NULL; END IF;
 pack:=app_private.saved_scan_pack_v484(r->>'quantity');
 brand:=btrim(regexp_replace(lower(split_part(coalesce(r->>'brands',''),',',1)),'[^a-z0-9]+',' ','g'));
 lbl:=app_private.saved_scan_label_v484(r->>'product_name',brand);
 IF pack IS NULL OR length(brand)<2 OR length(lbl)<5 THEN RETURN NULL; END IF;
 SELECT array_agg(p.id) INTO matches FROM public.products p WHERE p.active AND p.merged_into IS NULL AND p.unit='piece' AND app_private.saved_scan_pack_v484(p.pack_size)=pack AND btrim(regexp_replace(lower(coalesce(p.brand,'')),'[^a-z0-9]+',' ','g'))=brand AND app_private.saved_scan_label_v484(p.name,p.brand)=lbl;
 IF coalesce(cardinality(matches),0)<>1 THEN RETURN NULL; END IF;
 target:=matches[1];
 IF EXISTS(SELECT 1 FROM public.products p WHERE app_private.barcode_scan_key(p.barcode)=k AND p.id<>target) THEN RETURN NULL; END IF;
 UPDATE public.products p SET barcode=s.barcode WHERE p.id=target AND p.active AND p.merged_into IS NULL AND nullif(btrim(p.barcode),'') IS NULL AND p.unit='piece' AND app_private.saved_scan_pack_v484(p.pack_size)=pack AND app_private.saved_scan_label_v484(p.name,p.brand)=lbl AND btrim(regexp_replace(lower(coalesce(p.brand,'')),'[^a-z0-9]+',' ','g'))=brand;
 IF NOT FOUND THEN RETURN NULL; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.saved_barcode_scans x WHERE x.barcode_key=k AND x.status='catalog' AND x.product_id=target) THEN RAISE EXCEPTION 'Scan not linked'; END IF;
 INSERT INTO public.catalog_enrichment_events(product_id,actor_id,source_name,source_url,source_barcode,changes) VALUES(target,auth.uid(),'Verified saved scan immediate reconciliation',r->>'source_url',s.barcode,jsonb_build_object('barcode',jsonb_build_object('from',null,'to',s.barcode),'saved_scan_resolved',true));
 RETURN target;
EXCEPTION WHEN unique_violation OR check_violation OR deadlock_detected THEN RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION public.reconcile_saved_scan_v487(text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.reconcile_saved_scan_v487(text) TO authenticated;
