-- V68: Accept exact manufacturer-hosted transparent Selecta product photos when brand page matches.
CREATE OR REPLACE FUNCTION public.set_verified_catalog_photo_v65(
 p_product_id uuid,p_new_url text,p_source_url text,p_expected_url text DEFAULT '')
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
DECLARE p public.products%rowtype; changed uuid;
BEGIN
 IF (SELECT auth.uid()) IS NULL OR NOT (SELECT app_private.is_owner()) THEN
  RAISE EXCEPTION 'Owner approval is required' USING ERRCODE='42501'; END IF;
 IF p_new_url IS NULL OR p_source_url IS NULL OR
   length(p_new_url)>700 OR length(p_source_url)>700 THEN
  RAISE EXCEPTION 'Photo source required'; END IF;
 IF NOT (
   p_new_url LIKE 'https://store.iloilosupermart.com/wp-content/uploads/%'
   OR p_new_url LIKE 'https://static.wixstatic.com/media/%'
   OR p_new_url LIKE 'https://ddmmw-assets.s3.ap-southeast-1.amazonaws.com/products/%'
   OR p_new_url LIKE 'https://assets.unileversolutions.com/v1/%.png'
   OR p_new_url LIKE 'https://assets.unileversolutions.com/v1/%.webp'
 ) THEN RAISE EXCEPTION 'Unverified image host'; END IF;
 IF NOT (
   p_source_url LIKE 'https://store.iloilosupermart.com/product/%'
   OR p_source_url LIKE 'https://www.emmaflordrug.com/product-page/%'
   OR p_source_url LIKE 'https://www.merrymartwholesale.com/products/%'
   OR p_source_url LIKE 'https://www.selectaphilippines.com/p/%'
 ) THEN RAISE EXCEPTION 'Unverified product source'; END IF;
 SELECT * INTO p FROM public.products WHERE id=p_product_id FOR UPDATE;
 IF p.id IS NULL OR NOT p.active OR p.merged_into IS NOT NULL
   THEN RAISE EXCEPTION 'Approved product unavailable'; END IF;
 IF COALESCE(p.image_url,'')<>COALESCE(p_expected_url,'')
   THEN RAISE EXCEPTION 'Product image changed; refresh before saving'; END IF;
 IF p.image_url=p_new_url THEN RETURN jsonb_build_object('updated',false,'reason','Already selected');END IF;
 IF EXISTS(SELECT 1 FROM public.product_photos WHERE product_id=p_product_id)
   THEN RAISE EXCEPTION 'Owner-uploaded photos are protected';END IF;
 IF COALESCE(p.image_url,'')<>''
   AND p.image_url !~ '^https://(images|static)[.]open(food|products|beauty|petfood)facts[.]org/'
   AND p.image_url !~ '^https://encrypted-tbn[0-9]+[.]gstatic[.]com/'
   AND p.image_url !~ '^https://www[.]google[.]com/aclk'
   AND COALESCE(p.image_source_url,'') !~ '^(https://world[.]open(food|products|beauty|petfood)facts[.]org/|https://www[.]daily[.]com[.]ph/|https://store[.]iloilosupermart[.]com/|https://www[.]emmaflordrug[.]com/|https://www[.]merrymartwholesale[.]com/)'
   THEN RAISE EXCEPTION 'Current photo has unknown provenance';END IF;
 UPDATE public.products SET image_url=p_new_url,image_source_url=p_source_url WHERE id=p_product_id;
 INSERT INTO public.catalog_photo_changes_v65
  (product_id,old_image_url,old_source_url,new_image_url,new_source_url,changed_by)
 VALUES (p_product_id,p.image_url,p.image_source_url,p_new_url,p_source_url,(SELECT auth.uid()))
 RETURNING id INTO changed;
 RETURN jsonb_build_object('updated',true,'product_id',p_product_id,'image_url',p_new_url,
  'image_source_url',p_source_url,'change_id',changed);
