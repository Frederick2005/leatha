import { existsSync } from "node:fs";
import { expect, test } from "@playwright/test";

// Read-only checks for the two approved accounts. Each role is skipped until you run
// `node scripts/save-auth.mjs student|teacher` and sign in yourself. No data is created or changed.
const PAGES: Record<"student" | "teacher", { path: string; heading: RegExp }[]> = {
  student: [
    { path: "/dashboard-route", heading: /welcome back/i },
    { path: "/find-teachers", heading: /find teachers/i },
    { path: "/resources", heading: /resources/i },
    { path: "/appointments", heading: /appointments/i },
    { path: "/arena", heading: /arena|challenge/i },
    { path: "/leaderboard", heading: /contribution leaderboard/i },
    { path: "/settings", heading: /settings/i },
  ],
  teacher: [
    { path: "/dashboard-route", heading: /welcome back/i },
    { path: "/teacher/profile", heading: /profile|verification/i },
    { path: "/teacher/availability", heading: /availability/i },
    { path: "/teacher/earnings", heading: /earnings/i },
    { path: "/schools", heading: /schools/i },
    { path: "/appointments", heading: /appointments/i },
  ],
};

for (const role of ["student", "teacher"] as const) {
  const state = `e2e/.auth/${role}.json`;
  test.describe(`${role} (signed in)`, () => {
    test.skip(!existsSync(state), `PENDING: no saved session at ${state}`);
    test.use({ storageState: existsSync(state) ? state : undefined });

    for (const { path, heading } of PAGES[role]) {
      test(`${path} renders cleanly`, async ({ page }) => {
        const errors: string[] = [];
        page.on("pageerror", (e) => errors.push(e.message));
        await page.goto(path);
        await expect(page.getByRole("heading", { name: heading }).first()).toBeVisible({
          timeout: 20_000,
        });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, "horizontal overflow").toBeLessThanOrEqual(0);
        expect(errors).toEqual([]);
      });
    }

    test("chat gate is not shown", async ({ page }) => {
      await page.goto("/chat");
      await expect(page.getByRole("heading", { name: /create an account to chat/i })).toHaveCount(
        0,
        {
          timeout: 15_000,
        },
      );
    });

    test("messages inbox opens", async ({ page }) => {
      await page.goto("/messages");
      await expect(page.getByRole("heading", { name: "Chats" })).toBeVisible({ timeout: 20_000 });
    });
  });
}
