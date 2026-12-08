import { expect, test, type Locator, type Page } from "@playwright/test";

// PR #4 review r1 — keyboard focus of the main shell and the language dialog S11c, in both engines,
// on the synthetic fixture build (playwright.config.ts webServer, CONTENT_DIR=content/fixture).
//   4846092860  focus moves to the page h1 after a destination is activated (spec "Focus moves to the heading after navigation")
//   4846092876  skip link moves focus to the page h1 (spec "Skip link")
//   4846092805  focus trap: Tab / Shift+Tab never leave the open dialog (spec "Dialog focus returns to the opener"; KP-1)
//   4846092822  arrow keys move a draft without committing; Enter commits; Escape discards (spec "Keyboard in the dialog (derived)")
//   4846092785  focus returns to the opener on every dismissal (close button, backdrop, Escape, selection)
//   4846092894  focus returns to the button that actually opened the dialog, at both breakpoints
// @trace FR-14, NFR-17, NFR-19

const PHONE = { width: 375, height: 760 };
const DESKTOP = { width: 1440, height: 900 };

const languageButton = (page: Page, desktop: boolean): Locator =>
  desktop
    ? page.getByTestId("side-nav").getByRole("button", { name: /Sprache|language|Язык/i })
    : page.locator("header").getByRole("button", { name: /Sprache|language|Язык/i });
const dialog = (page: Page) => page.getByRole("dialog");
const focusIsInsideDialog = (page: Page) =>
  page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'));

test.describe("main shell focus", () => {
  test("first load does not move focus; Tab reaches the skip link, which focuses the page h1", async ({ page, browserName }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Start");
    expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);

    const skip = page.getByRole("link", { name: "Zum Inhalt springen" });
    if (browserName === "webkit") {
      // WebKit (Safari default "Press Tab to highlight each item" = off) does not put links in the
      // Tab sequence; that is an engine preference, not product behaviour. Focus the link directly
      // and still assert its activation below.
      await skip.focus();
    } else {
      await page.keyboard.press("Tab");
    }
    await expect(skip).toBeFocused();
    await expect(skip).toBeVisible();
    await page.keyboard.press("Enter");
    const h1 = page.getByRole("heading", { level: 1 });
    await expect(h1).toBeFocused();
    await expect(h1).toHaveAttribute("tabindex", "-1");
  });

  for (const [label, viewport, navId] of [["phone", PHONE, "tab-bar"], ["desktop", DESKTOP, "side-nav"]] as const) {
    test(`${label}: activating "Fortschritt" by keyboard moves focus to the Progress h1`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto("/");
      const link = page.getByTestId(navId).getByRole("link", { name: "Fortschritt" });
      await link.focus();
      await page.keyboard.press("Enter");
      const h1 = page.getByRole("heading", { level: 1 });
      await expect(h1).toHaveText("Fortschritt");
      await expect(h1).toBeFocused();
      await expect(h1).toHaveAttribute("tabindex", "-1");
    });
  }
});

test.describe("language dialog S11c focus", () => {
  test("KP-1: Tab and Shift+Tab never leave the open dialog; Escape returns focus to the opener", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto("/");
    const opener = languageButton(page, true);
    await opener.click();
    await expect(dialog(page)).toBeVisible();
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press("Tab");
      expect(await focusIsInsideDialog(page), `Tab #${i + 1} left the dialog`).toBe(true);
    }
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press("Shift+Tab");
      expect(await focusIsInsideDialog(page), `Shift+Tab #${i + 1} left the dialog`).toBe(true);
    }
    await page.keyboard.press("Escape");
    await expect(dialog(page)).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test("arrow keys move the draft and keep the dialog open; Enter commits it", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto("/");
    const opener = languageButton(page, true);
    await opener.click();
    await expect(page.getByRole("radio", { name: "Deutsch" })).toBeFocused();
    await expect(page.getByRole("radio", { name: "Deutsch" })).toBeChecked();

    await page.keyboard.press("ArrowDown");
    await expect(dialog(page)).toBeVisible();
    await expect(page.getByRole("radio", { name: "English" })).toBeFocused();
    await expect(page.getByRole("radio", { name: "English" })).toBeChecked();
    await expect(page.locator("html")).toHaveAttribute("lang", "de");
    await expect(page.getByRole("heading", { name: "Sprache der App" })).toBeVisible();

    await page.keyboard.press("ArrowDown");
    await expect(dialog(page)).toBeVisible();
    await expect(page.getByRole("radio", { name: "Русский" })).toBeFocused();
    await expect(page.getByRole("radio", { name: "Русский" })).toBeChecked();
    await expect(page.locator("html")).toHaveAttribute("lang", "de");

    await page.keyboard.press("Enter");
    await expect(dialog(page)).toBeHidden();
    await expect(page.locator("html")).toHaveAttribute("lang", "ru");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Главная");
    await expect(opener).toBeFocused();
    await expect(opener).toContainText("RU");
  });

  test("Escape after arrow keys discards the draft and returns focus to the opener", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto("/");
    const opener = languageButton(page, true);
    await opener.click();
    await expect(page.getByRole("radio", { name: "Deutsch" })).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await expect(dialog(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog(page)).toBeHidden();
    await expect(page.locator("html")).toHaveAttribute("lang", "de");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Start");
    await expect(opener).toBeFocused();
    await expect(opener).toContainText("DE");
    expect(await page.evaluate(() => window.localStorage.getItem("lid.app-language"))).not.toBe("ru");
  });

  for (const [label, viewport, desktop] of [["phone top-bar", PHONE, false], ["desktop side-nav", DESKTOP, true]] as const) {
    test.describe(`opened from the ${label} button`, () => {
      test.beforeEach(async ({ page }) => {
        await page.setViewportSize(viewport);
        await page.goto("/");
        await expect(languageButton(page, desktop)).toBeVisible();
      });

      test("close button returns focus to the opener", async ({ page }) => {
        const opener = languageButton(page, desktop);
        await opener.click();
        await dialog(page).getByRole("button", { name: "Schließen" }).click();
        await expect(dialog(page)).toBeHidden();
        await expect(opener).toBeFocused();
      });

      test("backdrop click returns focus to the opener", async ({ page }) => {
        const opener = languageButton(page, desktop);
        await opener.click();
        await expect(dialog(page)).toBeVisible();
        await page.mouse.click(4, 4);
        await expect(dialog(page)).toBeHidden();
        await expect(opener).toBeFocused();
      });

      test("Escape returns focus to the opener", async ({ page }) => {
        const opener = languageButton(page, desktop);
        await opener.click();
        await expect(dialog(page)).toBeVisible();
        await page.keyboard.press("Escape");
        await expect(dialog(page)).toBeHidden();
        await expect(opener).toBeFocused();
      });

      test("pointer selection applies at once, closes the dialog and returns focus to the opener", async ({ page }) => {
        const opener = languageButton(page, desktop);
        const before = page.url();
        await opener.click();
        await page.getByRole("radio", { name: "English" }).click();
        await expect(dialog(page)).toBeHidden();
        await expect(page.locator("html")).toHaveAttribute("lang", "en");
        await expect(page).toHaveURL(before);
        await expect(opener).toBeFocused();
        await expect(opener).toContainText("EN");
      });
    });
  }
});
