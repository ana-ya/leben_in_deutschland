import { defineConfig } from "vitest/config";

// Two Vitest layers (ADR-0001). E2E lives in Playwright (e2e/).
//   unit        — colocated *.test.ts(x), fast, no I/O
//   integration — *.int.test.ts; real-DB once a slice adds Postgres (ADR-0001)
const shared = ["node_modules/**", ".next/**", "e2e/**", ".project-factory/**"];

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          include: ["**/*.test.{ts,tsx}"],
          exclude: [...shared, "**/*.int.test.{ts,tsx}"],
        },
      },
      {
        extends: true,
        test: {
          name: "integration",
          include: ["**/*.int.test.{ts,tsx}"],
          exclude: shared,
        },
      },
    ],
    coverage: {
      provider: "v8",
      // json-summary feeds scripts/check-coverage-ratchet.mjs
      reporter: ["text", "json-summary"],
      reportsDirectory: "coverage",
      include: ["app/**", "lib/**", "components/**"],
    },
  },
});
