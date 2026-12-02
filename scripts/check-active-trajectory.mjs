// PD-5: explicit prearchive audit. Archive/default/release evidence is never written here.
import { existsSync, readFileSync, readdirSync, statSync, realpathSync, mkdirSync, writeFileSync } from "node:fs";
import { join, relative, isAbsolute, sep } from "node:path";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";

const MAX_AGE_HOURS = 168;
const SHARED = new Set(["auth", "db", "shared", "ui", "utils", "common", "email"]);
const PRODUCT = /^(?:app|src|lib|components|pages|server|packages|tests|test|e2e)\/.*\.(?:[cm]?[jt]sx?|py|go|rs|java|rb|php|vue|svelte)$/;
const sha = bytes => createHash("sha256").update(bytes).digest("hex");
const validId = value => typeof value === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && value !== "archive";

export function activeSelection(argv, { producer = false, root = process.cwd() } = {}) {
  let change = null, checkFresh = false;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--change" || arg.startsWith("--change=")) {
      if (change !== null) throw Error("duplicate --change selection");
      change = arg === "--change" ? argv[++i] : arg.slice("--change=".length);
      if (!validId(change)) throw Error("--change requires one exact active change ID");
    } else if (producer && arg === "--check-fresh") checkFresh = true;
    else if (producer && arg === "--strict-scope") { /* active scope is always strict */ }
    else throw Error(`unsupported active-slice argument: ${arg}`);
  }
  if (!validId(change)) throw Error("an explicit --change selection is required");
  const changes = join(root, "openspec/changes"), selected = join(changes, change);
  if (!existsSync(selected) || !statSync(selected).isDirectory()) throw Error("selected active change does not exist");
  if (realpathSync(selected) !== join(realpathSync(changes), change)) throw Error("selected active change escapes its directory");
  return { change, checkFresh };
}

