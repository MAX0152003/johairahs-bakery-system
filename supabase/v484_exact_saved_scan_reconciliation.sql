CREATE OR REPLACE FUNCTION app_private.saved_scan_label_v484(label text, brand text)
 RETURNS text
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$
DECLARE v text; b text;
BEGIN
 v:=btrim(regexp_replace(lower(coalesce(label,'')),'[^a-z0-9]+',' ','g'));
 b:=btrim(regexp_replace(lower(coalesce(brand,'')),'[^a-z0-9]+',' ','g'));
 IF b<>'' AND starts_with(v,b||' ') THEN v:=substr(v,length(b)+2); END IF;
 v:=btrim(regexp_replace(v,'[[:space:]]+[0-9]+[[:space:]]*(g|kg|ml|l)$',''));
 v:=btrim(regexp_replace(v,'[[:space:]]+(flavou?r[[:space:]]+)?instant[[:space:]]+stir[[:space:]]+fried[[:space:]]+noodles$',''));
 v:=btrim(regexp_replace(v,'[[:space:]]+flavou?r$',''));
 RETURN v;
END $function$
;
CREATE OR REPLACE FUNCTION app_private.saved_scan_pack_v484(v text)
 RETURNS text
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$
DECLARE m text[]; n numeric; u text;
BEGIN
 m:=regexp_match(lower(btrim(coalesce(v,''))),'^([0-9]+([.][0-9]+)?)[[:space:]]*(kg|g|ml|l)$');
 IF m IS NULL THEN RETURN NULL; END IF;
 n:=m[1]::numeric;u:=m[3];IF n<=0 OR n>100000 THEN RETURN NULL;END IF;
 IF u='kg' THEN n:=n*1000;u:='g';ELSIF u='l' THEN n:=n*1000;u:='ml';END IF;
 RETURN trim_scale(n)::text||u;
END $function$
;
CREATE OR REPLACE FUNCTION app_private.reconcile_saved_references_v484()
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE s public.saved_barcode_scans%rowtype; r jsonb; target uuid; matches uuid[]; pack text; match_label text; match_brand text; linked integer:=0;
BEGIN
 FOR s IN SELECT * FROM public.saved_barcode_scans WHERE status='reference' AND jsonb_array_length(candidates)=1 ORDER BY updated_at LIMIT 60 FOR UPDATE SKIP LOCKED LOOP
  BEGIN
   r:=s.candidates->0;
   IF app_private.barcode_scan_key(r->>'code') IS DISTINCT FROM s.barcode_key OR app_private.barcode_scan_key(s.barcode) IS DISTINCT FROM s.barcode_key THEN CONTINUE; END IF;
   IF r->>'source' IS DISTINCT FROM 'Open Food Facts' OR coalesce(r->>'source_url','') NOT IN ('https://world.openfoodfacts.org/product/'||(r->>'code')) THEN CONTINUE; END IF;
   pack:=app_private.saved_scan_pack_v484(r->>'quantity');
   match_brand:=btrim(regexp_replace(lower(split_part(coalesce(r->>'brands',''),',',1)),'[^a-z0-9]+',' ','g'));
   match_label:=app_private.saved_scan_label_v484(r->>'product_name',match_brand);
   IF pack IS NULL OR length(match_brand)<2 OR length(match_label)<5 THEN CONTINUE; END IF;
   SELECT array_agg(p.id) INTO matches FROM public.products p WHERE p.active AND p.merged_into IS NULL AND p.unit='piece'
     AND app_private.saved_scan_pack_v484(p.pack_size)=pack
     AND btrim(regexp_replace(lower(coalesce(p.brand,'')),'[^a-z0-9]+',' ','g'))=match_brand
     AND app_private.saved_scan_label_v484(p.name,p.brand)=match_label;
   IF coalesce(cardinality(matches),0)<>1 THEN CONTINUE; END IF;
   target:=matches[1];
   -- Never overwrite a barcode or transfer a code from an archived record automatically.
   IF EXISTS(SELECT 1 FROM public.products p WHERE app_private.barcode_scan_key(p.barcode)=s.barcode_key AND p.id<>target) THEN CONTINUE; END IF;
   UPDATE public.products p SET barcode=s.barcode WHERE p.id=target AND p.active AND p.merged_into IS NULL AND p.barcode IS NULL AND p.unit='piece'
     AND app_private.saved_scan_pack_v484(p.pack_size)=pack AND app_private.saved_scan_label_v484(p.name,p.brand)=match_label
     AND btrim(regexp_replace(lower(coalesce(p.brand,'')),'[^a-z0-9]+',' ','g'))=match_brand;
   IF NOT FOUND THEN CONTINUE; END IF;
   IF NOT EXISTS(SELECT 1 FROM public.saved_barcode_scans x WHERE x.barcode_key=s.barcode_key AND x.status='catalog' AND x.product_id=target) THEN RAISE EXCEPTION 'Scan not linked';END IF;
   INSERT INTO public.catalog_enrichment_events(product_id,source_name,source_url,source_barcode,changes)
     VALUES(target,'Exact saved scan label, brand and package',r->>'source_url',s.barcode,jsonb_build_object('barcode',jsonb_build_object('from',null,'to',s.barcode),'saved_scan_resolved',true));
   linked:=linked+1;
  EXCEPTION WHEN unique_violation OR check_violation OR deadlock_detected THEN CONTINUE;
  END;
 END LOOP;
 RETURN linked;
END $function$
;
REVOKE ALL ON FUNCTION app_private.saved_scan_label_v484(text,text),app_private.saved_scan_pack_v484(text),app_private.reconcile_saved_references_v484() FROM PUBLIC,anon,authenticated;
SELECT cron.schedule('bakery-exact-saved-scan-reconcile-v484','*/5 * * * *','SELECT app_private.reconcile_saved_references_v484()');
