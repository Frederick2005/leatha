import { defineConfig } from "@playwright/test";

// PW_CHROMIUM_PATH lets sandboxes with a pre-installed browser reuse it.
const executablePath = process.env.PW_CHROMIUM_PATH || undefined;

export default defineConfig({
  testDir: "./e2e",
  timeout: 45_000,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://127.0.0.1:5199",
    launchOptions: { executablePath },
  },
  projects: [
    { name: "mobile-390", use: { viewport: { width: 390, height: 844 }, hasTouch: true } },
    { name: "desktop", use: { viewport: { width: 1280, height: 800 } } },
  ],
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: "npx vite dev --port 5199 --host 127.0.0.1",
        url: "http://127.0.0.1:5199",
        reuseExistingServer: true,
        timeout: 120_000,
      },
});
