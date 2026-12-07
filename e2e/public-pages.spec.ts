import { expect, test } from "@playwright/test";

// Public (signed-out) pages. Supabase-backed data may be unreachable in CI/sandbox,
// so we assert layout, headings and states, not data.
const pages = ["/", "/find-teachers", "/resources", "/chat", "/arena", "/schools", "/leaderboard"];

for (const path of pages) {
  test(`no horizontal overflow: ${path}`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(1500);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, `scrollWidth exceeds viewport by ${overflow}px`).toBeLessThanOrEqual(0);
  });
}

test("chat gate asks signed-out visitors to create an account", async ({ page }) => {
  await page.goto("/chat");
  await expect(page.getByRole("heading", { name: /create an account to chat/i })).toBeVisible({
    timeout: 15_000,
  });
});

test("skip link is first tab stop and targets main", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const link = page.getByRole("link", { name: /skip to content/i });
  await expect(link).toBeFocused();
  await expect(page.locator("main#main")).toHaveCount(1);
});

test("self-hosted public fonts load (Figtree UI, Newsreader display)", async ({ page }) => {
  const fonts: string[] = [];
  page.on("response", (r) => {
    if (/\.woff2?(\?|$)/.test(r.url())) fonts.push(r.url());
  });
  await page.goto("/");
  await page.waitForTimeout(1500);
  expect(fonts.some((u) => /figtree/i.test(u))).toBeTruthy();
  expect(fonts.some((u) => /newsreader/i.test(u))).toBeTruthy();
  expect(await page.evaluate(() => document.fonts.check("16px 'Figtree Variable'"))).toBeTruthy();
  expect(
    await page.evaluate(() => document.fonts.check("16px 'Newsreader Variable'")),
  ).toBeTruthy();
});

test("find teachers shows filters and a non-blank state", async ({ page }) => {
  await page.goto("/find-teachers");
  await expect(page.getByRole("heading", { name: "Find Teachers" })).toBeVisible();
  await expect(page.getByLabel("Search teachers")).toBeVisible();
});

test("reduced motion is respected", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const d = await page.evaluate(() => getComputedStyle(document.body).scrollBehavior);
  expect(d).toBe("auto");
});
