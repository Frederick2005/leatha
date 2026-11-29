-- Already applied to production (version 20261128201500).
-- ===== teacher_profiles: discovery fields + hide earnings from other users =====
ALTER TABLE public.teacher_profiles
  ADD COLUMN IF NOT EXISTS levels text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS languages text[] NOT NULL DEFAULT '{English}';

REVOKE SELECT ON public.teacher_profiles FROM anon, authenticated;
GRANT SELECT (user_id, subjects, hourly_rate_cents, bio_long, years_experience, rating_avg, rating_count,
              students_count, accepts_bookings, currency, created_at, updated_at, timezone, levels, languages)
  ON public.teacher_profiles TO anon, authenticated;
DROP POLICY IF EXISTS tp_select_public ON public.teacher_profiles;
CREATE POLICY tp_select_public ON public.teacher_profiles FOR SELECT TO anon USING (accepts_bookings);

CREATE OR REPLACE FUNCTION public.my_teacher_stats()
RETURNS TABLE(students_count integer, total_earnings_cents bigint, rating_avg numeric, rating_count integer)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT tp.students_count, tp.total_earnings_cents, tp.rating_avg, tp.rating_count
  FROM public.teacher_profiles tp WHERE tp.user_id = auth.uid()
$$;
REVOKE ALL ON FUNCTION public.my_teacher_stats() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_teacher_stats() TO authenticated;

GRANT SELECT ON public.teacher_availability TO anon;
DROP POLICY IF EXISTS ta_select_public ON public.teacher_availability;
CREATE POLICY ta_select_public ON public.teacher_availability FOR SELECT TO anon USING (true);

CREATE UNIQUE INDEX IF NOT EXISTS uq_teacher_verification_pending ON public.teacher_verifications(user_id) WHERE status = 'pending';

-- ===== public teacher directory =====
CREATE OR REPLACE VIEW public.teacher_directory WITH (security_invoker = true) AS
SELECT tp.user_id, p.display_name, p.username, p.avatar_url, p.school, COALESCE(p.is_verified, false) AS is_verified,
       tp.subjects, tp.levels, tp.languages, tp.hourly_rate_cents, tp.currency, tp.years_experience, tp.bio_long,
       tp.rating_avg, tp.rating_count, tp.students_count,
       EXISTS (SELECT 1 FROM public.teacher_availability a WHERE a.teacher_id = tp.user_id) AS has_availability,
       (tp.hourly_rate_cents > 0 AND COALESCE(array_length(tp.subjects, 1), 0) > 0) AS profile_complete,
       r.dqi AS quality_score, r.sigma AS quality_sigma, r.lis AS contribution_score, r.tier AS contribution_tier
FROM public.teacher_profiles tp
JOIN public.profiles p ON p.id = tp.user_id
LEFT JOIN public.creator_rating_public r ON r.creator_id = tp.user_id
WHERE tp.accepts_bookings;
GRANT SELECT ON public.teacher_directory TO anon, authenticated;

-- ===== resources: structured metadata, counters, saves, interest signals =====
ALTER TABLE public.documents
  ADD COLUMN IF NOT EXISTS description text,
  ADD COLUMN IF NOT EXISTS level text,
  ADD COLUMN IF NOT EXISTS exam_board text,
  ADD COLUMN IF NOT EXISTS language text NOT NULL DEFAULT 'English',
  ADD COLUMN IF NOT EXISTS resource_type text NOT NULL DEFAULT 'notes',
  ADD COLUMN IF NOT EXISTS download_count integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS save_count integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS view_count integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();
CREATE INDEX IF NOT EXISTS idx_documents_browse ON public.documents(visibility, subject, level, created_at DESC);

CREATE OR REPLACE FUNCTION public.guard_document_counters() RETURNS trigger
LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF current_user = 'authenticated' AND auth.role() = 'authenticated' THEN
    NEW.download_count := OLD.download_count; NEW.save_count := OLD.save_count; NEW.view_count := OLD.view_count;
    NEW.updated_at := now();
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_guard_document_counters ON public.documents;
CREATE TRIGGER trg_guard_document_counters BEFORE UPDATE ON public.documents
  FOR EACH ROW EXECUTE FUNCTION public.guard_document_counters();

GRANT SELECT ON public.documents TO anon;
DROP POLICY IF EXISTS doc_select_public_anon ON public.documents;
CREATE POLICY doc_select_public_anon ON public.documents FOR SELECT TO anon USING (visibility = 'public');

CREATE TABLE IF NOT EXISTS public.resource_saves (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  document_id uuid NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, document_id)
);
ALTER TABLE public.resource_saves ENABLE ROW LEVEL SECURITY;
CREATE POLICY rs_own ON public.resource_saves FOR ALL TO authenticated
  USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));
GRANT SELECT, INSERT, DELETE ON public.resource_saves TO authenticated;

CREATE OR REPLACE FUNCTION public.bump_resource_save_count() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN UPDATE public.documents SET save_count = save_count + 1 WHERE id = NEW.document_id;
  ELSE UPDATE public.documents SET save_count = GREATEST(0, save_count - 1) WHERE id = OLD.document_id; END IF;
  RETURN COALESCE(NEW, OLD);
END $$;
DROP TRIGGER IF EXISTS trg_rs_count ON public.resource_saves;
CREATE TRIGGER trg_rs_count AFTER INSERT OR DELETE ON public.resource_saves
  FOR EACH ROW EXECUTE FUNCTION public.bump_resource_save_count();
REVOKE EXECUTE ON FUNCTION public.bump_resource_save_count() FROM PUBLIC, anon, authenticated;

