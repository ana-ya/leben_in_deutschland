import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.SETUP_PORT ?? 3001);
const BASE_URL = process.env.BASE_URL ?? `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "e2e",
  testMatch: /setup\.spec\.ts/,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // Own evidence folders: the main E2E run (playwright.config.ts) keeps test-results/ (incl.
  // .last-run.json) and playwright-report/; this S0 run must never overwrite them.
  outputDir: "test-results-setup",
  reporter: process.env.CI ? [["list"], ["html", { open: "never", outputFolder: "playwright-report-setup" }]] : "list",
  use: { baseURL: BASE_URL, trace: "on-first-retry" },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: `CONTENT_DIR=__slice2_missing_content__ npm run build && CONTENT_DIR=__slice2_missing_content__ npm run start -- --port ${PORT}`,
        url: BASE_URL,
        reuseExistingServer: false,
        timeout: 180_000,
      },
});
