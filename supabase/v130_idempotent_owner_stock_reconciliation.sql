-- V130: idempotent owner-only physical stock reconciliation.
CREATE TABLE IF NOT EXISTS app_private.offline_stock_requests_v130 (
 request_id uuid PRIMARY KEY, actor_id uuid NOT NULL, product_id uuid NOT NULL,
 expected_qty integer NOT NULL, counted_qty integer NOT NULL, reason text NOT NULL,
 posted_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE app_private.offline_stock_requests_v130 ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON app_private.offline_stock_requests_v130 FROM PUBLIC, anon, authenticated;
CREATE OR REPLACE FUNCTION public.reconcile_stock_v130(p_request_id uuid,p_product_id uuid,p_expected_qty integer,p_counted_qty integer,p_reason text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE actor uuid:=auth.uid(); prior app_private.offline_stock_requests_v130%ROWTYPE; current_qty integer; delta_qty integer; reason_text text:=trim(coalesce(p_reason,''));
BEGIN
 IF actor IS NULL OR NOT app_private.is_owner() THEN RAISE EXCEPTION 'Owner required' USING ERRCODE='42501'; END IF;
 IF p_request_id IS NULL OR p_product_id IS NULL OR p_expected_qty IS NULL OR p_counted_qty IS NULL OR p_expected_qty<0 OR p_counted_qty<0 OR p_expected_qty>1000000 OR p_counted_qty>1000000 OR abs(p_counted_qty-p_expected_qty)>100000 OR length(reason_text)<3 OR length(reason_text)>500 THEN RAISE EXCEPTION 'Invalid stock count or reason'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('stock-v130:'||p_request_id::text,0));
 SELECT * INTO prior FROM app_private.offline_stock_requests_v130 WHERE request_id=p_request_id;
 IF FOUND THEN
  IF prior.actor_id<>actor OR prior.product_id<>p_product_id OR prior.expected_qty<>p_expected_qty OR prior.counted_qty<>p_counted_qty OR prior.reason<>reason_text THEN RAISE EXCEPTION 'Stock request mismatch' USING ERRCODE='42501'; END IF;
  RETURN jsonb_build_object('posted',true,'already_posted',true,'counted_qty',prior.counted_qty);
 END IF;
 PERFORM 1 FROM public.products WHERE id=p_product_id AND active=true FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Product no longer active'; END IF;
 SELECT on_hand INTO current_qty FROM public.stock_balances WHERE product_id=p_product_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Unknown stock balance'; END IF;
 IF current_qty IS DISTINCT FROM p_expected_qty THEN RAISE EXCEPTION 'Stock changed since count: expected %, current %. Recount before adjustment.',p_expected_qty,current_qty USING ERRCODE='40001'; END IF;
 delta_qty:=p_counted_qty-current_qty;
 IF delta_qty<>0 THEN PERFORM public.adjust_stock(p_product_id,delta_qty,reason_text); END IF;
 INSERT INTO app_private.offline_stock_requests_v130(request_id,actor_id,product_id,expected_qty,counted_qty,reason) VALUES(p_request_id,actor,p_product_id,p_expected_qty,p_counted_qty,reason_text);
 RETURN jsonb_build_object('posted',true,'already_posted',false,'counted_qty',p_counted_qty);
END;
$$;
REVOKE ALL ON FUNCTION public.reconcile_stock_v130(uuid,uuid,integer,integer,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.reconcile_stock_v130(uuid,uuid,integer,integer,text) TO authenticated;
