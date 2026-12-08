// PD-16 — regression tests for the PR #4 review findings (owner approval:
// docs/qa/improvements/PD-16/owner-approval-pr4-review.md). Written RED against
// the unchanged checker (scripts/check-acceptance-methods.mjs +
// scripts/check-acceptance-scope.mjs); executed RED is recorded in
// docs/qa/improvements/PD-16/red-pr4-review.txt.
//
// Run from the repository root: node --test tests/pd16-pr4-review.test.mjs
//
// Hermetic: every checker run happens in a temporary copy of the tracked tree.
// Browser/a11y report data is supplied explicitly inside the fixture — nothing
// is read from gitignored local output (finding 4846092992).
//
// Fixture baseline ("reviewed execution tree"): when the working tree's
// execution roots no longer hash to the checker's sealed EXECUTION_TREE_SHA256
// (true at the time of writing: product code changed after the recorded run,
// see red-pr4-review.txt), the fixture restores those roots from the newest
// commit whose bytes DO match, so each tamper below reaches the check it
// targets instead of failing early for an unrelated reason. Once evidence is
// re-executed and resealed the working tree matches and nothing is restored.
// The tree-drift rejection itself is pinned by its own control (CONTROL T-1).
//
// Contract imposed on the step-2 fix (stated so it is deliberate, not implied):
//   * every rejection is listed in trace/acceptance-<change>.json `problems`
//     with the offending identifier (path, requirement id, method or report),
//     and independent rejections do not mask one another — the expected
//     current missing evidence must not hide a tamper;
//   * the scoped output keeps the full obligation map (all scenario parts and
//     all method pairs) visible even when the result is not PASS.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync, rmSync, mkdtempSync, readdirSync } from 'node:fs';
import { spawnSync, execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';

const ROOT = process.cwd();
const CHANGE = 'add-content-foundation';
const MATRIX = 'docs/qa/improvements/PD-16/validated-bindings.json';
const SCOPE = 'scripts/check-acceptance-scope.mjs';
const SCOPED = `trace/acceptance-${CHANGE}.json`;
const INCREMENTAL = ['--mode=artifact', '--change', CHANGE, '--incremental'];
const PASSED_REPORT = '{\n  "status": "passed",\n  "failedTests": []\n}\n';
const FAILED_REPORT = '{\n  "status": "failed",\n  "failedTests": ["fixture-failure"]\n}\n';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const git = (args, cwd = ROOT) => execFileSync('git', args, { cwd, maxBuffer: 256 * 1024 * 1024 });

// ---------- tracked snapshot (never private data) ----------
const tracked = spawnSync('git', ['ls-files', '-z'], { cwd: ROOT, encoding: 'utf8' });
assert.equal(tracked.status, 0, 'fixture inventory needs readable Git tracking');
const snapshot = new Map();
for (const path of tracked.stdout.split('\0').filter(Boolean)) {
  if (/^(?:content\/(?:generated|local)\/|docs\/input\/sources\/.*\.pdf$|\.env\.local$|test-results|playwright-report)/i.test(path)) throw Error(`private or local-output path in fixture inventory: ${path}`);
  if (existsSync(join(ROOT, path)) && statSync(join(ROOT, path)).isFile()) snapshot.set(path, readFileSync(join(ROOT, path)));
}
const checkerSource = snapshot.get(SCOPE).toString('utf8');
const sealedTree = checkerSource.match(/EXECUTION_TREE_SHA256 = "([a-f0-9]{64})"/)?.[1];
const rootsLiteral = checkerSource.match(/EXECUTION_ROOTS = (\[[^\]]*\])/)?.[1];
const EXECUTION_ROOTS = rootsLiteral ? JSON.parse(rootsLiteral) : null;
const inRoots = path => EXECUTION_ROOTS.some(r => path === r || path.startsWith(`${r}/`));
const treeDigest = files => sha(Buffer.from([...files].filter(([p]) => inRoots(p)).map(([p, b]) => `${p}\0${sha(b)}\n`).sort().join('')));

