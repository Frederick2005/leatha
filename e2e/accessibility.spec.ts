import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Automated WCAG 2 A/AA scan of public pages (serious + critical only).
const pages = ["/", "/find-teachers", "/resources", "/arena", "/arena/schools", "/leaderboard"];

for (const path of pages) {
  test(`axe: no serious violations on ${path}`, async ({ page }) => {
    await page.goto(path);
    await page.waitForTimeout(2500);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    const bad = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    const summary = bad.map((v) => `${v.id} (${v.nodes.length}): ${v.nodes[0]?.target.join(" ")}`);
    expect(summary).toEqual([]);
  });
}
