-- V52: archive/restore catalog entries without deleting sales, cost or photo history.
-- Current stock or a draft supplier receipt blocks archiving so inventory is never hidden.
CREATE OR REPLACE FUNCTION public.set_catalog_product_active(p_id uuid, p_active boolean)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_id uuid;
  v_qty integer;
BEGIN
  IF p_id IS NULL OR p_active IS NULL THEN
    RAISE EXCEPTION 'Product and requested action are required';
  END IF;
  IF (SELECT auth.uid()) IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.profiles WHERE user_id=(SELECT auth.uid())
    AND role='owner' AND active IS TRUE
  ) THEN
    RAISE EXCEPTION 'Only the active Owner can archive or restore catalog products';
  END IF;
  SELECT p.id INTO v_id
  FROM public.products p WHERE p.id=p_id FOR UPDATE;
  IF v_id IS NULL THEN RAISE EXCEPTION 'Product not found'; END IF;

  IF p_active IS FALSE THEN
    SELECT s.on_hand INTO v_qty
    FROM public.stock_balances s WHERE s.product_id=p_id FOR UPDATE;
    IF v_qty IS NULL THEN
      RAISE EXCEPTION 'Stock record missing. Check product inventory before deleting';
    END IF;
    IF v_qty<>0 THEN
      RAISE EXCEPTION 'This product still has % pieces in stock. Correct inventory before deleting',v_qty;
    END IF;
    IF EXISTS (
      SELECT 1 FROM public.purchase_items i
      JOIN public.purchases r ON r.id=i.purchase_id
      WHERE i.product_id=p_id AND r.status='draft'
    ) THEN
      RAISE EXCEPTION 'This product is in an unfinished supplier receipt. Complete or remove that draft item first';
    END IF;
  END IF;

  UPDATE public.products p SET active=p_active,updated_at=now()
  WHERE p.id=p_id;
  RETURN pg_catalog.jsonb_build_object('product_id',p_id,'active',p_active,'archived',NOT p_active);
END;
$$;
REVOKE ALL ON FUNCTION public.set_catalog_product_active(uuid,boolean) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.set_catalog_product_active(uuid,boolean) TO authenticated;
