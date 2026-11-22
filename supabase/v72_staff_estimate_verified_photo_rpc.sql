-- V72: Owner-only public product photo update for pending Staff Estimates.
-- This is separate from approving/rejecting estimates; prices and status are untouched.
CREATE TABLE IF NOT EXISTS public.staff_estimate_photo_audit_v72 (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 estimate_id uuid NOT NULL REFERENCES public.staff_price_estimates(id),
 image_url text NOT NULL,
 image_source_url text NOT NULL,
 changed_by uuid NOT NULL REFERENCES auth.users(id),
 changed_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.staff_estimate_photo_audit_v72 ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "owner can review estimate photo audit" ON public.staff_estimate_photo_audit_v72;
CREATE POLICY "owner can review estimate photo audit"
ON public.staff_estimate_photo_audit_v72 FOR SELECT TO authenticated
USING (app_private.is_owner());
REVOKE ALL ON public.staff_estimate_photo_audit_v72 FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.staff_estimate_photo_audit_v72 TO authenticated;

CREATE OR REPLACE FUNCTION public.set_verified_estimate_photo_v72(
 p_estimate_id uuid,p_new_url text,p_source_url text)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
DECLARE e public.staff_price_estimates%rowtype;
BEGIN
 IF (SELECT auth.uid()) IS NULL OR NOT app_private.is_owner() THEN
  RAISE EXCEPTION 'Owner required' USING ERRCODE='42501';
 END IF;
 IF p_new_url IS NULL OR p_source_url IS NULL
   OR length(p_new_url)>700 OR length(p_source_url)>700
   OR p_new_url !~ '^https://[^[:space:]]+$' OR p_source_url !~ '^https://[^[:space:]]+$'
 THEN RAISE EXCEPTION 'Verified public HTTPS photo and source required';END IF;
 IF NOT (
  (p_new_url LIKE 'https://store.iloilosupermart.com/wp-content/uploads/%'
   AND p_source_url LIKE 'https://store.iloilosupermart.com/product/%')
  OR (p_new_url LIKE 'https://static.wixstatic.com/media/%'
   AND p_source_url LIKE 'https://www.emmaflordrug.com/product-page/%')
  OR (p_new_url LIKE 'https://ddmmw-assets.s3.ap-southeast-1.amazonaws.com/products/%'
   AND p_source_url LIKE 'https://www.merrymartwholesale.com/products/%')
  OR (p_new_url ~ '^https://assets[.]unileversolutions[.]com/v1/[0-9]+[.](png|webp)$'
   AND p_source_url ~ '^https://www[.]selectaphilippines[.]com/p/[a-z0-9-]+[.]html/0?[0-9]{12,14}$')
  OR (p_new_url LIKE 'https://www.milo.com.ph/sites/default/files/%'
   AND p_source_url='https://www.milo.com.ph/powder-sachet-24g')
 ) THEN RAISE EXCEPTION 'Image must match an approved source domain';END IF;
 SELECT * INTO e FROM public.staff_price_estimates WHERE id=p_estimate_id FOR UPDATE;
 IF e.id IS NULL OR e.status<>'pending' OR e.submission_action<>'explicit_staff_estimate'
 THEN RETURN jsonb_build_object('updated',false,'reason','Unavailable or already reviewed');END IF;
 IF nullif(trim(e.image_url),'') IS NOT NULL OR nullif(trim(e.draft_photo_url),'') IS NOT NULL
 THEN RETURN jsonb_build_object('updated',false,'reason','Existing Staff photo protected');END IF;
 UPDATE public.staff_price_estimates SET image_url=p_new_url WHERE id=e.id;
 INSERT INTO public.staff_estimate_photo_audit_v72
  (estimate_id,image_url,image_source_url,changed_by)
 VALUES(e.id,p_new_url,p_source_url,(SELECT auth.uid()));
 RETURN jsonb_build_object('updated',true,'estimate_id',e.id);
END $$;
REVOKE ALL ON FUNCTION public.set_verified_estimate_photo_v72(uuid,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.set_verified_estimate_photo_v72(uuid,text,text) TO authenticated;
