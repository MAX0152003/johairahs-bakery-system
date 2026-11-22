-- V68: Allow an audited automatic photo correction to be attributed to the
-- background service, without fabricating an auth.users identity.
ALTER TABLE public.catalog_photo_changes_v65
 ALTER COLUMN changed_by DROP NOT NULL;
ALTER TABLE public.catalog_photo_changes_v65
 ADD COLUMN IF NOT EXISTS origin text NOT NULL DEFAULT 'signed-in-user';
ALTER TABLE public.catalog_photo_changes_v65
 DROP CONSTRAINT IF EXISTS catalog_photo_changes_v68_origin_check;
ALTER TABLE public.catalog_photo_changes_v65
 ADD CONSTRAINT catalog_photo_changes_v68_origin_check
 CHECK (origin IN ('signed-in-user','background'));
-- Existing service functions remain security-definer; users still only read
-- history through Owner RLS and can only undo changes through Owner RPC.
