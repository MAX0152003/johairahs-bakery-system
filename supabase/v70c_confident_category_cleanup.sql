-- V70c: correct high-confidence categories only; preserve prices, stock, barcodes.
DO $$
DECLARE p record; classified text;
BEGIN
 FOR p IN SELECT id,name,pack_size,category FROM public.products
  WHERE active=true AND merged_into IS NULL
    AND category IN ('General','Other','Ice cream','Coffee')
  FOR UPDATE
 LOOP
  classified:=CASE
   WHEN lower(p.name) IN ('platinum gold','platinum red','cannon menthol','modern')
     AND lower(regexp_replace(coalesce(p.pack_size,''),'\s+','','g'))='20s'
    THEN 'Cigarettes & Tobacco'
   WHEN p.name ~* '^(aice (orange|taro|watermelon)|apa mini cones)' THEN 'Ice Cream'
   WHEN p.name ~* '(fishda|mang juan|marty.s crackling|pringles|^pic a$)' THEN 'Snacks'
   WHEN p.name ~* '^nestogen' THEN 'Baby Care'
   WHEN p.name ~* 'lady.s choice|tru-mayo|tomato sauce|mayonnaise' THEN 'Condiments & Sauces'
   WHEN p.name ~* 'pancake.*waffle mix' THEN 'Ingredients'
   WHEN p.name ~* 'pineapple tidbits' THEN 'Canned Goods'
   WHEN p.name ~* 'nestea.*iced tea' THEN 'Powdered Juice & Tea'
   WHEN p.name ~* 'star margarine' THEN 'Dairy & Chilled'
   ELSE NULL END;
  IF classified IS NULL OR p.category=classified THEN CONTINUE;END IF;
  UPDATE public.products SET category=classified,category_manual=false
   WHERE id=p.id;
  INSERT INTO public.catalog_enrichment_events(product_id,source_name,source_url,source_barcode,changes)
   VALUES (p.id,'Conservative category normalization','',null,
    jsonb_build_object('category',jsonb_build_object('from',p.category,'to',classified),
    'product',p.name));
 END LOOP;
END $$;