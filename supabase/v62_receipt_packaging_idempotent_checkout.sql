-- V62: traced packaging conversions and exactly-once checkout retries.
-- No existing stock or product prices are rewritten.
ALTER TABLE public.purchase_items
 ADD COLUMN IF NOT EXISTS packaging_detail jsonb NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE public.sales
 ADD COLUMN IF NOT EXISTS client_request_id uuid;
CREATE UNIQUE INDEX IF NOT EXISTS sales_client_request_id_v62_uq
 ON public.sales(client_request_id) WHERE client_request_id IS NOT NULL;

CREATE OR REPLACE FUNCTION app_private.validate_purchase_packaging_v62()
RETURNS trigger LANGUAGE plpgsql SET search_path='' AS $$
DECLARE a integer;b integer;c integer; verified boolean;
BEGIN
 IF NEW.packaging_detail IS NULL OR NEW.packaging_detail='{}'::jsonb THEN RETURN NEW; END IF;
 IF jsonb_typeof(NEW.packaging_detail)<>'object' THEN
  RAISE EXCEPTION 'Packaging conversion must be structured data'; END IF;
 BEGIN
  a:=(NEW.packaging_detail->>'outerQty')::integer;
  b:=(NEW.packaging_detail->>'perOuter')::integer;
  c:=(NEW.packaging_detail->>'perInner')::integer;
  verified:=(NEW.packaging_detail->>'confirmed')::boolean;
 EXCEPTION WHEN invalid_text_representation OR numeric_value_out_of_range THEN
  RAISE EXCEPTION 'Packaging count is invalid'; END;
 IF a IS NULL OR b IS NULL OR c IS NULL OR a<1 OR b<1 OR c<1 OR
  a>100000 OR b>10000 OR c>10000 OR (a::numeric*b*c)>1000000 OR
  NEW.quantity<>(a*b*c) OR verified IS DISTINCT FROM TRUE THEN
  RAISE EXCEPTION 'Confirm package multipliers and sellable unit count before saving'; END IF;
 IF char_length(NEW.packaging_detail::text)>2500 THEN
  RAISE EXCEPTION 'Packaging details too long'; END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS purchase_packaging_verified_v62 ON public.purchase_items;
CREATE TRIGGER purchase_packaging_verified_v62
 BEFORE INSERT OR UPDATE OF quantity,packaging_detail ON public.purchase_items
 FOR EACH ROW EXECUTE FUNCTION app_private.validate_purchase_packaging_v62();
REVOKE ALL ON FUNCTION app_private.validate_purchase_packaging_v62() FROM PUBLIC,anon,authenticated;

CREATE OR REPLACE FUNCTION public.checkout_sale_v62(
 p_items jsonb,p_payment_method text,p_received numeric,p_request_id uuid
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
DECLARE prior public.sales%rowtype; fresh jsonb; sale_id uuid; actor uuid:=auth.uid();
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
 -- The original RPC atomically locks stock, checks quantities/active items,
 -- derives Owner-approved selling prices and posts sale/stock once.
 fresh:=public.checkout_sale(p_items,p_payment_method,p_received);
 sale_id:=(fresh->>'sale_id')::uuid;
 UPDATE public.sales SET client_request_id=p_request_id
 WHERE id=sale_id AND staff_id=actor;
 IF NOT FOUND THEN RAISE EXCEPTION 'Checkout could not be linked to retry reference'; END IF;
 RETURN fresh||jsonb_build_object('already_posted',false);
END $$;
REVOKE ALL ON FUNCTION public.checkout_sale_v62(jsonb,text,numeric,uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.checkout_sale_v62(jsonb,text,numeric,uuid) TO authenticated;
