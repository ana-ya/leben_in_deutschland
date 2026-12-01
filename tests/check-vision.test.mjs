// Regression tests for the vision-verify mechanism (PD-6; G3 prerequisite, owner-approved 2026-12-01).
//
//   node tests/check-vision.test.mjs      (plain Node, exits non-zero on failure)
//
// Owner requirements under test:
//   - verdicts are tied to the CURRENT screenshot (sha256) and the CURRENT implementation
//     (digest over the entry's declared source paths) — a changed file never keeps a PASS;
//   - screenshots are generated from the SYNTHETIC fixture only (A-35): dataset must be the
//     fixture, the fixture digest must match, and no unreferenced capture may sit in docs/qa/vision/;
//   - missing evidence never produces a false PASS (three-valued: PASS / FAIL / NOT-EARNED,
//     SKIP-pending only before any product code exists).
// Each scenario builds a throwaway project, runs the REAL scripts/check-vision.mjs and asserts
// the exit code, the Result line and the tag of the failing check.
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, copyFileSync, rmSync, existsSync, readdirSync, statSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";

const repo = process.cwd();
const SCRIPT = join(repo, "scripts", "check-vision.mjs");
const sha = (buf) => createHash("sha256").update(buf).digest("hex");

// Same digest rule the mechanism documents: sorted "<relpath>\0<sha256(content)>\n" over every file under the paths.
function digestOf(root, paths) {
  const files = [];
  const walk = (rel) => {
    const abs = join(root, rel);
    if (!existsSync(abs)) return;
    if (statSync(abs).isDirectory()) for (const e of readdirSync(abs)) walk(join(rel, e));
    else files.push(rel.split("\\").join("/"));
  };
  for (const p of paths) walk(p);
  files.sort();
  return sha(files.map((f) => `${f}\0${sha(readFileSync(join(root, f)))}\n`).join(""));
}

const REQS = `| ID | Phase | Area | Requirement | Verification |
|---|---|---|---|---|
| FR-4 | MVP | Content | Image questions show the image. | verify: local-verifiable, vision-verify, a11y |
| FR-16 | MVP | Learning | Question screen. | verify: e2e, vision-verify, local-verifiable |
| NFR-16 | MVP | Compat | Layouts 320–1440. | verify: e2e, vision-verify |
| NFR-14 | Future | Avail | Future row. | verify: e2e, deploy-gated |
`;
const PLAN = (schedule, extra = "") => `# Plan

## 2. The capability changes

<!-- slice-table:start -->
| # | Change name | Specs | MVP FRs | NFRs | Depends | Parallel |
|---|---|---|---|---|---|---|
| 2 | \`add-app-shell\` | app-shell | FR-14 | cross-cutting baseline: NFR-16 | 1 | serialize |
| 5 | \`add-practice-session\` | practice-session | FR-4, FR-16 | — | 2 | serialize |
<!-- slice-table:end -->

## 6.1 Vision-verify evidence schedule

<!-- vision-schedule:start -->
| Requirement | Due with slice(s) | Screens |
|---|---|---|
${schedule}
<!-- vision-schedule:end -->
${extra}`;
// verbatim copy of docs/requirements.md's A-35 assumption (G1-approved prose; must never count as a declaration)
const A35_LINE = "- **A-35 (owner 2026-11-30, G1 condition)** The AI-assisted topic classification (FR-7) runs locally on the generated text. Only its result is committed, by question ID. Screenshots, recordings and vision-verify evidence taken against the real local dataset would show BAMF content, so committed UI evidence should use the synthetic fixture.";
const FULL_SCHEDULE = "| FR-4 | 5 | S4 |\n| FR-16 | 5 | S4 |\n| NFR-16 | 2, 5 | shell, S4 |";

