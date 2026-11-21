-- V10. Owner-managed approved product photo library.
CREATE TABLE IF NOT EXISTS public.product_photos (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
 storage_path text NOT NULL UNIQUE,
 angle text NOT NULL DEFAULT 'front' CHECK(angle IN ('front','back','side','barcode','other')),
 is_primary boolean NOT NULL DEFAULT false,
 created_by uuid NOT NULL REFERENCES auth.users(id),
 created_at timestamptz NOT NULL DEFAULT now(),
 CHECK (storage_path ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}/[0-9a-f-]{36}\.(png|jpg|webp)$')
);
CREATE UNIQUE INDEX IF NOT EXISTS product_photos_one_main ON public.product_photos(product_id) WHERE is_primary;
CREATE INDEX IF NOT EXISTS product_photos_product_created_idx ON public.product_photos(product_id,created_at DESC);
ALTER TABLE public.product_photos ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.product_photos FROM PUBLIC,anon,authenticated;
GRANT SELECT,INSERT,DELETE,UPDATE ON public.product_photos TO authenticated;
CREATE POLICY product_photos_team_read ON public.product_photos FOR SELECT TO authenticated
 USING ((SELECT app_private.is_team_member()) AND EXISTS (SELECT 1 FROM public.products p WHERE p.id=product_id AND p.active=true));
CREATE POLICY product_photos_owner_insert ON public.product_photos FOR INSERT TO authenticated
 WITH CHECK ((SELECT app_private.is_owner()) AND created_by=(SELECT auth.uid()) AND split_part(storage_path,'/',1)=(SELECT auth.uid())::text AND split_part(storage_path,'/',2)=product_id::text);
CREATE POLICY product_photos_owner_update ON public.product_photos FOR UPDATE TO authenticated
 USING ((SELECT app_private.is_owner())) WITH CHECK ((SELECT app_private.is_owner()));
CREATE POLICY product_photos_owner_delete ON public.product_photos FOR DELETE TO authenticated
 USING ((SELECT app_private.is_owner()));
INSERT INTO storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 VALUES('catalog-product-photos','catalog-product-photos',true,5242880,ARRAY['image/png','image/jpeg','image/webp'])
 ON CONFLICT(id) DO UPDATE SET public=true,file_size_limit=5242880,allowed_mime_types=EXCLUDED.allowed_mime_types;
CREATE POLICY "Owner upload catalog product photos" ON storage.objects FOR INSERT TO authenticated
 WITH CHECK (bucket_id='catalog-product-photos' AND (SELECT app_private.is_owner()) AND (storage.foldername(name))[1]=(SELECT auth.uid())::text);
CREATE POLICY "Owner remove catalog product photos" ON storage.objects FOR DELETE TO authenticated
 USING (bucket_id='catalog-product-photos' AND (SELECT app_private.is_owner()) AND (storage.foldername(name))[1]=(SELECT auth.uid())::text);
CREATE OR REPLACE FUNCTION public.select_product_photo(p_photo_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
DECLARE v public.product_photos%ROWTYPE;v_url text;
BEGIN
 IF NOT app_private.is_owner() THEN RAISE EXCEPTION 'Owner access required';END IF;
 SELECT * INTO v FROM public.product_photos WHERE id=p_photo_id FOR UPDATE;
 IF v.id IS NULL THEN RAISE EXCEPTION 'Photo not found';END IF;
 v_url:='https://zeofwszebbvfiemrafjp.supabase.co/storage/v1/object/public/catalog-product-photos/'||v.storage_path;
 UPDATE public.product_photos SET is_primary=false WHERE product_id=v.product_id AND is_primary=true;
 UPDATE public.product_photos SET is_primary=true WHERE id=v.id;
 UPDATE public.products SET image_url=v_url WHERE id=v.product_id;
 RETURN jsonb_build_object('success',true,'product_id',v.product_id,'url',v_url);
END;$$;
REVOKE ALL ON FUNCTION public.select_product_photo(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.select_product_photo(uuid) TO authenticated;
CREATE OR REPLACE FUNCTION public.remove_product_photo(p_photo_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
DECLARE v public.product_photos%ROWTYPE;v_new_id uuid;
BEGIN
 IF NOT app_private.is_owner() THEN RAISE EXCEPTION 'Owner access required';END IF;
 SELECT * INTO v FROM public.product_photos WHERE id=p_photo_id FOR UPDATE;
 IF v.id IS NULL THEN RAISE EXCEPTION 'Photo not found';END IF;
 DELETE FROM public.product_photos WHERE id=v.id;
 IF v.is_primary THEN
  SELECT id INTO v_new_id FROM public.product_photos WHERE product_id=v.product_id ORDER BY created_at LIMIT 1;
  IF v_new_id IS NOT NULL THEN PERFORM public.select_product_photo(v_new_id);
  ELSE UPDATE public.products SET image_url=NULL WHERE id=v.product_id; END IF;
 END IF;
 RETURN jsonb_build_object('success',true,'path',v.storage_path,'product_id',v.product_id);
END;$$;
REVOKE ALL ON FUNCTION public.remove_product_photo(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.remove_product_photo(uuid) TO authenticated;