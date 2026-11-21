-- V8: Owner-reviewed duplicate merging, traceable price observations and review alerts.
-- Published prices and sales are never changed by these operations.
ALTER TABLE public.product_discoveries
  DROP CONSTRAINT IF EXISTS product_discoveries_status_check;
ALTER TABLE public.product_discoveries
  ADD CONSTRAINT product_discoveries_status_check
  CHECK(status IN ('pending','published','rejected','merged'));
ALTER TABLE public.product_discoveries
  ADD COLUMN IF NOT EXISTS merged_into uuid REFERENCES public.product_discoveries(id);
ALTER TABLE public.product_discoveries
  ADD CONSTRAINT discovery_no_self_merge CHECK (merged_into IS NULL OR merged_into <> id);
CREATE INDEX IF NOT EXISTS discovery_merged_into_idx ON public.product_discoveries(merged_into) WHERE merged_into IS NOT NULL;

ALTER TABLE public.product_discovery_sources
  ADD COLUMN IF NOT EXISTS source_location text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS observed_pack_size text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS currency text NOT NULL DEFAULT 'PHP';
CREATE INDEX IF NOT EXISTS discovery_price_date_idx ON public.product_discovery_sources(discovery_id,price_date DESC) WHERE reference_price IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.owner_review_reads (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  last_read_at timestamptz NOT NULL DEFAULT '2000-01-01'::timestamptz
);
ALTER TABLE public.owner_review_reads ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.owner_review_reads FROM public,anon,authenticated;
GRANT SELECT ON public.owner_review_reads TO authenticated;
CREATE POLICY owner_read_own_review_alerts ON public.owner_review_reads
 FOR SELECT TO authenticated USING (user_id=(SELECT auth.uid()) AND (SELECT app_private.is_owner()));

CREATE OR REPLACE FUNCTION public.mark_review_alerts_read()
RETURNS timestamptz LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
DECLARE v_seen timestamptz:=now();
BEGIN
 IF NOT app_private.is_owner() THEN RAISE EXCEPTION 'Owner access required'; END IF;
 INSERT INTO public.owner_review_reads(user_id,last_read_at) VALUES(auth.uid(),v_seen)
 ON CONFLICT(user_id) DO UPDATE SET last_read_at=EXCLUDED.last_read_at;
 RETURN v_seen;
END;$$;
REVOKE ALL ON FUNCTION public.mark_review_alerts_read() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.mark_review_alerts_read() TO authenticated;

