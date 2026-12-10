import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const pages = [
  { path: "/terms", h1: "Terms of Service", must: /independent/i },
  { path: "/privacy", h1: "Privacy Policy", must: /export/i },
  { path: "/cookies", h1: "Cookie Policy", must: /essential/i },
  { path: "/legal", h1: "Legal & Safety", must: /copyright takedown/i },
];

for (const p of pages) {
  test.describe(p.path, () => {
    test("shows title, last-updated date, contents and key content", async ({ page }) => {
      await page.goto(p.path);
      await page.waitForLoadState("networkidle");
      await expect(page.getByRole("heading", { level: 1, name: p.h1 })).toBeVisible();
      await expect(page.getByText(/Last updated \d{1,2} \w+ \d{4}/)).toBeVisible();
      await expect(page.locator("article")).toContainText(p.must);
    });

    test("contents links jump to their section", async ({ page }) => {
      await page.goto(p.path);
      await page.waitForLoadState("networkidle");
      const isMobile = (page.viewportSize()?.width ?? 1280) < 1024;
      if (isMobile) await page.locator("summary", { hasText: "On this page" }).click();
      const first = page.getByRole("complementary", { name: "Contents" }).getByRole("link").nth(2);
      const href = await first.getAttribute("href");
      await first.click();
      await expect(page).toHaveURL(new RegExp(`${href}$`));
    });

    test("no horizontal overflow and no serious a11y issues", async ({ page }) => {
      await page.goto(p.path);
      await page.waitForLoadState("networkidle");
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
      const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
      const bad = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(bad.map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
    });
  });
}

test("desktop contents list stays in view while scrolling", async ({ page }) => {
  const isMobile = (page.viewportSize()?.width ?? 1280) < 1024;
  test.skip(isMobile, "desktop only");
  await page.goto("/terms");
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => window.scrollTo(0, 1500));
  await page.waitForTimeout(300);
  await expect(
    page.getByRole("complementary", { name: "Contents" }).getByText("On this page").last(),
  ).toBeInViewport();
});

test("feedback offers copyright and safety categories", async ({ page }) => {
  await page.goto("/feedback");
  await page.waitForLoadState("networkidle");
  await page.getByRole("combobox").first().click();
  await expect(page.getByRole("option", { name: "Copyright notice" })).toBeVisible();
  await expect(page.getByRole("option", { name: "Safety or abuse report" })).toBeVisible();
});
