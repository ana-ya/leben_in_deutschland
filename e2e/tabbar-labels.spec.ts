import { expect, test, type Page } from "@playwright/test";

// PR #4 review r1 — COR-7: at 375 px the mobile TabBar's 4th label "Einstellungen" is clipped at the
// right viewport edge (docs/qa/vision/slice-2-shell-chromium-375.png, fresh vision-judge).
// Regression: COR-7 (2026-12-08) — TabBar labels must wrap inside their cell, never overflow/truncate.
//
// Requirements:
//   NFR-16  320–1440 px, no horizontal scrolling, in all three app languages.
//   NFR-20  320 px width and 200% zoom: no horizontal scroll, nothing clipped.
//   NFR-30  labels wrap and never truncate; strings up to 40% longer than German break no layout
//           (spec "Pseudo-locale 40% longer than German").
//   Klar 1.2 TabBar (design/klar/components/README.md): "labels wrap rather than truncate";
//           reference .k-tabbar a = 4 equal cells, centred label, overflow-wrap.
//
// Sampling (declared, not continuum): widths 320 × 640, 375 × 760 and 640 × 400 (a 1280 × 800 window at
// 200% zoom = 640 CSS px wide); locales de, en, ru plus a test-only pseudo-locale. Coverage: sampled.
//
// Locale switching: the app's stored-locale key `lid.app-language` (lib/app-shell/locale.ts), written
// before the first navigation; the test waits for <html lang> to reflect it.
//
// Pseudo-locale: the app has no built-in pseudo-locale, so this harness renders German and replaces each
// TabBar label in the DOM with the German string lengthened by 40% of its character count using extra
// words (spec: "every German UI string is lengthened by 40% of its character count with extra words").
// @trace NFR-16, NFR-20, NFR-30

const LOCALE_STORAGE_KEY = "lid.app-language";

const VIEWPORTS = [
  { name: "320 px", width: 320, height: 640 },
  { name: "375 px", width: 375, height: 760 },
  { name: "200% zoom (1280 × 800 → 640 CSS px)", width: 640, height: 400 },
] as const;

type LocaleCase = { id: string; appLocale: "de" | "en" | "ru"; pseudo: boolean; expected: string[] };

const LOCALES: LocaleCase[] = [
  { id: "de", appLocale: "de", pseudo: false, expected: ["Start", "Themen", "Fortschritt", "Einstellungen"] },
  { id: "en", appLocale: "en", pseudo: false, expected: ["Start", "Topics", "Progress", "Settings"] },
  { id: "ru", appLocale: "ru", pseudo: false, expected: ["Главная", "Темы", "Прогресс", "Настройки"] },
  { id: "pseudo (+40% de)", appLocale: "de", pseudo: true, expected: ["Start", "Themen", "Fortschritt", "Einstellungen"] },
];

/** Lengthen `text` by ceil(40%) of its character count with extra words (deterministic). */
function pseudoLengthen(text: string): string {
  const target = text.length + Math.ceil(text.length * 0.4);
  const fillerWords = ["Äbc", "Öde", "Üfgh", "ßij", "Klm"];
  let out = text;
  let i = 0;
  while (out.length < target) {
    out += ` ${fillerWords[i % fillerWords.length]}`;
    i += 1;
  }
  return out.slice(0, target).trimEnd().padEnd(target, "x");
}

type LabelMetrics = {
  text: string;
  cell: { left: number; right: number; top: number; bottom: number };
  label: { left: number; right: number; top: number; bottom: number };
  cellScrollWidth: number;
  cellClientWidth: number;
  labelTextOverflow: string;
  cellTextOverflow: string;
  labelWhiteSpace: string;
};

