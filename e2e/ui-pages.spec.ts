import { expect, test } from "@playwright/test";

test("landing page communicates teachers, resources and Arena", async ({ page }) => {
  await page.goto("/");
  // Auth may take a moment to resolve before the landing page renders.
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/learn from real teachers/i, {
    timeout: 20_000,
  });
  await expect(page.getByRole("link", { name: /find a teacher/i }).first()).toBeVisible();
  await expect(page.getByRole("link", { name: /browse resources/i }).first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "The Arena" })).toBeVisible();
});

test("landing CTA navigates to Find Teachers", async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("link", { name: /find a teacher/i })
    .first()
    .click();
  await expect(page).toHaveURL(/\/find-teachers/);
  await expect(page.getByRole("heading", { name: "Find Teachers" })).toBeVisible();
});

test("resources page has header, search and filter controls", async ({ page }) => {
  await page.goto("/resources");
  await expect(page.getByRole("heading", { name: "Resources", level: 1 })).toBeVisible();
  await expect(page.getByRole("combobox", { name: "Subject" })).toBeVisible();
  await expect(page.getByRole("combobox", { name: "Sort resources" })).toBeVisible();
});

test("find teachers filter select opens and lists options", async ({ page }) => {
  await page.goto("/find-teachers");
  const trigger = page.getByRole("combobox", { name: "Level" });
  await expect(trigger).toBeVisible();
  // Retry the click until the page has hydrated and the menu opens.
  await expect(async () => {
    await trigger.click();
    await expect(page.getByRole("option", { name: "Any level" })).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 15_000 });
  await page.keyboard.press("Escape");
});

test("arena school rankings page renders a state, not a blank page", async ({ page }) => {
  await page.goto("/arena/schools");
  await expect(page.getByRole("heading", { name: /school competition/i })).toBeVisible();
});

test("leaderboards are distinct and link to each other", async ({ page }) => {
  await page.goto("/leaderboard");
  await expect(page.getByRole("heading", { name: "Contribution Leaderboard" })).toBeVisible();
  await page.getByRole("link", { name: "Arena Leaderboard" }).first().click();
  await expect(page).toHaveURL(/\/arena\/leaderboard/);
  await expect(page.getByRole("heading", { name: /arena leaderboard/i })).toBeVisible();
  await page.getByRole("link", { name: "Contribution Leaderboard" }).click();
  await expect(page).toHaveURL(/\/leaderboard$/);
});

test("arena keeps its tab bar with current-page marking", async ({ page }) => {
  await page.goto("/arena/schools");
  const nav = page.getByRole("navigation", { name: "Arena sections" });
  await expect(nav.getByRole("link")).toHaveCount(8);
  await expect(nav.locator('a[aria-current="page"]')).toHaveText(/schools/i);
});

test("messages are gated for signed-out visitors", async ({ page }) => {
  await page.goto("/messages");
  await expect(page.getByRole("heading", { name: /create an account to chat/i })).toBeVisible({
    timeout: 20_000,
  });
});
