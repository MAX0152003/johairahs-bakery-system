-- V70b: classify only explicitly identified 20-stick tobacco products.
-- Never confuse "San Marino" canned seafood with cigarette products.
DO $$
DECLARE rec record;
BEGIN
 FOR rec IN SELECT id,name,pack_size,category FROM public.products
  WHERE id IN (
   '188462f7-6554-484d-bf30-aab6d8888199',
   '6087f4dc-03c0-47a2-bf68-6b15975ebfd1',
   '821e3b47-8533-4d88-9c8c-a0e51924791e',
   'a35e98b1-3f05-4e42-aca6-2a8fde94c5ec'
  )
  AND active AND merged_into IS NULL
  AND lower(regexp_replace(pack_size,'\s+','','g'))='20s'
  FOR UPDATE
 LOOP
  IF rec.name !~* '(FORT MEMTHOL|PLATINUM GOLD|PLATINUM RED|SAN MARINO ORIG)'
  THEN CONTINUE;END IF;
  UPDATE public.products SET category='Cigarettes & Tobacco',category_manual=false,
    name=case when id='188462f7-6554-484d-bf30-aab6d8888199'
       then 'Fort Menthol'
      when id='a35e98b1-3f05-4e42-aca6-2a8fde94c5ec'
       then 'San Marino Original'
      else name end,
    aliases=array(select distinct x from unnest(coalesce(aliases,'{}')||array[rec.name]) x where length(x)>0)
  WHERE id=rec.id;
  INSERT INTO public.catalog_enrichment_events (product_id,source_name,source_url,source_barcode,changes)
  VALUES (rec.id,'Owner-defined smoking category',null,null,
    jsonb_build_object('category',jsonb_build_object('from',rec.category,'to','Cigarettes & Tobacco'),
    'prior_name',rec.name));
 END LOOP;
END $$;