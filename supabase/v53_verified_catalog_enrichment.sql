-- V53: security-checked catalog enrichment. Staff have no product UPDATE rights.
ALTER TABLE public.products
 ADD COLUMN IF NOT EXISTS brand text,
 ADD COLUMN IF NOT EXISTS metadata_source text,
 ADD COLUMN IF NOT EXISTS metadata_source_url text,
 ADD COLUMN IF NOT EXISTS metadata_source_updated_at timestamptz,
 ADD COLUMN IF NOT EXISTS metadata_enriched_at timestamptz;
DO $$
BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='public.products'::regclass AND conname='products_brand_length_v53') THEN
  ALTER TABLE public.products ADD CONSTRAINT products_brand_length_v53 CHECK (brand IS NULL OR char_length(brand)<=100);
 END IF;
END $$;
CREATE TABLE IF NOT EXISTS public.catalog_enrichment_events(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
 actor_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
 source_name text NOT NULL,source_url text NOT NULL,
 source_barcode text,changes jsonb NOT NULL DEFAULT '{}'::jsonb,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_catalog_enrichment_product_date ON public.catalog_enrichment_events(product_id,created_at DESC);
ALTER TABLE public.catalog_enrichment_events ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS owner_catalog_enrichment_audit ON public.catalog_enrichment_events;
CREATE POLICY owner_catalog_enrichment_audit ON public.catalog_enrichment_events FOR SELECT TO authenticated USING ((SELECT app_private.is_owner()));
REVOKE INSERT,UPDATE,DELETE ON public.catalog_enrichment_events FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.catalog_enrichment_events TO authenticated;
