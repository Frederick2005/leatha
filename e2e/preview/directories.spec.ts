import { expect, test } from "@playwright/test";

// Subject and school pickers, opened with the localhost-only preview user.
// The school search is answered by a mocked RPC so no real data is needed.

const schoolHits = [
  { id: "1", name: "Makerere College School", district: "Kampala", level: "secondary" },
  { id: "2", name: "Makerere Church P.S", district: "Kampala", level: "primary" },
];

async function toSchoolStep(page: import("@playwright/test").Page) {
  await page.goto("/onboarding?previewRole=student&previewIncomplete=1");
  await page.waitForLoadState("networkidle");
  await page.getByText("I'm a Student").click();
  await page.getByRole("button", { name: /continue/i }).click();
  // the preview user's own username is accepted without a database lookup
  await page.getByPlaceholder("yourname").fill("preview_student");
  await page.getByPlaceholder("Your full name").fill("Preview Student");
  await page.getByRole("button", { name: /continue/i }).click();
  await expect(page.getByText("Your school", { exact: true })).toBeVisible();
}

test.describe("Uganda directories", () => {
  test("sign-up: school autocomplete picks a listed school and accepts an unlisted one", async ({
    page,
  }) => {
    let lastBody = "";
    await page.route("**/rest/v1/rpc/search_school_directory", async (route) => {
      lastBody = route.request().postData() ?? "";
      await route.fulfill({ json: schoolHits.filter((s) => s.level === "secondary") });
    });
    await toSchoolStep(page);
    await page.getByRole("combobox").first().click();
    await page.getByPlaceholder(/at least 2 letters/i).fill("maker");
    await expect(page.getByRole("option", { name: /Makerere College School/ })).toBeVisible();
    expect(lastBody).toContain('"p_level":"secondary"');
    await page.getByRole("option", { name: /Makerere College School/ }).click();
    await expect(page.getByRole("combobox").first()).toContainText("Makerere College School");

    // unlisted school can still be typed
    await page.getByRole("combobox").first().click();
    await page.getByPlaceholder(/at least 2 letters/i).fill("Tiny Private Academy");
    await page.getByRole("option", { name: /Use "Tiny Private Academy"/ }).click();
    await expect(page.getByRole("combobox").first()).toContainText("Tiny Private Academy");
  });

  test("school list failing to load does not block typing a name", async ({ page }) => {
    await page.route("**/rest/v1/rpc/search_school_directory", (route) =>
      route.fulfill({ status: 500, json: { message: "boom" } }),
    );
    await toSchoolStep(page);
    await page.getByRole("combobox").first().click();
    await page.getByPlaceholder(/at least 2 letters/i).fill("Some School");
    await expect(page.getByText(/school list could not be loaded/i)).toBeVisible();
    await expect(page.getByRole("option", { name: /Use "Some School"/ })).toBeVisible();
  });

  test("teacher profile: subject picker searches by alias and filters by level", async ({
    page,
  }) => {
    await page.goto("/teacher/profile?previewRole=teacher");
    await page.waitForLoadState("networkidle");
    const picker = page.getByRole("combobox").first();
    await picker.click();
    // alias search: "Computer Studies" finds the ICT subject
    await page.getByPlaceholder(/type a subject/i).fill("computer studies");
    await expect(
      page.getByRole("option", { name: /Information and Communication Technology/ }),
    ).toBeVisible();
    await page.getByRole("option", { name: /Information and Communication Technology/ }).click();
    await page.getByPlaceholder(/type a subject/i).fill("");
    // level filter: A-Level hides O-Level-only subjects
    await page.getByRole("button", { name: "A-Level", exact: true }).click();
    await expect(page.getByRole("option", { name: /^General Science/ })).toHaveCount(0);
    await expect(page.getByRole("option", { name: /Subsidiary Mathematics/ })).toBeVisible();
    await page.getByRole("option", { name: /Subsidiary Mathematics/ }).click();
    await page.keyboard.press("Escape");
    const chips = page.getByRole("list", { name: "Selected subjects" });
    await expect(chips).toContainText("Information and Communication Technology");
    await expect(chips).toContainText("Subsidiary Mathematics");
    await page.getByRole("button", { name: "Remove Subsidiary Mathematics" }).click();
    await expect(chips).not.toContainText("Subsidiary Mathematics");
  });
});
