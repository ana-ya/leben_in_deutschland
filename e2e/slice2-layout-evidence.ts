import { expect, test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";

type Screen = "shell" | "setup";
const viewports = [
  [320, 640], [375, 760], [768, 1024], [1024, 768], [1440, 900], [740, 360],
] as const;
const modes = ["de", "en", "ru", "pseudo"] as const;
type Mode = typeof modes[number];
const captureDir = process.env.LID_LAYOUT_CAPTURE_DIR;

async function open(page: Page, screen: Screen, mode: Mode) {
  const locale = mode === "pseudo" ? "de" : mode;
  await page.addInitScript(lang => localStorage.setItem("lid.app-language", lang), locale);
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  await expect(page.locator("html")).toHaveAttribute("lang", locale);
  if (screen === "shell") {
    await expect(page.locator('meta[name="lid-dataset"]')).toHaveAttribute("content", "synthetic-fixture");
    await expect(page.locator("nav:visible")).toHaveCount(1);
  } else {
    const heading = page.locator("#setup-title");
    await expect(heading).toBeVisible();
    await expect(heading).toHaveText({
      de: "Inhalte fehlen", en: "Content missing", ru: "Нет содержимого",
    }[locale]);
    await expect(page.locator("nav, meta[name='lid-dataset']")).toHaveCount(0);
  }
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
}

async function exercise(page: Page, mode: Mode, spacing: boolean) {
  const rendered = await page.evaluate(({ pseudo, spacing }) => {
    if (spacing) {
      for (const element of document.body.querySelectorAll<HTMLElement>("*")) {
        element.style?.setProperty("line-height", "1.5", "important");
        element.style?.setProperty("letter-spacing", "0.12em", "important");
        element.style?.setProperty("word-spacing", "0.16em", "important");
        if (element.matches("p")) element.style.setProperty("margin-block-end", "2em", "important");
      }
    }
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const visible: Text[] = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement;
      if (!node.textContent?.trim() || !parent || parent.closest('[aria-hidden="true"], .sr-only, script, style, svg') ||
          !parent.getClientRects().length || getComputedStyle(parent).visibility !== "visible") continue;
      visible.push(node as Text);
    }
    let stretched = 0;
    for (const node of visible) {
      const original = node.data.trim();
      if (pseudo && /\p{L}/u.test(original) && !/^(?:DE|EN|RU)$/.test(original)) {
        const extra = Math.ceil(Array.from(original).length * 0.4);
        const suffix = " mehr ".repeat(Math.ceil(extra / 6) + 1).slice(0, extra).trimEnd().padEnd(extra, "x");
        node.data = node.data.replace(original, raw => raw + suffix);
        stretched += 1;
      }
    }
    const problems: string[] = [];
    const maxX = document.documentElement.clientWidth;
    const epsilon = 1;
    if (document.documentElement.scrollWidth > maxX + epsilon) problems.push("page scrolls horizontally");
    for (const node of visible) {
      const parent = node.parentElement!;
      const range = document.createRange();
      range.selectNodeContents(node);
      const label = node.data.trim().slice(0, 75);
      for (const bounds of Array.from(range.getClientRects())) {
        if (bounds.left < -epsilon || bounds.right > maxX + epsilon) {
          problems.push(`text exceeds viewport: ${label}`);
          break;
        }
        for (let box: HTMLElement | null = parent; box && box !== document.body; box = box.parentElement) {
          const style = getComputedStyle(box);
          const rect = box.getBoundingClientRect();
          const clips = (overflow: string) => /^(clip|hidden)$/.test(overflow);
          if (style.textOverflow === "ellipsis" ||
            (clips(style.overflowX) && (bounds.left < rect.left - epsilon || bounds.right > rect.right + epsilon)) ||
            (clips(style.overflowY) && (bounds.top < rect.top - epsilon || bounds.bottom > rect.bottom + epsilon))) {
            problems.push(`text clipped: ${label}`);
            break;
          }
        }
      }
    }
    // Vision review 2026-12-09: a word broken across lines must not leave a single orphaned letter
    // ("Настройк / и", an anywhere-break). Two-letter fragments from real hyphenation ("Настрой-ки",
    // "vorbereit-et") are correct typography. The "L" logo badge must stay square when the brand wraps.
    for (const node of visible) {
      for (const word of node.data.matchAll(/\p{L}{4,}/gu)) {
        const lines: number[] = [];
        let previousTop: number | null = null;
        for (let index = word.index!; index < word.index! + word[0].length; index += 1) {
          const range = document.createRange();
          range.setStart(node, index);
          range.setEnd(node, index + 1);
          // The last rect is the glyph itself: after a soft-hyphen break Chromium also reports the
          // inserted hyphen on the previous line as the character's first rect.
          const top = Array.from(range.getClientRects()).at(-1)?.top;
          if (top === undefined) continue;
          if (previousTop === null || Math.abs(top - previousTop) > 2) lines.push(0);
          lines[lines.length - 1] += 1;
          previousTop = top;
        }
        if (lines.length > 1 && lines.some(count => count < 2)) problems.push(`word broken leaving a single letter: ${word[0]} (${lines.join("/")})`);
      }
    }
    // Vision review 2026-12-09: a typed command must never gain an automatic hyphen ("content:in-gest").
    for (const node of visible) {
      if (!/npm run /.test(node.data)) continue;
      const code = node.parentElement!.closest("code");
      if (!code || getComputedStyle(code).hyphens !== "none") problems.push(`command is not in <code> with hyphens: none: ${node.data.trim().slice(0, 40)}`);
    }
    for (const badge of Array.from(document.querySelectorAll<HTMLElement>('span[aria-hidden="true"]')).filter(el => el.textContent === "L")) {
      const box = badge.getBoundingClientRect();
      if (box.width && Math.abs(box.width - box.height) > 1) problems.push(`logo badge is not square: ${Math.round(box.width)}x${Math.round(box.height)}`);
    }
    return { visible: visible.length, stretched, problems };
  }, { pseudo: mode === "pseudo", spacing });
  expect(rendered.visible).toBeGreaterThan(5);
  if (mode === "pseudo") expect(rendered.stretched).toBeGreaterThan(5);
  expect(rendered.problems).toEqual([]);
}

