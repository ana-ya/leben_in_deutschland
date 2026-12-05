import { expect, test } from "@playwright/test";

// @trace FR-14, NFR-3, NFR-15, NFR-16, NFR-17, NFR-18, NFR-19, NFR-20, NFR-22, NFR-24, NFR-28, NFR-30
test.describe("app shell on the synthetic fixture", () => {
  test("renders the four destinations and responsive navigation", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 760 });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Start");
    await expect(page.getByTestId("tab-bar")).toBeVisible();
    await expect(page.getByTestId("tab-bar").getByRole("link", { name: "Themen" })).toBeVisible();
    await expect(page.getByTestId("tab-bar").getByRole("link", { name: "Fortschritt" })).toBeVisible();
    await expect(page.getByTestId("tab-bar").getByRole("link", { name: "Einstellungen" })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", "de");

    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(page.getByTestId("side-nav")).toBeVisible();
    await expect(page.getByTestId("side-nav")).toHaveCSS("width", "256px");
    await expect(page.getByTestId("tab-bar")).toBeHidden();
    await page.setViewportSize({ width: 375, height: 760 });
    await expect(page.getByTestId("tab-bar")).toBeVisible();
    await expect(page.getByTestId("side-nav")).toBeHidden();
  });

  test("switches language without changing the URL or translating exam content", async ({ page }) => {
    await page.goto("/");
    const before = page.url();
    await page.getByTestId("side-nav").getByRole("button", { name: /Sprache/ }).click();
    await page.getByRole("radio", { name: "English" }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Start");
    await expect(page).toHaveURL(before);
  });

  test("makes only same-origin requests and no cookies", async ({ page, context }) => {
    const origins: string[] = [];
    page.on("request", (request) => origins.push(new URL(request.url()).origin));
    await page.goto("/");
    expect(new Set(origins)).toEqual(new Set([new URL(page.url()).origin]));
    expect((await context.cookies()).length).toBe(0);
  });
});
