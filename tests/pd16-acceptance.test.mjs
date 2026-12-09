// PD-16: executable slice applicability contract. RED is committed before implementation.
// Real project-owned sources and reviewed evidence are copied; private datasets/PDFs are never copied.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync, existsSync, rmSync, mkdtempSync, utimesSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';

const ROOT = process.cwd();
const CHANGE = 'add-content-foundation';
const MATRIX = 'docs/qa/improvements/PD-16/validated-bindings.json';
const GLOBAL = 'trace/acceptance-contracts.json';
const SCOPED = `trace/acceptance-${CHANGE}.json`;
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const tracked = spawnSync('git', ['ls-files', '-z'], { cwd: ROOT, encoding: 'utf8' });
assert.equal(tracked.status, 0, 'test inventory needs readable Git tracking');
const paths = new Set(tracked.stdout.split('\0').filter(Boolean));
function collectScripts(dir) {
  for (const entry of readdirSync(join(ROOT, dir), { withFileTypes: true })) {
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory()) collectScripts(path);
    else if (/\.(mjs|js|ts)$/.test(path)) paths.add(path);
  }
}
// Include newly implemented helper files in GREEN runs before their own commit.
collectScripts('scripts');
paths.add(MATRIX);
const snapshot = new Map();
for (const path of paths) {
  if (/^(?:content\/(?:generated|local)\/|docs\/input\/sources\/.*\.pdf$|\.env\.local$)/i.test(path)) throw Error('private path in fixture inventory');
  if (existsSync(join(ROOT, path)) && statSync(join(ROOT, path)).isFile()) snapshot.set(path, readFileSync(join(ROOT, path)));
}
// The slice is archived in the product tree; active-scope fixtures recreate
// its reviewed source location so the prearchive regression contract remains
// executable without treating the archive as a new obligation.
for (const path of [
  "specs/question-catalogue/spec.md",
  "specs/content-ingestion/spec.md",
  "design.md",
  "docs/qa/phase-4/slice-1-g4-evidence-classification.json",
]) {
  const archived = `openspec/changes/archive/2026-12-03-add-content-foundation/${path}`;
  const active = path.startsWith("docs/") ? path : `openspec/changes/add-content-foundation/${path}`;
  if (existsSync(join(ROOT, archived))) snapshot.set(active, readFileSync(join(ROOT, archived)));
}
const approved = JSON.parse(snapshot.get(MATRIX));
const allParts = () => approved.scenarios.flatMap(s => s.parts);
const duePart = () => allParts().find(p => p.proposedDue === 1 && p.status === 'ASSERTION_EVIDENCE_BOUND');
const manualPart = () => allParts().find(p => p.proposedDue === 1 && p.status === 'MANUAL_EXECUTION_EVIDENCE_BOUND');

