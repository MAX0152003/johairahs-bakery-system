-- V60 — remove stale archived products and individual finished reviews from
-- working lists without breaking transaction FKs or audit history.
ALTER TABLE public.products
 ADD COLUMN IF NOT EXISTS archive_hidden_at timestamptz;
CREATE INDEX IF NOT EXISTS idx_products_visible_archive_v60
 ON public.products (active,archive_hidden_at)
 WHERE active=false;

CREATE OR REPLACE FUNCTION public.remove_archived_product_from_list(p_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path = ''
AS $$
DECLARE
 affected public.products%rowtype;
BEGIN
 IF (SELECT auth.uid()) IS NULL OR NOT EXISTS (
  SELECT 1 FROM public.profiles
   WHERE user_id=(SELECT auth.uid()) AND role='owner' AND active=true
 ) THEN
  RAISE EXCEPTION 'Active Owner access required' USING ERRCODE='42501';
 END IF;
 UPDATE public.products
 SET archive_hidden_at=now()
 WHERE id=p_id AND active=false AND archive_hidden_at IS NULL
 RETURNING * INTO affected;
 IF NOT FOUND THEN
  RAISE EXCEPTION 'This product is not available in the Archived list';
 END IF;
 RETURN jsonb_build_object('id',affected.id,'hidden',true);
END $$;
REVOKE ALL ON FUNCTION public.remove_archived_product_from_list(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.remove_archived_product_from_list(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.hide_completed_review_record(p_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE affected uuid;
BEGIN
 IF (SELECT auth.uid()) IS NULL OR NOT EXISTS (
  SELECT 1 FROM public.profiles
   WHERE user_id=(SELECT auth.uid()) AND role='owner' AND active=true
 ) THEN
  RAISE EXCEPTION 'Active Owner access required' USING ERRCODE='42501';
 END IF;
 UPDATE public.product_discoveries
 SET hidden_from_review=true
 WHERE id=p_id AND status IN ('published','rejected','merged')
   AND hidden_from_review IS DISTINCT FROM true
 RETURNING id INTO affected;
 IF affected IS NULL THEN
  RAISE EXCEPTION 'Only completed, visible reviews can be removed';
 END IF;
 RETURN jsonb_build_object('id',affected,'hidden',true);
END $$;
REVOKE ALL ON FUNCTION public.hide_completed_review_record(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.hide_completed_review_record(uuid) TO authenticated;

COMMENT ON COLUMN public.products.archive_hidden_at IS
 'Owner removed this already archived product from the active archive worklist. Product, sales, receipt and audit rows remain intact.';
