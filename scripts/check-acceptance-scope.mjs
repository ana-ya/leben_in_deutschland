// PD-16: bounded, opt-in acceptance evidence for the approved first slice.
// This module cannot replace the global/release audit. Its reviewed input is
// sealed here so changing a due slice or a claimed result requires review,
// not editing an untrusted schedule to make a gate green.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, statSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, join, relative, sep } from "node:path";
import { pathToFileURL } from "node:url";

const CHANGE = "add-content-foundation";
const MATRIX = "docs/qa/improvements/PD-16/validated-bindings.json";
const MATRIX_SHA256 = "77e94e5086a594f8c814da41f6837be3f982fe85ef0ed0cd9d61bae69c14e8dc";
const EXECUTION_TREE_SHA256 = "790c9cca59a31ed0b1d217a47ae5e026b39d6e7d2613ea1f01799f267e407a8f";
const PERSISTENT_EVIDENCE_SHA256 = "69254d0a52ed52bd22f62fe807c055afd1cd8d797a6ebb9df0d4d3f9874e59c1";
const EXECUTION_ROOTS = ["lib/content", "scripts/content", "content/schema", "content/fixture", ".githooks", ".gitignore", "scripts/hooks-pre-commit.mjs"];
const OUTPUT = `trace/acceptance-${CHANGE}.json`;
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");

