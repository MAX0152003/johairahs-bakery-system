-- V59 owner corrections to Staff estimates while keeping submitted estimates unchanged.
ALTER TABLE public.staff_price_estimates
 ADD COLUMN IF NOT EXISTS owner_draft_price numeric,
 ADD COLUMN IF NOT EXISTS owner_note text,
 ADD COLUMN IF NOT EXISTS owner_edited_at timestamptz,
 ADD COLUMN IF NOT EXISTS owner_edited_by uuid REFERENCES auth.users(id);

CREATE TABLE IF NOT EXISTS public.staff_estimate_owner_edits (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 estimate_id uuid NOT NULL REFERENCES public.staff_price_estimates(id) ON DELETE RESTRICT,
 actor_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
 before_details jsonb NOT NULL,
 after_details jsonb NOT NULL,
 edited_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS staff_estimate_owner_edits_estimate_idx
 ON public.staff_estimate_owner_edits(estimate_id,edited_at DESC);
ALTER TABLE public.staff_estimate_owner_edits ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS owner_can_read_staff_estimate_edits_v59 ON public.staff_estimate_owner_edits;
CREATE POLICY owner_can_read_staff_estimate_edits_v59
 ON public.staff_estimate_owner_edits FOR SELECT TO authenticated
 USING (EXISTS(
  SELECT 1 FROM public.profiles WHERE user_id=(SELECT auth.uid()) AND role='owner' AND active
 ));
REVOKE ALL ON public.staff_estimate_owner_edits FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.staff_estimate_owner_edits TO authenticated;
COMMENT ON COLUMN public.staff_price_estimates.owner_draft_price IS 'Owner working selling price; original Staff estimated_price is never overwritten.';

CREATE OR REPLACE FUNCTION public.edit_pending_staff_estimate(
 p_id uuid,
 p_product_name text, p_brand text, p_pack_size text,
 p_barcode text, p_category text, p_description text,
 p_owner_price numeric, p_image_url text, p_note text DEFAULT ''
)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
 existing public.staff_price_estimates%rowtype;
 updated public.staff_price_estimates%rowtype;
 before_values jsonb;
 after_values jsonb;
 actor uuid := (SELECT auth.uid());
BEGIN
 IF actor IS NULL OR NOT EXISTS (
  SELECT 1 FROM public.profiles WHERE user_id=actor AND role='owner' AND active
 ) THEN RAISE EXCEPTION 'Active Owner access required' USING errcode='42501'; END IF;
 SELECT * INTO existing FROM public.staff_price_estimates WHERE id=p_id FOR UPDATE;
 IF NOT FOUND OR existing.status<>'pending' OR
    existing.submission_action<>'explicit_staff_estimate'
 THEN RAISE EXCEPTION 'Staff estimate is no longer pending'; END IF;
 IF char_length(btrim(coalesce(p_product_name,''))) NOT BETWEEN 3 AND 180
   OR char_length(btrim(coalesce(p_brand,'')))>100
   OR char_length(btrim(coalesce(p_pack_size,'')))>50
   OR char_length(btrim(coalesce(p_category,'')))>80
   OR char_length(coalesce(p_description,''))>400
   OR char_length(coalesce(p_note,''))>300
 THEN RAISE EXCEPTION 'Check product details and maximum field lengths'; END IF;
 IF p_owner_price IS NULL OR p_owner_price<=0 OR p_owner_price>200000
 THEN RAISE EXCEPTION 'Owner draft price must be between ₱0.01 and ₱200000'; END IF;
 IF btrim(coalesce(p_barcode,''))<>'' AND
   (p_barcode !~ '^[0-9]{8}$' AND p_barcode !~ '^[0-9]{12,14}$')
 THEN RAISE EXCEPTION 'Barcode must be EAN/UPC or blank'; END IF;
 IF char_length(coalesce(p_image_url,''))>700 OR
   (btrim(coalesce(p_image_url,''))<>'' AND lower(p_image_url) !~ '^https://[^[:space:]]+$')
 THEN RAISE EXCEPTION 'Use a valid HTTPS image URL'; END IF;

 before_values:=jsonb_build_object(
  'product_name',existing.product_name,'brand',existing.brand,
  'pack_size',existing.pack_size,'barcode',existing.barcode,
  'category',existing.category,'description',existing.description,
  'image_url',existing.image_url,'owner_draft_price',existing.owner_draft_price,
  'owner_note',existing.owner_note
 );
 UPDATE public.staff_price_estimates SET
  product_name=btrim(p_product_name),
  brand=btrim(coalesce(p_brand,'')),
  pack_size=btrim(coalesce(p_pack_size,'')),
  barcode=btrim(coalesce(p_barcode,'')),
  category=coalesce(nullif(btrim(p_category),''),'General'),
  description=btrim(coalesce(p_description,'')),
  image_url=btrim(coalesce(p_image_url,'')),
  owner_draft_price=round(p_owner_price,2),
  owner_note=left(btrim(coalesce(p_note,'')),300),
  owner_edited_at=now(),owner_edited_by=actor
 WHERE id=p_id AND status='pending' RETURNING * INTO updated;
 IF NOT FOUND THEN RAISE EXCEPTION 'Estimate was already reviewed'; END IF;
 after_values:=jsonb_build_object(
  'product_name',updated.product_name,'brand',updated.brand,
  'pack_size',updated.pack_size,'barcode',updated.barcode,
  'category',updated.category,'description',updated.description,
  'image_url',updated.image_url,'owner_draft_price',updated.owner_draft_price,
  'owner_note',updated.owner_note
 );
 IF after_values IS DISTINCT FROM before_values THEN
  INSERT INTO public.staff_estimate_owner_edits(estimate_id,actor_id,before_details,after_details)
   VALUES (updated.id,actor,before_values,after_values);
 END IF;
 RETURN jsonb_build_object('id',updated.id,'product_name',updated.product_name,
  'brand',updated.brand,'pack_size',updated.pack_size,'barcode',updated.barcode,
  'category',updated.category,'description',updated.description,
  'image_url',updated.image_url,'owner_draft_price',updated.owner_draft_price,
  'owner_note',updated.owner_note,'edited_at',updated.owner_edited_at);
END $$;
REVOKE ALL ON FUNCTION public.edit_pending_staff_estimate(uuid,text,text,text,text,text,text,numeric,text,text)
 FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.edit_pending_staff_estimate(uuid,text,text,text,text,text,text,numeric,text,text)
 TO authenticated;

-- Carry the accepted brand and the best available proposal photo into the
-- final product without granting Staff any direct ability to edit selling prices.
CREATE OR REPLACE FUNCTION public.review_staff_estimate_group(p_id uuid, p_price numeric)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
 v public.staff_price_estimates%rowtype;
 v_product uuid;
 v_closed integer:=0;
 v_name text;
 v_brand text;
 v_pack text;
BEGIN
 IF (SELECT auth.uid()) IS NULL OR NOT EXISTS(
  SELECT 1 FROM public.profiles WHERE user_id=(SELECT auth.uid()) AND role='owner' AND active
 ) THEN RAISE EXCEPTION 'Active Owner access required'; END IF;
 IF p_price IS NULL OR p_price<=0 OR p_price>200000
 THEN RAISE EXCEPTION 'A valid Owner-approved selling price is required'; END IF;
 SELECT * INTO v FROM public.staff_price_estimates WHERE id=p_id FOR UPDATE;
 IF NOT FOUND OR v.status<>'pending' OR v.submission_action<>'explicit_staff_estimate'
 THEN RAISE EXCEPTION 'Estimate is not an explicit pending Staff submission'; END IF;
 v_name:=regexp_replace(lower(btrim(v.product_name)),'[^a-z0-9]','','g');
 v_brand:=regexp_replace(lower(btrim(v.brand)),'[^a-z0-9]','','g');
 v_pack:=regexp_replace(lower(btrim(v.pack_size)),'[^a-z0-9]','','g');
 v_product:=public.review_staff_price_estimate(p_id,true,p_price);
 UPDATE public.products SET
  brand=nullif(btrim(v.brand),''),
  image_url=coalesce(nullif(btrim(v.image_url),''),nullif(btrim(v.draft_photo_url),''),image_url)
 WHERE id=v_product;
 UPDATE public.staff_price_estimates AS e
 SET status='merged',catalog_product_id=v_product,
     reviewed_by=(SELECT auth.uid()),reviewed_at=now()
 WHERE e.id<>p_id AND e.status='pending'
  AND e.submission_action='explicit_staff_estimate'
  AND (
   (v.barcode<>'' AND e.barcode=v.barcode)
    OR (v.barcode='' AND e.barcode='' AND v_pack<>''
      AND regexp_replace(lower(btrim(e.product_name)),'[^a-z0-9]','','g')=v_name
      AND regexp_replace(lower(btrim(e.brand)),'[^a-z0-9]','','g')=v_brand
      AND regexp_replace(lower(btrim(e.pack_size)),'[^a-z0-9]','','g')=v_pack)
  );
 GET DIAGNOSTICS v_closed=ROW_COUNT;
 RETURN jsonb_build_object('catalog_product_id',v_product,'duplicates_closed',v_closed);
END $$;
REVOKE ALL ON FUNCTION public.review_staff_estimate_group(uuid,numeric) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.review_staff_estimate_group(uuid,numeric) TO authenticated;
