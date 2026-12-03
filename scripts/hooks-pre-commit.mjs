// Git pre-commit hook (deterministic inner loop) — install per hooks/README.md.
// Fast, staged-scope checks only; the full battery runs at gates and in CI.
//
//   0. content guard (FR-87): source PDFs, generated content, local files, catalogue text
//   1. block committing real env files / obvious secrets
//   2. ESLint on staged JS/TS files
//   3. tsc --noEmit (whole project, but incremental and fast)
//   4. traceability validator (fast, pure file parsing)
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { userInfo } from "node:os";
import { runPreCommitGuard } from "./content/guard.mjs";

// Fail-open process-health telemetry (reflection design, mechanism 1): append
// a hook-run event with the final exit code to trace/ledger.jsonl. Ledger
// errors are swallowed — telemetry must NEVER block a commit.
process.on("exit", (code) => {
  try {
    if (!existsSync("scripts/ledger.mjs")) return;
    spawnSync(
      process.execPath,
      ["scripts/ledger.mjs", "emit", JSON.stringify({ event: "hook-run", check: "pre-commit", exitCode: code ?? 0 })],
      { stdio: "ignore" },
    );
  } catch {
    /* fail-open */
  }
});

// SEC-10: every subprocess gets an argument array (execFileSync, no shell), so a staged file name can
// never be interpreted by a shell.
const npx = process.platform === "win32" ? "npx.cmd" : "npx";
const run = (file, args) => execFileSync(file, args, { stdio: "inherit" });
const capture = (file, args) => execFileSync(file, args, { encoding: "utf8", maxBuffer: 256 * 1024 * 1024 }).trim();

// 0 — PROJECT ADDITION (slice 1, FR-87, design D3): content guard. Path rules and the source PDF hash
// check always; the dataset checks (image hashes, text scan, answer key) when content/generated/ exists,
// else it says they were skipped; a corrupt local dataset fails closed.
if (runPreCommitGuard() !== 0) process.exit(1);

const staged = capture("git", ["diff", "--cached", "--name-only", "--diff-filter=ACM", "-z"])
  .split("\0")
  .filter(Boolean);

