// The acceptance gate (check-acceptance-methods --mode=artifact, used by gate-status for G4/G6/G7) must judge
// vision-verify through the SAME live mechanism as check:vision (PD-6, PR #2 review):
//   - stale or missing due evidence is never accepted, whatever the report's top-level "met" says;
//   - evidence that is not due yet (slice not archived) does not block — visible, not a failure;
//   - a global check:vision failure (e.g. a stray capture) fails every vision-verify contract.
//   node tests/acceptance-vision.test.mjs
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, copyFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";

const repo = process.cwd();
const sha = (b) => createHash("sha256").update(b).digest("hex");
const REQS = `| ID | Phase | Area | Requirement | Verification |
|---|---|---|---|---|
| FR-4 | MVP | Content | Image questions show the image. | verify: vision-verify |
| NFR-16 | MVP | Compat | Layouts. | verify: vision-verify |
`;
const PLAN = `# Plan
<!-- slice-table:start -->
| # | Change name |
|---|---|
| 2 | \`add-app-shell\` |
| 5 | \`add-practice-session\` |
<!-- slice-table:end -->
<!-- vision-schedule:start -->
| Requirement | Due with slice(s) | Screens |
|---|---|---|
| FR-4 | 5 | S4 |
| NFR-16 | 2, 5 | shell |
<!-- vision-schedule:end -->
`;
function project({ archived = [], visionScript } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "acceptance-vision-"));
  const put = (rel, text) => {
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    writeFileSync(join(dir, rel), text);
  };
  mkdirSync(join(dir, "scripts"), { recursive: true });
  copyFileSync(join(repo, "scripts", "check-acceptance-methods.mjs"), join(dir, "scripts", "check-acceptance-methods.mjs"));
  if (visionScript === undefined) copyFileSync(join(repo, "scripts", "check-vision.mjs"), join(dir, "scripts", "check-vision.mjs"));
  else if (visionScript !== null) writeFileSync(join(dir, "scripts", "check-vision.mjs"), visionScript);
  put("package.json", JSON.stringify({ name: "fx", scripts: { "check:vision": "node scripts/check-vision.mjs" } }, null, 2));
  put("docs/requirements.md", REQS);
  put("docs/mvp-capability-plan.md", PLAN);
  put("app/page.tsx", "export default function P() { return null; }\n");
  put("content/fixture/q.json", '{"q":["Synthetische Frage G-1"]}\n');
  put("trace/acceptance-contracts.json", JSON.stringify({ contracts: { "FR-4": [{ method: "vision-verify" }], "NFR-16": [{ method: "vision-verify" }] } }));
  for (const n of archived) put(`openspec/changes/archive/2026-12-01-${n}/tasks.md`, "- [x] done\n");
  return { dir, put };
}
function digest(dir, args) {
  const r = spawnSync("node", ["scripts/check-vision.mjs", ...args], { cwd: dir, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`digest failed: ${r.stderr}`);
  return r.stdout.trim();
}
function report(p, entries) {
  const full = entries.map(({ id, slice, requirements }) => {
    const png = Buffer.from(`PNG-${id}`);
    p.put(`docs/qa/vision/${id}.png`, png);
    return {
      id, slice, screen: "S", requirements,
      screenshot: `docs/qa/vision/${id}.png`, screenshotSha256: sha(png),
      sources: ["app"], implementationDigest: digest(p.dir, ["--digest", "app"]),
      dataset: "synthetic-fixture", fixtureDigest: digest(p.dir, ["--fixture-digest"]),
      verdict: { met: true, readable: true, judge: "vision-judge", screenshotSha256: sha(png) },
    };
  });
  p.put("docs/qa/vision-report.json", JSON.stringify({ version: 1, met: true, entries: full }, null, 2));
}
function artifactMode(dir) {
  const r = spawnSync("node", ["scripts/check-acceptance-methods.mjs", "--mode=artifact"], { cwd: dir, encoding: "utf8" });
  const out = `${r.stdout}${r.stderr}`;
  const line = (id) => out.split("\n").filter((l) => l.includes(`[${id}]`) && /vision-verify/.test(l));
  return { status: r.status, out, line, result: (out.match(/^Result:\s*(\S+)/m) || [])[1] };
}
const failWith = (r, id, re) => r.line(id).some((l) => l.startsWith("FAIL") && re.test(l));
const contractStatus = (dir, id) => {
  try {
    const c = JSON.parse(readFileSync(join(dir, "trace/acceptance-contracts.json"), "utf8")).contracts[id] ?? [];
    return (c.find((x) => x.method === "vision-verify") ?? {}).status;
  } catch {
    return undefined;
  }
};
const cases = [
  { name: "due evidence, stale against the current code, report met:true: FR-4/NFR-16 FAIL [stale-implementation]", setup: () => {
      const p = project({ archived: ["add-app-shell", "add-practice-session"] });
      report(p, [{ id: "s2", slice: 2, requirements: ["NFR-16"] }, { id: "s5", slice: 5, requirements: ["FR-4", "NFR-16"] }]);
      p.put("app/page.tsx", "export default function P() { return 'changed'; }\n");
      return p;
    }, check: (r) => failWith(r, "FR-4", /stale-implementation/) && failWith(r, "NFR-16", /stale-implementation/) },
  { name: "check-vision missing: vision contracts FAIL (mechanism missing), never pass", setup: () => project({ archived: ["add-app-shell"], visionScript: null }), check: (r) => failWith(r, "NFR-16", /not found|missing/) },
  { name: "check-vision prints garbage: FAIL closed", setup: () => project({ archived: ["add-app-shell"], visionScript: "console.log('hello');\n" }), check: (r) => failWith(r, "NFR-16", /no JSON|not a valid/) },
  { name: "check-vision prints the literal null: FAIL closed, no crash", setup: () => project({ archived: ["add-app-shell"], visionScript: "console.log('null');\n" }), check: (r) => failWith(r, "NFR-16", /not a valid|no JSON/) && /^Result:/m.test(r.out) },
  { name: "check-vision JSON says PASS but exits non-zero: FAIL closed", setup: () => project({ archived: ["add-app-shell"], visionScript: "console.log(JSON.stringify({result:'PASS',failures:[],notEarned:[],requirements:{'NFR-16':{status:'pass',dueSlices:[2],scheduledSlices:[2]},'FR-4':{status:'not-due',dueSlices:[],scheduledSlices:[5]}}})); process.exit(1);\n" }), check: (r) => failWith(r, "NFR-16", /exit/) },
  { name: "requirement absent from the live JSON: FAIL", setup: () => project({ archived: ["add-app-shell"], visionScript: "console.log(JSON.stringify({result:'PASS',failures:[],notEarned:[],requirements:{'FR-4':{status:'not-due',dueSlices:[],scheduledSlices:[5]}}}));\n" }), check: (r) => failWith(r, "NFR-16", /does not know/) },
  { name: "live result NOT-EARNED (stale entry elsewhere) while a requirement reads pass: that requirement FAILS", setup: () => project({ archived: ["add-app-shell"], visionScript: "console.log(JSON.stringify({result:'NOT-EARNED',failures:[],notEarned:['[stale-implementation] entry s9: product code changed'],requirements:{'NFR-16':{status:'pass',dueSlices:[2],scheduledSlices:[2]},'FR-4':{status:'not-due',dueSlices:[],scheduledSlices:[5]}}})); process.exit(1);\n" }), check: (r) => failWith(r, "NFR-16", /NOT-EARNED|stale/) },
  { name: "evidence not due yet (no slice archived), no report: vision contracts do NOT fail (visible not-due)", setup: () => project(), check: (r) => !r.line("FR-4").some((l) => l.startsWith("FAIL")) && !r.line("NFR-16").some((l) => l.startsWith("FAIL")) && r.line("FR-4").some((l) => /not due/i.test(l)) },
  { name: "slice 2 archived: NFR-16 due and valid passes; FR-4 (slice 5) still not due and not failed", setup: () => {
      const p = project({ archived: ["add-app-shell"] });
      report(p, [{ id: "s2", slice: 2, requirements: ["NFR-16"] }]);
      return p;
    }, check: (r, p) => r.line("NFR-16").length === 0 && contractStatus(p.dir, "NFR-16") === "artifact-ok" && !r.line("FR-4").some((l) => l.startsWith("FAIL")) && r.line("FR-4").some((l) => /not due/i.test(l)) },
  { name: "slice 2 archived, due evidence missing: NFR-16 FAILS [missing-evidence]", setup: () => project({ archived: ["add-app-shell"] }), check: (r) => failWith(r, "NFR-16", /missing-evidence/) },
  { name: "global check:vision failure (stray capture): every vision contract FAILS", setup: () => {
      const p = project({ archived: ["add-app-shell"] });
      report(p, [{ id: "s2", slice: 2, requirements: ["NFR-16"] }]);
      p.put("docs/qa/vision/stray.png", "PNG-stray");
      return p;
    }, check: (r) => failWith(r, "FR-4", /a35-unreferenced/) && failWith(r, "NFR-16", /a35-unreferenced/) },
];
let failed = 0;
for (const c of cases) {
  let p;
  try {
    p = c.setup();
    const r = artifactMode(p.dir);
    const ok = c.check(r, p);
    if (!ok) failed += 1;
    console.log(`${ok ? "PASS" : "FAIL"}  ${c.name}`);
    if (!ok) console.log(`      lines: ${[...r.line("FR-4"), ...r.line("NFR-16")].join(" | ") || "(none)"} · Result ${r.result}`);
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
