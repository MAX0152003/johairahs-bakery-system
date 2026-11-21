-- V9: persistent, conservative duplicate review flags.
-- Flags are suggestions only; publishing and merging remain Owner-only.
CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA extensions;

CREATE TABLE IF NOT EXISTS public.discovery_match_flags (
  discovery_id uuid NOT NULL REFERENCES public.product_discoveries(id) ON DELETE CASCADE,
  match_kind text NOT NULL CHECK(match_kind IN ('draft','catalog')),
  match_id uuid NOT NULL,
  score integer NOT NULL CHECK(score BETWEEN 0 AND 100),
  reason text NOT NULL,
  flagged_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(discovery_id,match_kind,match_id)
);
CREATE INDEX IF NOT EXISTS discovery_match_flags_candidate_idx
  ON public.discovery_match_flags(match_kind,match_id);
ALTER TABLE public.discovery_match_flags ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.discovery_match_flags FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.discovery_match_flags TO authenticated;
CREATE POLICY owner_read_discovery_match_flags ON public.discovery_match_flags
 FOR SELECT TO authenticated USING ((SELECT app_private.is_owner()));

CREATE OR REPLACE FUNCTION app_private.product_pack_key(p_name text,p_size text)
RETURNS text LANGUAGE plpgsql IMMUTABLE SET search_path=''
AS $$
DECLARE v_match text[]; v_n numeric; v_unit text; v_search text;
BEGIN
 v_search:=lower(coalesce(nullif(trim(p_size),''),p_name,''));
 v_match:=regexp_match(v_search,'([0-9]+([.][0-9]+)?)[[:space:]]*(kg|ml|pcs|pieces|pc|g|l)([^[:alnum:]]|$)','i');
 IF v_match IS NULL THEN RETURN ''; END IF;
 v_n:=v_match[1]::numeric; v_unit:=lower(v_match[3]);
 IF v_unit='kg' THEN v_n:=v_n*1000;v_unit:='g';
 ELSIF v_unit='l' THEN v_n:=v_n*1000;v_unit:='ml';
 ELSIF v_unit IN ('pieces','pc') THEN v_unit:='pcs'; END IF;
 RETURN trim(trailing '.' from trim(trailing '0' from to_char(v_n,'FM999999999.999')))||v_unit;
END;$$;

CREATE OR REPLACE FUNCTION app_private.product_normal_name(p_name text)
RETURNS text LANGUAGE sql IMMUTABLE SET search_path=''
AS $$
 SELECT trim(regexp_replace(regexp_replace(lower(coalesce(p_name,'')),
  '[0-9]+([.][0-9]+)?[[:space:]]*(kg|ml|pcs|pieces|pc|g|l)([^[:alnum:]]|$)',' ','gi'),
  '[^[:alnum:]]+',' ','g'));
$$;

