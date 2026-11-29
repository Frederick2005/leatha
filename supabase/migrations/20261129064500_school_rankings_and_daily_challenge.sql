-- Already applied to production.
CREATE OR REPLACE FUNCTION public.school_arena_rankings()
RETURNS TABLE(school text, students bigint, solvers bigint, total_solves bigint, total_xp bigint, rank bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH g AS (
    SELECT lower(btrim(p.school)) AS k,
           mode() WITHIN GROUP (ORDER BY btrim(p.school)) AS name,
           count(*) AS students,
           count(*) FILTER (WHERE COALESCE(a.total_solves, 0) > 0) AS solvers,
           COALESCE(sum(a.total_solves), 0)::bigint AS total_solves,
           COALESCE(sum(a.xp), 0)::bigint AS total_xp
    FROM public.profiles p
    LEFT JOIN public.arena_profiles a ON a.user_id = p.id
    WHERE p.school IS NOT NULL AND btrim(p.school) <> ''
    GROUP BY 1
  )
  SELECT name, students, solvers, total_solves, total_xp,
         rank() OVER (ORDER BY total_xp DESC, total_solves DESC)::bigint
  FROM g ORDER BY total_xp DESC, total_solves DESC LIMIT 50
$$;
GRANT EXECUTE ON FUNCTION public.school_arena_rankings() TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.ensure_daily_challenge()
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE d date := (now() AT TIME ZONE 'Africa/Kampala')::date; pick uuid;
BEGIN
  IF EXISTS (SELECT 1 FROM public.arena_daily_challenges WHERE for_date = d) THEN RETURN; END IF;
  SELECT c.id INTO pick FROM public.arena_challenges c
   WHERE c.status = 'published'
   ORDER BY (SELECT max(dc.for_date) FROM public.arena_daily_challenges dc WHERE dc.challenge_id = c.id) NULLS FIRST, random()
   LIMIT 1;
  IF pick IS NULL THEN RETURN; END IF;
  INSERT INTO public.arena_daily_challenges (for_date, challenge_id, bonus_points) VALUES (d, pick, 50)
  ON CONFLICT (for_date) DO NOTHING;
END $$;
GRANT EXECUTE ON FUNCTION public.ensure_daily_challenge() TO anon, authenticated;
