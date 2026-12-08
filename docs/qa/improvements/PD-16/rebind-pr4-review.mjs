// PD-16 — reviewed-binding update for the PR #4 review findings (step 2).
// Owner approval: docs/qa/improvements/PD-16/owner-approval-pr4-review.md.
//
// Deterministic edit of validated-bindings.json from RE-EXECUTED evidence; it
// never rebinds a hash to bytes that were not executed. Every new or moved
// assertion binding is checked against the executed results passed in:
//
//   node docs/qa/improvements/PD-16/rebind-pr4-review.mjs \
//     --head <executed commit> --vitest-report <vitest json> --vitest-started <ISO> \
//     --e2e-log <main playwright list log> --e2e-setup-log <setup playwright list log>
//
// The Vitest JSON and the Playwright logs are private run output (not
// committed); their identities are recorded in the persistent execution
// report docs/qa/phase-4/pd16-pr4-execution.md. Run it after
// docs/qa/phase-4/pd16-current-evidence.{json,md,txt} are rewritten: their
// hashes are bound here.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

const MATRIX = "docs/qa/improvements/PD-16/validated-bindings.json";
const PERSISTENT = "docs/qa/phase-4/pd16-pr4-execution.md";
const MANUAL = ["docs/qa/phase-4/pd16-current-evidence.md", "docs/qa/phase-4/pd16-current-evidence.json", "docs/qa/phase-4/pd16-current-evidence.txt"];
const COMMAND = "CONTENT_LOCAL=1 npx vitest run lib/content tests/content lib/app-shell --reporter=json --outputFile=node_modules/.cache/pd16-rerun-vitest.json";
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const arg = (name) => { const i = process.argv.indexOf(name); if (i < 0 || !process.argv[i + 1]) throw Error(`missing ${name}`); return process.argv[i + 1]; };
const assert = (ok, message) => { if (!ok) throw Error(message); };

const head = arg("--head");
assert(/^[a-f0-9]{40}$/.test(head), "--head must be a full commit id");
const vitestRaw = readFileSync(arg("--vitest-report"));
const vitest = JSON.parse(vitestRaw);
const started = arg("--vitest-started");
const e2eLog = readFileSync(arg("--e2e-log"), "utf8");
const setupLog = readFileSync(arg("--e2e-setup-log"), "utf8");
assert(vitest.success === true && vitest.numFailedTests === 0, "Vitest run did not pass");

