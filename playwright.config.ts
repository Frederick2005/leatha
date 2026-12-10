import { defineConfig } from "@playwright/test";

// PW_CHROMIUM_PATH lets sandboxes with a pre-installed browser reuse it.
const executablePath = process.env.PW_CHROMIUM_PATH || undefined;

const PREVIEW_URL = "http://127.0.0.1:5197";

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
    {
      name: "mobile-390",
      testIgnore: "**/preview/**",
      use: { viewport: { width: 390, height: 844 }, hasTouch: true },
    },
    {
      name: "desktop",
      testIgnore: "**/preview/**",
      use: { viewport: { width: 1280, height: 800 } },
    },
    // Signed-in pages opened with the localhost-only preview user (no real accounts or data).
    {
      name: "preview",
      testMatch: "**/preview/**/*.spec.ts",
      use: { baseURL: PREVIEW_URL, viewport: { width: 1280, height: 800 } },
    },
  ],
  webServer: [
    ...(process.env.E2E_BASE_URL
      ? []
      : [
          {
            command: "npx vite dev --port 5199 --host 127.0.0.1",
            url: "http://127.0.0.1:5199",
            reuseExistingServer: true,
            timeout: 120_000,
          },
        ]),
    {
      command: "npx vite dev --port 5197 --host 127.0.0.1",
      url: PREVIEW_URL,
      reuseExistingServer: true,
      timeout: 120_000,
      env: { VITE_PREVIEW_NO_AUTH: "true" },
    },
  ],
});