async function capture(page: Page, screen: Screen, name: string) {
  if (!captureDir) return;
  mkdirSync(captureDir, { recursive: true });
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  await page.screenshot({
    path: join(captureDir, `slice-2-layout-${screen}-${test.info().project.name}-${name}.png`),
    fullPage: true,
    animations: "disabled",
  });
}

/** Covers the six sampled plan viewports plus the 640 × 400 CSS viewport at 200% zoom. */
export function verifySlice2Layout(screen: Screen) {
  test.beforeAll(() => {
    if (captureDir) {
      expect(process.env.BASE_URL, "capture must use the configured local production server").toBeUndefined();
      expect(process.env.CONTENT_DIR, "capture must use the configured fixture or absent-content path").toBeUndefined();
      expect(process.env.CI, "capture must start a fresh test-owned server").toBeTruthy();
    }
  });
  for (const mode of modes) {
    for (const [width, height] of viewports) {
      test(`${screen} ${mode} fits at ${width} × ${height}`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await open(page, screen, mode);
        await exercise(page, mode, false);
        if (mode === "pseudo" && (width === 320 || width === 1440)) await capture(page, screen, `pseudo-${width}`);
      });
    }
  }
  test.describe("200% zoom layout model", () => {
    test.use({ viewport: { width: 640, height: 400 }, deviceScaleFactor: 2 });
    for (const mode of modes) {
      test(`${screen} ${mode} fits at 640 × 400 CSS pixels`, async ({ page }) => {
        await open(page, screen, mode);
        await exercise(page, mode, false);
        if (mode === "ru") await capture(page, screen, "ru-zoom200");
      });
    }
  });
  for (const mode of ["de", "en", "ru"] as const) {
    for (const colorScheme of ["light", "dark"] as const) {
      test(`${screen} ${mode} fits at 320 px with text spacing, ${colorScheme} preference`, async ({ page }) => {
        await page.emulateMedia({ colorScheme });
        await page.setViewportSize({ width: 320, height: 640 });
        await open(page, screen, mode);
        await exercise(page, mode, true);
        const result = await new AxeBuilder({ page }).analyze();
        expect(result.violations).toEqual([]);
        if (mode === "ru" && colorScheme === "light") await capture(page, screen, "ru-spacing320");
      });
    }
  }
  if (screen === "setup") {
    test("S0 Russian text reflows with a wider fallback heading font at 320 px", async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 640 });
      await open(page, "setup", "ru");
      await page.locator("#setup-title").evaluate(heading => {
        heading.style.fontFamily = "monospace";
        heading.style.fontSize = "38px";
        // Simulate a platform without a Russian hyphenation dictionary.
        heading.style.setProperty("hyphens", "none");
        heading.style.setProperty("-webkit-hyphens", "none");
      });
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      await exercise(page, "ru", true);
    });
  }
}
