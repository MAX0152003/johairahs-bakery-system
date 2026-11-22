-- V62d: enforce price snapshot within the exact-once checkout transaction.
CREATE OR REPLACE FUNCTION public.checkout_sale_v62(p_items jsonb, p_payment_method text, p_received numeric, p_request_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE prior public.sales%rowtype; fresh jsonb; sale_id uuid; actor uuid:=auth.uid(); v_item jsonb;v_expected numeric;v_price numeric;
BEGIN
 IF actor IS NULL OR NOT app_private.is_team_member() THEN
  RAISE EXCEPTION 'Active bakery Staff or Owner required' USING ERRCODE='42501'; END IF;
 IF p_request_id IS NULL THEN RAISE EXCEPTION 'Checkout reference is required'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(p_request_id::text,0));
 SELECT * INTO prior FROM public.sales WHERE client_request_id=p_request_id FOR UPDATE;
 IF FOUND THEN
  IF prior.staff_id<>actor THEN RAISE EXCEPTION 'Checkout belongs to another user' USING ERRCODE='42501'; END IF;
  RETURN jsonb_build_object('sale_id',prior.id,'transaction_no',prior.transaction_no,
   'total',prior.total,'change_due',prior.change_due,'already_posted',true);
 END IF;
 -- Lock product rows in deterministic order and enforce the exact
 -- Owner-approved price shown when the cashier accepted the payment.
 -- This prevents a price change in between offline reconciliation and stock posting.
 IF p_items IS NULL OR jsonb_typeof(p_items)<>'array' OR
    jsonb_array_length(p_items)<1 OR jsonb_array_length(p_items)>100 THEN
  RAISE EXCEPTION 'Cart must contain 1-100 valid items'; END IF;
 FOR v_item IN SELECT value FROM jsonb_array_elements(p_items) AS x(value)
   ORDER BY (value->>'product_id')::uuid LOOP
  IF v_item->>'expected_price' IS NULL THEN
   RAISE EXCEPTION 'Price snapshot missing. Refresh the cart before submitting.'; END IF;
  BEGIN v_expected:=(v_item->>'expected_price')::numeric;
  EXCEPTION WHEN invalid_text_representation OR numeric_value_out_of_range THEN
   RAISE EXCEPTION 'Invalid price snapshot'; END;
  SELECT selling_price INTO v_price FROM public.products
   WHERE id=(v_item->>'product_id')::uuid AND active=true FOR UPDATE;
  IF NOT FOUND OR v_price IS DISTINCT FROM v_expected THEN
   RAISE EXCEPTION 'Owner-approved price changed. Refresh and confirm this sale.'; END IF;
 END LOOP;
 -- Original checkout performs stock locking, payment validation,
 -- and atomic inventory deduction, after the price snapshot is confirmed.
 fresh:=public.checkout_sale(p_items,p_payment_method,p_received);
 sale_id:=(fresh->>'sale_id')::uuid;
 UPDATE public.sales SET client_request_id=p_request_id
 WHERE id=sale_id AND staff_id=actor;
 IF NOT FOUND THEN RAISE EXCEPTION 'Checkout could not be linked to retry reference'; END IF;
 RETURN fresh||jsonb_build_object('already_posted',false);
END $function$
;