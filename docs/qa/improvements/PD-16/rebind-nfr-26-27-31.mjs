// PD-16 reviewed rebind: earn NFR-26, NFR-27 and NFR-31 in slice 2
// (owner approval docs/qa/improvements/PD-16/owner-approval-nfr-26-27-31.md).
//
// Adds the six scenario parts of the three slice 2 requirements appended to the
// archived add-app-shell delta, binds each to exact assertions of ONE fresh
// Vitest execution, points the four due pairs at them, re-pins the changed spec
// sources and refreshes every execution-bound assertion from that run. Fails
// closed on any assertion that is not "passed" in the raw report or whose file
// bytes differ from the executed HEAD. Prints the values the checker seals.
//
// Usage (after running the execution command at a clean, committed HEAD):
//   node docs/qa/improvements/PD-16/rebind-nfr-26-27-31.mjs --raw <vitest.json> \
//     --head <sha> --started <iso> --evidence docs/qa/phase-4/pd16-nfr-26-27-31-execution.md
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";

const MATRIX = "docs/qa/improvements/PD-16/validated-bindings.json";
const ACTIVE = "openspec/changes/add-app-shell/specs/app-shell/spec.md";
const ARCHIVED = "openspec/changes/archive/2026-12-03-add-app-shell/specs/app-shell/spec.md";
const BASELINE = "openspec/specs/app-shell/spec.md";
const COMMAND = "CONTENT_LOCAL=1 npx vitest run lib/content tests/content lib/app-shell --reporter=json --outputFile=node_modules/.cache/pd16-rerun-vitest.json";
const EXECUTION_ROOTS = ["lib/content", "scripts/content", "content/schema", "content/fixture", ".githooks", ".gitignore", "scripts/hooks-pre-commit.mjs", "lib/app-shell", "app", "evals/cases/copy-tone.eval.ts", "evals/results/latest.json"];

const arg = (name) => {
  const index = process.argv.indexOf(`--${name}`);
  if (index < 0 || !process.argv[index + 1]) throw new Error(`missing --${name}`);
  return process.argv[index + 1];
};
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const git = (args) => execFileSync("git", args, { maxBuffer: 64 * 1024 * 1024 });

const rawPath = arg("raw");
const head = arg("head");
const startedAt = arg("started");
const evidencePath = arg("evidence");
if (!/^[a-f0-9]{40}$/.test(head)) throw new Error("--head must be a full commit id");
if (!existsSync(evidencePath)) throw new Error(`write ${evidencePath} first`);

const rawBytes = readFileSync(rawPath);
const raw = JSON.parse(rawBytes);
const results = new Map();
for (const file of raw.testResults) {
  const rel = file.name.slice(file.name.indexOf("/lib/") >= 0 ? file.name.indexOf("/lib/") + 1 : file.name.indexOf("/tests/") + 1);
  for (const assertion of file.assertionResults) results.set(`${rel}\0${assertion.fullName}`, assertion.status);
}
if (raw.numFailedTests !== 0 || !raw.success) throw new Error("the execution did not pass");

// Bytes at the executed HEAD must equal the working tree (no hash-only rebind).
const atHead = (path) => sha(git(["cat-file", "blob", `${head}:${path}`]));
const current = (path) => sha(readFileSync(path));
const pinnedAtHead = (path) => {
  const digest = current(path);
  if (atHead(path) !== digest) throw new Error(`${path} differs from ${head}`);
  return digest;
};

const matrix = JSON.parse(readFileSync(MATRIX, "utf8"));

// 1. Re-pin the changed spec sources.
const archivedDigest = current(ARCHIVED);
for (const archive of matrix.sourceResolution.archivedChanges) {
  for (const spec of archive.specs) if (spec.archivedPath === ARCHIVED) spec.sha256 = archivedDigest;
}
if (!(ACTIVE in matrix.inputs)) throw new Error("active input missing");
matrix.inputs[ACTIVE] = archivedDigest;
if (!(BASELINE in matrix.sourceResolution.baselineSources)) throw new Error("baseline input missing");
matrix.sourceResolution.baselineSources[BASELINE] = current(BASELINE);

