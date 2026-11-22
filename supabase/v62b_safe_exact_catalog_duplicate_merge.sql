-- V62b: safe Owner-confirmed exact catalog merge.
-- Sales, receipts, stock, pricing histories are never re-keyed or erased.
CREATE TABLE IF NOT EXISTS public.catalog_merge_audit_v62(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 kept_product uuid NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
 merged_product uuid NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
 actor uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
 reason text NOT NULL,
 merged_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(merged_product)
);
ALTER TABLE public.catalog_merge_audit_v62 ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS owner_read_catalog_merge_v62 ON public.catalog_merge_audit_v62;
CREATE POLICY owner_read_catalog_merge_v62 ON public.catalog_merge_audit_v62
 FOR SELECT TO authenticated USING ((SELECT app_private.is_owner()));
REVOKE ALL ON public.catalog_merge_audit_v62 FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.catalog_merge_audit_v62 TO authenticated;

CREATE OR REPLACE FUNCTION public.merge_safe_catalog_duplicates_v62(p_keep uuid,p_drop uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
DECLARE a public.products%rowtype;b public.products%rowtype;
 n1 text;n2 text;barcodeA text;barcodeB text;
BEGIN
 IF NOT app_private.is_owner() OR auth.uid() IS NULL THEN
  RAISE EXCEPTION 'Active Owner approval required' USING ERRCODE='42501'; END IF;
 IF p_keep IS NULL OR p_drop IS NULL OR p_keep=p_drop THEN
  RAISE EXCEPTION 'Choose two different products'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(least(p_keep::text,p_drop::text),0));
 PERFORM pg_advisory_xact_lock(hashtextextended(greatest(p_keep::text,p_drop::text),0));
 SELECT * INTO a FROM public.products WHERE id=p_keep FOR UPDATE;
 SELECT * INTO b FROM public.products WHERE id=p_drop FOR UPDATE;
 IF a.id IS NULL OR b.id IS NULL OR NOT a.active OR NOT b.active
    OR a.merged_into IS NOT NULL OR b.merged_into IS NOT NULL THEN
  RAISE EXCEPTION 'Both products must be active, unmerged entries'; END IF;
 IF a.selling_price IS DISTINCT FROM b.selling_price OR
    lower(btrim(a.unit))<>lower(btrim(b.unit)) OR
    lower(btrim(coalesce(a.pack_size,'')))<>lower(btrim(coalesce(b.pack_size,''))) OR
    lower(btrim(coalesce(a.brand,'')))<>lower(btrim(coalesce(b.brand,''))) THEN
  RAISE EXCEPTION 'Different price, unit, pack size, or brand. Manual review required'; END IF;
 barcodeA:=app_private.barcode_scan_key(a.barcode);
 barcodeB:=app_private.barcode_scan_key(b.barcode);
 IF (barcodeA IS NULL) IS DISTINCT FROM (barcodeB IS NULL) OR
    (barcodeA IS NOT NULL AND barcodeB IS DISTINCT FROM barcodeA) THEN
  RAISE EXCEPTION 'Barcodes differ or one is missing. Cannot safely merge'; END IF;
 n1:=regexp_replace(lower(btrim(a.name)),'[^a-z0-9]','','g');
 n2:=regexp_replace(lower(btrim(b.name)),'[^a-z0-9]','','g');
 IF n1<>n2 AND barcodeA IS NULL THEN
  RAISE EXCEPTION 'Without a shared barcode, both product names must match'; END IF;
 IF EXISTS(SELECT 1 FROM public.stock_balances WHERE product_id=p_drop AND on_hand<>0) OR
    EXISTS(SELECT 1 FROM public.purchase_items WHERE product_id=p_drop) OR
    EXISTS(SELECT 1 FROM public.sale_items WHERE product_id=p_drop) THEN
  RAISE EXCEPTION 'Merge blocked: this product has stock or purchase/sales history. Keep both historical records.'; END IF;
 UPDATE public.products SET
  merged_skus=(SELECT array_agg(DISTINCT v) FROM unnest(
   coalesce(a.merged_skus,'{}'::text[]) || coalesce(b.merged_skus,'{}'::text[]) ||
   ARRAY[a.sku,b.sku]) x(v) WHERE v IS NOT NULL AND v<>''),
  aliases=(SELECT array_agg(DISTINCT v) FROM unnest(
   coalesce(a.aliases,'{}'::text[]) || coalesce(b.aliases,'{}'::text[]) ||
   ARRAY[a.name,b.name]) x(v) WHERE v IS NOT NULL AND v<>''),
  image_url=coalesce(nullif(a.image_url,''),nullif(b.image_url,'')),
  description=coalesce(nullif(a.description,''),nullif(b.description,''))
 WHERE id=p_keep;
 UPDATE public.products SET active=false,merged_into=p_keep,archive_hidden_at=now()
 WHERE id=p_drop;
 INSERT INTO public.catalog_merge_audit_v62(kept_product,merged_product,actor,reason)
 VALUES(p_keep,p_drop,auth.uid(),'Owner-verified same identity, variant and price with no transaction history');
 RETURN jsonb_build_object('kept',p_keep,'merged',p_drop,'approved',true);
END $$;
REVOKE ALL ON FUNCTION public.merge_safe_catalog_duplicates_v62(uuid,uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.merge_safe_catalog_duplicates_v62(uuid,uuid) TO authenticated;
