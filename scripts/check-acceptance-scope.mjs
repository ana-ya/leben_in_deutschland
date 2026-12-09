// PD-16: bounded, opt-in acceptance evidence for the approved first slice.
// This module cannot replace the global/release audit. Its reviewed input is
// sealed here so changing a due slice or a claimed result requires review,
// not editing an untrusted schedule to make a gate green.
//
// PR #4 review (owner approval docs/qa/improvements/PD-16/owner-approval-pr4-review.md):
// every rejection is collected and listed in `problems` with the offending
// path/id/method/report — one rejection never masks another — and the full
// obligation map (all scenario parts, all method pairs) stays visible on any
// verdict. Due scope follows the approved schedule (`proposedDue`/`dueSlice`
// of an archived slice), never a diagnostic category.
import { createHash } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, statSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, join, relative, sep } from "node:path";
import { pathToFileURL } from "node:url";

const CHANGE = "add-content-foundation";
const MATRIX = "docs/qa/improvements/PD-16/validated-bindings.json";
const MATRIX_SHA256 = "c0ab867232eb1efcb51ba1defa04b9a63dfa46f68ba45dc0b47eea63a9faedb2";
const EXECUTION_TREE_SHA256 = "337e1a1f207757c686e913d0182a464aca722cf34ad3684dd110dad44aaec4d4";
const PERSISTENT_EVIDENCE_SHA256 = "0ac7488028c2818aaac682bce6543dad4cc63ae8ef0a95525deb34678e00e939";
const EXECUTION_PASSED = 568;
const EXECUTION_ROOTS = ["lib/content", "scripts/content", "content/schema", "content/fixture", ".githooks", ".gitignore", "scripts/hooks-pre-commit.mjs", "lib/app-shell", "app", "evals/cases/copy-tone.eval.ts", "evals/results/latest.json"];
// Playwright suites as the two configs define them: playwright.setup.config.ts
// runs only /setup\.spec\.ts/ into test-results-setup/; playwright.config.ts
// ignores exactly those files and writes test-results/.
const SETUP_SPEC = /setup\.spec\.ts$/;
const BROWSER_SUITES = {
  main: { report: "test-results/.last-run.json" },
  setup: { report: "test-results-setup/.last-run.json" },
};
const OUTPUT = `trace/acceptance-${CHANGE}.json`;
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");

class EvidenceError extends Error {
  constructor(message, verdict = "FAIL") { super(message); this.verdict = verdict; }
}
const need = (condition, message, verdict) => { if (!condition) throw new EvidenceError(message, verdict); };
const same = (left, right) => JSON.stringify(left) === JSON.stringify(right);
const pairKey = (row) => `${row.id}|${row.method}`;
const treeLine = (path, digest) => `${path}\0${digest}\n`;

function executionTreeDigest(root) {
  const paths = [];
  const walk = (path) => {
    const absolute = join(root, path);
    if (!existsSync(absolute)) return;
    const stat = statSync(absolute);
    if (stat.isDirectory()) {
      for (const entry of readdirSync(absolute).sort()) walk(`${path}/${entry}`);
      return;
    }
    paths.push(treeLine(path, sha(readFileSync(absolute))));
  };
  for (const path of EXECUTION_ROOTS) walk(path);
  return sha(Buffer.from(paths.sort().join("")));
}

function parseSelection(argv, mode, configuredAge) {
  const values = new Map();
  let incremental = false;
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    const [name, ...tail] = token.split("=");
    if (name === "--incremental") {
      need(!tail.length, "--incremental does not take a value");
      need(!incremental, "Duplicate scoped argument: --incremental");
      incremental = true;
      continue;
    }
    need(["--mode", "--change", "--max-age-hours"].includes(name), `Unsupported scoped argument: ${name}`);
    need(!values.has(name), `Duplicate scoped argument: ${name}`);
    const value = tail.length ? tail.join("=") : argv[++i];
    need(typeof value === "string" && value.length > 0 && !value.startsWith("--"), `Missing value for ${name}`);
    values.set(name, value);
  }
  need(mode === "artifact" && values.get("--mode") === "artifact", "Selected scope supports artifact mode only");
  need(values.get("--change") === CHANGE, `Only ${CHANGE} has a reviewed scoped matrix`);
  const age = Number(values.get("--max-age-hours") ?? configuredAge);
  need(Number.isFinite(age) && age > 0 && age <= 168 && age <= configuredAge, "Scoped freshness must be positive and cannot loosen the configured 168-hour maximum");
  return { age, incremental };
}

