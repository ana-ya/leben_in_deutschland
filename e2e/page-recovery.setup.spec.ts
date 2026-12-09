import { expect, test } from "@playwright/test";
import { spawn, type ChildProcess } from "node:child_process";
import { cpSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { findQuestion, readFixture, writeJson, type FixtureData } from "../tests/helpers/content-fixture.ts";

// Runs under playwright.setup.config.ts (S0 build: CONTENT_DIR=__slice2_missing_content__).
//
// PR #4 review r1, finding 4846092665 — the S0 page must render per request, so that "Neu laden"
// shows S1/S2 once a complete dataset has been placed after the production build
// (openspec/specs/content-ingestion/spec.md "Reload after running the ingestion"). The test starts its
// OWN `next start` of the already-built app on an isolated, initially absent CONTENT_DIR, so it never
// races setup.spec.ts on the shared server. Only the committed synthetic fixture is copied in.
//
// PR #4 review r1, finding 4846092839 — S0 with a stored en/ru app language must hydrate without a
// hydration mismatch (server and first client render use the default; stored locale applied after mount).
// @trace FR-86, FR-14

const ROOT = resolve(import.meta.dirname, "..");
const NEXT_BIN = join(ROOT, "node_modules/.bin/next");

async function waitForServer(url: string, child: ChildProcess, timeoutMs = 60_000) {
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

async function withContentServer(worker: number, run: (base: string, contentDir: string) => Promise<void>) {
  const port = 3200 + worker;
  const base = `http://localhost:${port}`;
  const tmp = mkdtempSync(join(tmpdir(), "lid-s0-recovery-"));
  const contentDir = join(tmp, "content");
  const server = spawn(NEXT_BIN, ["start", "--port", String(port)], {
    cwd: ROOT,
    env: { ...process.env, CONTENT_DIR: contentDir },
    stdio: "ignore",
  });
  try {
    await waitForServer(base, server);
    await run(base, contentDir);
  } finally {
    server.kill("SIGTERM");
    rmSync(tmp, { recursive: true, force: true });
  }
}

test("4846092665: after content is added to a built app, Neu laden shows S1/S2 instead of S0", async ({ page }, testInfo) => {
  test.setTimeout(120_000);
  await withContentServer(testInfo.parallelIndex, async (base, contentDir) => {
    await page.goto(base);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Inhalte fehlen");

    cpSync(join(ROOT, "content/fixture"), contentDir, { recursive: true });
    await page.getByRole("button", { name: "Neu laden" }).click();
    await page.waitForLoadState("load");
    const h1 = page.getByRole("heading", { level: 1 });
    await expect(h1).not.toHaveText("Inhalte fehlen");
    await expect(h1).toHaveText(/^(Willkommen|Start)$/);
  });
});

const incompleteCases: [string, (fixture: FixtureData) => void][] = [
  ["wrong option count", fixture => { findQuestion(fixture.questions, "G-007").options.pop(); }],
  ["missing Bundesland question", fixture => { fixture.questions = fixture.questions.filter(q => q.id !== "HE-07"); }],
  ["missing answer-key entry", fixture => { fixture.answers = fixture.answers.filter(a => a.id !== "G-012"); }],
  ["missing image description", fixture => { findQuestion(fixture.questions, "G-055").image!.alt = ""; }],
  ["missing picture-option image", fixture => { delete findQuestion(fixture.questions, "G-209").options[3].image; }],
];

for (const [label, mutate] of incompleteCases) {
  test(`FR-86 incomplete: ${label} renders S0 without a server error`, async ({ page }, testInfo) => {
    test.setTimeout(120_000);
    await withContentServer(testInfo.parallelIndex, async (base, contentDir) => {
      cpSync(join(ROOT, "content/fixture"), contentDir, { recursive: true });
      await page.goto(base);
      await expect(page.getByRole("navigation")).toBeVisible();
      const fixture = readFixture(contentDir);
      mutate(fixture);
      writeJson(join(contentDir, "questions.json"), fixture.questions);
      writeJson(join(contentDir, "answers.json"), fixture.answers);

      const response = await page.reload();
      expect(response?.status()).toBe(200);
      await expect(page.getByRole("heading", { name: "Inhalte fehlen" })).toBeVisible();
      await expect(page.getByRole("navigation")).toHaveCount(0);
    });
  });
}

for (const [stored, title] of [["en", "Content missing"], ["ru", "Нет содержимого"]] as const) {
  test(`4846092839: S0 with stored locale ${stored} hydrates without a mismatch`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });
    page.on("pageerror", (error) => errors.push(String(error)));
    await page.addInitScript((value) => { window.localStorage.setItem("lid.app-language", value); }, stored);
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
    await expect(page.locator("html")).toHaveAttribute("lang", stored);
    await page.waitForTimeout(500);
    expect(errors.filter((e) => /hydrat|Minified React error #(418|423|425)|didn't match/i.test(e))).toEqual([]);
  });
}
