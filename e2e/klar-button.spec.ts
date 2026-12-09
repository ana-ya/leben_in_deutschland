import { expect, test, type Page } from "@playwright/test";
import { createElement, type ComponentType, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Button } from "../lib/app-shell/Button.tsx";

// PR #4 review r1, finding 4846092770 — Klar port acceptance checks of the app's Button, against the
// real production CSS of the synthetic-fixture build (docs/qa/phase-2/klar-port-acceptance-checks.md):
//   KP-7  under prefers-reduced-motion: reduce the loading indicator is static (no running animation)
//   KP-3  a disabled / loading link Button cannot navigate (no href; middle-click opens nothing)
// The Button markup is rendered by the app's own component and mounted into the served page, so the
// assertion runs on the shipped classes and stylesheet.
// @trace NFR-19, NFR-24

type KlarButtonProps = { loading?: boolean; disabled?: boolean; href?: string; children?: ReactNode };
const KlarButton = Button as unknown as ComponentType<KlarButtonProps>;
const markup = (props: KlarButtonProps, label: string) => renderToStaticMarkup(createElement(KlarButton, props, label));

async function mount(page: Page, html: string) {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.evaluate((h) => {
    const host = document.createElement("div");
    host.id = "kp-host";
    host.style.cssText = "position:fixed;inset-block-start:120px;inset-inline-start:320px;z-index:100";
    // Markup produced by renderToStaticMarkup of the app's own Button in this test.
    host.innerHTML = h;
    document.body.appendChild(host);
  }, html);
}

const spinnerIsAnimating = (page: Page) =>
  page.evaluate(async () => {
    const busy = document.querySelector('#kp-host [aria-busy="true"]');
    const spinner = busy?.querySelector('[aria-hidden="true"], [aria-hidden=""]') as HTMLElement | null;
    if (!spinner) return { found: false, running: false, name: "" };
    await new Promise((r) => setTimeout(r, 300));
    const running = spinner.getAnimations().some((a) => a.playState === "running");
    return { found: true, running, name: getComputedStyle(spinner).animationName };
  });

test.describe("Klar Button acceptance checks", () => {
  test("KP-7: the loading spinner is static under prefers-reduced-motion: reduce", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await mount(page, markup({ loading: true }, "Wird gespeichert"));
    const state = await spinnerIsAnimating(page);
    expect(state.found, "loading Button renders an aria-hidden spinner").toBe(true);
    expect(state.running, `spinner animation "${state.name}" still runs under reduced motion`).toBe(false);
  });

  test("KP-7 control: without the preference the spinner animates", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await mount(page, markup({ loading: true }, "Wird gespeichert"));
    const state = await spinnerIsAnimating(page);
    expect(state.found, "loading Button renders an aria-hidden spinner").toBe(true);
    expect(state.running).toBe(true);
  });

  for (const [label, props] of [["disabled", { disabled: true }], ["loading", { loading: true }]] as const) {
    test(`KP-3: a ${label} link Button has no href, stays focusable and middle-click does not navigate`, async ({ page, context }) => {
      await mount(page, markup({ href: "/?kp3=navigated", ...props }, "Themen"));
      const link = page.locator("#kp-host > *").first();
      expect(await link.evaluate((el) => el.tagName)).toBe("A");
      expect(await link.evaluate((el) => el.hasAttribute("href"))).toBe(false);
      await link.focus();
      await expect(link).toBeFocused();
      const before = page.url();
      const pagesBefore = context.pages().length;
      await link.click({ button: "middle" });
      await link.click();
      await page.waitForTimeout(500);
      expect(context.pages().length).toBe(pagesBefore);
      expect(page.url()).toBe(before);
    });
  }
});
