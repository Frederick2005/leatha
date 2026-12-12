-- Uganda school directory: a read-only reference list of schools used for
-- autocomplete at sign-up. Being listed here does NOT make a school a Leatha
-- member, verified school or partner; that status lives elsewhere.
-- Seeded by 20261211090100_seed_school_directory.sql.

CREATE TABLE IF NOT EXISTS public.school_directory (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id    integer NOT NULL,
  name         text NOT NULL CHECK (length(btrim(name)) > 0),
  source_name  text NOT NULL,
  emis_number  text,
  level        text NOT NULL CHECK (level IN ('primary', 'secondary')),
  ownership    text NOT NULL DEFAULT 'government',
  district     text,
  sub_county   text,
  source       text NOT NULL,
  search_name  text GENERATED ALWAYS AS
    (btrim(regexp_replace(lower(name), '[^a-z0-9]+', ' ', 'g'))) STORED,
  created_at   timestamptz NOT NULL DEFAULT now(),
  UNIQUE (source, source_id)
);

-- EMIS numbers in the source file are not unique (a few are shared between
-- unrelated schools), so this is a plain lookup index, not a constraint.
CREATE INDEX IF NOT EXISTS school_directory_emis_idx
  ON public.school_directory (emis_number) WHERE emis_number IS NOT NULL;
CREATE INDEX IF NOT EXISTS school_directory_level_name_idx
  ON public.school_directory (level, search_name text_pattern_ops);
CREATE INDEX IF NOT EXISTS school_directory_district_idx
  ON public.school_directory (district);

ALTER TABLE public.school_directory ENABLE ROW LEVEL SECURITY;

-- Anyone can read the list (needed on the sign-up screen). Only admins edit it.
DROP POLICY IF EXISTS "school_directory_read" ON public.school_directory;
CREATE POLICY "school_directory_read" ON public.school_directory
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "school_directory_admin_write" ON public.school_directory;
CREATE POLICY "school_directory_admin_write" ON public.school_directory
  FOR ALL TO authenticated
  USING (public.has_role((SELECT auth.uid()), 'admin') OR public.is_super_admin((SELECT auth.uid())))
  WITH CHECK (public.has_role((SELECT auth.uid()), 'admin') OR public.is_super_admin((SELECT auth.uid())));

REVOKE ALL ON public.school_directory FROM anon, authenticated;
GRANT SELECT ON public.school_directory TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.school_directory TO authenticated;

-- Autocomplete search. Prefix matches first, then word and substring matches.
-- SECURITY INVOKER, so the table's RLS still applies.
CREATE OR REPLACE FUNCTION public.search_school_directory(
  p_query text,
  p_level text DEFAULT 'secondary',
  p_limit integer DEFAULT 20
)
RETURNS TABLE (id uuid, name text, district text, level text)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  WITH q AS (
    SELECT btrim(regexp_replace(lower(coalesce(p_query, '')), '[^a-z0-9]+', ' ', 'g')) AS t
  )
  SELECT s.id, s.name, s.district, s.level
  FROM public.school_directory s, q
  WHERE length(q.t) >= 2
    AND (p_level IS NULL OR p_level = 'all' OR s.level = p_level)
    AND s.search_name LIKE '%' || q.t || '%'
  ORDER BY
    (s.search_name LIKE q.t || '%') DESC,
    (s.search_name LIKE '% ' || q.t || '%') DESC,
    s.name
  LIMIT LEAST(GREATEST(coalesce(p_limit, 20), 1), 50);
$$;

REVOKE ALL ON FUNCTION public.search_school_directory(text, text, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.search_school_directory(text, text, integer) TO anon, authenticated;
