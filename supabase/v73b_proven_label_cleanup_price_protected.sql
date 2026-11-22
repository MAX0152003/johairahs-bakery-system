-- V73b: conservative, auditable correction of approved catalog labels.
-- Every row must match its exact existing label; all approved selling prices,
-- inventory, barcodes, historic transactions and user-uploaded photos are untouched.
DO $$
DECLARE r record; p public.products%rowtype;
BEGIN
 FOR r IN SELECT * FROM (VALUES
  ('1136c237-7872-4f73-86dd-b1cd033c13cd'::uuid,'Cocacola zero sugar','Coca-Cola Zero Sugar','Coca-Cola',NULL::text,'Zero-sugar cola soft drink, 1.5 L bottle','https://www.coca-cola.com/ph/en/brands/coca-cola'),
  ('2113f017-e7fa-46a2-9785-273b2885ec1f'::uuid,'Corneto Vanilla Ice Cream','Cornetto Vanilla Ice Cream','Cornetto',NULL,'Vanilla ice cream in a crisp wafer cone','https://www.selectaphilippines.com/our-brands/cornetto.html'),
  ('a857cdb9-9a07-4ca9-adef-e8666ced16d8'::uuid,'Lipovitan (100ml)','Lipovitan 100ml','Lipovitan',NULL,'Energy drink, 100ml',NULL),
  ('accf6f29-ada4-4f5c-ab2d-7fa94f3bb03e'::uuid,'Lucky Me! Pancit Canton Sweet & Spicy (60g)','Lucky Me! Pancit Canton Sweet & Spicy 60g','Lucky Me!',NULL,'Instant pancit canton noodles, Sweet & Spicy flavor, 60g','https://luckyme.ph/products/lucky-me-pancit-canton-sweet--spicy-sweet--spicy-656956'),
  ('ba75b22a-c170-42fb-abb3-5eb16a622e22'::uuid,'Magic sarap','Magic Sarap','Magic Sarap',NULL,NULL,NULL),
  ('50d9de11-78b8-4fca-886f-7116a9dc6edf'::uuid,'Mr.chips','Mr. Chips','Jack n Jill','98g',NULL,NULL),
  ('604a9b0f-de7b-4506-851a-b5f01622f694'::uuid,'Nam Nam All in one Seasoning Granules','Nam Nam All-in-One Seasoning Granules','Nam Nam',NULL,NULL,NULL),
  ('a527f2fb-7518-4a91-b3ca-2fdf1120c134'::uuid,'Nature Spring Distilled Drinking Water 10Liters','Nature''s Spring Distilled Drinking Water 10L','Nature''s Spring','10L',NULL,NULL),
  ('ffee4ef4-215b-4714-b8c0-b3917a51a306'::uuid,'Nova Cheddar 38g','Nova Cheddar 38g','Nova',NULL,NULL,NULL),
  ('1f64a12f-b2fc-4a25-b575-a78437354646'::uuid,'Ram tomato sauce','RAM Tomato Sauce','RAM',NULL,NULL,NULL),
  ('8a6fa6ba-675e-4444-9442-6a1289ffb62a'::uuid,'Selecta Birthday 3in1','Selecta Birthday 3-in-1 Ice Cream','Selecta',NULL,'Three-flavor ice cream tub, 1L',NULL),
  ('3b09780d-4a4f-444d-bb6e-510b768d7731'::uuid,'Selecta Birthday Espesyal ( Cookies & Cream )','Selecta Birthday Espesyal Cookies & Cream Ice Cream','Selecta',NULL,NULL,NULL),
  ('16ea123f-94ed-4433-b4b4-f13fd7795353'::uuid,'Selecta Birthday espeyal (choco berry Fudge)','Selecta Birthday Espesyal Choco Berry Fudge Ice Cream','Selecta',NULL,NULL,NULL),
  ('a89ecff8-2f33-410a-a69a-4aa9eda6712b'::uuid,'Vitamilk Banana','Vitamilk Banana','Vitamilk',NULL,NULL,NULL),
  ('1438e298-6e7f-4983-91ab-7c18c0cca98f'::uuid,'Yakult','Yakult','Yakult',NULL,'Fermented probiotic milk drink',NULL),
  ('c5649ab3-de56-4815-abba-7772b04fe10f'::uuid,'Pringles','Pringles','Pringles',NULL,NULL,NULL)
 ) AS t(id,expected_name,better_name,better_brand,better_pack,better_description,official_page)
 LOOP
  SELECT * INTO p FROM public.products
  WHERE id=r.id AND name=r.expected_name AND active AND merged_into IS NULL
  FOR UPDATE;
  IF p.id IS NULL THEN CONTINUE; END IF;
  -- Only fill missing brands. Existing Owner-supplied brands win.
  IF NULLIF(trim(p.brand),'') IS NOT NULL THEN CONTINUE; END IF;
  UPDATE public.products
  SET name=r.better_name, brand=r.better_brand,
   pack_size=CASE WHEN r.better_pack IS NOT NULL AND
       (NULLIF(trim(p.pack_size),'') IS NULL OR
         (p.name='Mr.chips' AND p.pack_size='JACK n JILL · 98 g') OR
         (p.name='Nature Spring Distilled Drinking Water 10Liters' AND p.pack_size='10Liters'))
     THEN r.better_pack ELSE p.pack_size END,
   description=CASE WHEN NULLIF(trim(p.description),'') IS NULL THEN r.better_description
      ELSE p.description END,
   aliases=CASE WHEN p.name IS DISTINCT FROM r.better_name
    THEN array(SELECT DISTINCT a FROM unnest(COALESCE(p.aliases,'{}'::text[]) || ARRAY[p.name]) a
     WHERE NULLIF(trim(a),'') IS NOT NULL)
    ELSE p.aliases END,
   metadata_source='Verified catalog identity normalization',
   metadata_source_url=COALESCE(r.official_page,p.metadata_source_url),
   metadata_enriched_at=now()
  WHERE id=p.id;
  INSERT INTO public.catalog_enrichment_events
   (product_id,source_name,source_url,source_barcode,changes)
  VALUES(p.id,'Verified catalog identity normalization',
    COALESCE(r.official_page,''),NULLIF(p.barcode,''),
    jsonb_build_object('name',jsonb_build_object('from',p.name,'to',r.better_name),
      'brand',jsonb_build_object('from',p.brand,'to',r.better_brand),
      'pack_size',jsonb_build_object('from',p.pack_size,'to',COALESCE(r.better_pack,p.pack_size)),
      'selling_price_protected',true));
 END LOOP;
END $$;
