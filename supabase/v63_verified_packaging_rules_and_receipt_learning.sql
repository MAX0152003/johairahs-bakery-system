-- V63: Owner-reliable packaging rules, learned only from posted confirmed receipts.
CREATE TABLE IF NOT EXISTS public.product_packaging_rules_v63 (
 product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
 outer_name text NOT NULL,
 per_outer integer NOT NULL CHECK(per_outer BETWEEN 1 AND 10000),
 inner_name text NOT NULL,
 per_inner integer NOT NULL CHECK(per_inner BETWEEN 1 AND 10000),
 unit_name text NOT NULL,
 source text NOT NULL,
 conflict boolean NOT NULL DEFAULT false,
 verified_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(product_id,outer_name),
 CHECK(char_length(outer_name) BETWEEN 2 AND 30),
 CHECK(char_length(inner_name) BETWEEN 2 AND 30),
 CHECK(char_length(unit_name) BETWEEN 2 AND 30)
);
ALTER TABLE public.product_packaging_rules_v63 ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS owner_read_packaging_v63 ON public.product_packaging_rules_v63;
CREATE POLICY owner_read_packaging_v63 ON public.product_packaging_rules_v63
 FOR SELECT TO authenticated USING ((SELECT app_private.is_owner()));
REVOKE ALL ON public.product_packaging_rules_v63 FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.product_packaging_rules_v63 TO authenticated;

CREATE OR REPLACE FUNCTION app_private.learn_posted_packaging_v63()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE item record; d jsonb; source_desc text;
BEGIN
 IF OLD.status <> 'draft' OR NEW.status <> 'posted' THEN RETURN NEW; END IF;
 FOR item IN SELECT product_id,packaging_detail FROM public.purchase_items WHERE purchase_id=NEW.id LOOP
  d:=item.packaging_detail;
  IF coalesce(d->>'confirmed','false')<>'true' OR
    nullif(d->>'outerName','') IS NULL OR nullif(d->>'perOuter','') IS NULL OR
    nullif(d->>'perInner','') IS NULL THEN CONTINUE; END IF;
  source_desc:='Posted Owner-verified supplier receipt';
  INSERT INTO public.product_packaging_rules_v63(product_id,outer_name,per_outer,inner_name,per_inner,unit_name,source)
  VALUES(item.product_id,d->>'outerName',(d->>'perOuter')::integer,
    d->>'innerName',(d->>'perInner')::integer,d->>'unitName',source_desc)
  ON CONFLICT (product_id,outer_name) DO UPDATE SET
    conflict=(public.product_packaging_rules_v63.conflict OR
     public.product_packaging_rules_v63.per_outer<>EXCLUDED.per_outer OR
     public.product_packaging_rules_v63.per_inner<>EXCLUDED.per_inner OR
     public.product_packaging_rules_v63.inner_name<>EXCLUDED.inner_name OR
     public.product_packaging_rules_v63.unit_name<>EXCLUDED.unit_name),
    verified_at=CASE WHEN
      public.product_packaging_rules_v63.per_outer=EXCLUDED.per_outer AND
      public.product_packaging_rules_v63.per_inner=EXCLUDED.per_inner AND
      public.product_packaging_rules_v63.inner_name=EXCLUDED.inner_name AND
      public.product_packaging_rules_v63.unit_name=EXCLUDED.unit_name
      THEN now() ELSE public.product_packaging_rules_v63.verified_at END;
 END LOOP;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION app_private.learn_posted_packaging_v63() FROM PUBLIC,anon,authenticated;
DROP TRIGGER IF EXISTS learn_posted_packaging_v63 ON public.purchases;
CREATE TRIGGER learn_posted_packaging_v63 AFTER UPDATE OF status ON public.purchases
 FOR EACH ROW WHEN (OLD.status='draft' AND NEW.status='posted')
 EXECUTE FUNCTION app_private.learn_posted_packaging_v63();

-- User-provided Sting Strawberry case specification: 12 bottles / case.
INSERT INTO public.product_packaging_rules_v63(product_id,outer_name,per_outer,inner_name,per_inner,unit_name,source)
SELECT p.id,'case',12,'bottle',1,'bottle','Owner-specified Sting Strawberry case count'
FROM public.products p
WHERE lower(trim(p.name))='sting energy drink strawberry'
 AND p.active=true
 AND (SELECT count(*) FROM public.products q WHERE lower(trim(q.name))='sting energy drink strawberry' AND q.active=true)=1
ON CONFLICT(product_id,outer_name) DO NOTHING;