function project({ product = true, archived = [], schedule = FULL_SCHEDULE, fixture = true, reqs = REQS, planExtra = "", contracts = ["FR-4", "FR-16", "NFR-16"] } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "check-vision-"));
  const put = (rel, text) => {
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    writeFileSync(join(dir, rel), text);
  };
  mkdirSync(join(dir, "scripts"), { recursive: true });
  if (existsSync(SCRIPT)) copyFileSync(SCRIPT, join(dir, "scripts", "check-vision.mjs"));
  put("docs/requirements.md", reqs);
  put("docs/mvp-capability-plan.md", PLAN(schedule, planExtra));
  if (product) {
    put("app/practice/page.tsx", "export default function Page() { return null; }\n");
    put("app/layout.tsx", "export default function Layout({ children }) { return children; }\n");
  }
  if (fixture) put("content/fixture/questions.json", '{"questions":["Synthetische Frage G-1"]}\n');
  for (const n of archived) put(`openspec/changes/archive/2026-12-01-${n}/tasks.md`, "- [x] done\n");
  if (contracts) put("trace/acceptance-contracts.json", JSON.stringify({ contracts: Object.fromEntries(contracts.map((id) => [id, [{ method: "vision-verify" }]])) }));
  return { dir, put };
}
// A captured, judged entry bound to the current files.
function scriptDigest(dir, sources) {
  const r = spawnSync("node", ["scripts/check-vision.mjs", "--digest", ...sources], { cwd: dir, encoding: "utf8" });
  return r.status === 0 ? r.stdout.trim() : digestOf(dir, sources);
}
function entry(p, { id, slice, requirements, file = `docs/qa/vision/${id}.png`, sources = ["app"], met = true, readable = true, dataset = "synthetic-fixture" }) {
  const png = Buffer.from(`PNG-${id}`);
  mkdirSync(dirname(join(p.dir, file)), { recursive: true });
  writeFileSync(join(p.dir, file), png);
  return {
    id,
    slice,
    screen: "S4",
    requirements,
    screenshot: file,
    screenshotSha256: sha(png),
    sources,
    implementationDigest: scriptDigest(p.dir, sources),
    dataset,
    fixtureDigest: digestOf(p.dir, ["content/fixture"]),
    viewport: "375x760",
    locale: "de",
    capturedAt: "2026-12-01T10:00:00Z",
    verdict: { met, readable, judge: "vision-judge", notes: "fixture", screenshotSha256: sha(png) },
  };
}
function writeReport(p, entries, metOverride) {
  // default top-level met: true only when every entry is meant to be fully valid (tests override it explicitly)
  const met = metOverride ?? entries.every((e) => e.verdict.met && e.verdict.readable);
  p.put("docs/qa/vision-report.json", `${JSON.stringify({ version: 1, met, entries }, null, 2)}\n`);
}
function run(dir) {
  const r = spawnSync("node", ["scripts/check-vision.mjs"], { cwd: dir, encoding: "utf8" });
  const out = `${r.stdout}${r.stderr}`;
  return { status: r.status, out, result: (out.match(/^Result:\s*(\S+)/m) || [])[1] ?? "(none)" };
}

const valid = (p) => {
  writeReport(p, [
    entry(p, { id: "s2-shell", slice: 2, requirements: ["NFR-16"] }),
    entry(p, { id: "s5-image", slice: 5, requirements: ["FR-4", "FR-16", "NFR-16"] }),
  ]);
};

