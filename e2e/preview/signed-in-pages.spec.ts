import { expect, test } from "@playwright/test";

// Opens signed-in pages with the localhost-only preview user (VITE_PREVIEW_NO_AUTH).
// No real account or data is involved: calls go out as an anonymous visitor.

const common = [
  "/dashboard-route",
  "/appointments",
  "/arena",
  "/arena/daily",
  "/arena/challenges",
  "/arena/battles",
  "/arena/profile",
  "/arena/studio",
  "/chat",
  "/documents",
  "/explore",
  "/feed",
  "/messages",
  "/settings",
  "/suggestions",
  "/suggestions/new",
];
const studentOnly = ["/student-route"];
const teacherOnly = [
  "/teacher-route",
  "/teacher/availability",
  "/teacher/earnings",
  "/teacher/profile",
  "/lessons/new",
];

async function open(page: import("@playwright/test").Page, path: string, role: string) {
  const errors: string[] = [];
  page.on("pageerror", (e) => {
    if (!/server rendering errored|document is not defined/.test(e.message)) errors.push(e.message);
  });
  await page.goto(`${path}?previewRole=${role}`);
  await page.waitForLoadState("networkidle");
  return errors;
}

for (const role of ["student", "teacher", "admin"]) {
  test.describe(`as ${role}`, () => {
    for (const path of common) {
      test(`${path} opens without redirect or crash`, async ({ page }) => {
        const errors = await open(page, path, role);
        await expect(page).toHaveURL(new RegExp(`${path.replace(/\//g, "\\/")}(\\?|$)`));
        await expect(page.getByText("Something went wrong")).toHaveCount(0);
        await expect(page.getByText(/Preview mode/)).toBeVisible();
        expect(errors).toEqual([]);
      });
    }
  });
}

for (const path of studentOnly) {
  test(`student can open ${path}`, async ({ page }) => {
    const errors = await open(page, path, "student");
    await expect(page).toHaveURL(new RegExp(`${path.replace(/\//g, "\\/")}(\\?|$)`));
    await expect(page.getByText("Something went wrong")).toHaveCount(0);
    expect(errors).toEqual([]);
  });
}

for (const path of teacherOnly) {
  test(`teacher can open ${path}`, async ({ page }) => {
    const errors = await open(page, path, "teacher");
    await expect(page).toHaveURL(new RegExp(`${path.replace(/\//g, "\\/")}(\\?|$)`));
    await expect(page.getByText("Something went wrong")).toHaveCount(0);
    expect(errors).toEqual([]);
  });
}

test("admin panel opens for the admin preview and not for a student", async ({ page }) => {
  await open(page, "/admin", "admin");
  await expect(page.getByText(/need moderator or admin role/i)).toHaveCount(0);
  await open(page, "/admin", "student");
  await expect(page.getByText(/need moderator or admin role/i)).toBeVisible();
});

test("regression: detail pages render their own page, not the parent list", async ({ page }) => {
  const id = "00000000-0000-4000-8000-000000000002";
  await open(page, "/suggestions/new", "student");
  await expect(page.getByRole("heading", { level: 1, name: "Suggest a lesson" })).toBeVisible();
  await open(page, `/suggestions/${id}`, "student");
  await expect(page.getByRole("heading", { level: 1, name: "Lesson Suggestions" })).toHaveCount(0);
  await open(page, `/appointments/${id}`, "student");
  await expect(page.getByRole("heading", { level: 1, name: "Appointments" })).toHaveCount(0);
});

test("regression: teacher sub-pages are not bounced to the dashboard", async ({ page }) => {
  await open(page, "/teacher/availability", "teacher");
  await expect(page).toHaveURL(/\/teacher\/availability/);
  await open(page, "/teacher", "teacher");
  await expect(page).toHaveURL(/\/dashboard-route|\/teacher-route/);
});

test("a student is kept out of teacher pages", async ({ page }) => {
  await open(page, "/teacher-route", "student");
  await expect(page).not.toHaveURL(/\/teacher-route/);
});
