import { expect, test } from "@playwright/test";

// @trace FR-86, FR-85
test("shows the safe setup screen when generated content is missing", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Inhalte fehlen" })).toBeVisible();
  await expect(page.getByText("npm run content:ingest", { exact: false })).toBeVisible();
  await expect(page.getByRole("navigation")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Neu laden" })).toBeVisible();
});
