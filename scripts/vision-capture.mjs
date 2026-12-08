// Fixture-only capture helper for PD-6. It records screenshots and a manifest;
// a fresh vision reviewer must turn the manifest into vision-report.json.
//
// Provenance (FR-88, NFR-20, A-35): captures are labelled "synthetic-fixture" only after the SERVED
// app has proven that it runs on the committed synthetic fixture. The app emits
// <meta name="lid-dataset" content="synthetic-fixture"> only when its loaded dataset manifest has
// kind "fixture" (app/page.tsx). The script always builds and starts its own server with
// CONTENT_DIR=content/fixture and checks the marker on every page; an external BASE_URL is refused,
// because a marker alone cannot prove that a foreign server serves the committed fixture.
// On any provenance failure it exits non-zero BEFORE writing a screenshot or the manifest.
import { spawn, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { join, resolve } from "node:path";
import { chromium, webkit } from "playwright";

const ROOT = resolve(import.meta.dirname, "..");
const FIXTURE_DIR = "content/fixture";
const MARKER = { name: "lid-dataset", value: "synthetic-fixture" };
const outDir = process.env.VISION_OUT_DIR ?? "docs/qa/vision";
const manifestPath = join(ROOT, "docs/qa/vision-capture-manifest.json");
const browsers = ["chromium", "webkit"];
// Slice 2 capture set, per engine. 320 px (NFR-20 reflow floor) and a Russian frame (NFR-16/NFR-30:
// all three app languages, Cyrillic label lengths) give the TabBar-wrap fix visual evidence.
// The locale is set through the app's stored-locale key before the first navigation and verified
// via <html lang> on the very page that is screenshotted.
const LOCALE_STORAGE_KEY = "lid.app-language"; // lib/app-shell/locale.ts
const frames = [
  { width: 320, height: 640, locale: "de", suffix: "320" },
  { width: 375, height: 760, locale: "de", suffix: "375" },
  { width: 375, height: 760, locale: "ru", suffix: "375-ru" },
  { width: 1440, height: 900, locale: "de", suffix: "1440" },
];

function freePort() {
  return new Promise((done, reject) => {
    const server = createServer();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      server.close(() => done(port));
    });
  });
}

async function waitForServer(url, child, timeoutMs = 90_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error(`next start exited early with code ${child.exitCode}`);
    try {
      const res = await fetch(url);
      if (res.status < 500) return;
    } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`server at ${url} did not start within ${timeoutMs} ms`);
}

/** Starts a production server of a fresh fixture build; returns { baseURL, stop }. */
async function startFixtureServer() {
  const env = { ...process.env, CONTENT_DIR: FIXTURE_DIR };
  console.log(`Building the app (CONTENT_DIR=${FIXTURE_DIR}) ...`);
  const build = spawnSync("npm", ["run", "build"], { cwd: ROOT, env, stdio: "inherit" });
  if (build.status !== 0) {
    console.error(`vision:capture: the fixture build failed (exit ${build.status}).`);
    process.exit(1);
  }
  const port = await freePort();
  const child = spawn(join(ROOT, "node_modules/.bin/next"), ["start", "--port", String(port)], { cwd: ROOT, env, stdio: "ignore" });
  const baseURL = `http://localhost:${port}`;
  try {
    await waitForServer(baseURL, child);
  } catch (error) {
    child.kill("SIGTERM");
    console.error(`vision:capture: ${error.message}`);
    process.exit(1);
  }
  return { baseURL, stop: () => child.kill("SIGTERM") };
}

/** Opens the app at a frame's viewport with the frame's locale stored (provenance is checked by the caller). */
async function openFrame(browser, frame) {
  const page = await browser.newPage({ viewport: { width: frame.width, height: frame.height } });
  await page.addInitScript(([key, value]) => {
    try { window.localStorage.setItem(key, value); } catch { /* storage is optional */ }
  }, [LOCALE_STORAGE_KEY, frame.locale]);
  await page.goto(baseURL, { waitUntil: "networkidle" });
  return page;
}

/** Waits until <html lang> reflects the frame's locale and fonts are ready; throws otherwise. */
async function settleLocale(page, frame, browserName) {
  await page.waitForFunction((lang) => document.documentElement.lang === lang, frame.locale, { timeout: 10_000 })
    .catch(() => { throw new Error(`the fixture app did not switch to locale "${frame.locale}" (${browserName} ${frame.width} px).`); });
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
}

