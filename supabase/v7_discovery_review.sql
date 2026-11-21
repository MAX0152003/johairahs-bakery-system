-- V7: Traceable public product discoveries, separate from approved inventory/prices.
-- Searching never modifies public.products; only an active Owner can publish.
ALTER TABLE public.products
 ADD COLUMN IF NOT EXISTS pack_size text,
 ADD COLUMN IF NOT EXISTS description text;

CREATE TABLE IF NOT EXISTS public.product_discoveries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  identity_key text NOT NULL UNIQUE,
  product_name text NOT NULL CHECK(char_length(product_name) BETWEEN 3 AND 180),
  brand text NOT NULL DEFAULT '',
  pack_size text NOT NULL DEFAULT '',
  barcode text,
  image_url text,
  category text NOT NULL DEFAULT 'Grocery',
  unit text NOT NULL DEFAULT 'piece',
  description text NOT NULL DEFAULT '',
  search_terms text[] NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','published','rejected')),
  times_seen integer NOT NULL DEFAULT 1 CHECK(times_seen>0),
  discovered_by uuid REFERENCES auth.users(id),
  first_seen timestamptz NOT NULL DEFAULT now(),
  last_seen timestamptz NOT NULL DEFAULT now(),
  reviewed_by uuid REFERENCES auth.users(id),
  reviewed_at timestamptz,
  catalog_product_id uuid REFERENCES public.products(id),
  CONSTRAINT discovery_photo_https CHECK (image_url IS NULL OR image_url ~ '^https://[^[:space:]]+$')
);
CREATE INDEX IF NOT EXISTS product_discoveries_pending ON public.product_discoveries(last_seen DESC) WHERE status='pending';
CREATE TABLE IF NOT EXISTS public.product_discovery_sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  discovery_id uuid NOT NULL REFERENCES public.product_discoveries(id) ON DELETE CASCADE,
  evidence_key text NOT NULL UNIQUE,
  source_name text NOT NULL,
  source_url text NOT NULL CHECK (source_url ~ '^https://[^[:space:]]+$'),
  price_source_url text,
  reference_price numeric(14,2) CHECK(reference_price>0 AND reference_price<=200000),
  price_kind text,
  price_date date,
  search_term text NOT NULL DEFAULT '',
  first_seen timestamptz NOT NULL DEFAULT now(),
  last_seen timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT price_source_https CHECK (price_source_url IS NULL OR price_source_url ~ '^https://[^[:space:]]+$')
);
CREATE INDEX IF NOT EXISTS product_discovery_sources_lookup ON public.product_discovery_sources(discovery_id);
ALTER TABLE public.product_discoveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_discovery_sources ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.product_discoveries,public.product_discovery_sources FROM PUBLIC,anon,authenticated;
GRANT SELECT,UPDATE ON public.product_discoveries TO authenticated;
GRANT SELECT ON public.product_discovery_sources TO authenticated;
CREATE POLICY owner_review_discoveries ON public.product_discoveries FOR SELECT TO authenticated USING ((SELECT app_private.is_owner()));
CREATE POLICY owner_edit_pending_discoveries ON public.product_discoveries FOR UPDATE TO authenticated
 USING ((SELECT app_private.is_owner()) AND status='pending')
 WITH CHECK ((SELECT app_private.is_owner()) AND status='pending');
CREATE POLICY owner_view_discovery_evidence ON public.product_discovery_sources FOR SELECT TO authenticated USING ((SELECT app_private.is_owner()));

-- Public read-only product photos; only active Owners may upload. No frontend service-role secrets.
INSERT INTO storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 VALUES('product-review-photos','product-review-photos',true,5242880,ARRAY['image/jpeg','image/png','image/webp'])
 ON CONFLICT(id) DO NOTHING;
CREATE POLICY owner_upload_product_review_photo ON storage.objects FOR INSERT TO authenticated
 WITH CHECK(bucket_id='product-review-photos' AND (SELECT app_private.is_owner()));
CREATE POLICY owner_remove_product_review_photo ON storage.objects FOR DELETE TO authenticated
 USING(bucket_id='product-review-photos' AND (SELECT app_private.is_owner()));