// Restoration map for the reviewed execution tree (see header).
let restore = null;
if (sealedTree && EXECUTION_ROOTS && treeDigest(snapshot) !== sealedTree) {
  const commits = git(['log', '--format=%H', '-n', '40', '--', ...EXECUTION_ROOTS]).toString().trim().split('\n');
  for (const commit of commits) {
    const files = new Map();
    for (const path of git(['ls-tree', '-r', '-z', '--name-only', commit, '--', ...EXECUTION_ROOTS]).toString().split('\0').filter(Boolean)) {
      files.set(path, git(['show', `${commit}:${path}`]));
    }
    if (treeDigest(files) === sealedTree) { restore = { commit, files }; break; }
  }
}

const sealed = JSON.parse(snapshot.get(MATRIX));
const archivedSlices = new Set((sealed.sourceResolution?.archivedChanges ?? []).map(a => a.slice));
const allParts = sealed.scenarios.flatMap(s => s.parts);

function resolveExecution(matrix, ref) {
  if (ref && typeof ref === 'object') return ref.command ?? null;
  if (typeof ref !== 'string') return null;
  const value = ref.split('.').reduce((node, key) => (node == null ? undefined : node[key]), matrix);
  if (typeof value === 'string') return value;
  return value && typeof value === 'object' ? value.command ?? null : null;
}