class EvidenceError extends Error {
  constructor(message, verdict = "FAIL") { super(message); this.verdict = verdict; }
}
const need = (condition, message, verdict) => { if (!condition) throw new EvidenceError(message, verdict); };
const same = (left, right) => JSON.stringify(left) === JSON.stringify(right);
const pairKey = (row) => `${row.id}|${row.method}`;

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
    paths.push(`${path}\0${sha(readFileSync(absolute))}\n`);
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
  const problems = [];
  let verdict = "PASS";
  let parts = [];
  let pairs = [];
  let checked = 0;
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
  function checkManual(part) {
    need(Array.isArray(part.manualEvidence) && part.manualEvidence.length === 3, `Missing reviewed local execution for ${part.key}`, "NOT-EARNED");
    for (const evidence of part.manualEvidence) { pinned(evidence.path, evidence.sha256); fresh(evidence.path); }
    const path = part.manualEvidence.find((e) => e.path.endsWith(".json"))?.path;
    need(path, "Manual command manifest is missing", "NOT-EARNED");
    const record = parse(path);
    timestamp(record.generatedAt, path);
    for (const [source, digest] of Object.entries(record.sourceHashes ?? {})) pinned(source, digest);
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

  try {
    need(!failures.length, "Global acceptance configuration has failures");
    need(productCode, "Selected slice has no product evidence", "NOT-EARNED");
    pinned(MATRIX, MATRIX_SHA256);
    need(executionTreeDigest(root) === EXECUTION_TREE_SHA256, "Implementation, fixture or guard source tree differs from the reviewed execution", "NOT-EARNED");
    const matrix = parse(MATRIX);
    need(matrix.schemaVersion === 1 && matrix.selectedChange === CHANGE && matrix.blockingIssues?.length === 0, "Reviewed applicability matrix has unresolved issues");
    reviewedArchives = matrix.sourceResolution?.archivedChanges ?? [];
    need(!incremental || reviewedArchives.length > 0, "Incremental scope has no reviewed archived-slice union");
    for (const archive of reviewedArchives) {
      need(typeof archive?.name === "string" && /^\d{4}-\d{2}-\d{2}-add-[a-z0-9-]+$/.test(archive.name), "Reviewed archive union contains an invalid archive name");
      need(!reviewedArchiveNames.has(archive.name), `Reviewed archive union duplicates ${archive.name}`);
      reviewedArchiveNames.add(archive.name);
      need(Array.isArray(archive.specs) && archive.specs.length > 0, `Reviewed archive union has no specs for ${archive.name}`);
      for (const spec of archive.specs) {
        need(typeof spec?.activePath === "string" && typeof spec?.archivedPath === "string" && /^[a-f0-9]{64}$/.test(spec.sha256), `Reviewed archive union has an invalid source mapping for ${archive.name}`);
        need(!reviewedPathMap.has(spec.activePath), `Reviewed archive union maps ${spec.activePath} more than once`);
        if (incremental) {
          reviewedPathMap.set(spec.activePath, spec.archivedPath);
          pinned(spec.archivedPath, spec.sha256);
        }
      }
    }
    const currentPartKeys = incremental
      ? matrix.sourceResolution?.currentPartKeys
      : matrix.scenarios.flatMap((scenario) => scenario.parts.filter((part) => part.proposedDue === 1).map((part) => part.key));
    need(Array.isArray(currentPartKeys) && new Set(currentPartKeys).size === currentPartKeys.length, "Reviewed current scenario scope is missing its explicit union");
    for (const [path, digest] of Object.entries(matrix.inputs)) {
      if (!incremental && path.startsWith("openspec/changes/add-app-shell/")) continue;
      pinned(path, digest);
    }
    const baseline = matrix.sourceResolution?.baselineSources;
    need(baseline && same(Object.keys(baseline).sort(), inventory("openspec/specs")) && same([...specFiles].sort(), Object.keys(baseline).sort()), "Baseline source inventory changed");
    for (const [path, digest] of Object.entries(baseline)) pinned(path, digest);
    const activeSources = Object.keys(matrix.inputs).filter((path) => path.startsWith(`openspec/changes/${CHANGE}/specs/`)).sort();
    const mappedSelectedSources = reviewedArchives
      .filter((archive) => archive.change === CHANGE)
      .flatMap((archive) => archive.specs.map((spec) => spec.activePath))
      .sort();
    if (incremental) {
      need(same(activeSources, mappedSelectedSources), "Reviewed selected-change specification inventory changed");
    } else {
      need(same(activeSources, inventory(`openspec/changes/${CHANGE}/specs`)), "Active specification inventory changed");
    }
    // First-slice support has no reviewed archive matrix. Never omit an old
    // duty or infer dependency-only scope: any archive requires reconciliation.
    const archive = join(root, "openspec/changes/archive");
    const archiveEntries = existsSync(archive) ? readdirSync(archive, { withFileTypes: true }) : [];
    if (!incremental) {
      need(archiveEntries.every((entry) => entry.name === ".gitkeep" && entry.isFile() && statSync(join(archive, entry.name)).size === 0), "Archived obligations exist without a complete reviewed union; scoped audit refuses to omit them");
      need(existsSync(join(root, "openspec/changes", CHANGE)), "Selected active change is missing");
    } else {
      const archivedDirs = archiveEntries.filter((candidate) => candidate.isDirectory()).map((entry) => entry.name);
      need(same([...reviewedArchiveNames].sort(), archivedDirs.sort()), "Incremental scope has an archived change without a reviewed PD-16 applicability union; refusing to omit its obligations");
    }

    pairs = matrix.pairs;
    need(Array.isArray(pairs) && pairs.length === 215 && new Set(pairs.map(pairKey)).size === pairs.length, "Incomplete or duplicate method bindings");
    const declared = [...contracts].flatMap(([id, c]) => [...c.methods].map((method) => `${id}|${method}`)).sort();
    need(same(declared, pairs.map(pairKey).sort()), "Discovered acceptance declarations differ from the reviewed pairs");

    const scenarioSources = [...new Set([...activeSources, ...(incremental ? reviewedArchives.flatMap((archive) => archive.specs.map((spec) => spec.activePath)) : [])])].sort();
    const scenarios = new Map();
    for (const source of scenarioSources) {
      const sourceText = text(source);
      for (const requirement of sourceText.matchAll(/^### Requirement: (.+)\n([\s\S]*?)(?=^### Requirement: |$(?![\s\S]))/gm)) {
        const covers = requirement[2].match(/^Covers: (.+)$/m)?.[1].split(",").map((id) => id.trim());
        for (const scenario of requirement[2].matchAll(/^#### Scenario: (.+)\n([\s\S]*?)(?=^#### Scenario: |$(?![\s\S]))/gm)) {
          const key = `${source}::${requirement[1]}::${scenario[1]}`;
          need(!scenarios.has(key), `Duplicate normative scenario: ${key}`);
          scenarios.set(key, { digest: sha(scenario[0]), covers });
        }
      }
    }
    const reviewedScenarioRows = incremental ? matrix.scenarios : matrix.scenarios.filter((scenario) => activeSources.includes(scenario.source));
    need(reviewedScenarioRows.length === scenarios.size, "Incomplete reviewed scenario inventory");
    const seenScenarios = new Set();
    const seenParts = new Set();
    for (const scenario of reviewedScenarioRows) {
      const key = `${scenario.source}::${scenario.requirement}::${scenario.scenario}`;
      const actual = scenarios.get(key);
      need(actual && !seenScenarios.has(key) && actual.digest === scenario.sourceSha256 && same(actual.covers, scenario.covers), `Scenario binding is unknown, duplicate or stale: ${key}`);
      seenScenarios.add(key);
      need(Array.isArray(scenario.parts) && scenario.parts.length > 0, `Scenario parts missing: ${key}`);
      for (const [index, part] of scenario.parts.entries()) {
        need(part.key === `${key}::${index + 1}` && !seenParts.has(part.key) && part.method === "local-verifiable", `Invalid scenario-part binding: ${key}`);
        need(part.proposedDue === "Future" || (Number.isInteger(part.proposedDue) && part.proposedDue >= 1 && part.proposedDue <= 8), `Unknown due owner: ${part.key}`);
        seenParts.add(part.key);
        parts.push({ ...part, dueCurrent: currentPartKeys.includes(part.key) });
      }
    }
    need(parts.filter((p) => p.dueCurrent).length === currentPartKeys.length, "Reviewed current scenario scope changed or is empty");
    need(parts.filter((p) => p.dueCurrent).every((part) => currentPartKeys.includes(part.key)), "A current scenario part is outside the reviewed union");
    need(matrix.execution?.exitCode === 0 && matrix.execution.failed === 0 && matrix.execution.passed === 455, "Recorded assertion execution did not pass", "NOT-EARNED");
    timestamp(matrix.execution.startedAt, "current assertion run");
    fresh(matrix.execution.persistentEvidence);
    need(sha(bytes(matrix.execution.persistentEvidence)) === PERSISTENT_EVIDENCE_SHA256, "Persistent execution report differs from the reviewed evidence", "NOT-EARNED");
    need(text(matrix.execution.persistentEvidence).includes(matrix.execution.command), "Persistent assertion execution report is missing its command", "NOT-EARNED");
    for (const part of parts.filter((p) => p.dueCurrent)) {
      need(["ASSERTION_EVIDENCE_BOUND", "MANUAL_EXECUTION_EVIDENCE_BOUND"].includes(part.status), `Current scenario evidence unresolved: ${part.key}`, "NOT-EARNED");
      need(Array.isArray(part.executionEvidence) && part.executionEvidence.length > 0, `Missing exact assertions: ${part.key}`, "NOT-EARNED");
      for (const evidence of part.executionEvidence) {
        pinned(evidence.file, evidence.fileSha256);
        need(evidence.observedResult === "passed" && typeof evidence.testName === "string" && evidence.testName.length > 0 && evidence.execution === "execution.command", `Unexecuted or failing assertion: ${part.key}`, "NOT-EARNED");
        // Vitest expands test.each titles at execution: their literal expanded
        // text need not occur in source. The sealed run binds the exact full
        // name/locator to the byte-identical source file, including its table.
        need(typeof evidence.assertionLocator === "string" && evidence.assertionLocator.length > 0 && evidence.testName.includes(evidence.assertionLocator), `Exact assertion name binding is invalid: ${evidence.file}`);
        fresh(evidence.report);
      }
      if (part.status === "MANUAL_EXECUTION_EVIDENCE_BOUND") checkManual(part);
      checked += 1;
    }
    const duePairs = pairs.filter((p) => incremental ? /_required$/.test(p.category) : p.category === "slice1_required");
    need(duePairs.length === (incremental ? matrix.summary.currentRequiredPairs : 16) && duePairs.every((p) => Array.isArray(p.scenarioKeys) && p.scenarioKeys.length > 0), "Current method scope differs from the reviewed method union");
    for (const pair of pairs) {
      need(pair.phase === contracts.get(pair.id)?.phase, `Phase binding changed: ${pair.id}`);
      const due = incremental ? /_required$/.test(pair.category) : pair.category === "slice1_required";
      if (incremental || due) {
        for (const key of pair.scenarioKeys ?? []) need(seenParts.has(key), `Method references an unknown scenario part: ${pair.id}`);
      }
      if (due) {
        need((pair.scenarioKeys ?? []).some((key) => parts.some((p) => p.key === key && p.dueCurrent)), `Current method lacks scenario proof: ${pair.id}`);
        need(resolveMechanism(tokens[pair.method]).mechanism, `Current method has no executable mechanism: ${pair.id}`);
      }
      // Missing later evidence is visible not-due. Supplied failure evidence
      // still vetoes, regardless of waivers or a successful sibling artifact.
      if (pair.method !== "local-verifiable") {
        const artifact = checkArtifact(pair.id, pair.method, tokens[pair.method]);
        need(artifact.status !== "failing-artifact", `Supplied ${pair.method} evidence fails: ${artifact.msg}`);
      }
      (outputContracts[pair.id] ??= []).push({ method: pair.method, mechanism: resolveMechanism(tokens[pair.method]).mechanism, artifact: due ? MATRIX : null, status: due ? "artifact-ok" : "not-due", scope: due ? "current-data-parts-only" : pair.category, laterObligationsRetained: true });
    }
    if (pairs.some((p) => p.method === "vision-verify")) {
      const vision = liveVision();
      need(!vision.error && !vision.failures?.length, `Live vision binding failed: ${vision.error ?? vision.failures?.[0]}`);
      need(!(vision.notEarned ?? []).some((message) => !message.startsWith("[no-evidence-due]")), "Supplied live vision evidence is stale or unearned", "NOT-EARNED");
    }
  } catch (error) {
    verdict = error instanceof EvidenceError ? error.verdict : "FAIL";
    problems.push(error instanceof EvidenceError ? error.message : "Scoped evidence could not be validated");
  }
  const scenarioParts = parts.map((p) => ({ key: p.key, dueSlice: p.proposedDue, dueCurrent: p.dueCurrent, status: p.dueCurrent ? (verdict === "PASS" ? "artifact-ok" : "not-earned") : "not-due" }));
  const currentParts = parts.filter((p) => p.dueCurrent).length;
  const result = { generatedBy: "scripts/check-acceptance-methods.mjs", mode: "artifact", selectedChange: CHANGE, result: verdict, matrixSha256: MATRIX_SHA256, contracts: outputContracts, scenarioParts, summary: { currentParts, checkedCurrentParts: checked, laterParts: parts.length - currentParts }, problems, limits: ["Current data parts only; later obligations remain required.", "Global/default/existence/release evidence and consumers are unchanged.", "No archive, merge or full-MVP approval."] };
  mkdirSync(join(root, dirname(OUTPUT)), { recursive: true });
  writeFileSync(join(root, OUTPUT), `${JSON.stringify(result, null, 2)}\n`);
  for (const problem of problems) console.error(`${verdict} [slice-evidence] ${problem}`);
  console.log(`Scope: ${currentParts} current scenario part(s); ${parts.length - currentParts} later part(s), ${pairs.length} declared method pair(s)`);
  console.log(`Wrote ${OUTPUT} (separate from global/release evidence)`);
  console.log(`Result: ${verdict}`);
  return verdict === "PASS" ? 0 : 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.error("Use check-acceptance-methods.mjs --mode=artifact --change add-content-foundation; this helper does not provide a standalone gate.");
  process.exitCode = 2;
}