-- Evidence capture is intentionally draft-only. Input is untrusted until Owner approval.
CREATE OR REPLACE FUNCTION public.save_discovered_products(p_query text,p_results jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
DECLARE
 v_user uuid:=auth.uid();
 v_query text:=left(trim(coalesce(p_query,'')),100);
 v_item jsonb; v_name text;v_brand text;v_pack text;v_barcode text;
 v_provider text;v_url text;v_price_url text;v_photo text;v_key text;
 v_price numeric;v_kind text;v_price_date date;v_raw_date text;
 v_id uuid;v_saved integer:=0;v_existing integer:=0;v_sources integer:=0;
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
   INSERT INTO public.product_discovery_sources(discovery_id,evidence_key,source_name,source_url,price_source_url,reference_price,price_kind,price_date,search_term)
    VALUES(v_id,pg_catalog.md5(v_key||'|'||v_provider||'|'||v_url||'|'||coalesce(v_raw_date,'')),v_provider,v_url,v_price_url,v_price,v_kind,v_price_date,v_query)
    ON CONFLICT(evidence_key) DO UPDATE SET last_seen=now(),reference_price=coalesce(EXCLUDED.reference_price,public.product_discovery_sources.reference_price)
    RETURNING 1 INTO v_existing;
   v_sources:=v_sources+1;
 END LOOP;
 RETURN jsonb_build_object('saved',v_saved,'sources',v_sources,'limited',false);
END;
$$;
REVOKE ALL ON FUNCTION public.save_discovered_products(text,jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.save_discovered_products(text,jsonb) TO authenticated;

CREATE OR REPLACE FUNCTION public.publish_discovered_product(p_id uuid,p_sku text,p_approved_price numeric)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
DECLARE v_d public.product_discoveries%ROWTYPE;v_id uuid;v_sku text:=trim(coalesce(p_sku,''));
BEGIN
 IF NOT app_private.is_owner() THEN RAISE EXCEPTION 'Only the Owner can publish products';END IF;
 IF length(v_sku)<2 OR length(v_sku)>65 OR v_sku !~ '^[A-Za-z0-9][A-Za-z0-9_-]+$'
 THEN RAISE EXCEPTION 'SKU must use 2–65 letters, numbers, dashes or underscores';END IF;
 IF p_approved_price IS NULL OR p_approved_price<=0 OR p_approved_price>200000
 THEN RAISE EXCEPTION 'Enter a positive, reviewed selling price';END IF;
 SELECT * INTO v_d FROM public.product_discoveries WHERE id=p_id FOR UPDATE;
 IF NOT FOUND OR v_d.status<>'pending' THEN RAISE EXCEPTION 'Product is not awaiting review';END IF;
 IF length(trim(v_d.product_name))<3 THEN RAISE EXCEPTION 'Valid product name required';END IF;
 IF EXISTS(SELECT 1 FROM public.products WHERE lower(sku)=lower(v_sku)
    OR (v_d.barcode IS NOT NULL AND barcode=v_d.barcode)
    OR (lower(trim(name))=lower(trim(v_d.product_name)) AND coalesce(lower(trim(pack_size)),'')=lower(trim(v_d.pack_size))))
 THEN RAISE EXCEPTION 'Product already in the catalog. Review and edit the existing product instead.';END IF;
 INSERT INTO public.products(sku,barcode,name,category,unit,selling_price,active,image_url,aliases,pack_size,description)
 VALUES(v_sku,v_d.barcode,trim(v_d.product_name),coalesce(nullif(trim(v_d.category),''),'Grocery'),
 coalesce(nullif(trim(v_d.unit),''),'piece'),round(p_approved_price,2),true,
 v_d.image_url,CASE WHEN v_d.brand<>'' THEN ARRAY[v_d.brand] ELSE '{}'::text[] END,
 nullif(v_d.pack_size,''),nullif(v_d.description,'')) RETURNING id INTO v_id;
 UPDATE public.product_discoveries SET status='published',reviewed_by=auth.uid(),reviewed_at=now(),catalog_product_id=v_id WHERE id=p_id;
 RETURN jsonb_build_object('published',true,'product_id',v_id);
END;
$$;
REVOKE ALL ON FUNCTION public.publish_discovered_product(uuid,text,numeric) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.publish_discovered_product(uuid,text,numeric) TO authenticated;

CREATE OR REPLACE FUNCTION public.review_discovered_product(p_id uuid,p_action text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
DECLARE v_status text;
BEGIN
 IF NOT app_private.is_owner() THEN RAISE EXCEPTION 'Only the Owner can review products';END IF;
 IF p_action NOT IN ('reject','reopen') THEN RAISE EXCEPTION 'Invalid action';END IF;
 SELECT status INTO v_status FROM public.product_discoveries WHERE id=p_id FOR UPDATE;
 IF v_status IS NULL OR v_status='published' THEN RAISE EXCEPTION 'Published products cannot be changed this way';END IF;
 IF p_action='reject' AND v_status='pending' THEN
 UPDATE public.product_discoveries SET status='rejected',reviewed_by=auth.uid(),reviewed_at=now() WHERE id=p_id;
 ELSIF p_action='reopen' AND v_status='rejected' THEN
 UPDATE public.product_discoveries SET status='pending',reviewed_by=NULL,reviewed_at=NULL WHERE id=p_id;
 ELSE RAISE EXCEPTION 'Product is already in that state';END IF;
 RETURN jsonb_build_object('status',CASE WHEN p_action='reject' THEN 'rejected' ELSE 'pending' END);
END;
$$;
REVOKE ALL ON FUNCTION public.review_discovered_product(uuid,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.review_discovered_product(uuid,text) TO authenticated;