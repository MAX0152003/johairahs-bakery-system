-- V68: Manufacturer-verified, transparent-background Selecta Double Dutch product photo.
-- Source: https://www.selectaphilippines.com/p/supreme-double-dutch-ice-cream-750ml.html/04800086040879
-- Official asset: https://assets.unileversolutions.com/v1/124824328.png
DO $$
DECLARE
 p public.products%rowtype;
 new_photo text:='https://assets.unileversolutions.com/v1/124824328.png';
 official text:='https://www.selectaphilippines.com/p/supreme-double-dutch-ice-cream-750ml.html/04800086040879';
BEGIN
 SELECT * INTO p FROM public.products WHERE id='98f55980-4f43-4261-a2b5-f0ab580825ca' FOR UPDATE;
 IF p.id IS NULL OR NOT p.active OR p.barcode<>'4800086040879'
    OR lower(regexp_replace(p.pack_size,'\s+','','g'))<>'750ml'
    OR EXISTS(SELECT 1 FROM public.product_photos WHERE product_id=p.id)
 THEN RAISE EXCEPTION 'Exact manufacturer product verification changed or Owner photo exists';END IF;
 IF p.image_url IS NOT DISTINCT FROM new_photo THEN RETURN; END IF;
 UPDATE public.products SET image_url=new_photo,image_source_url=official WHERE id=p.id;
 INSERT INTO public.catalog_photo_changes_v65
  (product_id,old_image_url,old_source_url,new_image_url,new_source_url,changed_by,action,origin)
 VALUES(p.id,p.image_url,p.image_source_url,new_photo,official,NULL,'apply','background');
END $$;
