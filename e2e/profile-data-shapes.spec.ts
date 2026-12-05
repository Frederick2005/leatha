import { expect, test } from "@playwright/test";

// Regression: profiles.interests is a TEXT column that can hold a JSON string
// ('["Math"]'), and subjects can be empty. The profile page used to crash with
// "subjectList.slice(...).map is not a function". Uses a fake session and
// mocked REST responses, so it never touches real data.
const b64 = (o: unknown) => Buffer.from(JSON.stringify(o)).toString("base64url");
const uid = "11111111-1111-4111-8111-111111111111";
const exp = Math.floor(Date.now() / 1000) + 3600;
const jwt = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: uid, role: "authenticated", exp, aud: "authenticated", email: "t@example.com" })}.sig`;
const user = {
  id: uid,
  aud: "authenticated",
  role: "authenticated",
  email: "t@example.com",
  app_metadata: {},
  user_metadata: {},
  created_at: "2026-01-01T00:00:00Z",
};
const session = {
  access_token: jwt,
  refresh_token: "r",
  expires_in: 3600,
  expires_at: exp,
  token_type: "bearer",
  user,
};

const base = {
  id: uid,
  username: "uitest",
  display_name: "UI Test",
  bio: "bio",
  avatar_url: null,
  cover_url: null,
  account_type: "student",
  school: "S",
  grade: "S6",
  experience: null,
  location: null,
  teaching_philosophy: null,
  certifications: null,
  is_verified: false,
  xp: 10,
  level: 1,
  streak_days: 0,
  points: 0,
  lesson_count: 0,
  fork_received_count: 0,
  follower_count: 0,
  following_count: 0,
  created_at: "2026-01-01T00:00:00Z",
  has_completed_onboarding: true,
};

const shapes: Record<string, Record<string, unknown>> = {
  "JSON-string interests, empty subjects": { subjects: [], interests: '["Maths","Physics"]' },
  "comma-string interests": { subjects: [], interests: "Maths, Physics" },
  "null interests and subjects": { subjects: null, interests: null },
  "array subjects": { subjects: ["Maths"], interests: null },
};

for (const [name, extra] of Object.entries(shapes)) {
  test(`profile page renders with ${name}`, async ({ page, context }) => {
    const profile = { ...base, ...extra };
    await context.addInitScript(
      ([s]) => localStorage.setItem("sb-hpiwsqigqqqrfxuqmfkj-auth-token", JSON.stringify(s)),
      [session],
    );
    await context.route("**/auth/v1/**", (r) =>
      r.fulfill({ json: r.request().url().includes("/user") ? user : session }),
    );
    await context.route("**/rest/v1/**", async (r) => {
      const u = r.request().url();
      const single = (r.request().headers()["accept"] ?? "").includes("vnd.pgrst.object");
      let data: unknown[] | null = [];
      if (u.includes("/profiles")) data = [profile];
      if (u.includes("/rpc/")) data = null;
      await r.fulfill({
        status: 200,
        contentType: "application/json",
        headers: { "content-range": "0-0/*" },
        body: JSON.stringify(single ? ((data as unknown[] | null)?.[0] ?? null) : data),
      });
    });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/u/uitest");
    await expect(page.getByText("Something went wrong")).toHaveCount(0, { timeout: 8000 });
    await expect(page.getByText("@uitest").first()).toBeVisible({ timeout: 15000 });
    expect(errors).toEqual([]);
  });
}