/** Reads the dataset provenance marker of the page currently loaded. */
const provenanceOf = (page) =>
  page.evaluate((name) => ({
    marker: document.querySelector(`meta[name="${name}"]`)?.getAttribute("content") ?? null,
    hasNavigation: !!document.querySelector("nav"),
    heading: document.querySelector("h1")?.textContent ?? null,
  }), MARKER.name);

// Only the script-managed server is trusted: it is started here with CONTENT_DIR on the committed
// fixture. An external server cannot prove that it serves the committed fixture, even if it carries
// the marker (a modified fixture with kind "fixture" also loads), so BASE_URL is refused outright.
if (process.env.BASE_URL) {
  console.error(
    `vision:capture refused: BASE_URL (${process.env.BASE_URL}) is set, but captures are only taken from this script's own ` +
    `fixture server (script-managed, CONTENT_DIR=${FIXTURE_DIR}). Unset BASE_URL and run again.\n` +
    "No screenshot and no manifest were written; the committed manifest is untouched.",
  );
  process.exit(1);
}
const server = await startFixtureServer();
const baseURL = server.baseURL;

let exitCode = 0;
const captures = [];
const shots = [];
try {
  // 1) Verify provenance in every engine and width BEFORE anything is written.
  for (const browserName of browsers) {
    const browser = await (browserName === "webkit" ? webkit : chromium).launch({ headless: true });
    try {
      for (const frame of frames) {
        const { width } = frame;
        const page = await openFrame(browser, frame);
        const provenance = await provenanceOf(page);
        if (provenance.marker !== MARKER.value) {
          throw new Error(
            `${baseURL} does not prove synthetic-fixture dataset provenance (${browserName} ${width} px): ` +
            `meta[name="${MARKER.name}"] is ${provenance.marker === null ? "absent" : `"${provenance.marker}"`}, ` +
            `h1 is ${JSON.stringify(provenance.heading)}. Serve the app with CONTENT_DIR=${FIXTURE_DIR}.`,
          );
        }
        if (!provenance.hasNavigation) throw new Error(`${baseURL} serves the fixture marker but not the main shell (${browserName} ${width} px).`);
        await settleLocale(page, frame, browserName);
        const id = `slice-2-shell-${browserName}-${frame.suffix}`;
        const screenshot = join(outDir, `${id}.png`).replaceAll("\\", "/");
        shots.push({ browserName, frame, id, screenshot });
        await page.close();
      }
    } finally {
      await browser.close();
    }
  }

  // 2) Capture, re-checking the marker on the very page that is screenshotted.
  mkdirSync(outDir, { recursive: true });
  for (const browserName of browsers) {
    const browser = await (browserName === "webkit" ? webkit : chromium).launch({ headless: true });
    try {
      for (const shot of shots.filter((s) => s.browserName === browserName)) {
        const { frame } = shot;
        const page = await openFrame(browser, frame);
        const provenance = await provenanceOf(page);
        if (provenance.marker !== MARKER.value || !provenance.hasNavigation) throw new Error(`dataset provenance changed during the capture (${browserName} ${frame.width} px).`);
        await settleLocale(page, frame, browserName);
        await page.screenshot({ path: shot.screenshot, fullPage: true });
        captures.push({
          id: shot.id,
          browser: browserName,
          width: frame.width,
          viewport: `${frame.width}x${frame.height}`,
          locale: frame.locale,
          screenshot: shot.screenshot,
          screenshotSha256: createHash("sha256").update(readFileSync(shot.screenshot)).digest("hex"),
        });
        await page.close();
      }
    } finally {
      await browser.close();
    }
  }
  writeFileSync(manifestPath, `${JSON.stringify({ version: 1, dataset: "synthetic-fixture", captures }, null, 2)}\n`);
  console.log(`Captured ${captures.length} fixture screenshots into ${outDir} (dataset provenance: synthetic-fixture, verified on the served app).`);
  console.log("Next: a fresh vision reviewer must inspect these files and create bound vision-report.json verdicts.");
} catch (error) {
  console.error(`vision:capture refused: ${error instanceof Error ? error.message : String(error)}`);
  console.error(captures.length ? "Some screenshots may have been rewritten; the manifest was NOT written." : "No screenshot and no manifest were written; the committed manifest is untouched.");
  exitCode = 1;
} finally {
  server?.stop();
}
process.exit(exitCode);