// 2. Scenario rows for the three new requirements, parsed exactly as the checker does.
const BINDINGS = {
  "Slice 2 UI copy follows the Klar voice": {
    "No emoji": ["lib/app-shell/copy-voice.test.ts", ["scans every value of all three catalogues", "No emoji: 0 Extended_Pictographic matches", "No emoji: the detector flags a planted emoji"]],
    "Digits, not number words": ["lib/app-shell/copy-voice.test.ts", ["scans every value of all three catalogues", "Digits, not number words: 0 number words before a count noun", "Digits, not number words: the detector flags planted phrases in all three languages"]],
    "Rubric review of tone": ["lib/app-shell/copy-tone-eval.test.ts", ["Rubric review of tone: cases for de, en and ru exist", "Rubric review of tone: each case renders every UI string of its language", "Rubric review of tone: every case is graded, passing, on the current copy", "Rubric review of tone: the ratchet guards copy-tone and exits 0"]],
  },
  "Slice 2 UI catalogues keep official names": {
    "Listed terms survive in English and Russian strings": ["lib/app-shell/official-names.test.ts", ["Listed terms survive in English and Russian strings", "Listed terms: the check flags a translated counterpart"]],
    "No translated forms in English and Russian strings": ["lib/app-shell/official-names.test.ts", ["No translated forms in English and Russian strings", "No translated forms: the check flags planted translations"]],
  },
  "Slice 2 styles use logical properties": {
    "No physical inline-direction properties": ["lib/app-shell/logical-properties.test.ts", ["scans the app's own styles and class names", "No physical inline-direction properties", "the scan flags planted physical classes, declarations and inline styles"]],
  },
};