CREATE TABLE IF NOT EXISTS public.resource_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  document_id uuid REFERENCES public.documents(id) ON DELETE SET NULL,
  event_type text NOT NULL CHECK (event_type IN ('view','download','not_relevant','search','filter')),
  subject text, level text, resource_type text, query text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_resource_events_user ON public.resource_events(user_id, created_at DESC);
ALTER TABLE public.resource_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY re_select_own ON public.resource_events FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
GRANT SELECT ON public.resource_events TO authenticated;

CREATE TABLE IF NOT EXISTS public.user_interests (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  subjects text[] NOT NULL DEFAULT '{}',
  levels text[] NOT NULL DEFAULT '{}',
  formats text[] NOT NULL DEFAULT '{}',
  allow_personalization boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.user_interests ENABLE ROW LEVEL SECURITY;
CREATE POLICY ui_own ON public.user_interests FOR ALL TO authenticated
  USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_interests TO authenticated;

CREATE OR REPLACE FUNCTION public.track_resource_event(p_doc uuid, p_type text, p_query text DEFAULT NULL)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE d public.documents%ROWTYPE; uid uuid := auth.uid(); consent boolean;
BEGIN
  IF uid IS NULL THEN RETURN; END IF;
  IF p_type NOT IN ('view','download','not_relevant','search','filter') THEN RAISE EXCEPTION 'bad event type'; END IF;
  SELECT COALESCE((SELECT allow_personalization FROM public.user_interests WHERE user_id = uid), true) INTO consent;
  IF p_doc IS NOT NULL THEN
    SELECT * INTO d FROM public.documents WHERE id = p_doc
      AND (owner_id = uid OR visibility = 'public' OR (visibility = 'students' AND EXISTS (
            SELECT 1 FROM public.appointments a WHERE a.teacher_id = documents.owner_id AND a.student_id = uid
              AND a.status IN ('confirmed','completed'))));
    IF NOT FOUND THEN RETURN; END IF;
    IF p_type = 'view' THEN UPDATE public.documents SET view_count = view_count + 1 WHERE id = p_doc; END IF;
    IF p_type = 'download' THEN UPDATE public.documents SET download_count = download_count + 1 WHERE id = p_doc; END IF;
  END IF;
  IF consent THEN
    INSERT INTO public.resource_events (user_id, document_id, event_type, subject, level, resource_type, query)
    VALUES (uid, p_doc, p_type, d.subject, d.level, d.resource_type, left(p_query, 120));
  END IF;
END $$;
REVOKE ALL ON FUNCTION public.track_resource_event(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.track_resource_event(uuid, text, text) TO authenticated;

-- ===== username safety =====
CREATE OR REPLACE FUNCTION public.is_username_blocked(u text) RETURNS boolean
LANGUAGE sql IMMUTABLE AS $$ SELECT lower(COALESCE(u, '')) ~ '(fuck|bitch|cunt|pussy|nigg|whore|slut)' $$;

CREATE OR REPLACE FUNCTION public.guard_username() RETURNS trigger
LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF public.is_username_blocked(NEW.username) THEN
    RAISE EXCEPTION 'This username is not allowed. Please choose another.';
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_guard_username ON public.profiles;
CREATE TRIGGER trg_guard_username BEFORE INSERT OR UPDATE OF username ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.guard_username();

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_username text; v_display text; v_account_type public.account_type;
  v_school text; v_grade text; v_subject text;
BEGIN
  v_username := COALESCE(NULLIF(btrim(NEW.raw_user_meta_data->>'username'), ''),
                         split_part(COALESCE(NEW.email, ''), '@', 1));
  IF public.is_username_blocked(v_username) THEN v_username := 'user' || substr(NEW.id::text, 1, 8); END IF;
  v_display := COALESCE(NULLIF(btrim(NEW.raw_user_meta_data->>'display_name'), ''),
                        NULLIF(btrim(NEW.raw_user_meta_data->>'full_name'), ''), v_username);
  IF public.is_username_blocked(v_display) THEN v_display := v_username; END IF;
  v_account_type := CASE WHEN NEW.raw_user_meta_data->>'account_type' = 'teacher'
                         THEN 'teacher'::public.account_type ELSE 'student'::public.account_type END;
  v_school := NULLIF(btrim(NEW.raw_user_meta_data->>'school'), '');
  v_grade := NULLIF(btrim(NEW.raw_user_meta_data->>'grade'), '');
  v_subject := NULLIF(btrim(NEW.raw_user_meta_data->>'subject'), '');
  BEGIN
    INSERT INTO public.profiles (id, username, display_name, full_name, account_type, school, grade, subjects, points)
    VALUES (NEW.id, v_username, v_display, v_display, v_account_type, v_school, v_grade,
            CASE WHEN v_subject IS NULL THEN '{}'::text[] ELSE ARRAY[v_subject] END, 0)
    ON CONFLICT (id) DO NOTHING;
  EXCEPTION WHEN unique_violation THEN
    INSERT INTO public.profiles (id, username, display_name, full_name, account_type, school, grade, subjects, points)
    VALUES (NEW.id, v_username || substr(NEW.id::text, 1, 4), v_display, v_display, v_account_type, v_school, v_grade,
            CASE WHEN v_subject IS NULL THEN '{}'::text[] ELSE ARRAY[v_subject] END, 0)
    ON CONFLICT (id) DO NOTHING;
  END;
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'user') ON CONFLICT (user_id, role) DO NOTHING;
  RETURN NEW;
END; $$;

REVOKE EXECUTE ON FUNCTION public.guard_document_counters(), public.guard_username() FROM PUBLIC, anon, authenticated;
NOTIFY pgrst, 'reload schema';
