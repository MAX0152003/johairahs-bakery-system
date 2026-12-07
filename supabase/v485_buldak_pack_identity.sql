DO $$
DECLARE target uuid;
BEGIN
 SELECT id INTO target FROM public.products WHERE active AND merged_into IS NULL AND barcode='8801073144484' AND unit='piece' AND regexp_replace(lower(pack_size),'[[:space:]]','','g')='130g' AND name ILIKE '%buldak%carbonara%' FOR UPDATE;
 IF target IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.products WHERE app_private.barcode_scan_key(barcode)=app_private.barcode_scan_key('8801073113893')) THEN
  UPDATE public.products SET barcode='8801073113893' WHERE id=target;
  IF NOT EXISTS(SELECT 1 FROM public.saved_barcode_scans WHERE barcode='8801073113893' AND status='catalog' AND product_id=target) THEN RAISE EXCEPTION 'Expected saved scan was not reconciled'; END IF;
  INSERT INTO public.catalog_enrichment_events(product_id,source_name,source_url,source_barcode,changes) VALUES(target,'Verified single packet GTIN vs five-pack','https://seivina.com.vn/carbonara-samyang-hot-spicy-chicken-ramen-130g','8801073113893',jsonb_build_object('barcode',jsonb_build_object('from','8801073144484','to','8801073113893'),'outer_pack_source','https://www.creveleurope.com/products/buldak-carbonara-spicy-chicken-noodle-5-x-130-g','saved_scan_resolved',true));
 END IF;
END $$;
CREATE OR REPLACE FUNCTION app_private.check_buldak_pack_v485() RETURNS trigger LANGUAGE plpgsql SET search_path='' AS $$
BEGIN
 IF NEW.active AND ltrim(btrim(coalesce(NEW.barcode,'')),'0')='8801073144484' AND (NEW.unit IS DISTINCT FROM 'pack' OR regexp_replace(lower(coalesce(NEW.pack_size,'')),'[[:space:]]','','g') NOT IN ('5x130g','5×130g')) THEN RAISE EXCEPTION 'Buldak Carbonara outer GTIN requires verified 5 x 130g pack and pack price' USING ERRCODE='23514'; END IF;
 IF NEW.active AND ltrim(btrim(coalesce(NEW.barcode,'')),'0')='8801073113893' AND regexp_replace(lower(coalesce(NEW.pack_size,'')),'[[:space:]]','','g') IN ('5x130g','5×130g') THEN RAISE EXCEPTION 'Buldak single packet barcode cannot identify five-pack' USING ERRCODE='23514'; END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION app_private.check_buldak_pack_v485() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER check_buldak_pack_v485 BEFORE INSERT OR UPDATE OF barcode,pack_size,unit,active ON public.products FOR EACH ROW EXECUTE FUNCTION app_private.check_buldak_pack_v485();
