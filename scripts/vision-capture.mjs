// Fixture-only capture helper for PD-6. It records screenshots and a manifest;
// a fresh vision reviewer must turn the manifest into vision-report.json.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium, webkit } from "playwright";

const baseURL = process.env.BASE_URL ?? "http://localhost:3000";
const outDir = process.env.VISION_OUT_DIR ?? "docs/qa/vision";
const widths = [375, 1440];
const browsers = ["chromium", "webkit"];
mkdirSync(outDir, { recursive: true });

const captures = [];
for (const browserName of browsers) {
  const browser = await (browserName === "webkit" ? webkit : chromium).launch({ headless: true });
  for (const width of widths) {
    const page = await browser.newPage({ viewport: { width, height: width < 500 ? 760 : 900 } });
    await page.goto(baseURL, { waitUntil: "networkidle" });
    const id = `slice-2-shell-${browserName}-${width}`;
    const screenshot = join(outDir, `${id}.png`).replaceAll("\\", "/");
    await page.screenshot({ path: screenshot, fullPage: true });
    captures.push({ id, browser: browserName, width, screenshot });
    await page.close();
  }
  await browser.close();
}
writeFileSync("docs/qa/vision-capture-manifest.json", `${JSON.stringify({ version: 1, dataset: "synthetic-fixture", captures }, null, 2)}\n`);
console.log(`Captured ${captures.length} fixture screenshots into ${outDir}.`);
console.log("Next: a fresh vision reviewer must inspect these files and create bound vision-report.json verdicts.");