const cases = [
  { name: "no product code, no archived slice, no report: SKIP-pending (exit 0)", setup: () => project({ product: false }), expect: { status: 0, result: "SKIP-pending" } },
  { name: "product code, no archived slice, no report: NOT-EARNED, never PASS", setup: () => project(), expect: { status: 1, result: "NOT-EARNED" } },
  { name: "slice 5 archived, no report: NOT-EARNED [missing-evidence]", setup: () => project({ archived: ["add-app-shell", "add-practice-session"] }), expect: { status: 1, result: "NOT-EARNED", tag: "[missing-evidence]" } },
  { name: "slice 5 archived, report lacks FR-4: NOT-EARNED [missing-evidence]", setup: () => {
      const p = project({ archived: ["add-app-shell", "add-practice-session"] });
      writeReport(p, [entry(p, { id: "s2-shell", slice: 2, requirements: ["NFR-16"] }), entry(p, { id: "s5-q", slice: 5, requirements: ["FR-16", "NFR-16"] })]);
      return p;
    }, expect: { status: 1, result: "NOT-EARNED", tag: "[missing-evidence]" } },
  { name: "all due evidence present, bound and met: PASS", setup: () => { const p = project({ archived: ["add-app-shell", "add-practice-session"] }); valid(p); return p; }, expect: { status: 0, result: "PASS" } },
  { name: "verdict met:false: FAIL [verdict]", setup: () => {
      const p = project({ archived: ["add-app-shell", "add-practice-session"] });
      writeReport(p, [entry(p, { id: "s2-shell", slice: 2, requirements: ["NFR-16"] }), entry(p, { id: "s5-image", slice: 5, requirements: ["FR-4", "FR-16", "NFR-16"], met: false })]);
      return p;
    }, expect: { status: 1, result: "FAIL", tag: "[verdict]" } },
  { name: "verdict readable:false: FAIL [verdict]", setup: () => {
      const p = project({ archived: ["add-app-shell", "add-practice-session"] });
      writeReport(p, [entry(p, { id: "s2-shell", slice: 2, requirements: ["NFR-16"] }), entry(p, { id: "s5-image", slice: 5, requirements: ["FR-4", "FR-16", "NFR-16"], readable: false })]);
      return p;
    }, expect: { status: 1, result: "FAIL", tag: "[verdict]" } },
  { name: "top-level met:true while an entry is unmet: FAIL [consistency]", setup: () => {
      const p = project({ archived: ["add-app-shell", "add-practice-session"] });
      writeReport(p, [entry(p, { id: "s2-shell", slice: 2, requirements: ["NFR-16"] }), entry(p, { id: "s5-image", slice: 5, requirements: ["FR-4", "FR-16", "NFR-16"], met: false })], true);
      return p;
    }, expect: { status: 1, result: "FAIL", tag: "[consistency]" } },
  { name: "screenshot replaced after the verdict: FAIL [screenshot-mismatch]", setup: () => {
      const p = project({ archived: ["add-app-shell", "add-practice-session"] }); valid(p);
      writeFileSync(join(p.dir, "docs/qa/vision/s5-image.png"), "PNG-different");
      return p;
    }, expect: { status: 1, result: "FAIL", tag: "[screenshot-mismatch]" } },
  { name: "screenshot file missing: FAIL [screenshot-mismatch]", setup: () => {
      const p = project({ archived: ["add-app-shell", "add-practice-session"] }); valid(p);
      rmSync(join(p.dir, "docs/qa/vision/s5-image.png"));
      return p;
    }, expect: { status: 1, result: "FAIL", tag: "[screenshot-mismatch]" } },
  { name: "implementation changed after the verdict: NOT-EARNED [stale-implementation]", setup: () => {
      const p = project({ archived: ["add-app-shell", "add-practice-session"] }); valid(p);
      p.put("app/practice/page.tsx", "export default function Page() { return 'changed'; }\n");
      return p;
    }, expect: { status: 1, result: "NOT-EARNED", tag: "[stale-implementation]" } },
  { name: "fixture changed after the capture: NOT-EARNED [stale-fixture]", setup: () => {
      const p = project({ archived: ["add-app-shell", "add-practice-session"] }); valid(p);
      p.put("content/fixture/questions.json", '{"questions":["Synthetische Frage G-2"]}\n');
      return p;
    }, expect: { status: 1, result: "NOT-EARNED", tag: "[stale-fixture]" } },
  { name: "capture from a non-fixture dataset: FAIL [a35-dataset]", setup: () => {
      const p = project({ archived: ["add-app-shell", "add-practice-session"] });
      writeReport(p, [entry(p, { id: "s2-shell", slice: 2, requirements: ["NFR-16"] }), entry(p, { id: "s5-image", slice: 5, requirements: ["FR-4", "FR-16", "NFR-16"], dataset: "generated" })]);
      return p;
    }, expect: { status: 1, result: "FAIL", tag: "[a35-dataset]" } },
  { name: "unreferenced image in docs/qa/vision/: FAIL [a35-unreferenced]", setup: () => {
      const p = project({ archived: ["add-app-shell", "add-practice-session"] }); valid(p);
      p.put("docs/qa/vision/stray-real-data.png", "PNG-stray");
      return p;
    }, expect: { status: 1, result: "FAIL", tag: "[a35-unreferenced]" } },
  { name: "screenshot outside docs/qa/vision/: FAIL [a35-location]", setup: () => {
      const p = project({ archived: ["add-app-shell", "add-practice-session"] });
      writeReport(p, [entry(p, { id: "s2-shell", slice: 2, requirements: ["NFR-16"] }), entry(p, { id: "s5-image", slice: 5, requirements: ["FR-4", "FR-16", "NFR-16"], file: "docs/shots/s5.png" })]);
      return p;
    }, expect: { status: 1, result: "FAIL", tag: "[a35-location]" } },
  { name: "fixture missing while evidence is due: FAIL [a35-fixture]", setup: () => {
      const p = project({ archived: ["add-app-shell", "add-practice-session"] }); valid(p);
      rmSync(join(p.dir, "content/fixture"), { recursive: true, force: true });
      return p;
    }, expect: { status: 1, result: "FAIL", tag: "[a35-fixture]" } },
  { name: "declared vision-verify requirement missing from the schedule: FAIL [unscheduled]", setup: () => project({ schedule: "| FR-4 | 5 | S4 |\n| NFR-16 | 2, 5 | shell, S4 |" }), expect: { status: 1, result: "FAIL", tag: "[unscheduled]" } },
  { name: "unparsable report: FAIL [report]", setup: () => { const p = project({ archived: ["add-app-shell"] }); p.put("docs/qa/vision-report.json", "{ not json"); return p; }, expect: { status: 1, result: "FAIL", tag: "[report]" } },
  { name: "entry without bindings (no digests): FAIL [binding]", setup: () => {
      const p = project({ archived: ["add-app-shell"] });
      const e = entry(p, { id: "s2-shell", slice: 2, requirements: ["NFR-16"] });
      delete e.implementationDigest;
      writeReport(p, [e]);
      return p;
    }, expect: { status: 1, result: "FAIL", tag: "[binding]" } },
  // ---- review-gate round 1: each reproduced bypass must now be red ----
  { name: "sources that do not exist (constant digest) : FAIL [binding]", setup: () => {
      const p = project({ archived: ["add-app-shell"] });
      writeReport(p, [entry(p, { id: "s2-shell", slice: 2, requirements: ["NFR-16"], sources: ["does/not/exist"] })]);
      return p;
    }, expect: { status: 1, result: "FAIL", tag: "[binding]" } },
  { name: "empty source folder: FAIL [binding]", setup: () => {
      const p = project({ archived: ["add-app-shell"] }); mkdirSync(join(p.dir, "app/empty"), { recursive: true });
      writeReport(p, [entry(p, { id: "s2-shell", slice: 2, requirements: ["NFR-16"], sources: ["app/empty"] })]);
      return p;
    }, expect: { status: 1, result: "FAIL", tag: "[binding]" } },
  { name: "source escaping the repo or equal to the root: FAIL [binding]", setup: () => {
      const p = project({ archived: ["add-app-shell"] });
      writeReport(p, [entry(p, { id: "s2-shell", slice: 2, requirements: ["NFR-16"], sources: ["."] })]);
      return p;
    }, expect: { status: 1, result: "FAIL", tag: "[binding]" } },
  { name: "screenshot path escaping docs/qa/vision with ../: FAIL [a35-location]", setup: () => {
      const p = project({ archived: ["add-app-shell"] });
      writeReport(p, [entry(p, { id: "s2-shell", slice: 2, requirements: ["NFR-16"], file: "docs/qa/vision/../../outside.png" })]);
      return p;
    }, expect: { status: 1, result: "FAIL", tag: "[a35-location]" } },
  { name: "screenshot that is a symlink: FAIL [a35-location]", setup: () => {
      const p = project({ archived: ["add-app-shell"] });
      const e = entry(p, { id: "s2-shell", slice: 2, requirements: ["NFR-16"], file: "docs/qa/real-target.png" });
      mkdirSync(join(p.dir, "docs/qa/vision"), { recursive: true });
      symlinkSync(join(p.dir, "docs/qa/real-target.png"), join(p.dir, "docs/qa/vision/s2-shell.png"));
      e.screenshot = "docs/qa/vision/s2-shell.png";
      writeReport(p, [e]);
      return p;
    }, expect: { status: 1, result: "FAIL", tag: "[a35-location]" } },
  { name: "screenshot path that is a directory: FAIL [screenshot-mismatch], no crash", setup: () => {
      const p = project({ archived: ["add-app-shell"] });
      const e = entry(p, { id: "s2-shell", slice: 2, requirements: ["NFR-16"] });
      mkdirSync(join(p.dir, "docs/qa/vision/dir.png"), { recursive: true });
      e.screenshot = "docs/qa/vision/dir.png";
      writeReport(p, [e]);
      return p;
    }, expect: { status: 1, result: "FAIL", tag: "[screenshot-mismatch]" } },
  { name: "judge saw a different image than the file (verdict.screenshotSha256): FAIL [screenshot-mismatch]", setup: () => {
      const p = project({ archived: ["add-app-shell"] });
      const e = entry(p, { id: "s2-shell", slice: 2, requirements: ["NFR-16"] });
      e.verdict.screenshotSha256 = sha("an-older-image");
      writeReport(p, [e]);
      return p;
    }, expect: { status: 1, result: "FAIL", tag: "[screenshot-mismatch]" } },
  { name: "blank schedule cell does not exempt a requirement: FAIL [unscheduled]", setup: () => project({ schedule: "| FR-4 |   | S4 |\n| FR-16 | 5 | S4 |\n| NFR-16 | 2, 5 | shell |" }), expect: { status: 1, result: "FAIL", tag: "[unscheduled]" } },
  { name: "requirement scheduled for a slice not in the plan: FAIL [unscheduled]", setup: () => project({ schedule: "| FR-4 | 9 | S4 |\n| FR-16 | 5 | S4 |\n| NFR-16 | 2, 5 | shell |" }), expect: { status: 1, result: "FAIL", tag: "[unscheduled]" } },
  { name: "duplicate schedule row: FAIL [unscheduled]", setup: () => project({ schedule: `${FULL_SCHEDULE}\n| FR-4 | 2 | S4 |` }), expect: { status: 1, result: "FAIL", tag: "[unscheduled]" } },
  { name: "archived add-* change not in the plan's slice table: FAIL [plan]", setup: () => project({ archived: ["add-practice-session-v2"] }), expect: { status: 1, result: "FAIL", tag: "[plan]" } },
  { name: "slice-table row elsewhere in the document is ignored (marked block only)", setup: () => {
      const p = project({ archived: ["add-app-shell"], planExtra: "\n| 9 | `add-app-shell` | x | y | z | w | v |\n" });
      writeReport(p, [entry(p, { id: "s2-shell", slice: 2, requirements: ["NFR-16"] })]);
      return p;
    }, expect: { status: 0, result: "PASS" } },
  { name: "stale entry with top-level met:true is still NOT-EARNED, never PASS [stale-implementation]", setup: () => {
      const p = project({ archived: ["add-app-shell"] });
      writeReport(p, [entry(p, { id: "s2-shell", slice: 2, requirements: ["NFR-16"] })], true);
      p.put("app/practice/page.tsx", "export default function Page() { return 'changed'; }\n");
      return p;
    }, expect: { status: 1, result: "NOT-EARNED", tag: "[stale-implementation]" } },
  { name: "real-data capture with top-level met:true: FAIL [consistency]", setup: () => {
      const p = project({ archived: ["add-app-shell"] });
      writeReport(p, [entry(p, { id: "s2-shell", slice: 2, requirements: ["NFR-16"], dataset: "generated" })], true);
      return p;
    }, expect: { status: 1, result: "FAIL", tag: "[consistency]" } },
  { name: "stray non-image file (pdf/svg) in docs/qa/vision/: FAIL [a35-unreferenced]", setup: () => {
      const p = project({ archived: ["add-app-shell"] });
      writeReport(p, [entry(p, { id: "s2-shell", slice: 2, requirements: ["NFR-16"] })]);
      p.put("docs/qa/vision/real.pdf", "%PDF"); p.put("docs/qa/vision/real.svg", "<svg/>");
      return p;
    }, expect: { status: 1, result: "FAIL", tag: "[a35-unreferenced]" } },
  { name: "README.md in docs/qa/vision/ is allowed", setup: () => {
      const p = project({ archived: ["add-app-shell"] });
      writeReport(p, [entry(p, { id: "s2-shell", slice: 2, requirements: ["NFR-16"] })]);
      p.put("docs/qa/vision/README.md", "evidence folder\n");
      return p;
    }, expect: { status: 0, result: "PASS" } },
  { name: "empty fixture folder: FAIL [a35-fixture]", setup: () => {
      const p = project({ archived: ["add-app-shell"] });
      rmSync(join(p.dir, "content/fixture"), { recursive: true, force: true }); mkdirSync(join(p.dir, "content/fixture"), { recursive: true });
      writeReport(p, [entry(p, { id: "s2-shell", slice: 2, requirements: ["NFR-16"] })]);
      return p;
    }, expect: { status: 1, result: "FAIL", tag: "[a35-fixture]" } },
  { name: "vision-verify row that does not parse (**MVP**): FAIL [declaration]", setup: () => project({ reqs: `${REQS}| FR-19 | **MVP** | Learning | Feedback. | verify: e2e, vision-verify |\n` }), expect: { status: 1, result: "FAIL", tag: "[declaration]" } },
  // ---- review-gate round 2 ----
  { name: "sources with no product path (package.json) : FAIL [binding]", setup: () => {
      const p = project({ archived: ["add-app-shell"] }); p.put("package.json", "{}\n");
      writeReport(p, [entry(p, { id: "s2-shell", slice: 2, requirements: ["NFR-16"], sources: ["package.json"] })]);
      return p;
    }, expect: { status: 1, result: "FAIL", tag: "[binding]" } },
  { name: "shared baseline (app/layout.tsx) changed, outside the declared sources: NOT-EARNED [stale-implementation]", setup: () => {
      const p = project({ archived: ["add-app-shell"] });
      writeReport(p, [entry(p, { id: "s2-shell", slice: 2, requirements: ["NFR-16"], sources: ["app/practice"] })]);
      p.put("app/layout.tsx", "export default function Layout() { return 'changed'; }\n");
      return p;
    }, expect: { status: 1, result: "NOT-EARNED", tag: "[stale-implementation]" } },
  { name: "source escaping upward (../x): FAIL [binding]", setup: () => {
      const p = project({ archived: ["add-app-shell"] });
      writeReport(p, [entry(p, { id: "s2-shell", slice: 2, requirements: ["NFR-16"], sources: ["app", "../x"] })]);
      return p;
    }, expect: { status: 1, result: "FAIL", tag: "[binding]" } },
  { name: "absolute source path: FAIL [binding]", setup: () => {
      const p = project({ archived: ["add-app-shell"] });
      writeReport(p, [entry(p, { id: "s2-shell", slice: 2, requirements: ["NFR-16"], sources: ["app", "/etc"] })]);
      return p;
    }, expect: { status: 1, result: "FAIL", tag: "[binding]" } },
  { name: "symlink inside a declared source: FAIL [binding]", setup: () => {
      const p = project({ archived: ["add-app-shell"] });
      const outside = mkdtempSync(join(tmpdir(), "check-vision-out-")); writeFileSync(join(outside, "x.tsx"), "x\n");
      symlinkSync(outside, join(p.dir, "app/linked"));
      writeReport(p, [entry(p, { id: "s2-shell", slice: 2, requirements: ["NFR-16"] })]);
      return p;
    }, expect: { status: 1, result: "FAIL", tag: "[binding]" } },
  { name: "capitalised tag \"Vision-Verify\": FAIL [declaration]", setup: () => project({ reqs: `${REQS}| FR-19 | MVP | Learning | Feedback. | verify: e2e, Vision-Verify |\n` }), expect: { status: 1, result: "FAIL", tag: "[declaration]" } },
  { name: "punctuated tag \"vision-verify.\": FAIL [declaration]", setup: () => project({ reqs: `${REQS}| FR-19 | MVP | Learning | Feedback. | verify: e2e, vision-verify. |\n` }), expect: { status: 1, result: "FAIL", tag: "[declaration]" } },
  { name: "annotated tag \"vision-verify (manual)\": FAIL [declaration]", setup: () => project({ reqs: `${REQS}| FR-19 | MVP | Learning | Feedback. | verify: vision-verify (manual) |\n` }), expect: { status: 1, result: "FAIL", tag: "[declaration]" } },
  { name: "bold id \"**FR-19**\" is still a declaration (owes a schedule row): FAIL [unscheduled]", setup: () => project({ reqs: `${REQS}| **FR-19** | MVP | Learning | Feedback. | verify: vision-verify |\n` }), expect: { status: 1, result: "FAIL", tag: "[unscheduled]" } },
  { name: "declared set differs from trace/acceptance-contracts.json: FAIL [declaration]", setup: () => {
      const p = project();
      p.put("trace/acceptance-contracts.json", JSON.stringify({ contracts: { "FR-4": [{ method: "vision-verify" }], "FR-16": [{ method: "vision-verify" }], "NFR-16": [{ method: "vision-verify" }], "FR-80": [{ method: "vision-verify" }] } }));
      return p;
    }, expect: { status: 1, result: "FAIL", tag: "[declaration]" } },
  { name: "README.md in a SUBFOLDER of docs/qa/vision/: FAIL [a35-unreferenced]", setup: () => {
      const p = project({ archived: ["add-app-shell"] });
      writeReport(p, [entry(p, { id: "s2-shell", slice: 2, requirements: ["NFR-16"] })]);
      p.put("docs/qa/vision/sub/README.md", "real question text\n");
      return p;
    }, expect: { status: 1, result: "FAIL", tag: "[a35-unreferenced]" } },
  { name: ".gitkeep holding bytes in docs/qa/vision/: FAIL [a35-unreferenced]", setup: () => {
      const p = project({ archived: ["add-app-shell"] });
      writeReport(p, [entry(p, { id: "s2-shell", slice: 2, requirements: ["NFR-16"] })]);
      p.put("docs/qa/vision/.gitkeep", "PNG-bytes");
      return p;
    }, expect: { status: 1, result: "FAIL", tag: "[a35-unreferenced]" } },
  { name: "evidence folder reached through a symlinked parent (docs/qa → outside): FAIL [a35-location]", setup: () => {
      const p = project({ archived: ["add-app-shell"] });
      const outside = mkdtempSync(join(tmpdir(), "check-vision-qa-"));
      symlinkSync(outside, join(p.dir, "docs/qa"));
      writeReport(p, [entry(p, { id: "s2-shell", slice: 2, requirements: ["NFR-16"] })]);
      return p;
    }, expect: { status: 1, result: "FAIL", tag: "[a35-location]" } },
  { name: "broken symlink in the archive: tagged FAIL with a Result line, no crash", setup: () => {
      const p = project({ archived: ["add-app-shell"] });
      symlinkSync(join(p.dir, "nowhere"), join(p.dir, "openspec/changes/archive/2026-12-02-add-broken"));
      return p;
    }, expect: { status: 1, result: "FAIL", tag: "[plan]" } },
  // ---- review-gate round 3 ----
  { name: "sources that omit the screen's route (lib/util.ts), route edited: NOT-EARNED [stale-implementation]", setup: () => {
      const p = project({ archived: ["add-app-shell"] }); p.put("lib/util.ts", "export const x = 1;\n");
      writeReport(p, [entry(p, { id: "s2-shell", slice: 2, requirements: ["NFR-16"], sources: ["lib/util.ts"] })]);
      p.put("app/practice/page.tsx", "export default function Page() { return 'changed'; }\n");
      return p;
    }, expect: { status: 1, result: "NOT-EARNED", tag: "[stale-implementation]" } },
  { name: "sources = app/layout.tsx only, route edited: NOT-EARNED [stale-implementation]", setup: () => {
      const p = project({ archived: ["add-app-shell"] });
      writeReport(p, [entry(p, { id: "s2-shell", slice: 2, requirements: ["NFR-16"], sources: ["app/layout.tsx"] })]);
      p.put("app/practice/page.tsx", "export default function Page() { return 'changed'; }\n");
      return p;
    }, expect: { status: 1, result: "NOT-EARNED", tag: "[stale-implementation]" } },
  { name: "symlink anywhere in product code (lib/klar → outside): FAIL [binding]", setup: () => {
      const p = project({ archived: ["add-app-shell"] });
      writeReport(p, [entry(p, { id: "s2-shell", slice: 2, requirements: ["NFR-16"] })]);
      const outside = mkdtempSync(join(tmpdir(), "check-vision-klar-")); writeFileSync(join(outside, "Button.tsx"), "x\n");
      mkdirSync(join(p.dir, "lib"), { recursive: true }); symlinkSync(outside, join(p.dir, "lib/klar"));
      return p;
    }, expect: { status: 1, result: "FAIL", tag: "[binding]" } },
  { name: "contracts file missing while vision-verify is declared: FAIL [declaration]", setup: () => project({ contracts: null }), expect: { status: 1, result: "FAIL", tag: "[declaration]" } },
  { name: "vision-verify row inside a blockquote: FAIL [declaration]", setup: () => project({ reqs: `${REQS}> | FR-19 | MVP | Learning | Feedback. | verify: vision-verify |\n` }), expect: { status: 1, result: "FAIL", tag: "[declaration]" } },
  // ---- review-gate round 4 ----
  { name: "public/ asset changed after the verdict: NOT-EARNED [stale-implementation]", setup: () => {
      const p = project({ archived: ["add-app-shell"] }); p.put("public/brand/logo.svg", "<svg/>");
      writeReport(p, [entry(p, { id: "s2-shell", slice: 2, requirements: ["NFR-16"] })]);
      p.put("public/brand/logo.svg", "<svg>changed</svg>");
      return p;
    }, expect: { status: 1, result: "NOT-EARNED", tag: "[stale-implementation]" } },
  { name: "next.config.ts changed after the verdict: NOT-EARNED [stale-implementation]", setup: () => {
      const p = project({ archived: ["add-app-shell"] }); p.put("next.config.ts", "export default {};\n");
      writeReport(p, [entry(p, { id: "s2-shell", slice: 2, requirements: ["NFR-16"] })]);
      p.put("next.config.ts", "export default { changed: true };\n");
      return p;
    }, expect: { status: 1, result: "NOT-EARNED", tag: "[stale-implementation]" } },
  { name: "G1 prose bullet (verbatim A-35 line) mentioning vision-verify next to FR-7 is not a declaration", setup: () => {
      const p = project({ reqs: `${REQS}${A35_LINE}\n` });
      return p;
    }, expect: { status: 1, result: "NOT-EARNED", tag: "[no-evidence-due]", tagLevel: "NOT-EARNED" } },
  // ---- PR #2 review ----
  { name: "package-lock.json changed after the verdict (dependency change): NOT-EARNED [stale-implementation]", setup: () => {
      const p = project({ archived: ["add-app-shell"] }); p.put("package.json", '{"name":"x"}\n'); p.put("package-lock.json", '{"lockfileVersion":3,"packages":{"node_modules/react":{"version":"19.0.0"}}}\n');
      writeReport(p, [entry(p, { id: "s2-shell", slice: 2, requirements: ["NFR-16"] })]);
      p.put("package-lock.json", '{"lockfileVersion":3,"packages":{"node_modules/react":{"version":"19.1.0"}}}\n');
      return p;
    }, expect: { status: 1, result: "NOT-EARNED", tag: "[stale-implementation]" } },
  { name: "package.json changed after the verdict: NOT-EARNED [stale-implementation]", setup: () => {
      const p = project({ archived: ["add-app-shell"] }); p.put("package.json", '{"name":"x","dependencies":{"react":"19.0.0"}}\n');
      writeReport(p, [entry(p, { id: "s2-shell", slice: 2, requirements: ["NFR-16"] })]);
      p.put("package.json", '{"name":"x","dependencies":{"react":"19.1.0"}}\n');
      return p;
    }, expect: { status: 1, result: "NOT-EARNED", tag: "[stale-implementation]" } },
  { name: "--json: shape, per-requirement status, exit code, nothing else on stdout", setup: () => {
      const p = project({ archived: ["add-app-shell"] });
      writeReport(p, [entry(p, { id: "s2-shell", slice: 2, requirements: ["NFR-16"] })]);
      return p;
    }, run: (dir) => {
      const r = spawnSync("node", ["scripts/check-vision.mjs", "--json"], { cwd: dir, encoding: "utf8" });
      let j = null;
      try { j = JSON.parse(r.stdout); } catch { /* not JSON */ }
      const ok = j && j.result === "PASS" && r.status === 0 && j.requirements["NFR-16"]?.status === "pass" && j.requirements["FR-4"]?.status === "not-due" && Array.isArray(j.failures) && Array.isArray(j.notEarned);
      return { status: ok ? 0 : 1, out: `${r.stdout}`, result: ok ? "PASS" : "FAIL" };
    }, expect: { status: 0, result: "PASS" } },
  { name: "--json: Future-phase vision-verify rows are reported with status future", setup: () => project({ reqs: `${REQS}| FR-99 | Future | X | Y. | verify: vision-verify |\n`, contracts: ["FR-4", "FR-16", "NFR-16", "FR-99"] }),
    run: (dir) => {
      const r = spawnSync("node", ["scripts/check-vision.mjs", "--json"], { cwd: dir, encoding: "utf8" });
      let j = null;
      try { j = JSON.parse(r.stdout); } catch { /* not JSON */ }
      const ok = j && j.requirements["FR-99"]?.status === "future";
      return { status: ok ? 0 : 1, out: r.stdout, result: ok ? "PASS" : "FAIL" };
    }, expect: { status: 0, result: "PASS" } },
  { name: "only slice 2 archived, its evidence present: PASS (slice 5 obligations not yet due)", setup: () => {
      const p = project({ archived: ["add-app-shell"] });
      writeReport(p, [entry(p, { id: "s2-shell", slice: 2, requirements: ["NFR-16"] })]);
      return p;
    }, expect: { status: 0, result: "PASS" } },
];