CREATE OR REPLACE FUNCTION app_private.refresh_discovery_matches(p_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
DECLARE v public.product_discoveries%ROWTYPE;
        other_d public.product_discoveries%ROWTYPE;
        other_p public.products%ROWTYPE;
        v_size text; o_size text;v_name text;o_name text;v_score integer;
        v_reason text;
BEGIN
 SELECT * INTO v FROM public.product_discoveries WHERE id=p_id;
 DELETE FROM public.discovery_match_flags WHERE discovery_id=p_id;
 IF v.id IS NULL OR v.status<>'pending' THEN RETURN; END IF;
 v_name:=app_private.product_normal_name(v.product_name);
 v_size:=app_private.product_pack_key(v.product_name,v.pack_size);
 IF length(v_name)<3 THEN RETURN; END IF;
 FOR other_d IN SELECT * FROM public.product_discoveries
   WHERE id<>p_id AND status='pending' ORDER BY last_seen DESC LIMIT 600 LOOP
  IF v.barcode IS NOT NULL AND other_d.barcode IS NOT NULL AND v.barcode<>other_d.barcode THEN CONTINUE; END IF;
  o_size:=app_private.product_pack_key(other_d.product_name,other_d.pack_size);
  IF v_size<>'' AND o_size<>'' AND v_size<>o_size THEN CONTINUE; END IF;
  IF trim(coalesce(v.brand,''))<>'' AND trim(coalesce(other_d.brand,''))<>''
    AND lower(trim(v.brand))<>lower(trim(other_d.brand))
    AND NOT (v.barcode IS NOT NULL AND v.barcode=other_d.barcode) THEN CONTINUE; END IF;
  o_name:=app_private.product_normal_name(other_d.product_name);
  v_score:=round(extensions.similarity(v_name,o_name)*100);
  IF v.barcode IS NOT NULL AND v.barcode=other_d.barcode THEN
   v_score:=100;v_reason:='Identical barcode';
  ELSIF v_score>=68 AND v_size<>'' AND v_size=o_size THEN
   v_score:=least(99,v_score+6);v_reason:='Similar name · same pack size';
  ELSIF v_score>=84 THEN
   v_reason:='Similar name · verify pack and variant';
  ELSE CONTINUE; END IF;
  INSERT INTO public.discovery_match_flags(discovery_id,match_kind,match_id,score,reason)
  VALUES(v.id,'draft',other_d.id,v_score,v_reason)
  ON CONFLICT(discovery_id,match_kind,match_id) DO UPDATE
   SET score=EXCLUDED.score,reason=EXCLUDED.reason,flagged_at=now();
 END LOOP;
 FOR other_p IN SELECT * FROM public.products WHERE active=true ORDER BY created_at DESC LIMIT 1200 LOOP
  IF v.barcode IS NOT NULL AND other_p.barcode IS NOT NULL AND v.barcode<>other_p.barcode THEN CONTINUE; END IF;
  o_size:=app_private.product_pack_key(other_p.name,other_p.pack_size);
  IF v_size<>'' AND o_size<>'' AND v_size<>o_size THEN CONTINUE; END IF;
  o_name:=app_private.product_normal_name(other_p.name);
  v_score:=round(extensions.similarity(v_name,o_name)*100);
  IF v.barcode IS NOT NULL AND v.barcode=other_p.barcode THEN
   v_score:=100;v_reason:='Barcode already in catalog';
  ELSIF v_score>=68 AND v_size<>'' AND v_size=o_size THEN
   v_score:=least(99,v_score+6);v_reason:='Similar approved name · same pack';
  ELSIF v_score>=84 THEN
   v_reason:='Similar approved name · verify variant';
  ELSE CONTINUE; END IF;
  INSERT INTO public.discovery_match_flags(discovery_id,match_kind,match_id,score,reason)
   VALUES(v.id,'catalog',other_p.id,v_score,v_reason)
   ON CONFLICT(discovery_id,match_kind,match_id) DO UPDATE
    SET score=EXCLUDED.score,reason=EXCLUDED.reason,flagged_at=now();
 END LOOP;
END;$$;

CREATE OR REPLACE FUNCTION app_private.flag_discovery_change()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$ BEGIN PERFORM app_private.refresh_discovery_matches(NEW.id);RETURN NEW;END $$;
DROP TRIGGER IF EXISTS discovery_match_flag_on_change ON public.product_discoveries;
CREATE TRIGGER discovery_match_flag_on_change
 AFTER INSERT OR UPDATE OF product_name,brand,pack_size,barcode,status
 ON public.product_discoveries FOR EACH ROW EXECUTE FUNCTION app_private.flag_discovery_change();

-- Populate suggestions for existing pending reviews. This does not change catalog products.
DO $$ DECLARE v record;BEGIN
 FOR v IN SELECT id FROM public.product_discoveries WHERE status='pending' ORDER BY last_seen DESC LIMIT 600 LOOP
  PERFORM app_private.refresh_discovery_matches(v.id);
 END LOOP;
END $$;