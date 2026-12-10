import type { User } from "@supabase/supabase-js";
import type { AppRole, ProfileRow } from "@/providers/auth-provider";

/**
 * Preview mode: lets a developer (or an automated browser) open every signed-in page without
 * an account, using a made-up user.
 *
 * It is OFF unless the app was built/started with VITE_PREVIEW_NO_AUTH=true, and even then it
 * only works when the page is served from localhost or 127.0.0.1. On any real domain it does
 * nothing, so a stray build flag can never open pages to the public.
 *
 * The made-up user has no session, so every database call is made as an anonymous visitor.
 * Row-level security still applies: reads return nothing private and writes are refused.
 */
export type PreviewRole = "student" | "teacher" | "admin";

const ROLE_KEY = "leatha_preview_role";

export function isPreviewAuthAllowed(): boolean {
  if (import.meta.env.VITE_PREVIEW_NO_AUTH !== "true") return false;
  if (typeof window === "undefined") return false;
  const h = window.location.hostname;
  return h === "localhost" || h === "127.0.0.1";
}

export function getPreviewRole(): PreviewRole {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get("previewRole");
    if (fromUrl === "student" || fromUrl === "teacher" || fromUrl === "admin") {
      sessionStorage.setItem(ROLE_KEY, fromUrl);
      return fromUrl;
    }
    const saved = sessionStorage.getItem(ROLE_KEY);
    if (saved === "student" || saved === "teacher" || saved === "admin") return saved;
  } catch {
    /* storage unavailable */
  }
  return "student";
}

const PREVIEW_ID = "00000000-0000-4000-8000-000000000001";

export function buildPreviewIdentity(role: PreviewRole): {
  user: User;
  profile: ProfileRow;
  roles: AppRole[];
} {
  const now = new Date().toISOString();
  return {
    user: {
      id: PREVIEW_ID,
      aud: "authenticated",
      role: "authenticated",
      email: "preview@example.invalid",
      app_metadata: {},
      user_metadata: {},
      created_at: now,
    } as User,
    profile: {
      id: PREVIEW_ID,
      username: `preview_${role}`,
      display_name: `Preview ${role}`,
      bio: null,
      learning_goals: null,
      avatar_url: null,
      theme: "blue",
      dark_mode: false,
      account_type: role === "admin" ? "administrator" : role === "teacher" ? "teacher" : "student",
      school: "Preview School",
      has_completed_onboarding: true,
      points: 0,
      lesson_count: 0,
      fork_received_count: 0,
      follower_count: 0,
      following_count: 0,
      created_at: now,
    } as ProfileRow,
    roles: role === "admin" ? ["super_admin", "admin"] : ["user"],
  };
}
