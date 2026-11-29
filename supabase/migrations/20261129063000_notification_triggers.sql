CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id, created_at DESC);

CREATE OR REPLACE FUNCTION public.push_notification(p_user uuid, p_type text, p_title text, p_body text, p_link text, p_related uuid DEFAULT NULL)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  INSERT INTO public.notifications (user_id, type, title, body, link, related_id)
  SELECT p_user, p_type, p_title, p_body, p_link, p_related WHERE p_user IS NOT NULL
$$;
REVOKE ALL ON FUNCTION public.push_notification(uuid, text, text, text, text, uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.display_name_of(u uuid) RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT COALESCE(NULLIF(display_name, ''), username, 'Someone') FROM public.profiles WHERE id = u
$$;
REVOKE ALL ON FUNCTION public.display_name_of(uuid) FROM PUBLIC, anon, authenticated;

-- new direct message
CREATE OR REPLACE FUNCTION public.trg_notify_dm() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE su text;
BEGIN
  SELECT username INTO su FROM public.profiles WHERE id = NEW.sender_id;
  PERFORM public.push_notification(NEW.recipient_id, 'message', 'New message from ' || public.display_name_of(NEW.sender_id),
    left(COALESCE(NULLIF(NEW.body, ''), 'Sent an attachment'), 120), '/messages/' || COALESCE(su, ''), NEW.id);
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_notify_dm ON public.direct_messages;
CREATE TRIGGER trg_notify_dm AFTER INSERT ON public.direct_messages FOR EACH ROW EXECUTE FUNCTION public.trg_notify_dm();

-- booking status changes go to the student
CREATE OR REPLACE FUNCTION public.trg_notify_appt_status() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status AND NEW.status IN ('confirmed','cancelled','completed') THEN
    PERFORM public.push_notification(NEW.student_id, 'appointment_' || NEW.status,
      'Session ' || NEW.status, 'Your ' || COALESCE(NEW.subject, '') || ' session with ' || public.display_name_of(NEW.teacher_id) || ' is ' || NEW.status || '.',
      '/appointments/' || NEW.id, NEW.id);
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_notify_appt_status ON public.appointments;
CREATE TRIGGER trg_notify_appt_status AFTER UPDATE OF status ON public.appointments FOR EACH ROW EXECUTE FUNCTION public.trg_notify_appt_status();

-- follows
CREATE OR REPLACE FUNCTION public.trg_notify_follow() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE su text;
BEGIN
  SELECT username INTO su FROM public.profiles WHERE id = NEW.follower_id;
  PERFORM public.push_notification(NEW.followee_id, 'follow', public.display_name_of(NEW.follower_id) || ' followed you', NULL, '/u/' || COALESCE(su, ''), NEW.follower_id);
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_notify_follow ON public.follows;
CREATE TRIGGER trg_notify_follow AFTER INSERT ON public.follows FOR EACH ROW EXECUTE FUNCTION public.trg_notify_follow();

-- comments on a lesson go to its author
CREATE OR REPLACE FUNCTION public.trg_notify_comment() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE a uuid; t text;
BEGIN
  SELECT author_id, title INTO a, t FROM public.lessons WHERE id = NEW.lesson_id;
  IF a IS NOT NULL AND a <> NEW.author_id THEN
    PERFORM public.push_notification(a, 'comment', public.display_name_of(NEW.author_id) || ' commented on your lesson',
      left(NEW.body, 120), '/lessons/' || NEW.lesson_id, NEW.lesson_id);
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_notify_comment ON public.comments;
CREATE TRIGGER trg_notify_comment AFTER INSERT ON public.comments FOR EACH ROW EXECUTE FUNCTION public.trg_notify_comment();

-- likes on a lesson
CREATE OR REPLACE FUNCTION public.trg_notify_like() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE a uuid;
BEGIN
  SELECT author_id INTO a FROM public.lessons WHERE id = NEW.lesson_id;
  IF a IS NOT NULL AND a <> NEW.user_id THEN
    PERFORM public.push_notification(a, 'like', public.display_name_of(NEW.user_id) || ' liked your lesson', NULL, '/lessons/' || NEW.lesson_id, NEW.lesson_id);
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_notify_like ON public.lesson_likes;
CREATE TRIGGER trg_notify_like AFTER INSERT ON public.lesson_likes FOR EACH ROW EXECUTE FUNCTION public.trg_notify_like();

-- verification decision
CREATE OR REPLACE FUNCTION public.trg_notify_verification() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status AND NEW.status IN ('approved','rejected') THEN
    PERFORM public.push_notification(NEW.user_id, 'verification_' || NEW.status,
      CASE WHEN NEW.status = 'approved' THEN 'You are now a verified teacher' ELSE 'Verification not approved' END,
      CASE WHEN NEW.status = 'approved' THEN 'Your tick now shows in Find Teachers.' ELSE 'You can update your details and apply again.' END,
      '/teacher/profile', NEW.id);
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_notify_verification ON public.teacher_verifications;
CREATE TRIGGER trg_notify_verification AFTER UPDATE OF status ON public.teacher_verifications FOR EACH ROW EXECUTE FUNCTION public.trg_notify_verification();

REVOKE EXECUTE ON FUNCTION public.trg_notify_dm(), public.trg_notify_appt_status(), public.trg_notify_follow(),
  public.trg_notify_comment(), public.trg_notify_like(), public.trg_notify_verification() FROM PUBLIC, anon, authenticated;
GRANT SELECT, UPDATE ON public.notifications TO authenticated;
NOTIFY pgrst, 'reload schema';
