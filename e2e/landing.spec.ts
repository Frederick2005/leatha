import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("landing page (signed out)", () => {
  test("has a top navbar, no sidebar, and the core message", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      /learn from real teachers/i,
      { timeout: 20_000 },
    );
    await expect(page.locator("aside")).toHaveCount(0);
    const nav = page.getByRole("navigation", { name: "Main" });
    if (await nav.isVisible()) {
      for (const name of ["Find Teachers", "Resources", "Arena", "Schools"]) {
        await expect(nav.getByRole("link", { name })).toBeVisible();
      }
    }
    await expect(page.getByRole("link", { name: "Start learning free" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Apply to teach" }).first()).toBeVisible();
  });

  test("daily arena preview gives feedback and awards XP only for the right answer", async ({
    page,
  }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const group = page.getByRole("radiogroup", { name: "Answer choices" });
    await group.getByRole("radio", { name: "5/8" }).click();
    await expect(page.getByText("Not quite.")).toBeVisible();
    await expect(page.getByTestId("xp-award")).toHaveCount(0);
    await page.getByRole("button", { name: /try again/i }).click();
    await group.getByRole("radio", { name: "3/8" }).click();
    await expect(page.getByText("Correct.")).toBeVisible();
    await expect(page.getByTestId("xp-award")).toHaveText("+25 School XP");
  });

  test("flip card toggles between question and marking guide", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const card = page.getByRole("button", { name: /question side/i });
    await card.scrollIntoViewIfNeeded();
    await card.click();
    await expect(page.getByText("Uses F = ma")).toBeVisible();
    await page.getByRole("button", { name: /marking guide side/i }).click();
    await expect(page.getByText(/resultant force acting on it/)).toBeVisible();
  });

  test("school XP tier button adds XP and can reach the next tier", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const xp = page.getByTestId("school-xp");
    await xp.scrollIntoViewIfNeeded();
    await expect(xp).toHaveText("70");
    await page.getByRole("button", { name: "Test +50 XP" }).click();
    await expect(xp).toHaveText("120");
    await expect(page.getByRole("listitem").filter({ hasText: "Rising" })).toHaveAttribute(
      "aria-current",
      "step",
    );
    await page.getByRole("button", { name: "Reset" }).click();
    await expect(xp).toHaveText("70");
  });

  test("subject pill opens Find Teachers with the search filled in", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await page.getByRole("link", { name: "Physics", exact: true }).click();
    await expect(page).toHaveURL(/find-teachers\?q=Physics/);
    await expect(page.getByPlaceholder(/search by name/i)).toHaveValue("Physics");
  });

  test("Get started opens the sign-up tab", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await page.getByRole("link", { name: "Start learning free" }).click();
    await expect(page).toHaveURL(/\/auth\?tab=signup/);
    await expect(page.getByRole("tab", { name: "Sign up" })).toHaveAttribute(
      "data-state",
      "active",
    );
  });

  test("footer links reach every policy page", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const footer = page.getByRole("navigation", { name: "Footer" });
    for (const name of ["Help", "Feedback", "Terms", "Privacy", "Cookies", "Legal"]) {
      await expect(footer.getByRole("link", { name })).toBeVisible();
    }
  });

  test("axe finds no serious problems", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(1500);
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    const bad = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(bad.map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
  });
});

test("mobile menu opens and lists the four links", async ({ page }) => {
  const isMobile = (page.viewportSize()?.width ?? 1280) < 768;
  test.skip(!isMobile, "mobile only");
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.getByRole("navigation", { name: "Mobile" });
  for (const name of ["Find Teachers", "Resources", "Arena", "Schools"]) {
    await expect(menu.getByRole("link", { name })).toBeVisible();
  }
});

test("brand and status text keeps 4.5:1 contrast on every public surface tint", async ({
  page,
}) => {
  await page.goto("/terms");
  await page.waitForLoadState("networkidle");
  const ratios = await page.evaluate(() => {
    const lum = (rgb: string) => {
      const [r, g, b] = (rgb.match(/[\d.]+/g) ?? []).slice(0, 3).map((v) => {
        const c = Number(v) / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const host = document.querySelector(".pub") as HTMLElement;
    const out: { name: string; ratio: number }[] = [];
    for (const fg of ["text-primary", "text-success", "text-warning", "text-destructive"]) {
      for (const bg of [
        "bg-primary-muted",
        "bg-muted",
        "bg-secondary",
        "bg-card",
        "bg-accent",
        "bg-background",
      ]) {
        const el = document.createElement("span");
        el.className = `${fg} ${bg}`;
        el.textContent = "AB";
        host.appendChild(el);
        const cs = getComputedStyle(el);
        const [a, b] = [lum(cs.color), lum(cs.backgroundColor)].sort((x, y) => y - x);
        el.remove();
        out.push({ name: `${fg} on ${bg}`, ratio: (a + 0.05) / (b + 0.05) });
      }
    }
    return out;
  });
  for (const r of ratios) expect(r.ratio, r.name).toBeGreaterThanOrEqual(4.5);
});