export function auditContentSlice(context) {
  const { root, argv, mode, contracts, specFiles, tokens, productCode, resolveMechanism, checkArtifact, liveVision, failures } = context;
  let selection;
  try { selection = parseSelection(argv, mode, context.maxAgeHours); }
  catch (error) { console.error(`FAIL [scope-cli] ${error.message}`); console.log("Result: FAIL"); return 2; }
  const { age, incremental } = selection;

  // Incremental CI consumes this same reviewed matrix after the selected slice
  // is archived. Only the reviewed change path is remapped; hashes, scenario
  // bindings and evidence checks remain identical. Full/release audits remain
  // the authoritative union gate for all archived obligations.
  const reviewedArchiveNames = new Set();
  const reviewedPathMap = new Map();
  let reviewedArchives = [];
  const resolveReviewedPath = (path) => {
    if (!incremental || existsSync(join(root, path))) return path;
    if (reviewedPathMap.has(path)) return reviewedPathMap.get(path);
    const prefix = `openspec/changes/${CHANGE}/`;
    if (path.startsWith(prefix)) {
      const suffix = path.slice(prefix.length);
      const archive = reviewedArchives.find((candidate) => candidate.change === CHANGE);
      const candidate = archive ? `openspec/changes/archive/${archive.name}/${suffix}` : null;
      if (candidate && existsSync(join(root, candidate))) return candidate;
    }
    return path;
  };

  const rootReal = realpathSync(root);
  const now = Date.now();
  const findings = [];
  const limits = [];
  let rejections = 0;
  let checkedParts = 0;
  const record = (error, label) => {
    rejections += 1;
    const verdict = error instanceof EvidenceError ? error.verdict : "FAIL";
    const message = error instanceof EvidenceError ? error.message : `Scoped evidence could not be validated (${label})`;
    if (!findings.some((f) => f.message === message)) findings.push({ verdict, message });
  };
  // Each independent check runs in its own attempt: a rejection is recorded
  // and the audit continues, so no rejection masks another.
  const attempt = (label, fn) => { try { fn(); return true; } catch (error) { record(error, label); return false; } };
  const report = (message, verdict = "FAIL") => record(new EvidenceError(message, verdict));

  let matrix = null;
  const parts = [];
  let pairs = [];
  const partProblems = new Set();
  const pairProblems = new Set();
  const outputContracts = {};

  function file(path) {
    need(typeof path === "string" && path.length && !isAbsolute(path) && !path.includes("\\") && !path.split("/").some((p) => p === ".." || p === "."), "Evidence path must be a repository-relative file");
    try {
      const actual = realpathSync(join(root, resolveReviewedPath(path)));
      const rel = relative(rootReal, actual);
      need(rel !== ".." && !rel.startsWith(`..${sep}`) && !isAbsolute(rel), `Evidence escapes the repository: ${path}`);
      need(statSync(actual).isFile(), `Evidence is not a file: ${path}`);
      return actual;
    } catch (error) {
      if (error instanceof EvidenceError) throw error;
      throw new EvidenceError(`Evidence missing or unreadable: ${path}`, "NOT-EARNED");
    }
  }
  const bytes = (path) => readFileSync(file(path));
  const text = (path) => bytes(path).toString("utf8");
  function pinned(path, digest) {
    need(typeof digest === "string" && /^[a-f0-9]{64}$/.test(digest), `Missing source identity for ${path}`);
    need(sha(bytes(path)) === digest, `Reviewed identity changed: ${path}`);
  }
  function fresh(path) {
    const delta = now - statSync(file(path)).mtimeMs;
    need(delta <= age * 3_600_000 && delta >= -300_000, `Evidence stale or future-dated: ${path}`, "NOT-EARNED");
  }
  function timestamp(value, label) {
    const time = Date.parse(value);
    need(Number.isFinite(time) && now - time <= age * 3_600_000 && time - now <= 300_000, `Recorded execution stale or invalid: ${label}`, "NOT-EARNED");
  }
  function parse(path) {
    try { return JSON.parse(text(path)); }
    catch (error) { if (error instanceof EvidenceError) throw error; throw new EvidenceError(`Invalid JSON evidence: ${path}`); }
  }
  function inventory(dir) {
    if (!existsSync(join(root, dir))) return [];
    return readdirSync(join(root, dir), { withFileTypes: true }).flatMap((e) => {
      need(!e.isSymbolicLink(), `Unreviewed source symlink: ${dir}/${e.name}`);
      const path = `${dir}/${e.name}`;
      return e.isDirectory() ? inventory(path) : path.endsWith("/spec.md") ? [path] : [];
    }).sort();
  }

  // ---------- executed-HEAD binding (4846092747) ----------
  // A recorded result is evidence only for the bytes it executed. When Git
  // history is available the declared HEAD's bytes are compared with the
  // recorded hashes and with the current execution roots; rebinding a hash or
  // the tree seal without re-execution is rejected.
  let gitState;
  const gitAvailable = () => {
    if (gitState === undefined) {
      try {
        const top = execFileSync("git", ["rev-parse", "--show-toplevel"], { cwd: root, stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
        gitState = realpathSync(top) === rootReal;
      } catch { gitState = false; }
      if (!gitState) limits.push("No Git history in this checkout: declared executed HEAD bytes were not verified (recorded hashes and the sealed execution tree still apply).");
    }
    return gitState;
  };
  const git = (args, input) => {
    const r = spawnSync("git", args, { cwd: root, input, maxBuffer: 512 * 1024 * 1024 });
    return r.status === 0 ? r.stdout : null;
  };
  const headTrees = new Map();
  function headTreeDigest(head) {
    if (headTrees.has(head)) return headTrees.get(head);
    const listing = git(["ls-tree", "-r", "-z", head, "--", ...EXECUTION_ROOTS]);
    if (listing === null) return null;
    const entries = listing.toString("utf8").split("\0").filter(Boolean).map((line) => {
      const [meta, path] = line.split("\t");
      const [, type, oid] = meta.split(" ");
      return { type, oid, path };
    }).filter((e) => e.type === "blob");
    const out = entries.length ? git(["cat-file", "--batch"], `${entries.map((e) => e.oid).join("\n")}\n`) : Buffer.alloc(0);
    if (out === null) return null;
    const lines = [];
    let offset = 0;
    for (const entry of entries) {
      const eol = out.indexOf(10, offset);
      const size = Number(out.subarray(offset, eol).toString("utf8").split(" ")[2]);
      if (!Number.isInteger(size)) return null;
      lines.push(treeLine(entry.path, sha(out.subarray(eol + 1, eol + 1 + size))));
      offset = eol + 1 + size + 1;
    }
    const digest = sha(Buffer.from(lines.sort().join("")));
    headTrees.set(head, digest);
    return digest;
  }
  function verifyExecutedHead(head, label, hashes = {}) {
    need(typeof head === "string" && /^[a-f0-9]{40}$/.test(head), `Recorded execution source HEAD is missing or not a full commit id: ${label}`);
    if (!gitAvailable()) return;
    need(git(["cat-file", "-e", `${head}^{commit}`]) !== null, `Declared executed HEAD ${head} is not in the available history (${label}); its bytes cannot be verified`, "NOT-EARNED");
    for (const [path, digest] of Object.entries(hashes)) {
      attempt(`head ${path}`, () => {
        const atHead = git(["cat-file", "blob", `${head}:${path}`]);
        need(atHead !== null && sha(atHead) === digest, `Recorded source hash for ${path} is not the bytes at the declared executed HEAD ${head.slice(0, 12)} (${label}); a hash-only rebind is not execution evidence — re-run required`, "NOT-EARNED");
      });
    }
    const atHead = headTreeDigest(head);
    need(atHead !== null && atHead === executionTreeDigest(root), `Execution roots differ from the declared executed HEAD ${head.slice(0, 12)} (${label}): current implementation, fixture or guard bytes were never executed — re-run required`, "NOT-EARNED");
  }

  // ---------- execution binding (4846092708, 4846653738) ----------
  let pkgScripts = {};
  try { pkgScripts = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).scripts ?? {}; } catch { pkgScripts = {}; }
  const commandBody = (command) => {
    const script = typeof command === "string" ? command.match(/^\s*npm run ([\w:.-]+)\s*$/)?.[1] : null;
    return script ? pkgScripts[script] ?? "" : command ?? "";
  };
  const runnerOf = (command) => {
    const body = commandBody(command);
    if (/\bplaywright\b/.test(body) || /run-tests\.mjs\s+e2e\b/.test(body)) return { runner: "playwright", suite: /playwright\.setup\.config/.test(body) ? "setup" : "main" };
    if (/\bvitest\b/.test(body) || /run-tests\.mjs\s+(?:unit|integration)\b/.test(body)) return { runner: "vitest" };
    return { runner: null };
  };
  function resolveExecution(ref) {
    need(typeof ref === "string" && /^(?:execution\.command|executions\.[A-Za-z0-9]+)$/.test(ref), `Assertion execution reference is not a reviewed execution: ${String(ref)}`);
    const value = ref.split(".").reduce((node, key) => (node == null ? undefined : node[key]), matrix);
    const execution = typeof value === "string" ? { command: value } : value;
    need(execution && typeof execution.command === "string" && execution.command.length > 0, `Assertion execution reference has no command: ${ref}`);
    return execution;
  }
  const browserReports = new Map();
  function checkBrowserReport(path, command) {
    if (browserReports.has(path)) return browserReports.get(path);
    const ok = attempt(`browser report ${path}`, () => {
      need(existsSync(join(root, path)), `Browser report missing: ${path} — run ${command} first`, "NOT-EARNED");
      fresh(path);
      let data;
      try { data = JSON.parse(readFileSync(join(root, path), "utf8")); } catch { throw new EvidenceError(`Browser report ${path} is not valid JSON`); }
      need(data?.status === "passed" && Array.isArray(data.failedTests ?? []) && (data.failedTests ?? []).length === 0, `Browser report ${path} records a failed run (status ${JSON.stringify(data?.status)})`);
    });
    browserReports.set(path, ok);
    return ok;
  }
  function checkEvidenceBinding(part, evidence) {
    const execution = resolveExecution(evidence.execution);
    const { runner, suite } = runnerOf(execution.command);
    if (/^e2e\//.test(evidence.file ?? "")) {
      const expected = SETUP_SPEC.test(evidence.file) ? "setup" : "main";
      need(runner === "playwright", `Browser assertion ${evidence.file} is bound to a command that cannot run Playwright: ${execution.command} (${part.key})`);
      need(suite === expected, `Browser assertion ${evidence.file} is bound to the ${suite} Playwright suite; its config runs it in the ${expected} suite (${part.key})`);
      need(evidence.report === BROWSER_SUITES[expected].report && execution.report === evidence.report, `Browser assertion ${evidence.file} must bind ${BROWSER_SUITES[expected].report}, not ${evidence.report} (${part.key})`);
      need(checkBrowserReport(evidence.report, execution.command), `Browser assertion ${evidence.file} has no passing ${evidence.report} (${part.key})`, "NOT-EARNED");
    } else {
      need(runner === "vitest" && evidence.execution === "execution.command", `Unit assertion ${evidence.file} is bound to a command that cannot run Vitest: ${execution.command} (${part.key})`);
      fresh(evidence.report);
    }
  }

  function checkManual(part) {
    need(Array.isArray(part.manualEvidence) && part.manualEvidence.length === 3, `Missing reviewed local execution for ${part.key}`, "NOT-EARNED");
    for (const evidence of part.manualEvidence) attempt(`manual ${evidence.path}`, () => { pinned(evidence.path, evidence.sha256); fresh(evidence.path); });
    const path = part.manualEvidence.find((e) => e.path.endsWith(".json"))?.path;
    need(path, "Manual command manifest is missing", "NOT-EARNED");
    const record = parse(path);
    attempt(`manual heads ${path}`, () => {
      for (const evidence of part.manualEvidence.filter((e) => e.path !== path)) {
        const declared = [...text(evidence.path).matchAll(/HEAD[^0-9a-f]{0,6}([0-9a-f]{7,40})/g)].map((m) => m[1]);
        need(declared.length > 0 && declared.every((h) => typeof record.head === "string" && record.head.startsWith(h)), `Manual execution transcripts disagree on the executed HEAD: ${evidence.path} declares ${declared.join(", ") || "none"}, ${path} declares ${record.head}`);
      }
    });
    attempt(`manual head ${path}`, () => verifyExecutedHead(record.head, path, record.sourceHashes ?? {}));
    attempt(`manual time ${path}`, () => timestamp(record.generatedAt, path));
    for (const [source, digest] of Object.entries(record.sourceHashes ?? {})) attempt(`manual source ${source}`, () => pinned(source, digest));
    need(Object.keys(record.sourceHashes ?? {}).length === 14, "Incomplete manual execution source identities");
    const setup = record.readme;
    need(setup?.initialGeneratedAbsent === true && setup.initialLocalAbsent === true && setup.lockUnchanged === true && setup.hooksPath === ".githooks", "Clean README setup prerequisites are not evidenced", "NOT-EARNED");
    need(same(setup.orderedCommands?.map((c) => c.args), [["npm", "install"], ["npm", "run", "content:ingest"], ["npm", "run", "content:check"]]) && setup.orderedCommands.every((c) => c.exit === 0), "README commands were not executed successfully in order", "NOT-EARNED");
    need(setup.questions === 460 && setup.automaticAnswers + setup.handAnswers === 460 && setup.images === 100 && setup.structuralTopicChecks === 25 && setup.mismatches === 0 && setup.wordForWordQuestions === 460 && setup.wordForWordOptions === 1840, "README data proof is incomplete", "NOT-EARNED");
    const fixture = record.fixture;
    need(fixture?.sourcesAbsentBeforeAndAfter === true && fixture.generatedAbsentBeforeAndAfter === true && fixture.localAbsentBeforeAndAfter === true && fixture.lockUnchanged === true && fixture.dependencyInstallExit === 0, "Source-free fixture preconditions are not evidenced", "NOT-EARNED");
    need(fixture.unitTestsPassed > 0 && fixture.checks?.length === 3 && fixture.checks.every((c) => c.exit === 0), "Fixture command evidence is missing or failing", "NOT-EARNED");
    const ci = record.ciAsAuthoredLocalReproduction;
    need(ci?.sourcesGeneratedLocalAbsentBeforeAndAfter === true && ci.environment?.CONTENT_DIR === "unset" && ci.environment.CONTENT_LOCAL === "unset" && ci.passedTests > 0, "As-authored source-free CI command conditions are missing", "NOT-EARNED");
    need(same(ci.checks?.map((c) => c.args), [["npm", "run", "lint"], ["npm", "run", "test:coverage"]]) && ci.checks.every((c) => c.exit === 0 && c.sourcesGeneratedLocalAbsent === true), "As-authored CI command evidence is failing", "NOT-EARNED");
  }

  attempt("global", () => need(!failures.length, "Global acceptance configuration has failures"));
  attempt("product", () => need(productCode, "Selected slice has no product evidence", "NOT-EARNED"));
  attempt("matrix", () => pinned(MATRIX, MATRIX_SHA256));
  attempt("tree", () => need(executionTreeDigest(root) === EXECUTION_TREE_SHA256, "Implementation, fixture or guard source tree differs from the reviewed execution", "NOT-EARNED"));
  attempt("matrix-parse", () => { matrix = parse(MATRIX); need(matrix && typeof matrix === "object" && Array.isArray(matrix.scenarios), `Invalid JSON evidence: ${MATRIX}`); });

  if (matrix) {
    attempt("matrix-shape", () => need(matrix.schemaVersion === 1 && matrix.selectedChange === CHANGE && matrix.blockingIssues?.length === 0, "Reviewed applicability matrix has unresolved issues"));
    reviewedArchives = Array.isArray(matrix.sourceResolution?.archivedChanges) ? matrix.sourceResolution.archivedChanges : [];
    attempt("archives", () => need(!incremental || reviewedArchives.length > 0, "Incremental scope has no reviewed archived-slice union"));
    const archivedSlices = new Set();
    for (const archive of reviewedArchives) {
      attempt(`archive ${archive?.name}`, () => {
        need(typeof archive?.name === "string" && /^\d{4}-\d{2}-\d{2}-add-[a-z0-9-]+$/.test(archive.name), "Reviewed archive union contains an invalid archive name");
        need(!reviewedArchiveNames.has(archive.name), `Reviewed archive union duplicates ${archive.name}`);
        reviewedArchiveNames.add(archive.name);
        need(Number.isInteger(archive.slice) && archive.slice >= 1 && archive.slice <= 8 && !archivedSlices.has(archive.slice), `Reviewed archive union has an invalid or duplicate slice owner for ${archive.name}`);
        archivedSlices.add(archive.slice);
        need(Array.isArray(archive.specs) && archive.specs.length > 0, `Reviewed archive union has no specs for ${archive.name}`);
        for (const spec of archive.specs) {
          need(typeof spec?.activePath === "string" && typeof spec?.archivedPath === "string" && /^[a-f0-9]{64}$/.test(spec.sha256), `Reviewed archive union has an invalid source mapping for ${archive.name}`);
          need(!reviewedPathMap.has(spec.activePath), `Reviewed archive union maps ${spec.activePath} more than once`);
          if (incremental) {
            reviewedPathMap.set(spec.activePath, spec.archivedPath);
            attempt(`archived spec ${spec.archivedPath}`, () => pinned(spec.archivedPath, spec.sha256));
          }
        }
        // 4846092941: the reviewed mapping must equal the archive's actual
        // filesystem spec inventory; an added spec never escapes validation.
        if (incremental) {
          const actual = inventory(`openspec/changes/archive/${archive.name}/specs`);
          const mapped = archive.specs.map((spec) => spec.archivedPath).sort();
          for (const path of actual.filter((p) => !mapped.includes(p))) report(`Archive spec inventory changed: unreviewed spec ${path} in reviewed archive ${archive.name}`);
          for (const path of mapped.filter((p) => !actual.includes(p))) report(`Archive spec inventory changed: reviewed spec ${path} is missing from archive ${archive.name}`, "NOT-EARNED");
        }
      });
    }
    // Approved schedule: incremental scope owes every part/pair whose due
    // slice is an archived slice (4846092720, 4846092966); the first-slice
    // opt-in owes slice 1.
    const isDue = (slice) => (incremental ? archivedSlices.has(slice) : slice === 1);

    for (const [path, digest] of Object.entries(matrix.inputs ?? {})) {
      if (!incremental && path.startsWith("openspec/changes/add-app-shell/")) continue;
      attempt(`input ${path}`, () => pinned(path, digest));
    }
    attempt("baseline", () => {
      const baseline = matrix.sourceResolution?.baselineSources;
      need(baseline && same(Object.keys(baseline).sort(), inventory("openspec/specs")) && same([...specFiles].sort(), Object.keys(baseline).sort()), "Baseline source inventory changed");
      for (const [path, digest] of Object.entries(baseline)) attempt(`baseline ${path}`, () => pinned(path, digest));
    });
    const activeSources = Object.keys(matrix.inputs ?? {}).filter((path) => path.startsWith(`openspec/changes/${CHANGE}/specs/`)).sort();
    attempt("active-specs", () => {
      const mappedSelectedSources = reviewedArchives
        .filter((archive) => archive?.change === CHANGE)
        .flatMap((archive) => archive.specs.map((spec) => spec.activePath))
        .sort();
      if (incremental) need(same(activeSources, mappedSelectedSources), "Reviewed selected-change specification inventory changed");
      else need(same(activeSources, inventory(`openspec/changes/${CHANGE}/specs`)), "Active specification inventory changed");
    });
    // First-slice support has no reviewed archive matrix. Never omit an old
    // duty or infer dependency-only scope: any archive requires reconciliation.
    attempt("archive-dirs", () => {
      const archive = join(root, "openspec/changes/archive");
      const archiveEntries = existsSync(archive) ? readdirSync(archive, { withFileTypes: true }) : [];
      if (!incremental) {
        need(archiveEntries.every((entry) => entry.name === ".gitkeep" && entry.isFile() && statSync(join(archive, entry.name)).size === 0), "Archived obligations exist without a complete reviewed union; scoped audit refuses to omit them");
        need(existsSync(join(root, "openspec/changes", CHANGE)), "Selected active change is missing");
      } else {
        const archivedDirs = archiveEntries.filter((candidate) => candidate.isDirectory()).map((entry) => entry.name);
        const unmapped = archivedDirs.filter((name) => !reviewedArchiveNames.has(name));
        need(same([...reviewedArchiveNames].sort(), archivedDirs.sort()), `Incremental scope has an archived change without a reviewed PD-16 applicability union; refusing to omit its obligations${unmapped.length ? `: ${unmapped.join(", ")}` : ""}`);
      }
    });

    pairs = Array.isArray(matrix.pairs) ? matrix.pairs : [];
    attempt("pairs", () => {
      need(pairs.length === 215 && new Set(pairs.map(pairKey)).size === pairs.length, "Incomplete or duplicate method bindings");
      const declared = [...contracts].flatMap(([id, c]) => [...c.methods].map((method) => `${id}|${method}`)).sort();
      need(same(declared, pairs.map(pairKey).sort()), "Discovered acceptance declarations differ from the reviewed pairs");
    });

    const scenarioSources = [...new Set([...activeSources, ...(incremental ? reviewedArchives.flatMap((archive) => (archive?.specs ?? []).map((spec) => spec.activePath)) : [])])].sort();
    const scenarios = new Map();
    for (const source of scenarioSources) {
      attempt(`scenario source ${source}`, () => {
        const sourceText = text(source);
        for (const requirement of sourceText.matchAll(/^### Requirement: (.+)\n([\s\S]*?)(?=^### Requirement: |$(?![\s\S]))/gm)) {
          const covers = requirement[2].match(/^Covers: (.+)$/m)?.[1].split(",").map((id) => id.trim());
          for (const scenario of requirement[2].matchAll(/^#### Scenario: (.+)\n([\s\S]*?)(?=^#### Scenario: |$(?![\s\S]))/gm)) {
            const key = `${source}::${requirement[1]}::${scenario[1]}`;
            need(!scenarios.has(key), `Duplicate normative scenario: ${key}`);
            scenarios.set(key, { digest: sha(scenario[0]), covers });
          }
        }
      });
    }
    const reviewedScenarioRows = incremental ? matrix.scenarios : matrix.scenarios.filter((scenario) => activeSources.includes(scenario?.source));
    attempt("scenario-count", () => need(reviewedScenarioRows.length === scenarios.size, "Incomplete reviewed scenario inventory"));
    const seenScenarios = new Set();
    const seenParts = new Set();
    for (const scenario of reviewedScenarioRows) {
      const key = `${scenario?.source}::${scenario?.requirement}::${scenario?.scenario}`;
      attempt(`scenario ${key}`, () => {
        const actual = scenarios.get(key);
        need(actual && !seenScenarios.has(key) && actual.digest === scenario.sourceSha256 && same(actual.covers, scenario.covers), `Scenario binding is unknown, duplicate or stale: ${key}`);
        seenScenarios.add(key);
        need(Array.isArray(scenario.parts) && scenario.parts.length > 0, `Scenario parts missing: ${key}`);
      });
      for (const [index, part] of (Array.isArray(scenario?.parts) ? scenario.parts : []).entries()) {
        attempt(`part ${part?.key}`, () => {
          need(part.key === `${key}::${index + 1}` && !seenParts.has(part.key) && part.method === "local-verifiable", `Invalid scenario-part binding: ${key}`);
          need(part.proposedDue === "Future" || (Number.isInteger(part.proposedDue) && part.proposedDue >= 1 && part.proposedDue <= 8), `Unknown due owner: ${part.key}`);
        });
        seenParts.add(part?.key);
        parts.push({ ...part, dueCurrent: isDue(part?.proposedDue) });
      }
    }
    const dueParts = parts.filter((p) => p.dueCurrent);
    attempt("current-scope", () => {
      need(dueParts.length > 0, "Reviewed current scenario scope changed or is empty");
      if (incremental) {
        const reviewed = matrix.sourceResolution?.currentPartKeys;
        need(Array.isArray(reviewed) && new Set(reviewed).size === reviewed.length, "Reviewed current scenario scope is missing its explicit union");
        const derived = dueParts.map((p) => p.key);
        const omitted = derived.filter((key) => !reviewed.includes(key));
        const extra = reviewed.filter((key) => !derived.includes(key));
        need(!omitted.length && !extra.length, `Reviewed current scenario union differs from the approved archived-slice schedule: ${[...omitted.map((k) => `omits ${k}`), ...extra.map((k) => `adds ${k}`)].join("; ")}`);
      }
    });
    attempt("execution", () => {
      need(matrix.execution?.exitCode === 0 && matrix.execution.failed === 0 && matrix.execution.passed === EXECUTION_PASSED, "Recorded assertion execution did not pass", "NOT-EARNED");
      attempt("execution-time", () => timestamp(matrix.execution.startedAt, "current assertion run"));
      fresh(matrix.execution.persistentEvidence);
      need(sha(bytes(matrix.execution.persistentEvidence)) === PERSISTENT_EVIDENCE_SHA256, "Persistent execution report differs from the reviewed evidence", "NOT-EARNED");
      need(text(matrix.execution.persistentEvidence).includes(matrix.execution.command), "Persistent assertion execution report is missing its command", "NOT-EARNED");
      need(runnerOf(matrix.execution.command).runner === "vitest", `Recorded assertion execution is not a Vitest run: ${matrix.execution.command}`);
      const unitFiles = Object.fromEntries(dueParts.flatMap((p) => (p.executionEvidence ?? []).filter((e) => e.execution === "execution.command").map((e) => [e.file, e.fileSha256])));
      verifyExecutedHead(matrix.execution.head, "assertion execution", unitFiles);
    });
    for (const part of dueParts) {
      const before = rejections;
      attempt(`due part ${part.key}`, () => {
        need(["ASSERTION_EVIDENCE_BOUND", "MANUAL_EXECUTION_EVIDENCE_BOUND"].includes(part.status), `Current scenario evidence unresolved: ${part.key}`, "NOT-EARNED");
        need(Array.isArray(part.executionEvidence) && part.executionEvidence.length > 0, `Missing exact assertions: ${part.key}`, "NOT-EARNED");
        for (const evidence of part.executionEvidence) {
          attempt(`evidence ${part.key} ${evidence?.file}`, () => {
            pinned(evidence.file, evidence.fileSha256);
            need(evidence.observedResult === "passed" && typeof evidence.testName === "string" && evidence.testName.length > 0, `Unexecuted or failing assertion: ${part.key}`, "NOT-EARNED");
            // Vitest expands test.each titles at execution: their literal expanded
            // text need not occur in source. The sealed run binds the exact full
            // name/locator to the byte-identical source file, including its table.
            need(typeof evidence.assertionLocator === "string" && evidence.assertionLocator.length > 0 && evidence.testName.includes(evidence.assertionLocator), `Exact assertion name binding is invalid: ${evidence.file}`);
            checkEvidenceBinding(part, evidence);
          });
        }
        if (part.status === "MANUAL_EXECUTION_EVIDENCE_BOUND") checkManual(part);
      });
      if (rejections === before) checkedParts += 1;
      else partProblems.add(part.key);
    }

    const duePairs = pairs.filter((p) => isDue(p?.dueSlice));
    attempt("due-pairs", () => need(duePairs.length === (incremental ? matrix.summary?.currentRequiredPairs : 16), `Current method scope differs from the reviewed method union (${duePairs.length} due by the approved schedule)`));
    for (const pair of pairs) {
      const due = isDue(pair?.dueSlice);
      const before = rejections;
      attempt(`pair ${pair?.id}|${pair?.method}`, () => {
        need(pair.phase === contracts.get(pair.id)?.phase, `Phase binding changed: ${pair.id}`);
        if (incremental || due) {
          for (const key of pair.scenarioKeys ?? []) need(seenParts.has(key), `Method references an unknown scenario part: ${pair.id}`);
        }
        if (due) {
          need(resolveMechanism(tokens[pair.method]).mechanism, `Current method has no executable mechanism: ${pair.id} ${pair.method}`);
          need((pair.scenarioKeys ?? []).some((key) => parts.some((p) => p.key === key && p.dueCurrent)), `Due obligation ${pair.id} ${pair.method} (approved dueSlice ${pair.dueSlice}) lacks scenario proof; not earned until it is measured or an approved amendment moves it`, "NOT-EARNED");
        }
        // A due non-local method needs a present, fresh, passing artifact
        // (4846092953). Missing later evidence is visible not-due; supplied
        // failure evidence still vetoes, regardless of waivers or a
        // successful sibling artifact.
        if (pair.method !== "local-verifiable") {
          const artifact = checkArtifact(pair.id, pair.method, tokens[pair.method]);
          need(artifact.status !== "failing-artifact", `Supplied ${pair.method} evidence fails: ${artifact.msg}`);
          if (due) need(artifact.status === "artifact-ok", `Due ${pair.method} evidence for ${pair.id} is ${artifact.status}: ${artifact.msg}`, "NOT-EARNED");
        }
      });
      if (rejections !== before) pairProblems.add(pairKey(pair));
      (outputContracts[pair?.id] ??= []).push({ method: pair?.method, mechanism: resolveMechanism(tokens[pair?.method] ?? {}).mechanism, artifact: due ? MATRIX : null, status: due ? (pairProblems.has(pairKey(pair)) ? "not-earned" : "due") : "not-due", scope: due ? "current-archived-slice-parts" : pair?.category, dueSlice: pair?.dueSlice ?? null, laterObligationsRetained: true });
    }
    if (pairs.some((p) => p?.method === "vision-verify")) {
      attempt("vision", () => {
        const vision = liveVision();
        need(!vision.error && !vision.failures?.length, `Live vision binding failed: ${vision.error ?? vision.failures?.[0]}`);
        need(!(vision.notEarned ?? []).some((message) => !message.startsWith("[no-evidence-due]")), "Supplied live vision evidence is stale or unearned", "NOT-EARNED");
      });
    }
  }

  const verdict = findings.some((f) => f.verdict === "FAIL") ? "FAIL" : findings.length ? "NOT-EARNED" : "PASS";
  const partStatus = (p) => (!p.dueCurrent ? "not-due" : partProblems.has(p.key) ? "not-earned" : verdict === "PASS" ? "artifact-ok" : "unconfirmed");
  for (const list of Object.values(outputContracts)) for (const entry of list) if (entry.status === "due") entry.status = verdict === "PASS" ? "artifact-ok" : "unconfirmed";
  const scenarioParts = parts.map((p) => ({ key: p.key, dueSlice: p.proposedDue, dueCurrent: p.dueCurrent, status: partStatus(p) }));
  const currentParts = parts.filter((p) => p.dueCurrent).length;
  const problems = findings.map((f) => f.message);
  const result = { generatedBy: "scripts/check-acceptance-methods.mjs", mode: "artifact", selectedChange: CHANGE, result: verdict, matrixSha256: MATRIX_SHA256, contracts: outputContracts, scenarioParts, summary: { currentParts, checkedCurrentParts: checkedParts, laterParts: parts.length - currentParts }, problems, findings, limits: ["Current archived-slice parts only; later obligations remain required.", "Global/default/existence/release evidence and consumers are unchanged.", "No archive, merge or full-MVP approval.", ...limits] };
  mkdirSync(join(root, dirname(OUTPUT)), { recursive: true });
  writeFileSync(join(root, OUTPUT), `${JSON.stringify(result, null, 2)}\n`);
  for (const finding of findings) console.error(`${finding.verdict} [slice-evidence] ${finding.message}`);
  for (const limit of limits) console.log(`NOTE [slice-evidence] ${limit}`);
  console.log(`Scope: ${currentParts} current scenario part(s); ${parts.length - currentParts} later part(s), ${pairs.length} declared method pair(s)`);
  console.log(`Wrote ${OUTPUT} (separate from global/release evidence)`);
  console.log(`Result: ${verdict}`);
  return verdict === "PASS" ? 0 : 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.error("Use check-acceptance-methods.mjs --mode=artifact --change add-content-foundation; this helper does not provide a standalone gate.");
  process.exitCode = 2;
}
