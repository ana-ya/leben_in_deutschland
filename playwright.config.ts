import { defineConfig, devices } from "@playwright/test";

// E2E layer (ADR-0001): headless chromium against a production build.
const PORT = Number(process.env.PORT ?? 3000);
const BASE_URL = process.env.BASE_URL ?? `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  testIgnore: /setup\.spec\.ts/,
  use: { baseURL: BASE_URL, trace: "on-first-retry" },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: `CONTENT_DIR=${process.env.CONTENT_DIR ?? "content/fixture"} npm run build && CONTENT_DIR=${process.env.CONTENT_DIR ?? "content/fixture"} npm run start -- --port ${PORT}`,
        url: BASE_URL,
        reuseExistingServer: !process.env.CI,
        timeout: 180_000,
      },
});