function fixture(run, { reports = true, gitObjects = false, base = 'reviewed' } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'pd16-pr4-'));
  const put = (path, body) => { mkdirSync(dirname(join(dir, path)), { recursive: true }); writeFileSync(join(dir, path), body); };
  const remove = path => rmSync(join(dir, path), { recursive: true, force: true });
  const read = path => readFileSync(join(dir, path), 'utf8');
  const invoke = (args = INCREMENTAL) => {
    remove(SCOPED);
    const r = spawnSync(process.execPath, ['scripts/check-acceptance-methods.mjs', ...args], { cwd: dir, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
    assert.equal(r.signal, null, 'gate must finish normally');
    const output = (r.stdout ?? '') + (r.stderr ?? '');
    const json = existsSync(join(dir, SCOPED)) ? JSON.parse(read(SCOPED)) : null;
    const problems = json?.problems ?? [];
    const pairs = Object.entries(json?.contracts ?? {}).flatMap(([id, list]) => list.map(entry => ({ id, ...entry })));
    return { ...r, output, json, problems, pairs, cites: re => problems.some(p => re.test(p)) };
  };
  try {
    for (const [path, bytes] of snapshot) put(path, bytes);
    if (base === 'reviewed' && restore) {
      for (const path of snapshot.keys()) if (inRoots(path) && !restore.files.has(path)) remove(path);
      for (const [path, bytes] of restore.files) put(path, bytes);
      // Harness isolation (not a finding under test): the committed vision
      // verdict binds the CURRENT product bytes, so restoring the reviewed
      // execution roots would make check:vision report stale-implementation
      // and mask every check after it. Re-point only the fixture copy's
      // implementation digest at the restored bytes; vision binding itself is
      // covered by tests/pd16-acceptance.test.mjs and tests/check-vision.test.mjs.
      const report = JSON.parse(read('docs/qa/vision-report.json'));
      const digest = spawnSync(process.execPath, ['scripts/check-vision.mjs', '--digest', ...report.entries[0].sources], { cwd: dir, encoding: 'utf8' });
      assert.equal(digest.status, 0, digest.stderr);
      for (const entry of report.entries) entry.implementationDigest = digest.stdout.trim();
      put('docs/qa/vision-report.json', `${JSON.stringify(report, null, 2)}\n`);
    }
    if (reports) {
      put('test-results/.last-run.json', PASSED_REPORT);
      put('test-results-setup/.last-run.json', PASSED_REPORT);
    }
    if (gitObjects) {
      git(['init', '-q'], dir);
      writeFileSync(join(dir, '.git/objects/info/alternates'), `${join(ROOT, '.git/objects')}\n`);
    }
    assert.equal(sha(readFileSync(join(dir, SCOPE))), sha(snapshot.get(SCOPE)), 'real scope checker is copied byte-identically');
    run({ dir, put, remove, read, invoke });
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
const notPass = r => { assert.notEqual(r.status, 0, r.output); assert.notEqual(r.json?.result, 'PASS', r.output); };

// ---------- fixture validity ----------
test('CONTROL T-0: the reviewed-execution fixture reaches the deep checks (no tree-drift short-circuit)', () => fixture(f => {
  const r = f.invoke();
  assert.ok(r.json, `scoped output written:\n${r.output}`);
  assert.ok(!r.cites(/source tree differs/i), `fixture must not fail on execution-tree drift:\n${r.output}`);
  assert.equal(r.json.scenarioParts.length, allParts.length, 'every scenario part stays visible');
  assert.equal(r.pairs.length, sealed.pairs.length, `every method pair stays visible:\n${r.output}`);
}));
test('CONTROL T-1: product bytes changed after the recorded execution stay NOT-EARNED (observed on PR CI at c8444ef)', () => fixture(f => {
  f.put('lib/content/zz-unexecuted-change.ts', 'export const unexecuted = true;\n');
  const r = f.invoke();
  notPass(r);
  assert.match(r.output, /NOT-EARNED/);
  assert.ok(r.cites(/execut/i), r.output);
}));

// ---------- 4846092708: browser assertions need a browser execution ----------
const browserViolations = matrix => allPartsOf(matrix)
  .filter(p => matrix.sourceResolution.currentPartKeys.includes(p.key))
  .flatMap(p => (p.executionEvidence ?? []).map(e => ({ part: p.key, file: e.file, command: resolveExecution(matrix, e.execution) })))
  .filter(e => /^e2e\//.test(e.file) && !/\bplaywright\b|npm run test:e2e/.test(e.command ?? ''));
function allPartsOf(matrix) { return matrix.scenarios.flatMap(s => s.parts); }
test('RED 4846092708 (data): every due Playwright assertion is bound to an execution that runs Playwright', () => {
  const violations = browserViolations(sealed);
  assert.deepEqual(violations, [], `browser assertions bound to a non-browser command:\n${JSON.stringify(violations, null, 2)}`);
});
test('4846092708 (checker): a Playwright assertion bound to a Vitest-only command is rejected', () => fixture(f => {
  const matrix = JSON.parse(f.read(MATRIX));
  const binding = allPartsOf(matrix)
    .filter(p => matrix.sourceResolution.currentPartKeys.includes(p.key))
    .flatMap(p => p.executionEvidence ?? []).find(e => e.file.startsWith('e2e/'));
  assert.ok(binding, 'fixture needs a due browser assertion');
  binding.execution = 'execution.command';
  f.put(MATRIX, JSON.stringify(matrix));
  const r = f.invoke();
  notPass(r);
  assert.ok(r.cites(/Browser assertion .* is bound to a command that cannot run Playwright:/), r.output);
}));

// ---------- 4846092720: inherited parts due with an archived slice ----------
test('RED 4846092720: inherited parts whose proposedDue is an archived slice are selected, never not-due', () => fixture(f => {
  const r = f.invoke();
  assert.ok(r.json, r.output);
  assert.equal(r.json.scenarioParts.length, allParts.length, 'all parts visible');
  const owed = r.json.scenarioParts.filter(p => archivedSlices.has(p.dueSlice));
  assert.ok(owed.length > 0, 'archived slices own scenario parts');
  const leaked = owed.filter(p => p.dueCurrent !== true || p.status === 'not-due').map(p => p.key);
  assert.deepEqual(leaked, [], `parts owned by an archived slice reported as later work:\n${leaked.join('\n')}`);
}));
test('RED 4846092720: a selected part without executed evidence cannot PASS', () => fixture(f => {
  const unevidenced = allParts.filter(p => archivedSlices.has(p.proposedDue) && !(p.executionEvidence ?? []).length && !(p.manualEvidence ?? []).length);
  const r = f.invoke();
  if (unevidenced.length) {
    notPass(r);
    assert.ok(unevidenced.some(p => r.cites(new RegExp(p.key.split('::')[2].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))) || r.cites(/unresolved|missing exact|unevidenced/i), r.output);
  } else {
    assert.ok(!r.cites(/unresolved|missing exact/i), r.output);
  }
}));
test('CONTROL 4846092720: parts owned by a later slice or Future remain visible not-due', () => fixture(f => {
  const r = f.invoke();
  const later = r.json.scenarioParts.filter(p => !archivedSlices.has(p.dueSlice));
  assert.ok(later.length > 0);
  assert.ok(later.every(p => p.dueCurrent === false && p.status === 'not-due'), JSON.stringify(later.filter(p => p.status !== 'not-due')));
}));

// ---------- 4846092747: recorded evidence must have executed the declared source ----------
const manualParts = allParts.filter(p => p.status === 'MANUAL_EXECUTION_EVIDENCE_BOUND');
const manualFiles = [...new Set(manualParts.flatMap(p => p.manualEvidence.map(e => e.path)))];
const declaredHeads = () => manualFiles.map(path => {
  const body = snapshot.get(path).toString('utf8');
  const head = path.endsWith('.json') ? JSON.parse(body).head : body.match(/HEAD[^0-9a-f]{0,6}([0-9a-f]{7,40})/)?.[1];
  return { path, head };
});
const recordPath = manualFiles.find(p => p.endsWith('.json'));
const rebound = () => {
  const record = JSON.parse(snapshot.get(recordPath));
  return Object.entries(record.sourceHashes ?? {}).flatMap(([path, digest]) => {
    let atHead;
    try { atHead = sha(git(['show', `${record.head}:${path}`])); } catch { atHead = 'unresolvable'; }
    return atHead === digest ? [] : [{ path, declared: digest, atDeclaredHead: atHead }];
  });
};
test('RED 4846092747 (data): every manual evidence transcript declares the same executed HEAD', () => {
  const heads = declaredHeads();
  assert.ok(heads.length === 3 && heads.every(h => h.head), JSON.stringify(heads));
  const full = heads.map(h => h.head);
  assert.ok(full.every(h => full[0].startsWith(h) || h.startsWith(full[0])), `transcripts disagree on the executed source:\n${JSON.stringify(heads, null, 2)}`);
});
test('RED 4846092747 (data): recorded source hashes are the bytes at the declared executed HEAD (no hash-only rebind)', () => {
  assert.deepEqual(rebound(), [], 'record binds results to bytes its declared HEAD did not contain');
});
test('4846092747 (checker): transcripts that disagree on the executed HEAD are rejected', () => fixture(f => {
  const transcript = manualFiles.find(path => path.endsWith('.md'));
  f.put(transcript, f.read(transcript) + '\nHEAD ' + '0'.repeat(40) + '\n');
  const r = f.invoke();
  notPass(r);
  assert.ok(r.cites(/Manual execution transcripts disagree on the executed HEAD:/), r.output);
}));
test('4846092747 (checker): source hashes not present at the declared HEAD are rejected', () => fixture(f => {
  const record = JSON.parse(f.read(recordPath));
  assert.ok(record.sourceHashes['README.md']);
  record.sourceHashes['README.md'] = '0'.repeat(64);
  f.put(recordPath, JSON.stringify(record));
  const r = f.invoke();
  notPass(r);
  assert.ok(r.cites(/README\.md.*declared executed HEAD.*hash-only rebind/), r.output);
}, { gitObjects: true }));

for (const path of ['lib/app-shell/content-state.ts', 'app/page.tsx']) {
  test(`PD-16 seal rejects unexecuted changes to ${path}`, () => fixture(f => {
    f.put(path, f.read(path) + '\n// changed after recorded execution\n');
    const r = f.invoke();
    assert.ok(r.cites(/source tree differs from the reviewed execution/), r.output);
  }));
}

test('FR-86 binds a browser assertion for each inherited incomplete-content rejection', () => {
  const parts = allParts.filter(p => p.part === 'S0 incomplete rendering (FR-86)');
  assert.equal(parts.length, 5);
  const names = parts.map(part => {
    const browser = part.executionEvidence?.find(e => e.file === 'e2e/page-recovery.setup.spec.ts' && e.testName.startsWith('FR-86 incomplete:'));
    assert.equal(browser?.execution, 'executions.e2eSetup', part.key);
    return browser.testName;
  });
  assert.equal(new Set(names).size, parts.length);
});
test('RED 4846092747 (checker): a hash-only rebind of changed product bytes without re-execution is rejected', () => fixture(f => {
  assert.ok(sealedTree && EXECUTION_ROOTS, 'rebind simulation needs the sealed execution-tree constant; update this simulation deliberately if the seal moved');
  // Change an execution-root file AFTER the recorded run, commit it (real
  // history: the bytes are provably newer than the execution), then rebind
  // the checker's tree seal to the new bytes WITHOUT re-running anything.
  f.put('.gitignore', `${f.read('.gitignore')}# rebind-simulation: changed after the recorded execution\n`);
  const files = new Map();
  const walk = rel => {
    const abs = join(f.dir, rel);
    if (!existsSync(abs)) return;
    if (statSync(abs).isDirectory()) { for (const e of readdirSync(abs)) walk(`${rel}/${e}`); return; }
    files.set(rel, readFileSync(abs));
  };
  for (const r of EXECUTION_ROOTS) walk(r);
  const rebind = treeDigest(files);
  const patched = f.read(SCOPE).replace(sealedTree, rebind);
  assert.notEqual(patched, f.read(SCOPE), 'rebind simulation applied');
  f.put(SCOPE, patched);
  const head = git(['rev-parse', 'HEAD']).toString().trim();
  git(['update-ref', 'refs/heads/main', head], f.dir);
  git(['symbolic-ref', 'HEAD', 'refs/heads/main'], f.dir);
  git(['add', '-A'], f.dir);
  git(['-c', 'user.name=fixture', '-c', 'user.email=fixture@example.invalid', '-c', 'commit.gpgsign=false', 'commit', '-q', '--no-verify', '-m', 'fixture: product bytes changed after recorded execution'], f.dir);
  const r = f.invoke();
  notPass(r);
  assert.ok(r.cites(/execut|re-?run|HEAD|source/i), `rebound bytes must be rejected as unexecuted:\n${r.output}`);
}, { gitObjects: true, base: 'current' }));

// ---------- 4846092941: archive filesystem inventory ----------
for (const archive of (sealed.sourceResolution?.archivedChanges ?? []).map(a => a.name)) {
  test(`RED 4846092941: a spec added inside reviewed archive ${archive} fails closed`, () => fixture(f => {
    f.put(`openspec/changes/archive/${archive}/specs/unreviewed/spec.md`, '## ADDED Requirements\n\n### Requirement: Unreviewed obligation\nCovers: FR-1\n\n#### Scenario: Unreviewed scenario\n- **WHEN** an unreviewed spec appears\n- **THEN** it must not escape validation\n');
    const r = f.invoke();
    notPass(r);
    assert.ok(r.cites(/unreviewed|inventory/i), `rejection must name the unreviewed archived spec:\n${r.output}`);
  }));
}
test('CONTROL 4846092941: an unmapped archive directory still fails closed in incremental mode', () => fixture(f => {
  f.put('openspec/changes/archive/2026-12-04-add-unmapped/tasks.md', '# fixture archive\n');
  const r = f.invoke();
  notPass(r);
  assert.ok(r.cites(/archived change|add-unmapped/i), r.output);
}));
test('CONTROL 4846092941: the untampered archive inventory raises no inventory problem', () => fixture(f => {
  const r = f.invoke();
  assert.ok(!r.cites(/inventory|unreviewed/i), r.output);
}));

// ---------- 4846092953: due non-local method needs a passing artifact ----------
const dueNonLocal = method => sealed.pairs.filter(p => p.method === method && archivedSlices.has(p.dueSlice));
const laterNonLocal = method => sealed.pairs.filter(p => p.method === method && !archivedSlices.has(p.dueSlice));
const a11yReports = ['docs/qa/a11y-report.md', 'docs/qa/a11y-report.json', 'docs/qa/a11y-report.html'];
test('RED 4846092953: a due a11y pair with a missing artifact is NOT artifact-ok', () => fixture(f => {
  assert.ok(dueNonLocal('a11y').length > 0, 'archived slices own a11y pairs');
  for (const path of a11yReports) f.remove(path);
  const r = f.invoke();
  notPass(r);
  const ok = r.pairs.filter(p => p.method === 'a11y' && dueNonLocal('a11y').some(d => d.id === p.id) && p.status === 'artifact-ok');
  assert.deepEqual(ok.map(p => p.id), [], 'missing a11y evidence recorded as artifact-ok');
  assert.ok(r.cites(/a11y/i), `rejection must name the missing a11y evidence:\n${r.output}`);
}));
test('CONTROL 4846092953: a supplied failing a11y report still vetoes', () => fixture(f => {
  for (const path of a11yReports) f.remove(path);
  f.put('docs/qa/a11y-report.json', '{"status":"failed"}\n');
  const r = f.invoke();
  notPass(r);
  assert.ok(r.cites(/a11y/i), r.output);
}));
test('CONTROL 4846092953: present passing a11y evidence raises no a11y problem; later a11y pairs stay not-due', () => fixture(f => {
  const r = f.invoke();
  assert.ok(!r.cites(/a11y/i), r.output);
  const later = r.pairs.filter(p => p.method === 'a11y' && laterNonLocal('a11y').some(l => l.id === p.id));
  assert.ok(later.length > 0 && later.every(p => p.status === 'not-due'), JSON.stringify(later));
}));
test('CONTROL 4846092953: missing main E2E report data stays rejected', () => fixture(f => {
  f.remove('test-results/.last-run.json');
  const r = f.invoke();
  notPass(r);
  assert.ok(r.cites(/last-run|e2e/i), r.output);
}));

// ---------- 4846092966: approved schedule (dueSlice) wins until amended ----------
test('RED 4846092966: a pair whose approved dueSlice is an archived slice is never reported not-due', () => fixture(f => {
  const r = f.invoke();
  const owed = sealed.pairs.filter(p => archivedSlices.has(p.dueSlice));
  assert.ok(owed.length > 0);
  const leaked = r.pairs.filter(p => owed.some(o => o.id === p.id && o.method === p.method) && p.status === 'not-due');
  assert.deepEqual(leaked.map(p => `${p.id}|${p.method}`), [], 'approved current obligations reported as later work');
}));
test('NFR-7 is due in practice slice 5, while shell reflow and localization remain due', () => fixture(f => {
  const r = f.invoke();
  const nfr7 = r.pairs.filter(p => p.id === 'NFR-7');
  assert.deepEqual(nfr7.map(p => p.method).sort(), ['e2e', 'local-verifiable']);
  assert.ok(nfr7.every(p => p.dueSlice === 5 && p.status === 'not-due' && p.laterObligationsRetained), r.output);
  assert.ok(!r.cites(/Due obligation NFR-7\b/), r.output);
  for (const id of ['NFR-20', 'NFR-30']) {
    const vision = r.pairs.find(p => p.id === id && p.method === 'vision-verify');
    assert.equal(vision?.dueSlice, 2, r.output);
    assert.equal(vision?.status, 'not-earned', r.output);
    assert.ok(r.problems.some(p => p.includes(`[missing-evidence] ${id} for slice 2`)), r.output);
  }
}));
test('CONTROL 4846092966: a missing practice measurement fails whenever NFR-7 becomes due', () => fixture(f => {
  const matrix = JSON.parse(f.read(MATRIX));
  for (const pair of matrix.pairs.filter(p => p.id === 'NFR-7')) pair.dueSlice = 2;
  f.put(MATRIX, JSON.stringify(matrix));
  const r = f.invoke();
  notPass(r);
  assert.ok(r.cites(/^Due obligation NFR-7 e2e \(approved dueSlice 2\) lacks scenario proof/), r.output);
  assert.ok(r.cites(/^Due obligation NFR-7 local-verifiable \(approved dueSlice 2\) lacks scenario proof/), r.output);
}));
test('CONTROL 4846092966: pairs owned by later slices or Future stay not-due', () => fixture(f => {
  const r = f.invoke();
  const later = r.pairs.filter(p => sealed.pairs.some(s => s.id === p.id && s.method === p.method && !archivedSlices.has(s.dueSlice)));
  assert.ok(later.length > 0 && later.every(p => p.status === 'not-due'), JSON.stringify(later.filter(p => p.status !== 'not-due')));
}));

// ---------- 4846092992: PD-16 tests never read gitignored local output ----------
test('RED 4846092992: PD-16 regression tests do not read gitignored local output from the working tree', () => {
  const offenders = [];
  for (const file of readdirSync(join(ROOT, 'tests')).filter(n => /^pd16-.*\.test\.mjs$/.test(n))) {
    const body = readFileSync(join(ROOT, 'tests', file), 'utf8');
    for (const m of body.matchAll(/join\(\s*ROOT\s*,\s*['"`]([^'"`]+)['"`]\s*\)/g)) {
      const ignored = spawnSync('git', ['check-ignore', '-q', '--no-index', m[1]], { cwd: ROOT }).status === 0;
      if (ignored) offenders.push(`${file}: ${m[1]}`);
    }
  }
  assert.deepEqual(offenders, [], 'tests depend on gitignored local output; supply report data in the fixture');
});
test('CONTROL 4846092992: explicit fixture report data drives the verdict — a failing main report is rejected', () => fixture(f => {
  f.put('test-results/.last-run.json', FAILED_REPORT);
  const r = f.invoke();
  notPass(r);
  assert.ok(r.cites(/failed|last-run|e2e/i), r.output);
}));

// ---------- 4846653738: setup scenario binds the setup suite's report ----------
const setupEvidence = () => allParts.filter(p => sealed.sourceResolution.currentPartKeys.includes(p.key))
  .flatMap(p => (p.executionEvidence ?? []).filter(e => e.file === 'e2e/setup.spec.ts'));
test('RED 4846653738 (data): the setup scenario binds test-results-setup/.last-run.json', () => {
  const evidence = setupEvidence();
  assert.ok(evidence.length > 0, 'setup scenario is bound');
  assert.deepEqual([...new Set(evidence.map(e => e.report))], ['test-results-setup/.last-run.json']);
});
test('RED 4846653738: a failing setup-suite report is rejected even when the main suite passed', () => fixture(f => {
  f.put('test-results-setup/.last-run.json', FAILED_REPORT);
  const r = f.invoke();
  notPass(r);
  assert.ok(r.cites(/test-results-setup/), `rejection must name the setup report:\n${r.output}`);
}));
test('RED 4846653738: a missing setup-suite report is rejected', () => fixture(f => {
  f.remove('test-results-setup');
  const r = f.invoke();
  notPass(r);
  assert.ok(r.cites(/test-results-setup/), `rejection must name the setup report:\n${r.output}`);
}));
test('RED 4846653738: CI uploads the setup suite report', () => {
  const ci = snapshot.get('.github/workflows/ci.yml').toString('utf8');
  const upload = ci.slice(ci.indexOf('Upload QA evidence'));
  assert.match(upload, /^\s+playwright-report-setup\/\s*$/m);
});
test('CONTROL 4846653738: passing setup and main reports raise no setup-report problem', () => fixture(f => {
  const r = f.invoke();
  assert.ok(!r.cites(/test-results-setup/), r.output);
}));