function fixture(run) {
  const dir = mkdtempSync(join(tmpdir(), 'pd16-gate-'));
  const put = (path, body) => { mkdirSync(dirname(join(dir, path)), { recursive: true }); writeFileSync(join(dir, path), body); };
  const remove = path => rmSync(join(dir, path), { recursive: true, force: true });
  const read = path => readFileSync(join(dir, path), 'utf8');
  const matrix = mutate => { const m = JSON.parse(read(MATRIX)); mutate(m); put(MATRIX, JSON.stringify(m, null, 2) + '\n'); };
  const invoke = (args = [`--mode=artifact`, '--change', CHANGE]) => {
    const r = spawnSync(process.execPath, ['scripts/check-acceptance-methods.mjs', ...args], { cwd: dir, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
    assert.equal(r.signal, null, 'gate must finish normally');
    return { ...r, output: (r.stdout ?? '') + (r.stderr ?? ''), json: () => JSON.parse(read(SCOPED)) };
  };
  try {
    for (const [path, bytes] of snapshot) put(path, bytes);
    remove("openspec/changes/archive");
    assert.equal(sha(readFileSync(join(dir, 'scripts/check-acceptance-methods.mjs'))), sha(snapshot.get('scripts/check-acceptance-methods.mjs')), 'real checker is copied byte-identically');
    assert.ok(!existsSync(join(dir, 'content/generated')));
    assert.ok(!existsSync(join(dir, 'content/local')));
    run({ dir, put, remove, read, matrix, invoke });
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
const blocked = r => assert.notEqual(r.status, 0, r.output);
const scopedArgs = ['--mode=artifact', '--change', CHANGE];

test('current slice evidence earns only 90 parts; all 215 method pairs and 120 scenario parts remain visible', () => fixture(f => {
  const r = f.invoke();
  assert.equal(r.status, 0, r.output);
  const m = r.json();
  assert.equal(m.selectedChange, CHANGE);
  assert.equal(m.result, 'PASS');
  assert.equal(Object.values(m.contracts).flat().length, 215);
  assert.equal(Object.values(m.contracts).flat().filter(p => p.status === 'artifact-ok').length, 16);
  assert.equal(Object.values(m.contracts).flat().filter(p => p.status === 'not-due').length, 199);
  assert.equal(m.scenarioParts.length, 120);
  assert.equal(m.scenarioParts.filter(p => p.dueCurrent === true).length, 90);
  assert.deepEqual(m.summary, { currentParts: 90, checkedCurrentParts: 90, laterParts: 30 });
  assert.match(r.output, /Scope:\s*90 current scenario part\(s\)/);
}));
test('scoped evidence never overwrites the global/release acceptance artifact', () => fixture(f => {
  const before = f.read(GLOBAL);
  const r = f.invoke();
  assert.equal(f.read(GLOBAL), before, 'active-slice evidence must stay separate');
  assert.equal(r.status, 0, r.output);
}));
test('CONTROL global artifact audit still rejects missing later/full-MVP evidence', () => fixture(f => {
  const r = f.invoke(['--mode=artifact']);
  blocked(r);
  const m = JSON.parse(f.read(GLOBAL));
  assert.equal(Object.values(m.contracts).flat().length, 215);
  assert.match(r.output, /FAIL\s+\[FR-16\]/);
}));
test('CONTROL global existence gate keeps its approved mechanisms and waivers', () => fixture(f => {
  const r = f.invoke(['--mode=existence']);
  assert.equal(r.status, 0, r.output);
}));
for (const [name, args] of [
  ['unknown selected change', ['--mode=artifact', '--change', 'add-typo']],
  ['future UI change remains unsupported', ['--mode=artifact', '--change', 'add-practice-session']],
  ['unknown flag', [...scopedArgs, '--scope', 'invented']],
  ['arbitrary ID escape hatch', [...scopedArgs, '--ids', 'FR-1']],
  ['duplicate selection', [...scopedArgs, '--change', CHANGE]],
  ['path traversal selection', ['--mode=artifact', '--change', '../specs']],
  ['release plus active selector', [...scopedArgs, '--release']],
  ['existence plus active selector', ['--mode=existence', '--change', CHANGE]],
]) test(`CLI fails closed: ${name}`, () => fixture(f => assert.equal(f.invoke(args).status, 2)));

for (const [name, mutate] of [
  ['missing method binding', m => m.pairs.pop()],
  ['duplicate method binding', m => m.pairs.push(structuredClone(m.pairs[0]))],
  ['unknown method binding', m => m.pairs[0].id = 'FR-999'],
  ['missing scenario', m => m.scenarios.pop()],
  ['duplicate scenario part', m => m.scenarios[0].parts.push(structuredClone(m.scenarios[0].parts[0]))],
  ['current scenario silently deferred', m => m.scenarios[0].parts[0].proposedDue = 8],
  ['faked executed assertion', m => m.scenarios[0].parts[0].executionEvidence[0].observedResult = 'failed'],
  ['empty current scope', m => { for (const s of m.scenarios) for (const p of s.parts) if (p.proposedDue === 1) p.proposedDue = 8; }],
]) test(`reviewed matrix rejects ${name}`, () => fixture(f => { f.matrix(mutate); blocked(f.invoke()); }));
test('missing reviewed matrix cannot fall back to requirement ID traces', () => fixture(f => { f.remove(MATRIX); blocked(f.invoke()); }));
test('malformed reviewed matrix cannot fall back to a passing file-presence heuristic', () => fixture(f => { f.put(MATRIX, '{'); blocked(f.invoke()); }));
for (const path of ['docs/requirements.md', 'docs/mvp-capability-plan.md', 'openspec/specs/app-shell/spec.md', 'openspec/changes/add-content-foundation/specs/content-ingestion/spec.md']) {
  test(`source drift invalidates applicability: ${path}`, () => fixture(f => { f.put(path, f.read(path) + '\nUnreviewed source drift.\n'); blocked(f.invoke()); }));
}
test('new baseline capability cannot disappear from the reviewed scope inventory', () => fixture(f => { f.put('openspec/specs/unreviewed/spec.md', '# New baseline\n'); blocked(f.invoke()); }));
test('missing exact executed assertion source fails rather than accepting another @trace file', () => fixture(f => {
  f.remove(duePart().executionEvidence[0].file);
  blocked(f.invoke());
}));
test('changed assertion source invalidates the historical execution binding', () => fixture(f => {
  const path = duePart().executionEvidence[0].file;
  f.put(path, f.read(path) + '\n// changed after recorded execution\n');
  blocked(f.invoke());
}));
test('changed manual setup evidence cannot be treated as the reviewed transcript', () => fixture(f => {
  const path = manualPart().manualEvidence[0].path;
  f.put(path, f.read(path) + '\nUnreviewed transcript edit.\n');
  blocked(f.invoke());
}));
test('missing manual source-free/setup evidence stays unearned', () => fixture(f => {
  f.remove(manualPart().manualEvidence[0].path);
  blocked(f.invoke());
}));
test('recorded current execution must remain fresh', () => fixture(f => {
  blocked(f.invoke([...scopedArgs, '--max-age-hours', '0.000001']));
}));
test('an unmapped archive from any dependency branch fails closed', () => fixture(f => {
  f.put('openspec/changes/archive/2026-12-01-add-unmapped/tasks.md', '# Historical fixture archive\n');
  blocked(f.invoke());
}));
// Regression: PR #4 review 4846092992 — this test used to copy the gitignored
// local test-results/.last-run.json from the working tree, so it threw on a
// clean checkout. Deliberate change: the browser report data is now supplied
// explicitly inside the temporary fixture (main and setup suites), with a
// failing-report control below. Expectations are otherwise unchanged.
const restoreReviewedArchives = f => {
  for (const [path, bytes] of snapshot) {
    if (path.startsWith('openspec/changes/archive/2026-12-03-add-content-foundation/') ||
        path.startsWith('openspec/changes/archive/2026-12-03-add-app-shell/')) {
      f.put(path, bytes);
    }
  }
};
const PASSED_RUN = '{\n  "status": "passed",\n  "failedTests": []\n}\n';
// Deliberate change (PR #4 review 4846092720 + 4846092966, owner approval
// docs/qa/improvements/PD-16/owner-approval-pr4-review.md): the incremental
// union now owes every part and pair whose approved due slice is an archived
// slice. That adds the 7 inherited proposedDue-2 parts (95 -> 102 current,
// 30 -> 23 later) and the dueSlice-2 pairs the old union reported not-due.
// NFR-7 is due in slice 5. The reviewed vision report supplies the NFR-20 and
// NFR-30 evidence; the control below removes it to reproduce COR-8.
// Deliberate change (owner decision 2026-12-09, docs/qa/improvements/PD-16/
// owner-approval-nfr-26-27-31.md): NFR-26, NFR-27 and NFR-31 are earned in
// slice 2 by six new scenario parts (102 -> 108 current, 125 -> 131 parts), so
// the incremental scope now passes; the control after it removes one binding.
const UNEARNED_SLICE2 = /^Due obligation (NFR-(?:26|27|31)) (eval|local-verifiable) \(approved dueSlice 2\) lacks scenario proof/;
const MISSING_VISION = /^Supplied vision-verify evidence fails: live check:vision(?::| NOT-EARNED:) \[missing-evidence\] (NFR-(?:20|30)) for slice 2: no valid, met vision verdict(?: \(slice archived; evidence is due\))?$/;
test('incremental scope verifies both reviewed archived slices and passes with every dueSlice-2 obligation bound', () => fixture(f => {
  restoreReviewedArchives(f);
  f.put('test-results/.last-run.json', PASSED_RUN);
  f.put('test-results-setup/.last-run.json', PASSED_RUN);
  const r = f.invoke([...scopedArgs, '--incremental']);
  assert.match(r.output, /108 current scenario part\(s\); 23 later part\(s\)/);
  const m = r.json();
  assert.deepEqual(m.problems, [], r.output);
  assert.equal(m.result, 'PASS', r.output);
  assert.equal(r.status, 0, r.output);
  assert.equal(m.scenarioParts.length, 131);
  assert.equal(m.scenarioParts.filter(p => p.dueCurrent && p.status === 'not-earned').length, 0, r.output);
}));
test('CONTROL incremental scope blocks again when a dueSlice-2 NFR loses its scenario binding', () => fixture(f => {
  restoreReviewedArchives(f);
  f.put('test-results/.last-run.json', PASSED_RUN);
  f.put('test-results-setup/.last-run.json', PASSED_RUN);
  const path = 'docs/qa/improvements/PD-16/validated-bindings.json';
  const matrix = JSON.parse(f.read(path));
  for (const key of ['NFR-31|local-verifiable', 'NFR-26|eval']) {
    const pair = matrix.pairs.find(p => `${p.id}|${p.method}` === key);
    assert.ok(pair.scenarioKeys.length > 0, 'tamper must remove an actual binding');
    pair.scenarioKeys = [];
  }
  f.put(path, JSON.stringify(matrix, null, 2) + '\n');
  const r = f.invoke([...scopedArgs, '--incremental']);
  blocked(r);
  const pairs = r.json().problems.map(p => p.match(UNEARNED_SLICE2)).filter(Boolean);
  assert.deepEqual(pairs.map(([, id, method]) => `${id}|${method}`).sort(), ['NFR-26|eval', 'NFR-31|local-verifiable'], r.output);
}));
test('CONTROL incremental scope blocks when the due NFR-20 and NFR-30 visual evidence is missing', () => fixture(f => {
  restoreReviewedArchives(f);
  f.put('test-results/.last-run.json', PASSED_RUN);
  f.put('test-results-setup/.last-run.json', PASSED_RUN);
  const path = 'docs/qa/vision-report.json';
  const report = JSON.parse(f.read(path));
  const priorLength = report.entries.length;
  report.entries = report.entries.filter(entry => {
    if (entry.slice !== 2 || !entry.requirements.some(id => id === 'NFR-20' || id === 'NFR-30')) return true;
    f.remove(entry.screenshot);
    return false;
  });
  assert.ok(report.entries.length < priorLength, 'tamper must remove actual reviewed evidence');
  f.put(path, JSON.stringify(report));
  const r = f.invoke([...scopedArgs, '--incremental']);
  blocked(r);
  const problems = r.json().problems;
  const vision = problems.map(p => p.match(MISSING_VISION)).filter(Boolean);
  assert.deepEqual([...new Set(vision.map(([, id]) => id))].sort(), ['NFR-20', 'NFR-30'], r.output);
}));
test('CONTROL incremental scope rejects explicit failing browser report data (4846092992)', () => fixture(f => {
  restoreReviewedArchives(f);
  f.put('test-results/.last-run.json', '{"status":"failed","failedTests":["fixture-failure"]}\n');
  f.put('test-results-setup/.last-run.json', PASSED_RUN);
  blocked(f.invoke([...scopedArgs, '--incremental']));
}));
test('fresh failed later E2E evidence vetoes a not-due label and successful sibling HTML', () => fixture(f => {
  f.put('test-results/.last-run.json', '{"status":"failed"}\n');
  f.put('playwright-report/index.html', '<html>Successful-looking sibling</html>');
  blocked(f.invoke());
}));
test('a waiver cannot hide a known fresh failed later run', () => fixture(f => {
  f.put('test-results/.last-run.json', '{"status":"failed"}\n');
  f.put('docs/qa/waivers/synthetic-later.md', '# Synthetic\nStatus: open\nFR-16\n');
  blocked(f.invoke());
}));
test('malformed supplied live vision verdict vetoes deferred vision evidence', () => fixture(f => {
  f.put('docs/qa/vision-report.json', '{');
  blocked(f.invoke());
}));
test('unbound supplied met:true vision verdict cannot earn or hide acceptance', () => fixture(f => {
  f.put('docs/qa/vision-report.json', '{"met":true,"requirements":{}}');
  blocked(f.invoke());
}));
test('stale supplied vision verdict is never suppressed as later/not-due', () => fixture(f => {
  f.put('docs/qa/vision-report.json', '{"met":true,"requirements":{}}');
  const old = new Date(Date.now() - 200 * 3_600_000);
  utimesSync(join(f.dir, 'docs/qa/vision-report.json'), old, old);
  blocked(f.invoke());
}));