async function openTabBar(page: Page, locale: LocaleCase) {
  await page.addInitScript(
    ([key, value]) => {
      try { window.localStorage.setItem(key, value); } catch { /* ignore */ }
    },
    [LOCALE_STORAGE_KEY, locale.appLocale] as const,
  );
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", locale.appLocale);
  const tabBar = page.getByTestId("tab-bar");
  await expect(tabBar).toBeVisible();
  const links = tabBar.getByRole("link");
  await expect(links).toHaveCount(4);
  for (let i = 0; i < locale.expected.length; i += 1) {
    await expect(links.nth(i)).toHaveText(locale.expected[i]);
  }
  await page.evaluate(() => document.fonts.ready.then(() => undefined));

  if (locale.pseudo) {
    const lengthened = locale.expected.map(pseudoLengthen);
    await page.evaluate((labels) => {
      const cells = document.querySelectorAll('[data-testid="tab-bar"] a');
      cells.forEach((cell, i) => {
        const leaf = Array.from(cell.querySelectorAll("span")).find((s) => (s.textContent ?? "").trim().length > 0);
        if (leaf) leaf.textContent = labels[i];
      });
    }, lengthened);
    for (let i = 0; i < lengthened.length; i += 1) {
      await expect(links.nth(i)).toHaveText(lengthened[i]);
    }
  }
  // Let layout settle after any text change.
  await page.evaluate(() => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
}

async function measure(page: Page) {
  return page.evaluate(() => {
    const rect = (el: Element) => {
      const r = el.getBoundingClientRect();
      return { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
    };
    const nav = document.querySelector('[data-testid="tab-bar"]') as HTMLElement;
    const cells = Array.from(nav.querySelectorAll("a")) as HTMLElement[];
    const labels: LabelMetrics[] = cells.map((cell) => {
      const leaf = Array.from(cell.querySelectorAll("span")).find((s) => (s.textContent ?? "").trim().length > 0) as HTMLElement;
      // Range over the text node measures the painted text extent, including any overflow.
      const range = document.createRange();
      range.selectNodeContents(leaf);
      const r = range.getBoundingClientRect();
      const ls = getComputedStyle(leaf);
      const cs = getComputedStyle(cell);
      return {
        text: leaf.textContent ?? "",
        cell: rect(cell),
        label: { left: r.left, right: r.right, top: r.top, bottom: r.bottom },
        cellScrollWidth: cell.scrollWidth,
        cellClientWidth: cell.clientWidth,
        labelTextOverflow: ls.textOverflow,
        cellTextOverflow: cs.textOverflow,
        labelWhiteSpace: ls.whiteSpace,
      };
    });
    const scroller = document.scrollingElement as HTMLElement;
    return {
      innerWidth: window.innerWidth,
      pageScrollWidth: scroller.scrollWidth,
      navScrollWidth: nav.scrollWidth,
      navClientWidth: nav.clientWidth,
      labels,
    };
  });
}

const EPS = 0.5; // sub-pixel tolerance

for (const engineLocale of LOCALES) {
  for (const viewport of VIEWPORTS) {
    test(`TabBar labels fit — ${engineLocale.id} @ ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await openTabBar(page, engineLocale);
      const m = await measure(page);
      const where = `${engineLocale.id} @ ${viewport.width}×${viewport.height}`;

      // No horizontal page scroll (NFR-16, NFR-20).
      expect(m.pageScrollWidth, `${where}: page scrollWidth ${m.pageScrollWidth} > innerWidth ${m.innerWidth}`).toBeLessThanOrEqual(m.innerWidth);
      // The TabBar itself does not overflow.
      expect(m.navScrollWidth, `${where}: TabBar scrollWidth ${m.navScrollWidth} > clientWidth ${m.navClientWidth}`).toBeLessThanOrEqual(m.navClientWidth);

      expect(m.labels).toHaveLength(4);
      for (const [i, l] of m.labels.entries()) {
        const id = `${where}: label ${i + 1} "${l.text}"`;
        // Fully inside the viewport.
        expect(l.label.left, `${id} starts left of the viewport (${l.label.left})`).toBeGreaterThanOrEqual(-EPS);
        expect(l.label.right, `${id} ends past the viewport edge (${l.label.right} > ${m.innerWidth})`).toBeLessThanOrEqual(m.innerWidth + EPS);
        // Fully inside its own tab cell.
        expect(l.label.left, `${id} starts left of its cell (${l.label.left} < ${l.cell.left})`).toBeGreaterThanOrEqual(l.cell.left - EPS);
        expect(l.label.right, `${id} ends past its cell (${l.label.right} > ${l.cell.right})`).toBeLessThanOrEqual(l.cell.right + EPS);
        expect(l.label.top, `${id} starts above its cell`).toBeGreaterThanOrEqual(l.cell.top - EPS);
        expect(l.label.bottom, `${id} ends below its cell`).toBeLessThanOrEqual(l.cell.bottom + EPS);
        // Cell content does not overflow horizontally.
        expect(l.cellScrollWidth, `${id}: cell scrollWidth ${l.cellScrollWidth} > clientWidth ${l.cellClientWidth}`).toBeLessThanOrEqual(l.cellClientWidth);
        // Never truncated (NFR-30): no ellipsis, no forced single line.
        expect(l.labelTextOverflow, `${id} uses text-overflow ellipsis`).not.toBe("ellipsis");
        expect(l.cellTextOverflow, `${id} cell uses text-overflow ellipsis`).not.toBe("ellipsis");
        expect(l.labelWhiteSpace, `${id} cannot wrap (white-space ${l.labelWhiteSpace})`).not.toMatch(/^(nowrap|pre)$/);
      }

      // Neighbours never overlap — neither cells nor painted labels.
      for (let i = 0; i < m.labels.length - 1; i += 1) {
        const a = m.labels[i];
        const b = m.labels[i + 1];
        expect(a.cell.right, `${where}: cell ${i + 1} overlaps cell ${i + 2}`).toBeLessThanOrEqual(b.cell.left + EPS);
        expect(a.label.right, `${where}: label "${a.text}" overlaps "${b.text}" (${a.label.right} > ${b.label.left})`).toBeLessThanOrEqual(b.label.left + EPS);
      }
    });
  }
}