CREATE OR REPLACE FUNCTION public.merge_discovered_products(p_keep uuid,p_merge uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
DECLARE v_keep public.product_discoveries%ROWTYPE; v_merge public.product_discoveries%ROWTYPE;
BEGIN
 IF NOT app_private.is_owner() THEN RAISE EXCEPTION 'Owner access required'; END IF;
 IF p_keep IS NULL OR p_merge IS NULL OR p_keep=p_merge THEN RAISE EXCEPTION 'Select two different discoveries'; END IF;
 PERFORM pg_catalog.pg_advisory_xact_lock(41500289);
 SELECT * INTO v_keep FROM public.product_discoveries WHERE id=p_keep FOR UPDATE;
 SELECT * INTO v_merge FROM public.product_discoveries WHERE id=p_merge FOR UPDATE;
 IF v_keep.id IS NULL OR v_merge.id IS NULL OR v_keep.status <> 'pending' OR v_merge.status <> 'pending'
 THEN RAISE EXCEPTION 'Both items must be pending discoveries'; END IF;
 IF v_keep.barcode IS NOT NULL AND v_merge.barcode IS NOT NULL AND v_keep.barcode<>v_merge.barcode
 THEN RAISE EXCEPTION 'Different barcodes: do not merge distinct products'; END IF;
 IF trim(v_keep.pack_size)<>'' AND trim(v_merge.pack_size)<>'' AND
  lower(regexp_replace(v_keep.pack_size,'[^a-zA-Z0-9]','','g')) <> lower(regexp_replace(v_merge.pack_size,'[^a-zA-Z0-9]','','g'))
 THEN RAISE EXCEPTION 'Different package sizes: do not merge distinct variants'; END IF;
 IF trim(v_keep.brand)<>'' AND trim(v_merge.brand)<>'' AND
  lower(trim(v_keep.brand))<>lower(trim(v_merge.brand))
 THEN RAISE EXCEPTION 'Different brands: do not merge distinct products'; END IF;
 UPDATE public.product_discovery_sources SET discovery_id=p_keep WHERE discovery_id=p_merge;
 UPDATE public.product_discoveries SET
   times_seen=times_seen+v_merge.times_seen,
   image_url=coalesce(image_url,v_merge.image_url),
   barcode=coalesce(barcode,v_merge.barcode),
   search_terms=(SELECT array_agg(DISTINCT x) FROM unnest(v_keep.search_terms||v_merge.search_terms) AS x),
   last_seen=greatest(last_seen,v_merge.last_seen)
 WHERE id=p_keep;
 UPDATE public.product_discoveries SET status='merged',merged_into=p_keep,reviewed_by=auth.uid(),reviewed_at=now()
 WHERE id=p_merge;
 RETURN jsonb_build_object('merged',true,'keep_id',p_keep,'merged_id',p_merge);
END;$$;
REVOKE ALL ON FUNCTION public.merge_discovered_products(uuid,uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.merge_discovered_products(uuid,uuid) TO authenticated;

-- Retain provenance/location for every new reference, including searches already deduplicated.
CREATE OR REPLACE FUNCTION public.save_discovered_products(p_query text,p_results jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
DECLARE
 v_user uuid:=auth.uid();
 v_query text:=left(trim(coalesce(p_query,'')),100);
 v_item jsonb; v_name text;v_brand text;v_pack text;v_barcode text;
 v_provider text;v_url text;v_price_url text;v_photo text;v_key text;
 v_price numeric;v_kind text;v_price_date date;v_raw_date text;
 v_id uuid;v_saved integer:=0;v_existing integer:=0;v_sources integer:=0;v_location text;
BEGIN
 IF v_user IS NULL OR NOT app_private.is_team_member() THEN RAISE EXCEPTION 'Active store access required';END IF;
 IF length(v_query)<3 OR jsonb_typeof(p_results) <> 'array' OR jsonb_array_length(p_results)>12
 THEN RAISE EXCEPTION 'Invalid discovery batch';END IF;
 -- Guard against scripted spam while allowing normal store searches.
 IF (SELECT count(*) FROM public.product_discoveries WHERE discovered_by=v_user AND first_seen>now()-interval '1 hour')>=150
 THEN RETURN jsonb_build_object('saved',0,'sources',0,'limited',true); END IF;
 FOR v_item IN SELECT value FROM jsonb_array_elements(p_results) LOOP
   v_name:=left(trim(coalesce(v_item->>'product_name','')),180);
   v_brand:=left(trim(coalesce(v_item->>'brands','')),100);
   v_pack:=left(trim(coalesce(v_item->>'quantity','')),50);
   v_barcode:=left(trim(coalesce(v_item->>'code','')),20);
   v_provider:=left(trim(coalesce(v_item->>'source','')),60);
   v_url:=left(trim(coalesce(v_item->>'source_url','')),700);
   v_price_url:=left(trim(coalesce(v_item->'public_price'->>'source_url','')),700);
   v_photo:=left(trim(coalesce(v_item->>'image_url',v_item->>'image_front_small_url','')),700);
   IF length(v_name)<4 OR v_name ~ '[<>]' OR v_url !~ '^https://[^[:space:]]+$' THEN CONTINUE;END IF;
   IF v_provider NOT IN ('Open Food Facts','PinoyNegosyo','Brave web search','Google Search via Gemini','OpenAI web search') THEN CONTINUE;END IF;
   IF v_provider='Open Food Facts' AND v_url !~ '^https://world[.]openfoodfacts[.]org/product/[0-9]{8,14}([/?#].*)?$' THEN CONTINUE;END IF;
   IF v_provider='PinoyNegosyo' AND v_url <> 'https://pinoynegosyo.net/sari-sari-store-price-list-1632.html' THEN CONTINUE;END IF;
   IF v_provider NOT IN ('Open Food Facts','PinoyNegosyo') AND (length(v_name)<7 OR length(v_url)<20) THEN CONTINUE;END IF;
   -- Avoid saving random irrelevant matches on partial keystrokes.
   IF v_query !~ '^[0-9]{8,14}$' AND position(lower(left(split_part(v_query,' ',1),4)) in lower(v_name||' '||v_brand))=0 THEN CONTINUE;END IF;
   IF v_barcode !~ '^[0-9]{8,14}$' THEN v_barcode:=NULL;END IF;
   IF v_query ~ '^[0-9]{8,14}$' AND v_barcode IS DISTINCT FROM v_query THEN CONTINUE;END IF;
   IF v_photo !~ '^https://[^[:space:]]+$' THEN v_photo:=NULL;END IF;
   IF v_price_url !~ '^https://[^[:space:]]+$' THEN v_price_url:=NULL;END IF;
   v_price:=NULL;
   IF coalesce(v_item->'public_price'->>'currency','')='PHP' AND (v_item->'public_price'->>'price') ~ '^\d+(\.\d{1,2})?$' THEN
      v_price:=(v_item->'public_price'->>'price')::numeric;
      IF v_price<=0 OR v_price>200000 THEN v_price:=NULL;END IF;
   END IF;
   v_kind:=left(coalesce(v_item->'public_price'->>'kind',''),32);
   v_location:=left(trim(coalesce(v_item->'public_price'->>'location','')),180);
   v_raw_date:=v_item->'public_price'->>'date';v_price_date:=NULL;
   IF v_raw_date ~ '^\d{4}-\d{2}-\d{2}$' THEN
      BEGIN v_price_date:=v_raw_date::date; EXCEPTION WHEN datetime_field_overflow THEN v_price_date:=NULL; END;
      IF v_price_date>current_date THEN v_price_date:=NULL; END IF;
   END IF;
   -- Shared barcode takes precedence. Otherwise normalize product name + size.
   v_key:=CASE WHEN v_barcode IS NOT NULL THEN 'barcode:'||v_barcode
      ELSE 'name:'||pg_catalog.md5(lower(regexp_replace(v_name||' '||v_pack,'[^[:alnum:]]','','g'))) END;
   INSERT INTO public.product_discoveries(identity_key,product_name,brand,pack_size,barcode,image_url,discovered_by,search_terms)
    VALUES(v_key,v_name,v_brand,v_pack,v_barcode,v_photo,v_user,ARRAY[v_query])
    ON CONFLICT(identity_key) DO UPDATE SET last_seen=now(),times_seen=public.product_discoveries.times_seen+1,
      search_terms=(SELECT array_agg(DISTINCT x) FROM unnest(public.product_discoveries.search_terms||ARRAY[v_query]) x),
      image_url=coalesce(public.product_discoveries.image_url,EXCLUDED.image_url)
    WHERE public.product_discoveries.status='pending'
    RETURNING id INTO v_id;
   IF v_id IS NULL THEN CONTINUE;END IF;
   v_saved:=v_saved+1;
   INSERT INTO public.product_discovery_sources(discovery_id,evidence_key,source_name,source_url,price_source_url,reference_price,price_kind,price_date,search_term,source_location,observed_pack_size,currency)
    VALUES(v_id,pg_catalog.md5(v_key||'|'||v_provider||'|'||v_url||'|'||coalesce(v_raw_date,'')),v_provider,v_url,v_price_url,v_price,v_kind,v_price_date,v_query,v_location,v_pack,'PHP')
    ON CONFLICT(evidence_key) DO UPDATE SET last_seen=now(),reference_price=coalesce(EXCLUDED.reference_price,public.product_discovery_sources.reference_price),source_location=coalesce(nullif(EXCLUDED.source_location,''),public.product_discovery_sources.source_location)
    RETURNING 1 INTO v_existing;
   v_sources:=v_sources+1;
 END LOOP;
 RETURN jsonb_build_object('saved',v_saved,'sources',v_sources,'limited',false);
END;
$$;

REVOKE ALL ON FUNCTION public.save_discovered_products(text,jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.save_discovered_products(text,jsonb) TO authenticated;