const text = readFileSync(ARCHIVED, "utf8");
const newRows = [];
for (const requirement of text.matchAll(/^### Requirement: (.+)\n([\s\S]*?)(?=^### Requirement: |$(?![\s\S]))/gm)) {
  const bindings = BINDINGS[requirement[1]];
  if (!bindings) continue;
  const covers = requirement[2].match(/^Covers: (.+)$/m)?.[1].split(",").map((id) => id.trim());
  for (const scenario of requirement[2].matchAll(/^#### Scenario: (.+)\n([\s\S]*?)(?=^#### Scenario: |$(?![\s\S]))/gm)) {
    const [file, titles] = bindings[scenario[1]] ?? [];
    if (!file) throw new Error(`no binding for scenario ${scenario[1]}`);
    const key = `${ACTIVE}::${requirement[1]}::${scenario[1]}`;
    const line = text.slice(0, requirement.index + requirement[0].indexOf(scenario[0])).split("\n").length;
    const executionEvidence = titles.map((title) => {
      const matches = [...results].filter(([id]) => id.startsWith(`${file}\0`) && id.endsWith(` ${title}`));
      if (matches.length !== 1) throw new Error(`expected exactly one executed assertion for ${file} :: ${title}, found ${matches.length}`);
      const [[id, status]] = matches;
      if (status !== "passed") throw new Error(`${id} is ${status}`);
      return { file, fileSha256: pinnedAtHead(file), testName: id.split("\0")[1], observedResult: status, assertionLocator: title, execution: "execution.command", report: evidencePath };
    });
    newRows.push({
      source: ACTIVE, requirement: requirement[1], scenario: scenario[1], line, sourceSha256: sha(scenario[0]), covers,
      parts: [{
        key: `${key}::1`, part: "whole scenario", method: "local-verifiable", proposedDue: 2, status: "ASSERTION_EVIDENCE_BOUND",
        evidenceBinding: "Exact executed assertions mapped, including a planted-violation control that proves the check can fail; source and execution hashes pinned. Not a whole-requirement PASS.",
        origin: ["ARCHIVED_SLICE_2_DELTA", "OWNER_APPROVED_EARN_IN_SLICE_2_2026-12-09"],
        scopeStatus: "DUE_CURRENT_ARCHIVED_SLICE_2", bindingValidation: "VALIDATED_AGAINST_PLAN_AND_ARCHIVED_DELTA", executionEvidence,
      }],
    });
  }
}
if (newRows.length !== 6) throw new Error(`expected 6 new scenarios, parsed ${newRows.length}`);
const existing = new Set(matrix.scenarios.map((s) => `${s.source}::${s.requirement}::${s.scenario}`));
for (const row of newRows) if (existing.has(`${row.source}::${row.requirement}::${row.scenario}`)) throw new Error("already bound; rebind is not idempotent");
matrix.scenarios.push(...newRows);
const keyOf = (scenario) => newRows.find((row) => row.scenario === scenario).parts[0].key;

// 2b. Appending requirements gave the previously last scenario a trailing blank
// line. Restamp only a whitespace-only difference; any text change fails closed.
for (const requirement of text.matchAll(/^### Requirement: (.+)\n([\s\S]*?)(?=^### Requirement: |$(?![\s\S]))/gm)) {
  for (const scenario of requirement[2].matchAll(/^#### Scenario: (.+)\n([\s\S]*?)(?=^#### Scenario: |$(?![\s\S]))/gm)) {
    const row = matrix.scenarios.find((s) => s.source === ACTIVE && s.requirement === requirement[1] && s.scenario === scenario[1]);
    if (!row || row.sourceSha256 === sha(scenario[0])) continue;
    if (sha(scenario[0].replace(/\n+$/, "\n")) !== row.sourceSha256) throw new Error(`scenario text changed: ${scenario[1]}`);
    row.sourceSha256 = sha(scenario[0]);
    row.sourceRestamp = "Trailing blank line only: the scenario stopped being last in the file when the slice 2 NFR requirements were appended (2026-12-09); text unchanged.";
  }
}

// 3. Point the four due pairs at their scenario parts.
const PAIRS = {
  "NFR-26|local-verifiable": ["No emoji", "Digits, not number words"],
  "NFR-26|eval": ["Rubric review of tone"],
  "NFR-27|local-verifiable": ["Listed terms survive in English and Russian strings", "No translated forms in English and Russian strings"],
  "NFR-31|local-verifiable": ["No physical inline-direction properties"],
};
for (const [pairKey, scenarios] of Object.entries(PAIRS)) {
  const pair = matrix.pairs.find((p) => `${p.id}|${p.method}` === pairKey);
  if (!pair || pair.scopeStatus !== "DUE_CURRENT_NOT_EARNED" || pair.dueSlice !== 2) throw new Error(`unexpected pair state ${pairKey}`);
  pair.scenarioKeys = scenarios.map(keyOf);
  pair.scopeStatus = "DUE_CURRENT_EVIDENCE_BOUND";
  pair.scenarioBinding = "Bound to the slice 2 scenario parts of the archived add-app-shell delta (owner approval 2026-12-09).";
}

// 4. Refresh every execution-bound assertion of a due part from the new run.
const archivedSlices = new Set(matrix.sourceResolution.archivedChanges.map((a) => a.slice));
let refreshed = 0;
for (const scenario of matrix.scenarios) {
  for (const part of scenario.parts) {
    if (!archivedSlices.has(part.proposedDue)) continue;
    for (const evidence of part.executionEvidence ?? []) {
      if (evidence.execution !== "execution.command") continue;
      const status = results.get(`${evidence.file}\0${evidence.testName}`);
      if (status !== "passed") throw new Error(`${evidence.file} :: ${evidence.testName} is ${status ?? "absent"} in the new run`);
      evidence.fileSha256 = pinnedAtHead(evidence.file);
      evidence.observedResult = status;
      evidence.report = evidencePath;
      refreshed += 1;
    }
  }
}

// 4b. Re-pin the re-executed clean-checkout record (pd16-current-evidence.*).
// Its own JSON head must be the executed HEAD; the checker verifies the rest.
let manualPins = 0;
for (const scenario of matrix.scenarios) {
  for (const part of scenario.parts) {
    for (const evidence of part.manualEvidence ?? []) {
      if (!evidence.path.startsWith("docs/qa/phase-4/pd16-current-evidence.")) continue;
      if (evidence.path.endsWith(".json") && JSON.parse(readFileSync(evidence.path, "utf8")).head !== head) throw new Error(`${evidence.path} was not executed at ${head}`);
      evidence.sha256 = current(evidence.path);
      manualPins += 1;
    }
  }
}

// 5. Current scope and summary.
matrix.sourceResolution.currentPartKeys.push(...newRows.map((row) => row.parts[0].key));
const s = matrix.summary;
s.activeScenarios += 6;
s.parts += 6;
s.currentParts += 6;
s.duePartCounts["2"] += 6;
s.duePartStatuses.ASSERTION_EVIDENCE_BOUND += 6;
s.currentNotEarnedPairs = matrix.pairs.filter((p) => p.scopeStatus === "DUE_CURRENT_NOT_EARNED").map((p) => `${p.id}|${p.method}`);

// 6. Execution record.
const previous = matrix.execution;
matrix.execution = {
  command: COMMAND, head, startedAt, exitCode: 0,
  passed: raw.numPassedTests, failed: raw.numFailedTests, pending: raw.numPendingTests,
  rawReportSha256: sha(rawBytes), persistentEvidence: evidencePath,
  priorCommittedRun: previous.priorCommittedRun,
  supersedes: { head: previous.head, startedAt: previous.startedAt, passed: previous.passed, persistentEvidence: previous.persistentEvidence, reason: "lib/app-shell gained the NFR-26/27/31 tests and the English setup copy changed; that run is not evidence for the current bytes.", earlier: previous.supersedes },
  note: previous.note,
};

writeFileSync(MATRIX, `${JSON.stringify(matrix, null, 2)}\n`);

// Values the checker seals.
const tree = [];
const walk = (path) => {
  if (!existsSync(path)) return;
  if (statSync(path).isDirectory()) { for (const entry of readdirSync(path).sort()) walk(`${path}/${entry}`); return; }
  tree.push(`${path}\0${sha(readFileSync(path))}\n`);
};
for (const root of EXECUTION_ROOTS) walk(root);
console.log(JSON.stringify({
  refreshedAssertions: refreshed, manualPins, newScenarios: newRows.length, passed: raw.numPassedTests,
  MATRIX_SHA256: current(MATRIX), EXECUTION_TREE_SHA256: sha(Buffer.from(tree.sort().join(""))), PERSISTENT_EVIDENCE_SHA256: current(evidencePath),
}, null, 2));