const cwd = process.cwd();
const unitResults = new Map();
for (const file of vitest.testResults) {
  const rel = file.name.startsWith(`${cwd}/`) ? file.name.slice(cwd.length + 1) : file.name;
  for (const a of file.assertionResults) unitResults.set(`${rel}::${a.fullName}`, a.status);
}
// Playwright list reporter: a passed test prints "✓ <n> [project] › <file>:<line>:<col> › <title path>".
const browserPassed = (log, file, title) => ["chromium", "webkit"].every((project) =>
  log.split("\n").some((line) => /✓/.test(line) && line.includes(`[${project}]`) && line.includes(file.replace(/^e2e\//, "")) && line.includes(title)));
assert(!/\b\d+ failed\b/.test(e2eLog) && /\b\d+ passed\b/.test(e2eLog), "main Playwright log is not a passing run");
assert(!/\b\d+ failed\b/.test(setupLog) && /\b\d+ passed\b/.test(setupLog), "setup Playwright log is not a passing run");

const matrix = JSON.parse(readFileSync(MATRIX, "utf8"));
const fileSha = (path) => sha(readFileSync(path));
const unit = (file, describe, title) => {
  const testName = `${describe} ${title}`;
  assert(unitResults.get(`${file}::${testName}`) === "passed", `unit assertion not passed in the re-execution: ${file} :: ${testName}`);
  return { file, fileSha256: fileSha(file), testName, observedResult: "passed", assertionLocator: title, execution: "execution.command", report: PERSISTENT };
};
const browser = (file, title) => {
  const setup = /setup\.spec\.ts$/.test(file);
  assert(browserPassed(setup ? setupLog : e2eLog, file, title), `browser assertion not passed in both projects: ${file} :: ${title}`);
  return { file, fileSha256: fileSha(file), testName: title, observedResult: "passed", assertionLocator: title, execution: setup ? "executions.e2eSetup" : "executions.e2e", report: setup ? "test-results-setup/.last-run.json" : "test-results/.last-run.json" };
};

// 4846092708 + 4846653738: named Playwright executions, one per suite.
matrix.executions = {
  e2e: { command: "npm run test:e2e", runner: "playwright", config: "playwright.config.ts", report: "test-results/.last-run.json", note: "Main Playwright suite (testIgnore setup specs) against the synthetic fixture build (webServer CONTENT_DIR=content/fixture). The report is produced by the run under audit and must be fresh and passed." },
  e2eSetup: { command: "npm run test:e2e:setup", runner: "playwright", config: "playwright.setup.config.ts", report: "test-results-setup/.last-run.json", note: "S0 Playwright suite (testMatch setup specs) against a build with absent content; separate outputDir. The report is produced by the run under audit and must be fresh and passed." },
};

// Re-executed Vitest assertion run (supersedes the 2026-12-02 run whose bytes changed afterwards).
const previous = matrix.execution;
matrix.execution = {
  command: COMMAND,
  head,
  startedAt: started,
  exitCode: 0,
  passed: vitest.numPassedTests,
  failed: vitest.numFailedTests,
  pending: vitest.numPendingTests,
  rawReportSha256: sha(vitestRaw),
  persistentEvidence: PERSISTENT,
  priorCommittedRun: previous.priorCommittedRun,
  supersedes: { command: previous.command, startedAt: previous.startedAt, passed: previous.passed, persistentEvidence: previous.persistentEvidence, reason: "Execution roots changed after that run (.gitignore in 1574a5a, lib/content/ingest/messages.test.ts in e1b4ddc); its result is not evidence for the current bytes." },
  note: "Exact assertion results are extracted from the fresh Vitest JSON of this re-execution. The inactive-placeholder skip is not acceptance evidence.",
};

const SHELL_SETUP = "openspec/changes/add-app-shell/specs/content-ingestion/spec.md::Slice 2 switches safely between complete and incomplete content::Missing content shows setup instructions::1";
const S0_UNIT = [
  ["lib/app-shell/content-state.test.ts", "content state boundary", "shows setup for missing and incomplete datasets"],
  ["lib/app-shell/render.test.tsx", "app-shell render contracts", "renders the localized setup and shell boundaries"],
];
const inherited = {
  "S0 incomplete rendering (FR-86)": {
    binding: "Inherited slice-1 part due with archived slice 2. Composition of executed assertions: the scenario's part 1 (slice 1) proves the loader returns 'incomplete' for this rejection; screenForContent maps every non-ok result, including 'incomplete', to S0 (app/page.tsx renders SetupScreen for kind 'setup'); the S0 screen renders. Unit-level rendering, not a per-rejection browser run.",
    evidence: () => S0_UNIT.map(([f, d, t]) => unit(f, d, t)),
  },
  "S0 complete/incomplete switch; does not satisfy full S1 heading": {
    binding: "Inherited slice-1 part due with archived slice 2: executed browser switch in both directions (absent content shows S0; content added after the build shows S1/S2 on reload; the valid fixture shows the shell). The real-S1 endpoint stays the separate slice-4 part.",
    evidence: () => [
      browser("e2e/setup.spec.ts", "shows the safe setup screen when generated content is missing"),
      browser("e2e/page-recovery.setup.spec.ts", "4846092665: after content is added to a built app, Neu laden shows S1/S2 instead of S0"),
      browser("e2e/app-shell.spec.ts", "renders the four destinations and responsive navigation"),
    ],
  },
  "build and e2e CONTENT_DIR fixture wiring (CF-07)": {
    binding: "Inherited slice-1 part due with archived slice 2 (CF-07): the main Playwright suite builds and serves the app through playwright.config.ts webServer with CONTENT_DIR=content/fixture and its shell assertions pass; re-executed source-free (no PDFs, no content/generated, no content/local) in a clean checkout, see docs/qa/phase-4/pd16-current-evidence.json fixtureBattery.",
    evidence: () => [browser("e2e/app-shell.spec.ts", "renders the four destinations and responsive navigation")],
  },
};

const bound = [];
for (const scenario of matrix.scenarios) {
  for (const part of scenario.parts) {
    if (part.proposedDue !== 2) continue;
    if (part.status === "ASSERTION_EVIDENCE_BOUND" && part.origin.includes("ARCHIVED_SLICE_2_DELTA")) {
      part.executionEvidence = part.executionEvidence.map((e) => browser(e.file, e.testName));
      part.evidenceBinding = "Exact executed slice-2 browser assertion mapped to the archived delta scenario; bound to the Playwright suite that runs it and to that suite's report.";
      if (part.key === SHELL_SETUP) assert(part.executionEvidence.every((e) => e.report === "test-results-setup/.last-run.json"), "setup scenario must bind the setup report");
      continue;
    }
    const plan = inherited[part.part];
    assert(plan && part.status === "PROPOSED_BINDING_ONLY", `unexpected inherited part ${part.key}`);
    part.status = "ASSERTION_EVIDENCE_BOUND";
    part.scopeStatus = "DUE_CURRENT_INHERITED_ARCHIVED_SLICE_2";
    part.bindingValidation = "BOUND_PR4_REVIEW_AWAITING_INDEPENDENT_REVIEW";
    part.evidenceBinding = plan.binding;
    part.origin = [...new Set([...part.origin, "INHERITED_DUE_ARCHIVED_SLICE_2"])];
    part.executionEvidence = plan.evidence();
    bound.push(part.key);
  }
}
assert(bound.length === 7, `expected 7 inherited parts, bound ${bound.length}`);

// Manual evidence: bind the RE-EXECUTED transcripts.
const manualHashes = Object.fromEntries(MANUAL.map((p) => [p, fileSha(p)]));
const record = JSON.parse(readFileSync("docs/qa/phase-4/pd16-current-evidence.json", "utf8"));
assert(record.head === head, "manual record must declare the same executed HEAD");
for (const scenario of matrix.scenarios) for (const part of scenario.parts) {
  for (const e of part.manualEvidence ?? []) if (manualHashes[e.path]) e.sha256 = manualHashes[e.path];
}
for (const issue of matrix.resolvedIssues) for (const e of issue.evidence ?? []) if (manualHashes[e.path]) e.sha256 = manualHashes[e.path];

// 4846092720: explicit union = every part owed by an archived slice.
const archived = new Set(matrix.sourceResolution.archivedChanges.map((a) => a.slice));
const allParts = matrix.scenarios.flatMap((s) => s.parts);
matrix.sourceResolution.currentPartKeys = allParts.filter((p) => archived.has(p.proposedDue)).map((p) => p.key);

// 4846092966: approved schedule wins. dueSlice-2 pairs the old union labelled
// later_slices are current obligations; they stay NOT-EARNED (no scenario proof).
const UNEARNED = {
  "NFR-7": "Approved plan: slice 2 owns the NFR-7 baseline. No practice interaction exists to measure; NOT-EARNED until measured or an owner-approved amendment moves it (docs/qa/phase-4/nfr7-schedule-amendment-proposal.md, pending).",
  "NFR-26": "Approved plan: cross-cutting slice-2 baseline (Klar voice). No scenario-bound evidence; NOT-EARNED.",
  "NFR-27": "Approved plan: cross-cutting slice-2 baseline (official names). No scenario-bound evidence; NOT-EARNED.",
  "NFR-31": "Approved plan: cross-cutting slice-2 baseline (logical properties). No scenario-bound evidence; NOT-EARNED.",
};
for (const pair of matrix.pairs) {
  if (pair.dueSlice !== 2 || pair.category === "slice2_required") continue;
  assert(UNEARNED[pair.id], `unexpected dueSlice-2 pair outside the slice-2 union: ${pair.id} ${pair.method}`);
  pair.category = "slice2_required";
  pair.scopeStatus = "DUE_CURRENT_NOT_EARNED";
  pair.currentObligation = UNEARNED[pair.id];
}
const categories = {};
for (const pair of matrix.pairs) categories[pair.category] = (categories[pair.category] ?? 0) + 1;
const dueParts = allParts.filter((p) => archived.has(p.proposedDue));
const statuses = {};
for (const p of dueParts) statuses[p.status] = (statuses[p.status] ?? 0) + 1;
matrix.summary.pairCategories = categories;
matrix.summary.currentRequiredPairs = matrix.pairs.filter((p) => archived.has(p.dueSlice)).length;
matrix.summary.currentParts = dueParts.length;
matrix.summary.duePartStatuses = statuses;
matrix.summary.currentNotEarnedPairs = matrix.pairs.filter((p) => p.scopeStatus === "DUE_CURRENT_NOT_EARNED").map((p) => `${p.id}|${p.method}`);

matrix.resolvedIssues = matrix.resolvedIssues.filter((i) => i.id !== "PD16-PR4-REVIEW");
matrix.resolvedIssues.push({
  id: "PD16-PR4-REVIEW",
  kind: "review-findings",
  status: "BOUND_AWAITING_INDEPENDENT_REVIEW",
  reviewedAt: new Date().toISOString(),
  approval: "docs/qa/improvements/PD-16/owner-approval-pr4-review.md",
  note: "Browser assertions bound to named Playwright executions and their own suite reports; setup scenario binds test-results-setup/.last-run.json; 7 inherited proposedDue-2 parts selected and bound to re-executed assertions; dueSlice-2 pairs NFR-7, NFR-26, NFR-27, NFR-31 are current obligations and stay NOT-EARNED; assertion and manual evidence re-executed at the declared HEAD.",
  executedHead: head,
});

writeFileSync(MATRIX, `${JSON.stringify(matrix, null, 2)}\n`);
console.log(JSON.stringify({ matrixSha256: fileSha(MATRIX), persistentSha256: fileSha(PERSISTENT), executionPassed: matrix.execution.passed, currentParts: dueParts.length, currentRequiredPairs: matrix.summary.currentRequiredPairs, bound }, null, 2));
