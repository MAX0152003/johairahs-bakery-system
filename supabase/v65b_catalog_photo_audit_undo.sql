-- V65b: atomic, Owner-only reference-photo changes with reversible history.
CREATE TABLE IF NOT EXISTS public.catalog_photo_changes_v65 (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
 old_image_url text,
 old_source_url text,
 new_image_url text,
 new_source_url text,
 action text NOT NULL DEFAULT 'apply' CHECK(action IN ('apply','undo')),
 changed_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
 changed_at timestamptz NOT NULL DEFAULT now(),
 related_change_id uuid REFERENCES public.catalog_photo_changes_v65(id)
);
ALTER TABLE public.catalog_photo_changes_v65 ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.catalog_photo_changes_v65 FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.catalog_photo_changes_v65 TO authenticated;
DROP POLICY IF EXISTS catalog_photo_history_owner_v65 ON public.catalog_photo_changes_v65;
CREATE POLICY catalog_photo_history_owner_v65 ON public.catalog_photo_changes_v65
 FOR SELECT TO authenticated USING ((SELECT app_private.is_owner()));
CREATE INDEX IF NOT EXISTS catalog_photo_history_product_v65 ON public.catalog_photo_changes_v65(product_id,changed_at DESC);

CREATE OR REPLACE FUNCTION public.set_verified_catalog_photo_v65(
 p_product_id uuid,p_new_url text,p_source_url text,p_expected_url text DEFAULT '')
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
DECLARE p public.products%rowtype; changed uuid;
BEGIN
 IF (SELECT auth.uid()) IS NULL OR NOT (SELECT app_private.is_owner()) THEN
  RAISE EXCEPTION 'Owner approval is required' USING ERRCODE='42501'; END IF;
 IF p_new_url IS NULL OR length(p_new_url)>700 OR p_source_url IS NULL OR length(p_source_url)>700 OR
  NOT (
    p_new_url ~ '^https://store[.]iloilosupermart[.]com/wp-content/uploads/'
    OR p_new_url ~ '^https://static[.]wixstatic[.]com/media/'
    OR p_new_url ~ '^https://ddmmw-assets[.]s3[.]ap-southeast-1[.]amazonaws[.]com/products/'
  ) OR NOT (
    p_source_url ~ '^https://store[.]iloilosupermart[.]com/product/'
    OR p_source_url ~ '^https://www[.]emmaflordrug[.]com/product-page/'
    OR p_source_url ~ '^https://www[.]merrymartwholesale[.]com/products/'
  )
  THEN RAISE EXCEPTION 'Invalid verified retail image or product source'; END IF;
 SELECT * INTO p FROM public.products WHERE id=p_product_id FOR UPDATE;
 IF p.id IS NULL OR NOT p.active OR p.merged_into IS NOT NULL
   THEN RAISE EXCEPTION 'Approved product unavailable'; END IF;
 IF COALESCE(p.image_url,'')<>COALESCE(p_expected_url,'')
   THEN RAISE EXCEPTION 'Product image changed; refresh before saving'; END IF;
 IF p.image_url=p_new_url THEN RETURN jsonb_build_object('updated',false,'reason','Already selected');END IF;
 IF EXISTS(SELECT 1 FROM public.product_photos WHERE product_id=p_product_id)
   THEN RAISE EXCEPTION 'Owner-uploaded photos are protected';END IF;
 IF COALESCE(p.image_url,'')<>'' AND COALESCE(p.image_source_url,'') !~ '^(https://world[.]open(food|products|beauty|petfood)facts[.]org/|https://www[.]daily[.]com[.]ph/|https://store[.]iloilosupermart[.]com/|https://www[.]emmaflordrug[.]com/|https://www[.]merrymartwholesale[.]com/)'
   THEN RAISE EXCEPTION 'Current photo has unknown provenance';END IF;
 UPDATE public.products SET image_url=p_new_url,image_source_url=p_source_url WHERE id=p_product_id;
 INSERT INTO public.catalog_photo_changes_v65
  (product_id,old_image_url,old_source_url,new_image_url,new_source_url,changed_by)
 VALUES (p_product_id,p.image_url,p.image_source_url,p_new_url,p_source_url,(SELECT auth.uid()))
 RETURNING id INTO changed;
 RETURN jsonb_build_object('updated',true,'product_id',p_product_id,'image_url',p_new_url,
  'image_source_url',p_source_url,'change_id',changed);
END $$;
REVOKE ALL ON FUNCTION public.set_verified_catalog_photo_v65(uuid,text,text,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.set_verified_catalog_photo_v65(uuid,text,text,text) TO authenticated;

CREATE OR REPLACE FUNCTION public.undo_catalog_photo_change_v65(p_change_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
DECLARE old_change public.catalog_photo_changes_v65%rowtype;p public.products%rowtype;changed uuid;
BEGIN
 IF (SELECT auth.uid()) IS NULL OR NOT (SELECT app_private.is_owner()) THEN
  RAISE EXCEPTION 'Owner approval is required' USING ERRCODE='42501';END IF;
 SELECT * INTO old_change FROM public.catalog_photo_changes_v65 WHERE id=p_change_id AND action='apply';
 IF old_change.id IS NULL OR EXISTS(SELECT 1 FROM public.catalog_photo_changes_v65 WHERE related_change_id=p_change_id AND action='undo')
   THEN RAISE EXCEPTION 'Change already reverted or unavailable';END IF;
 SELECT * INTO p FROM public.products WHERE id=old_change.product_id FOR UPDATE;
 IF p.id IS NULL OR NOT p.active OR p.merged_into IS NOT NULL OR
   COALESCE(p.image_url,'')<>COALESCE(old_change.new_image_url,'')
   THEN RAISE EXCEPTION 'Product image changed since this correction';END IF;
 UPDATE public.products SET image_url=old_change.old_image_url,image_source_url=old_change.old_source_url WHERE id=p.id;
 INSERT INTO public.catalog_photo_changes_v65
  (product_id,old_image_url,old_source_url,new_image_url,new_source_url,action,changed_by,related_change_id)
 VALUES(p.id,p.image_url,p.image_source_url,old_change.old_image_url,old_change.old_source_url,'undo',(SELECT auth.uid()),p_change_id)
 RETURNING id INTO changed;
 RETURN jsonb_build_object('updated',true,'product_id',p.id,'image_url',old_change.old_image_url,
  'image_source_url',old_change.old_source_url,'change_id',changed);
END $$;
REVOKE ALL ON FUNCTION public.undo_catalog_photo_change_v65(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.undo_catalog_photo_change_v65(uuid) TO authenticated;
