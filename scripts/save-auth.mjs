// Opens a visible browser so YOU sign in (Google OAuth) and saves the session locally.
// Usage: node scripts/save-auth.mjs student   (or: teacher)
// The session file is written to e2e/.auth/<role>.json, which is git-ignored. Never commit it.
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

const role = process.argv[2];
if (!["student", "teacher"].includes(role)) {
  console.error("Usage: node scripts/save-auth.mjs <student|teacher>");
  process.exit(1);
}
const base = process.env.E2E_BASE_URL ?? "https://leatha.fredrickakampa-22f.workers.dev";
const browser = await chromium.launch({ headless: false });
const context = await browser.newContext();
const page = await context.newPage();
await page.goto(`${base}/auth`);
console.log(`Sign in as the ${role} account in the browser window. Waiting up to 5 minutes...`);
await page.waitForURL((u) => !u.pathname.startsWith("/auth"), { timeout: 300_000 });
mkdirSync("e2e/.auth", { recursive: true });
await context.storageState({ path: `e2e/.auth/${role}.json` });
console.log(`Saved e2e/.auth/${role}.json`);
await browser.close();