// 1 — secret hygiene
const envViolations = staged.filter((f) => /(^|\/)\.env(\.|$)/.test(f) && !f.endsWith(".example"));
if (envViolations.length) {
  console.error(`pre-commit: refusing to commit env file(s): ${envViolations.join(", ")}`);
  process.exit(1);
}
const SECRET_PATTERNS = [
  /-----BEGIN (RSA |EC )?PRIVATE KEY-----/,
  /\b(sk|rk|re|ghp|gho|xox[bap])_[A-Za-z0-9]{16,}\b/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /postgres(ql)?:\/\/[^\s'"]+:[^\s'"]+@/,
];
for (const file of staged) {
  if (/\.(png|webm|jpg|jpeg|gif|pdf|ico|woff2?)$/.test(file)) continue;
  let content = "";
  try {
    content = capture("git", ["show", `:${file}`]);
  } catch {
    continue;
  }
  for (const pattern of SECRET_PATTERNS) {
    if (pattern.test(content)) {
      console.error(`pre-commit: possible secret in ${file} (pattern ${pattern}). Use env vars; bypass only with an explicit allowlist edit to this hook.`);
      process.exit(1);
    }
  }
  // PROJECT ADDITION (2026-11-30, after a local home path leaked into a
  // committed evidence log): personal machine paths are PII. They name the
  // OS account, often the person's real name. Reject absolute home-dir paths
  // and the current OS username. Placeholder names (me, user, <you>…) and CI
  // runner paths are allowed. Fix by replacing the prefix with `~`.
  for (const { re, why } of homePathPatterns()) {
    const m = content.match(re);
    if (m) {
      const line = content.slice(0, m.index).split("\n").length;
      console.error(`pre-commit: personal path in ${file}:${line} (${why}): ${JSON.stringify(m[0])}. Replace the home prefix with "~" before committing.`);
      process.exit(1);
    }
  }
}

function homePathPatterns() {
  const placeholder = "(?!(?:me|user|username|you|your-?name|name|runner|Shared|example|<[^>/]+>|\\$[A-Z_]+|\\{[^}/]+\\})[\\\\/])";
  const patterns = [
    { re: new RegExp(`/Users/${placeholder}[A-Za-z0-9._-]+/`), why: "macOS home path" },
    { re: new RegExp(`/home/${placeholder}[A-Za-z0-9._-]+/`), why: "Linux home path" },
    { re: new RegExp(`[A-Za-z]:\\\\Users\\\\${placeholder}[A-Za-z0-9._ -]+\\\\`), why: "Windows home path" },
  ];
  try {
    const user = userInfo().username;
    if (user && user.length >= 4 && !/^(runner|root|user)$/i.test(user)) {
      patterns.push({ re: new RegExp(user.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"), why: "current OS username" });
    }
  } catch {
    /* no username available (CI sandbox) */
  }
  return patterns;
}

// PROJECT ADAPTATION (G0, pre-stack): ESLint/TypeScript arrive with the stack
// decision. Until then they are SKIP-pending — printed, never silent. Once
// product code exists, a missing linter/tsconfig FAILS with instructions
// (absence of the tool over product code is absence of evidence).
const PRODUCT_DIRS = ["app", "src", "lib", "db", "server", "components", "pages"];
const productCode = PRODUCT_DIRS.some((d) => existsSync(d));
const hasEslint = ["eslint.config.js", "eslint.config.mjs", "eslint.config.cjs", "eslint.config.ts", ".eslintrc.json", ".eslintrc.js", ".eslintrc.cjs"].some((f) => existsSync(f)) && existsSync("node_modules/eslint");
const hasTsc = existsSync("tsconfig.json") && existsSync("node_modules/typescript");
const requireTool = (name, how) => {
  if (productCode) {
    console.error(`pre-commit: ${name} is not installed but product code exists — ${how}`);
    process.exit(1);
  }
  console.log(`pre-commit: SKIP-pending ${name} (stack not installed yet; no product code) — ${how}`);
};

// 2 — lint staged sources
const lintable = staged.filter((f) => /\.(ts|tsx|js|jsx|mjs)$/.test(f));
if (!hasEslint) requireTool("eslint", "install eslint + add an eslint.config.* during stack setup.");
else if (lintable.length) {
  run(npx, ["eslint", ...lintable]);
}

// 3 — typecheck
if (!hasTsc) requireTool("tsc", "install typescript + add tsconfig.json during stack setup.");
else run(npx, ["tsc", "--noEmit"]);

// 3b — PROJECT ADDITION (ADR-0003): the Klar theme must match design/klar/tokens.json.
if (existsSync("scripts/build-tokens.mjs") && staged.some((f) => f.startsWith("design/klar/") || f === "scripts/build-tokens.mjs")) {
  run(process.execPath, ["scripts/build-tokens.mjs", "design/klar/tokens.json", "--out", "design/klar", "--check"]);
}

// 4 — traceability (fails on broken FR chain / archived-but-unchecked tasks).
// The validator regenerates the report + trace graph; stage them so the
// commit always contains the fresh versions (otherwise the worktree is left
// dirty and CI --check-fresh fails on staleness).
run(process.execPath, ["scripts/check-traceability.mjs"]);
run("git", ["add", "docs/qa/traceability-report.md", "trace/trace.json"]);

// 5 — trajectory (process audit: review evidence, Slice: trailers, scope).
// Local milestones can retain an honestly unearned, empty archive audit.
// This does not relax the checker or global/release gates.
function runLocalTrajectory() {
  const r = spawnSync(process.execPath, ["scripts/check-trajectory.mjs"], { encoding: "utf8" });
  process.stdout.write(r.stdout ?? "");
  process.stderr.write(r.stderr ?? "");
  if (r.status === 0) return;
  let audit;
  try { audit = JSON.parse(readFileSync("trace/trajectory.json", "utf8")); } catch { /* fail below */ }
  const finalResult = [...(r.stdout ?? "").matchAll(/^Result:\s*([^,\s]+)/gm)].pop()?.[1];
  const pendingEmpty = r.status === 1 && finalResult === "NOT-EARNED" &&
    audit?.generatedBy === "scripts/check-trajectory.mjs" && audit.result === "NOT-EARNED" &&
    Array.isArray(audit.slices) && audit.slices.length === 0 &&
    Array.isArray(audit.failures) && audit.failures.length === 0 &&
    Array.isArray(audit.overlaps) && audit.overlaps.length === 0;
  if (!pendingEmpty) throw new Error("pre-commit: trajectory audit failed; local commit rejected");
  console.log("pre-commit: NOT-EARNED archive trajectory retained; local milestone only, archive/merge still blocked");
}
runLocalTrajectory();
run("git", ["add", "docs/qa/trajectory-report.md", "trace/trajectory.json"]);

console.log("pre-commit: local commit checks finished; gate results remain as reported");