export function runActiveTrajectory(argv) {
  const root = process.cwd();
  let selection;
  try { selection = activeSelection(argv, { producer: true, root }); }
  catch (error) { console.error(`FAIL [active-selection] ${error.message}`); console.log("Result: FAIL"); return 2; }
  const { change, checkFresh } = selection;
  const activeDir = `openspec/changes/${change}`;
  const reportOut = `docs/qa/trajectory-${change}-report.md`, jsonOut = `trace/trajectory-${change}.json`;
  const failures = [], missing = [], rows = [], pendingLifecycleTasks = [], currentGateVerification = [];
  const fail = (check, msg) => failures.push({ check, msg });
  const unearned = (check, msg) => missing.push({ check, msg });
  const safePath = path => typeof path === "string" && path.length > 0 && !isAbsolute(path) && !path.includes("\\") && !path.split("/").some(p => p === ".." || p === "." || p === "") && !/^(?:\.git\/|\.env(?:\.|$)|content\/(?:generated|local)\/|docs\/input\/sources\/.*\.pdf$)/i.test(path);
  const read = path => {
    if (!safePath(path) || !existsSync(join(root, path))) return null;
    const actual = realpathSync(join(root, path)), rel = relative(realpathSync(root), actual);
    if (rel === ".." || rel.startsWith(`..${sep}`) || isAbsolute(rel) || !statSync(actual).isFile()) return null;
    return readFileSync(actual);
  };
  const git = args => spawnSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 32 * 1024 * 1024 });
  let history = [];
  const log = git(["log", "HEAD", "--format=%H%x00%(trailers:key=Slice,valueonly,separator=%x1f)%x1e"]);
  if (log.status !== 0) fail("git", "HEAD history is unavailable; trailer and source scope cannot be verified");
  else history = log.stdout.split("\x1e").map(record => record.trim()).filter(Boolean).map(record => {
    const [commit, trailers = ""] = record.split("\0");
    return { commit, trailers: trailers.split("\x1f").map(s => s.trim()).filter(Boolean) };
  });
  const scopeFor = name => {
    const commits = history.filter(h => h.trailers.includes(name));
    const files = new Set();
    for (const { commit } of commits) {
      const diff = git(["diff-tree", "--root", "--no-commit-id", "--name-only", "-r", "-m", commit]);
      if (diff.status !== 0) fail("git", `${name}: commit scope is unreadable`);
      else for (const file of diff.stdout.split("\n").filter(Boolean)) files.add(file);
    }
    if (!commits.length) fail("trailer", `${name}: no HEAD ancestor has the exact Slice trailer`);
    return { trailerCommits: commits.length, files: [...files].sort(), libDomains: [...new Set([...files].map(f => f.match(/^lib\/([^/]+)\//)?.[1]).filter(Boolean))].sort() };
  };
  const directories = [{ slice: change, dir: activeDir, active: true }];
  const archive = join(root, "openspec/changes/archive");
  if (existsSync(archive)) {
    if (!statSync(archive).isDirectory()) fail("archive", "archive inventory is not a directory");
    else for (const entry of readdirSync(archive, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      if (!entry.isDirectory()) { fail("archive", `unrecognized archive entry: ${entry.name}`); continue; }
      const match = entry.name.match(/^(\d{4}-\d{2}-\d{2})-([a-z0-9]+(?:-[a-z0-9]+)*)$/);
      if (!match || !validId(match[2]) || match[2] === change) { fail("archive", `unrecognized or ambiguous archived change: ${entry.name}`); continue; }
      directories.push({ slice: entry.name, trailerName: match[2], dir: `openspec/changes/archive/${entry.name}`, active: false });
    }
  }
  for (const selected of directories) {
    const { slice, dir, active } = selected;
    const scope = scopeFor(selected.trailerName ?? slice);
    const design = read(`${dir}/design.md`), tasks = read(`${dir}/tasks.md`);
    if (!design?.length || !tasks?.length) unearned("process", `${slice}: nonempty design.md and tasks.md are required`);
    let review = null;
    try { const raw = read(`${dir}/review-findings.json`); if (raw) review = JSON.parse(raw); }
    catch { fail("review-evidence", `${slice}: review-findings.json is malformed`); }
    if (!review) unearned("review-evidence", `${slice}: independent review evidence is missing`);
    else if (review.clean !== true) fail("review-evidence", `${slice}: independent review is not clean`);
    if (active && review) {
      if (review.change !== change || review.blockers !== 0 || !Array.isArray(review.findings) || !Array.isArray(review.reviewers) || !review.reviewers.length)
        fail("review-evidence", `${slice}: clean review identity/findings/blocker metadata is incomplete`);
      if (Array.isArray(review.findings) && review.findings.some(f => /^(?:open|confirmed|contested|pending|unresolved)$/i.test(f.status ?? "") || f.contested === true))
        fail("review-evidence", `${slice}: confirmed or contested findings remain open`);
      const binding = review.reviewBinding;
      if (!binding || typeof binding !== "object") unearned("review-binding", `${slice}: current independent review bindings are missing`);
      else {
        const time = Date.parse(binding.generatedAt), age = (Date.now() - time) / 3_600_000;
        if (!Number.isFinite(time) || age < -5 / 60 || age > MAX_AGE_HOURS) fail("review-freshness", `${slice}: recorded review is invalid, future-dated or older than ${MAX_AGE_HOURS}h`);
        if (typeof binding.maker !== "string" || !binding.maker.trim() || typeof binding.reviewer !== "string" || !binding.reviewer.trim() || binding.maker === binding.reviewer || !Array.isArray(review.reviewers) || !review.reviewers.includes(binding.reviewer))
          fail("review-independence", `${slice}: reviewer must be identified, independent of the maker and listed in reviewers`);
        const sources = binding.sources;
        if (!sources || typeof sources !== "object" || Array.isArray(sources)) fail("review-binding", `${slice}: source hash map is missing`);
        else {
          const required = [`${dir}/design.md`, `${dir}/tasks.md`, ...scope.files.filter(p => PRODUCT.test(p))];
          for (const path of required) if (!Object.hasOwn(sources, path)) fail("review-binding", `${slice}: review does not bind ${path}`);
          for (const [path, expected] of Object.entries(sources)) {
            const bytes = read(path);
            if (expected === null && safePath(path) && !existsSync(join(root, path))) continue; // explicitly reviewed deletion
            if (!bytes || !/^[a-f0-9]{64}$/.test(expected ?? "") || sha(bytes) !== expected) fail("review-binding", `${slice}: source identity changed or is unreadable: ${path}`);
          }
        }
        if (!Array.isArray(binding.reports) || !binding.reports.length) unearned("review-report", `${slice}: independent report bindings are missing`);
        else for (const report of binding.reports) {
          const bytes = read(report?.path);
          if (!bytes?.length || !/^[a-f0-9]{64}$/.test(report?.sha256 ?? "") || sha(bytes) !== report.sha256) fail("review-report", `${slice}: independent report is missing or changed`);
        }
        const taskRows = [...(tasks?.toString("utf8") ?? "").matchAll(/^\s*[-*]\s+\[([ xX])\]\s+(\d+(?:\.\d+)*)\s+([^\n]+)/gm)];
        const ids = taskRows.map(row => row[2]);
        if (!taskRows.length || new Set(ids).size !== ids.length) fail("tasks", `${slice}: task inventory is empty or ambiguous`);
        const lifecycle = binding.lifecycleTasks;
        if (!Array.isArray(lifecycle) || lifecycle.some(t => !t || typeof t !== "object") || new Set(lifecycle.map(t => t.id)).size !== lifecycle.length) fail("tasks", `${slice}: lifecycle task inventory is invalid`);
        else {
          const currentTasks = new Set();
          for (const item of lifecycle) {
            const row = taskRows.find(r => r[2] === item.id);
            let allowed = row && ((item.kind === "archive" && /^Archive\b/i.test(row[3])) || (item.kind === "post-archive" && /^After (?:the )?archive\b/i.test(row[3])));
            // Task 6.8 asks for this very gate. Verify its exact mechanisms now,
            // rather than requiring a claim that the invocation passed beforehand.
            if (item.kind === "current-gate") {
              const commands = ["node scripts/check-traceability.mjs", `node scripts/check-trajectory.mjs --change ${change}`];
              const rowMatches = row && (row[3] === "Run traceability and trajectory." || row[3] === commands.map(c => `\`${c}\``).join(" and "));
              allowed = item.id === "6.8" && rowMatches && JSON.stringify(item.checks) === JSON.stringify(["traceability", "trajectory"]) && JSON.stringify(item.commands) === JSON.stringify(commands);
              if (allowed) {
                const run = spawnSync(process.execPath, ["scripts/check-traceability.mjs"], { cwd: root, encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
                const output = (run.stdout ?? "") + (run.stderr ?? "");
                const scope = Number(output.match(/^Scope:\s*(\d+)\b/m)?.[1]);
                const verdict = [...output.matchAll(/^Result:\s*(PASS|FAIL|NOT-EARNED|SKIP-pending)\b/gm)].pop()?.[1] ?? null;
                if (run.status !== 0 || !Number.isFinite(scope) || scope <= 0 || (verdict !== null && verdict !== "PASS")) fail("current-gate", `${slice}: task 6.8 traceability is failing, empty or unearned`);
                else currentTasks.add(item.id);
                currentGateVerification.push({ id: item.id, checks: [{ name: "traceability", exitCode: run.status, scope, result: run.status === 0 && scope > 0 && (verdict === null || verdict === "PASS") ? "PASS" : "FAIL" }, { name: "trajectory", mechanism: "this selected active audit; no recursive call" }] });
              }
            }
            if (!allowed) fail("tasks", `${slice}: lifecycle exception is not an exact archive task: ${item.id}`);
          }
          for (const row of taskRows) if (row[1] === " ") {
            if (lifecycle.some(item => item.id === row[2] && ["archive", "post-archive"].includes(item.kind))) pendingLifecycleTasks.push({ id: row[2], text: row[3] });
            else if (currentTasks.has(row[2])) { /* verified by the exact commands in this invocation */ }
            else unearned("tasks", `${slice}: build/validation task ${row[2]} remains unchecked`);
          }
        }
      }
    }
    rows.push({ slice, active, reviewEvidence: review?.clean === true ? "clean" : review ? "unclean" : "missing", trailerCommits: scope.trailerCommits, libDomains: scope.libDomains, processComplete: Boolean(design?.length && tasks?.length) });
  }
  const domains = new Map(), overlaps = [];
  for (const row of rows) for (const domain of row.libDomains) domains.set(domain, [...(domains.get(domain) ?? []), row.slice]);
  for (const [domain, slices] of domains) if (slices.length > 1 && !SHARED.has(domain)) { overlaps.push({ domain, slices }); fail("in-scope", `lib/${domain}/ overlaps selected/archived changes: ${slices.join(", ")}`); }
  const result = () => failures.length ? "FAIL" : missing.length ? "NOT-EARNED" : "PASS";
  for (const task of currentGateVerification) task.checks.find(c => c.name === "trajectory").result = result();
  const data = { generatedBy: "scripts/check-active-trajectory.mjs", scope: "prearchive", selectedChange: change, result: result(), slices: rows, overlaps, pendingLifecycleTasks, currentGateVerification, failures, notEarned: missing };
  const report = `# Active trajectory report (generated)\n\nSelected change: ${change}\nScope: ${rows.length} selected active/archived slice(s)\nResult: ${result()}\n\nThis prearchive audit cannot satisfy archive/default/release evidence.\n\n${rows.map(r => `- ${r.slice}: review ${r.reviewEvidence}; ${r.trailerCommits} trailer commits; process ${r.processComplete ? "present" : "missing"}`).join("\n")}\n\n${[...failures, ...missing].map(f => `- ${f.check}: ${f.msg}`).join("\n")}\n`;
  if (checkFresh) {
    if (read(reportOut)?.toString("utf8") !== report) fail("freshness", "selected active report is missing or stale");
  } else {
    mkdirSync(join(root, "trace"), { recursive: true }); mkdirSync(join(root, "docs/qa"), { recursive: true });
    writeFileSync(join(root, reportOut), report); writeFileSync(join(root, jsonOut), JSON.stringify(data, null, 2) + "\n");
  }
  for (const finding of [...failures, ...missing]) console.error(`${failures.includes(finding) ? "FAIL" : "NOT-EARNED"} [${finding.check}] ${finding.msg}`);
  console.log(`Scope: ${rows.length} selected active/archived slice(s)`); console.log(`Result: ${result()}`);
  return result() === "PASS" ? 0 : 1;
}