let failed = 0;
for (const c of cases) {
  let p;
  try {
    p = c.setup();
    const r = c.run ? c.run(p.dir) : run(p.dir);
    const tagLevel = c.expect.tagLevel ?? (c.expect.result === "NOT-EARNED" ? "NOT-EARNED" : "FAIL");
    const tagOk = !c.expect.tag || new RegExp(`^${tagLevel}\\s+${c.expect.tag.replace(/[[\]]/g, "\\$&")}`, "m").test(r.out);
    const ok = r.status === c.expect.status && r.result === c.expect.result && tagOk;
    if (!ok) failed += 1;
    console.log(`${ok ? "PASS" : "FAIL"}  ${c.name}`);
    if (!ok) console.log(`      expected exit ${c.expect.status} Result ${c.expect.result}${c.expect.tag ? ` ${c.expect.tag}` : ""}; got exit ${r.status} Result ${r.result}\n      ${r.out.trim().split("\n").slice(-3).join("\n      ")}`);
  } catch (e) {
    failed += 1;
    console.log(`FAIL  ${c.name}\n      setup error: ${e.message}`);
  } finally {
    if (p) rmSync(p.dir, { recursive: true, force: true });
  }
}
console.log(`\nScope: ${cases.length} scenario(s)`);
console.log(`Result: ${failed ? `FAIL, ${failed} scenario(s)` : "PASS"}`);
process.exit(failed ? 1 : 0);
