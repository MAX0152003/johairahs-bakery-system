-- V61b: Backfill only unequivocal missing consumer brands from the Owner's
-- curated brand directory. No name, SKU, barcode, price, image or stock changes.
WITH unique_brands AS (
 SELECT DISTINCT brand FROM public.brand_product_reference
 WHERE length(trim(brand))>=4
 AND lower(trim(brand)) NOT IN ('tawas','katol','winner','holiday','smart','master','extra','absolute','summit','magic','pride','tender','jolly')
),
possible AS (
 SELECT p.id, b.brand
 FROM public.products p
 JOIN unique_brands b
 ON regexp_replace(lower(p.name),'[^a-z0-9]+',' ','g') =
    regexp_replace(lower(b.brand),'[^a-z0-9]+',' ','g')
 OR regexp_replace(lower(p.name),'[^a-z0-9]+',' ','g') LIKE
    regexp_replace(lower(b.brand),'[^a-z0-9]+',' ','g') || ' %'
 WHERE p.active=true AND p.merged_into IS NULL AND nullif(btrim(p.brand),'') IS NULL
),
certain AS (
 SELECT id,min(brand) AS brand FROM possible
 GROUP BY id HAVING count(DISTINCT brand)=1
),
changed AS (
 UPDATE public.products p SET brand=c.brand
 FROM certain c
 WHERE p.id=c.id AND nullif(btrim(p.brand),'') IS NULL
 RETURNING p.id,p.brand
)
INSERT INTO public.catalog_enrichment_events (
 product_id,actor_id,source_name,source_url,changes
)
SELECT id,NULL,'Curated brand directory · exact product-name prefix','',
 jsonb_build_object('brand',jsonb_build_object('from',NULL,'to',brand))
FROM changed;
