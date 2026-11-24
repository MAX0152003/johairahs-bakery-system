-- Owner-only append-only bakery records. No inventory or cash postings.
CREATE TABLE IF NOT EXISTS public.bakery_planning_records_v132 (
 id uuid PRIMARY KEY, owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 kind text NOT NULL CHECK (kind IN ('recipe','batch')),
 payload jsonb NOT NULL CHECK (jsonb_typeof(payload)='object' AND octet_length(payload::text)<=32768),
 recorded_on date NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
 CHECK ((kind='recipe' AND payload ? 'name' AND payload ? 'ingredients' AND jsonb_typeof(payload->'ingredients')='array') OR (kind='batch' AND payload ? 'recipe_id' AND payload ? 'produced' AND payload ? 'sold' AND payload ? 'waste'))
);
CREATE INDEX IF NOT EXISTS bakery_planning_owner_date_v132 ON public.bakery_planning_records_v132(owner_id,recorded_on DESC,created_at DESC);
ALTER TABLE public.bakery_planning_records_v132 ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.bakery_planning_records_v132 FROM PUBLIC,anon,authenticated;
GRANT SELECT,INSERT ON public.bakery_planning_records_v132 TO authenticated;
CREATE POLICY "active owners read own bakery journal v132" ON public.bakery_planning_records_v132 FOR SELECT TO authenticated USING ((SELECT auth.uid())=owner_id AND (SELECT app_private.is_owner()));
CREATE POLICY "active owners append own bakery journal v132" ON public.bakery_planning_records_v132 FOR INSERT TO authenticated WITH CHECK ((SELECT auth.uid())=owner_id AND (SELECT app_private.is_owner()));
