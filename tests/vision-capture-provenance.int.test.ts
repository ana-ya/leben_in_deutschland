// PR #4 review r1, finding 4846092978: `npm run vision:capture` may label captures
// "synthetic-fixture" only after it has established that the served app runs on the committed
// synthetic fixture (docs/mvp-capability-plan.md slice 2: "fixture-only capture"; A-35 guard).
// Contract pinned here: when pointed at an external server (BASE_URL) whose dataset provenance is
// not the synthetic fixture, the script exits non-zero and leaves the committed manifest untouched.
// The servers below are local stubs serving synthetic HTML only.
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { createServer, type Server } from "node:http";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

const ROOT = resolve(import.meta.dirname, "..");
const MANIFEST = join(ROOT, "docs/qa/vision-capture-manifest.json");
let manifestBefore: Buffer | null = null;
let outDir = "";

const PAGES: Record<string, string> = {
  // The setup screen S0: the server has no dataset at all.
  "s0-no-dataset": '<!doctype html><html lang="de"><body><main><h1>Inhalte fehlen</h1><button>Neu laden</button></main></body></html>',
  // A shell-looking page that carries no dataset provenance (e.g. a server on generated/local content).
  "shell-unknown-dataset": '<!doctype html><html lang="de"><body><nav aria-label="Hauptnavigation"><a href="/">Start</a></nav><main><h1>Start</h1></main></body></html>',
  // PR #4 r1 follow-up (4846656129): a server that carries the fixture marker is still not proof that it
  // serves the COMMITTED fixture (a modified fixture with kind "fixture" also loads). Only the
  // script-managed server is trusted, so an external BASE_URL is refused even with the marker.
  "marked-external-server": '<!doctype html><html lang="de"><head><meta name="lid-dataset" content="synthetic-fixture"></head><body><nav aria-label="Hauptnavigation"><a href="/">Start</a></nav><main><h1 id="page-title">Start</h1></main></body></html>',
};

function serve(html: string): Promise<{ server: Server; url: string }> {
  return new Promise((done) => {
    const server = createServer((_req, res) => {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      res.end(html);
    });
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      const port = typeof address === "object" && address ? address.port : 0;
      done({ server, url: `http://127.0.0.1:${port}` });
    });
  });
}

/** Runs the capture asynchronously (a sync spawn would block the stub server in this process). */
function runCapture(url: string): Promise<{ status: number | null; stdout: string; stderr: string }> {
  return new Promise((done) => {
    const child = spawn(process.execPath, ["scripts/vision-capture.mjs"], {
      cwd: ROOT,
      env: { ...process.env, BASE_URL: url, VISION_OUT_DIR: outDir },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => { stdout += chunk; });
    child.stderr.on("data", (chunk) => { stderr += chunk; });
    child.on("close", (status) => done({ status, stdout, stderr }));
  });
}

beforeAll(() => {
  manifestBefore = existsSync(MANIFEST) ? readFileSync(MANIFEST) : null;
});
afterEach(() => {
  // Never let a (red) run clobber the committed manifest.
  if (manifestBefore) writeFileSync(MANIFEST, manifestBefore);
  else rmSync(MANIFEST, { force: true });
  if (outDir) rmSync(outDir, { recursive: true, force: true });
});
afterAll(() => {
  if (manifestBefore) writeFileSync(MANIFEST, manifestBefore);
});

// @trace NFR-20, FR-88
describe("vision:capture refuses to label a non-fixture server as synthetic-fixture (PR #4 r1 / 4846092978)", () => {
  it.each(Object.keys(PAGES))("%s: exits non-zero and writes no synthetic-fixture manifest", async (kind) => {
    const { server, url } = await serve(PAGES[kind]);
    outDir = mkdtempSync(join(tmpdir(), "vision-capture-provenance-"));
    try {
      const run = await runCapture(url);
      const manifestAfter = existsSync(MANIFEST) ? readFileSync(MANIFEST) : null;
      expect(run.status, `stdout:\n${run.stdout}\nstderr:\n${run.stderr}`).not.toBe(0);
      // The committed manifest is untouched: no fresh "synthetic-fixture" label over a non-fixture server.
      expect(manifestBefore === null ? manifestAfter === null : manifestAfter?.equals(manifestBefore) === true).toBe(true);
      expect(`${run.stdout}${run.stderr}`).toMatch(/fixture|provenance|dataset/i);
      // The marked external server must be refused for being external (untrusted provenance),
      // not incidentally by a later step such as the locale switch.
      if (kind === "marked-external-server") {
        expect(`${run.stdout}${run.stderr}`).toMatch(/BASE_URL/);
        expect(`${run.stdout}${run.stderr}`).toMatch(/script-managed|own fixture server/i);
      }
    } finally {
      await new Promise((done) => server.close(done));
    }
  }, 120_000);
});
