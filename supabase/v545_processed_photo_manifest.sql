CREATE TABLE public.catalog_processed_photos_v545 (
 product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
 source_hash text NOT NULL CHECK(source_hash ~ '^[0-9a-f]{64}$'),
 content_hash text NOT NULL CHECK(content_hash ~ '^[0-9a-f]{64}$'),
 owner_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id),
 storage_path text NOT NULL,
 byte_size integer NOT NULL CHECK(byte_size BETWEEN 1 AND 350000),
 kind text NOT NULL CHECK(kind='transparent'),
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(product_id,source_hash),
 CONSTRAINT processed_photo_path_v545 CHECK(storage_path=owner_id::text||'/'||product_id::text||'/processed-'||source_hash||'.png')
);
ALTER TABLE public.catalog_processed_photos_v545 ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.catalog_processed_photos_v545 FROM PUBLIC,anon,authenticated;
GRANT SELECT,INSERT ON public.catalog_processed_photos_v545 TO authenticated;
CREATE POLICY processed_photo_team_read ON public.catalog_processed_photos_v545 FOR SELECT TO authenticated USING ((SELECT app_private.is_team_member()));
CREATE POLICY processed_photo_owner_insert ON public.catalog_processed_photos_v545 FOR INSERT TO authenticated WITH CHECK ((SELECT app_private.is_owner()) AND owner_id=(SELECT auth.uid()) AND EXISTS(SELECT 1 FROM public.products p WHERE p.id=product_id AND p.active AND p.merged_into IS NULL));
CREATE FUNCTION app_private.limit_processed_photos_v545() RETURNS trigger LANGUAGE plpgsql SET search_path='' AS $$
BEGIN
 PERFORM pg_advisory_xact_lock(545350000);
 IF (SELECT coalesce(sum(byte_size),0) FROM public.catalog_processed_photos_v545)+NEW.byte_size>64000000 THEN RAISE EXCEPTION 'Processed photo backup budget reached' USING ERRCODE='23514'; END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION app_private.limit_processed_photos_v545() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER processed_photo_budget_v545 BEFORE INSERT ON public.catalog_processed_photos_v545 FOR EACH ROW EXECUTE FUNCTION app_private.limit_processed_photos_v545();
