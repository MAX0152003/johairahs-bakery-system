-- V62c: Owner-only audited bulk correction. No prices, barcodes or stock allowed.
CREATE TABLE IF NOT EXISTS public.catalog_bulk_edit_audit_v62(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
 actor uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
 before_fields jsonb NOT NULL,
 changed_fields jsonb NOT NULL,
 edited_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS catalog_bulk_edit_audit_v62_product_idx
 ON public.catalog_bulk_edit_audit_v62(product_id,edited_at DESC);
ALTER TABLE public.catalog_bulk_edit_audit_v62 ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS catalog_bulk_audit_owner_v62 ON public.catalog_bulk_edit_audit_v62;
CREATE POLICY catalog_bulk_audit_owner_v62 ON public.catalog_bulk_edit_audit_v62
 FOR SELECT TO authenticated USING ((SELECT app_private.is_owner()));
REVOKE ALL ON public.catalog_bulk_edit_audit_v62 FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.catalog_bulk_edit_audit_v62 TO authenticated;

CREATE OR REPLACE FUNCTION public.safe_bulk_catalog_edit_v62(
 p_id uuid, p_changes jsonb,p_expected_updated_at timestamptz DEFAULT NULL
)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
DECLARE old public.products%rowtype; newrow public.products%rowtype;
 cols text[];
BEGIN
 IF auth.uid() IS NULL OR NOT app_private.is_owner() THEN
  RAISE EXCEPTION 'Active Owner only' USING ERRCODE='42501'; END IF;
 IF p_changes IS NULL OR jsonb_typeof(p_changes)<>'object' OR
  p_changes='{}'::jsonb OR length(p_changes::text)>2000 THEN
  RAISE EXCEPTION 'Enter a limited set of product corrections'; END IF;
 SELECT array_agg(key) INTO cols FROM jsonb_object_keys(p_changes) AS key;
 IF EXISTS (SELECT 1 FROM unnest(cols) key
  WHERE key NOT IN ('name','brand','pack_size','description','category','category_manual','image_url')) THEN
  RAISE EXCEPTION 'Bulk edits cannot change SKU, barcode, selling price, stock or other protected fields'; END IF;
 IF p_changes?'name' AND char_length(btrim(p_changes->>'name')) NOT BETWEEN 3 AND 180 THEN
  RAISE EXCEPTION 'Product name must contain 3-180 characters'; END IF;
 IF p_changes?'brand' AND char_length(p_changes->>'brand')>100 THEN RAISE EXCEPTION 'Brand too long'; END IF;
 IF p_changes?'pack_size' AND char_length(p_changes->>'pack_size')>50 THEN RAISE EXCEPTION 'Pack size too long'; END IF;
 IF p_changes?'description' AND char_length(p_changes->>'description')>400 THEN RAISE EXCEPTION 'Description too long'; END IF;
 IF p_changes?'category' AND (char_length(btrim(p_changes->>'category')) NOT BETWEEN 2 AND 80) THEN RAISE EXCEPTION 'Invalid category'; END IF;
 IF p_changes?'image_url' AND (p_changes->>'image_url' !~ '^https://[^[:space:]]+$' OR
  char_length(p_changes->>'image_url')>700) THEN
  RAISE EXCEPTION 'Image must be an HTTPS URL'; END IF;
 SELECT * INTO old FROM public.products WHERE id=p_id FOR UPDATE;
 IF NOT FOUND OR old.active IS NOT TRUE OR old.merged_into IS NOT NULL THEN
  RAISE EXCEPTION 'This product is not available for editing'; END IF;
 IF old.updated_at IS DISTINCT FROM p_expected_updated_at THEN
  RAISE EXCEPTION 'Product changed. Refresh and review the latest data.'; END IF;
 UPDATE public.products SET
  name=CASE WHEN p_changes?'name' THEN btrim(p_changes->>'name') ELSE name END,
  brand=CASE WHEN p_changes?'brand' THEN btrim(p_changes->>'brand') ELSE brand END,
  pack_size=CASE WHEN p_changes?'pack_size' THEN btrim(p_changes->>'pack_size') ELSE pack_size END,
  description=CASE WHEN p_changes?'description' THEN btrim(p_changes->>'description') ELSE description END,
  category=CASE WHEN p_changes?'category' THEN btrim(p_changes->>'category') ELSE category END,
  category_manual=CASE WHEN p_changes?'category' THEN true ELSE category_manual END,
  image_url=CASE WHEN p_changes?'image_url' THEN btrim(p_changes->>'image_url') ELSE image_url END
 WHERE id=p_id RETURNING * INTO newrow;
 INSERT INTO public.catalog_bulk_edit_audit_v62(product_id,actor,before_fields,changed_fields)
 VALUES(p_id,auth.uid(),
  jsonb_build_object('name',old.name,'brand',old.brand,'pack_size',old.pack_size,
   'description',old.description,'category',old.category,'image_url',old.image_url),
  p_changes);
 RETURN jsonb_build_object('product_id',newrow.id,'updated_at',newrow.updated_at,'saved',true);
END $$;
REVOKE ALL ON FUNCTION public.safe_bulk_catalog_edit_v62(uuid,jsonb,timestamptz) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.safe_bulk_catalog_edit_v62(uuid,jsonb,timestamptz) TO authenticated;