END $$;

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
 IF COALESCE(p.image_url,'')<>''
   AND p.image_url !~ '^https://(images|static)[.]open(food|products|beauty|petfood)facts[.]org/'
   AND p.image_url !~ '^https://encrypted-tbn[0-9]+[.]gstatic[.]com/'
   AND p.image_url !~ '^https://www[.]google[.]com/aclk'
   AND COALESCE(p.image_source_url,'') !~ '^(https://world[.]open(food|products|beauty|petfood)facts[.]org/|https://www[.]daily[.]com[.]ph/|https://store[.]iloilosupermart[.]com/|https://www[.]emmaflordrug[.]com/|https://www[.]merrymartwholesale[.]com/)'
   THEN RAISE EXCEPTION 'Current photo has unknown provenance';END IF;
 UPDATE public.products SET image_url=p_new_url,image_source_url=p_source_url WHERE id=p_product_id;
 INSERT INTO public.catalog_photo_changes_v65
  (product_id,old_image_url,old_source_url,new_image_url,new_source_url,changed_by)
 VALUES (p_product_id,p.image_url,p.image_source_url,p_new_url,p_source_url,(SELECT auth.uid()))
 RETURNING id INTO changed;
 RETURN jsonb_build_object('updated',true,'product_id',p_product_id,'image_url',p_new_url,
  'image_source_url',p_source_url,'change_id',changed);
END $$;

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
 IF COALESCE(p.image_url,'')<>''
   AND p.image_url !~ '^https://(images|static)[.]open(food|products|beauty|petfood)facts[.]org/'
   AND p.image_url !~ '^https://encrypted-tbn[0-9]+[.]gstatic[.]com/'
   AND p.image_url !~ '^https://www[.]google[.]com/aclk'
   AND COALESCE(p.image_source_url,'') !~ '^(https://world[.]open(food|products|beauty|petfood)facts[.]org/|https://www[.]daily[.]com[.]ph/|https://store[.]iloilosupermart[.]com/|https://www[.]emmaflordrug[.]com/|https://www[.]merrymartwholesale[.]com/)'
   THEN RAISE EXCEPTION 'Current photo has unknown provenance';END IF;
 UPDATE public.products SET image_url=p_new_url,image_source_url=p_source_url WHERE id=p_product_id;
 INSERT INTO public.catalog_photo_changes_v65
  (product_id,old_image_url,old_source_url,new_image_url,new_source_url,changed_by)
 VALUES (p_product_id,p.image_url,p.image_source_url,p_new_url,p_source_url,(SELECT auth.uid()))
 RETURNING id INTO changed;
 RETURN jsonb_build_object('updated',true,'product_id',p_product_id,'image_url',p_new_url,
  'image_source_url',p_source_url,'change_id',changed);
END $$;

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
 IF COALESCE(p.image_url,'')<>''
   AND p.image_url !~ '^https://(images|static)[.]open(food|products|beauty|petfood)facts[.]org/'
   AND p.image_url !~ '^https://encrypted-tbn[0-9]+[.]gstatic[.]com/'
   AND p.image_url !~ '^https://www[.]google[.]com/aclk'
   AND COALESCE(p.image_source_url,'') !~ '^(https://world[.]open(food|products|beauty|petfood)facts[.]org/|https://www[.]daily[.]com[.]ph/|https://store[.]iloilosupermart[.]com/|https://www[.]emmaflordrug[.]com/|https://www[.]merrymartwholesale[.]com/)'
   THEN RAISE EXCEPTION 'Current photo has unknown provenance';END IF;
 UPDATE public.products SET image_url=p_new_url,image_source_url=p_source_url WHERE id=p_product_id;
 INSERT INTO public.catalog_photo_changes_v65
  (product_id,old_image_url,old_source_url,new_image_url,new_source_url,changed_by)
 VALUES (p_product_id,p.image_url,p.image_source_url,p_new_url,p_source_url,(SELECT auth.uid()))
 RETURNING id INTO changed;
 RETURN jsonb_build_object('updated',true,'product_id',p_product_id,'image_url',p_new_url,
  'image_source_url',p_source_url,'change_id',changed);
END $$;
