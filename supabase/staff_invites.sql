-- Run after schema.sql and owner_bootstrap.sql on a NEW Supabase project.
-- The connected Johairah's Bakery project already has this migration applied.
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS image_url text;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS aliases text[] NOT NULL DEFAULT '{}'::text[];
ALTER TABLE public.products ADD CONSTRAINT products_image_url_https CHECK (image_url IS NULL OR image_url ~* '^https://[^[:space:]]+$');
CREATE TABLE public.staff_invites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code_hash text NOT NULL UNIQUE,
  created_by uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '7 days'),
  used_at timestamptz,
  used_by uuid REFERENCES auth.users(id),
  revoked_at timestamptz
);
CREATE INDEX staff_invites_active_idx ON public.staff_invites(expires_at) WHERE used_at IS NULL AND revoked_at IS NULL;
ALTER TABLE public.staff_invites ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.staff_invites FROM anon,public;
GRANT SELECT ON public.staff_invites TO authenticated;
CREATE POLICY owner_can_read_invite_metadata ON public.staff_invites FOR SELECT TO authenticated USING ((SELECT app_private.is_owner()));

CREATE FUNCTION public.create_staff_invite() RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE v_code text; v_id uuid; v_expires timestamptz;
BEGIN
  IF NOT app_private.is_owner() THEN RAISE EXCEPTION 'Owner required'; END IF;
  v_code:=pg_catalog.encode(extensions.gen_random_bytes(20),'hex');
  v_expires:=now()+interval '7 days';
  INSERT INTO public.staff_invites(code_hash,created_by,expires_at) VALUES(
    pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(v_code,'UTF8')),'hex'),auth.uid(),v_expires)
  RETURNING id INTO v_id;
  RETURN jsonb_build_object('id',v_id,'code',v_code,'expires_at',v_expires);
END;$$;

CREATE FUNCTION public.claim_staff_invite(p_code text,p_full_name text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE v_user uuid:=auth.uid();v_name text:=trim(coalesce(p_full_name,''));v_hash text;v_id uuid;
BEGIN
  IF v_user IS NULL THEN RAISE EXCEPTION 'Please sign in first'; END IF;
  IF char_length(v_name)<2 OR char_length(v_name)>80 THEN RAISE EXCEPTION 'Name must be 2-80 characters';END IF;
  IF NOT EXISTS(SELECT 1 FROM auth.users WHERE id=v_user AND email_confirmed_at IS NOT NULL)
    THEN RAISE EXCEPTION 'Verify your email, then sign in to complete Staff registration';END IF;
  IF EXISTS(SELECT 1 FROM public.profiles WHERE user_id=v_user)
    THEN RAISE EXCEPTION 'This user already has a role';END IF;
  v_hash:=pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(trim(coalesce(p_code,'')),'UTF8')),'hex');
  SELECT id INTO v_id FROM public.staff_invites
   WHERE code_hash=v_hash AND used_at IS NULL AND revoked_at IS NULL AND expires_at>now() FOR UPDATE;
  IF v_id IS NULL THEN RAISE EXCEPTION 'Invalid, expired, or used Staff invitation code';END IF;
  INSERT INTO public.profiles(user_id,full_name,role,active) VALUES(v_user,v_name,'staff',true);
  UPDATE public.staff_invites SET used_at=now(),used_by=v_user WHERE id=v_id;
  RETURN jsonb_build_object('success',true,'role','staff');
END;$$;

CREATE FUNCTION public.set_staff_status(p_user_id uuid,p_active boolean) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF NOT app_private.is_owner() THEN RAISE EXCEPTION 'Owner required';END IF;
 UPDATE public.profiles SET active=p_active WHERE user_id=p_user_id AND role='staff';
 IF NOT FOUND THEN RAISE EXCEPTION 'Staff account not found';END IF;
 RETURN jsonb_build_object('updated',true,'active',p_active);
END;$$;

CREATE FUNCTION public.revoke_staff_invite(p_invite_id uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF NOT app_private.is_owner() THEN RAISE EXCEPTION 'Owner required';END IF;
 UPDATE public.staff_invites SET revoked_at=now()
  WHERE id=p_invite_id AND used_at IS NULL AND revoked_at IS NULL;
 IF NOT FOUND THEN RAISE EXCEPTION 'Invitation already used or revoked';END IF;
 RETURN jsonb_build_object('revoked',true);
END;$$;
REVOKE ALL ON FUNCTION public.create_staff_invite(),public.claim_staff_invite(text,text),public.set_staff_status(uuid,boolean),public.revoke_staff_invite(uuid) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.create_staff_invite(),public.claim_staff_invite(text,text),public.set_staff_status(uuid,boolean),public.revoke_staff_invite(uuid) TO authenticated;
