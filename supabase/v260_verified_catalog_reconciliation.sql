-- Owner-verified, non-destructive reconciliation. Keep the barcode-bearing record.
CREATE OR REPLACE FUNCTION app_private.merge_verified_catalog_pair_v260(p_keep uuid,p_drop uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE a public.products%rowtype;b public.products%rowtype;ak text;bk text;actor uuid:=auth.uid();
BEGIN
 IF actor IS NULL OR NOT app_private.is_owner() THEN RAISE EXCEPTION 'Owner required' USING ERRCODE='42501';END IF;
 IF p_keep IS NULL OR p_drop IS NULL OR p_keep=p_drop THEN RAISE EXCEPTION 'Choose two products';END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(least(p_keep::text,p_drop::text),0));
 PERFORM pg_advisory_xact_lock(hashtextextended(greatest(p_keep::text,p_drop::text),0));
 SELECT * INTO a FROM public.products WHERE id=p_keep FOR UPDATE;
 SELECT * INTO b FROM public.products WHERE id=p_drop FOR UPDATE;
 IF a.id IS NULL OR b.id IS NULL OR NOT a.active OR NOT b.active OR a.merged_into IS NOT NULL OR b.merged_into IS NOT NULL THEN RAISE EXCEPTION 'Refresh the catalog; records changed';END IF;
 IF length(regexp_replace(lower(a.name),'[^a-z0-9]','','g'))<5 OR regexp_replace(lower(a.name),'[^a-z0-9]','','g')<>regexp_replace(lower(b.name),'[^a-z0-9]','','g') OR nullif(btrim(a.brand),'') IS NULL OR lower(btrim(a.brand)) IS DISTINCT FROM lower(btrim(b.brand)) OR a.selling_price IS DISTINCT FROM b.selling_price OR a.category IS DISTINCT FROM b.category OR a.unit IS DISTINCT FROM b.unit OR nullif(btrim(a.pack_size),'') IS NULL OR regexp_replace(lower(a.pack_size),'\s+','','g') IS DISTINCT FROM regexp_replace(lower(b.pack_size),'\s+','','g') THEN RAISE EXCEPTION 'Verify matching names, brand, size, category, selling unit and price first';END IF;
 ak:=app_private.barcode_scan_key(a.barcode);bk:=app_private.barcode_scan_key(b.barcode);
 IF nullif(btrim(b.barcode),'') IS NOT NULL AND (ak IS NULL OR bk IS NULL OR ak IS DISTINCT FROM bk) THEN RAISE EXCEPTION 'Keep barcode-bearing record; distinct codes cannot merge';END IF;
 IF (ak=app_private.barcode_scan_key('0054028367911') OR bk=app_private.barcode_scan_key('0054028367911')) AND (a.unit<>'pack' OR regexp_replace(lower(a.pack_size),'\s+','','g')<>'5x80ml') THEN RAISE EXCEPTION 'Verified Yakult multipack conflict';END IF;
 IF b.image_url_locked OR b.image_backup_path IS NOT NULL OR b.auto_image_backup_path IS NOT NULL OR EXISTS(SELECT 1 FROM public.product_photos WHERE product_id=b.id) OR EXISTS(SELECT 1 FROM public.stock_balances WHERE product_id=b.id AND on_hand<>0) OR EXISTS(SELECT 1 FROM public.stock_movements WHERE product_id=b.id) OR EXISTS(SELECT 1 FROM public.sale_items WHERE product_id=b.id) OR EXISTS(SELECT 1 FROM public.purchase_items WHERE product_id=b.id) OR EXISTS(SELECT 1 FROM public.product_costs WHERE product_id=b.id AND avg_unit_cost<>0) OR EXISTS(SELECT 1 FROM public.product_packaging_rules_v63 WHERE product_id=b.id) OR EXISTS(SELECT 1 FROM public.product_expiry_batches_v65 WHERE product_id=b.id) THEN RAISE EXCEPTION 'Donor has protected photo, stock, packaging or transaction history. Review separately.';END IF;
 UPDATE public.products SET aliases=array(SELECT DISTINCT v FROM unnest(coalesce(a.aliases,'{}')||coalesce(b.aliases,'{}')||array[a.name,b.name]) x(v) WHERE nullif(v,'') IS NOT NULL),merged_skus=array(SELECT DISTINCT v FROM unnest(coalesce(a.merged_skus,'{}')||coalesce(b.merged_skus,'{}')||array[a.sku,b.sku]) x(v) WHERE nullif(v,'') IS NOT NULL),description=coalesce(nullif(a.description,''),b.description),image_url=CASE WHEN a.image_url_locked THEN a.image_url ELSE coalesce(nullif(a.image_url,''),b.image_url) END,image_source_url=CASE WHEN a.image_url_locked OR nullif(a.image_url,'') IS NOT NULL THEN a.image_source_url ELSE b.image_source_url END WHERE id=a.id;
 UPDATE public.products SET active=false,merged_into=a.id,archive_hidden_at=now() WHERE id=b.id;
 UPDATE public.saved_barcode_scans SET product_id=a.id WHERE product_id=b.id;
 UPDATE public.staff_price_estimates SET catalog_product_id=a.id WHERE catalog_product_id=b.id;
 UPDATE public.product_discoveries SET catalog_product_id=a.id WHERE catalog_product_id=b.id;
 INSERT INTO public.catalog_merge_audit_v62(kept_product,merged_product,actor,reason) VALUES(a.id,b.id,actor,'Owner verified matching selling package; image URLs may differ; prices and history preserved');
 RETURN jsonb_build_object('kept',a.id,'merged',b.id,'approved',true);
END $$;
REVOKE ALL ON FUNCTION app_private.merge_verified_catalog_pair_v260(uuid,uuid) FROM public,anon,authenticated;
GRANT EXECUTE ON FUNCTION app_private.merge_verified_catalog_pair_v260(uuid,uuid) TO authenticated;
CREATE OR REPLACE FUNCTION public.merge_verified_catalog_pair_v260(p_keep uuid,p_drop uuid) RETURNS jsonb LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$ SELECT app_private.merge_verified_catalog_pair_v260(p_keep,p_drop) $$;
REVOKE ALL ON FUNCTION public.merge_verified_catalog_pair_v260(uuid,uuid) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.merge_verified_catalog_pair_v260(uuid,uuid) TO authenticated;

-- Barcode sourced from Philippine retailer listings; keep the original record, not the incorrect assignment.
CREATE OR REPLACE FUNCTION app_private.check_known_yakult_pack_v260() RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
BEGIN
 IF NEW.active AND NEW.barcode IS NOT NULL AND ltrim(btrim(NEW.barcode),'0')='54028367911' AND (NEW.unit IS DISTINCT FROM 'pack' OR regexp_replace(lower(coalesce(NEW.pack_size,'')),'\s+','','g')<>'5x80ml') THEN RAISE EXCEPTION 'Yakult barcode 0054028367911 identifies 5 x 80 ml. Verify pack unit and approved pack price.' USING ERRCODE='23514';END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION app_private.check_known_yakult_pack_v260() FROM public,anon,authenticated;
DROP TRIGGER IF EXISTS known_yakult_pack_v260 ON public.products;
CREATE TRIGGER known_yakult_pack_v260 BEFORE INSERT OR UPDATE OF barcode,pack_size,unit,active ON public.products FOR EACH ROW EXECUTE FUNCTION app_private.check_known_yakult_pack_v260();
