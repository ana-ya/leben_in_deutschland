// Proposed acceptance contract, intentionally RED against the unchanged checker.
// Run from the repository root: node --test docs/qa/improvements/PD-16/regression.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync, utimesSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const sourceRoot = process.cwd();
const scripts = ['check-acceptance-methods.mjs', 'check-vision.mjs'];
const hash = data => createHash('sha256').update(data).digest('hex');
const current = 'add-content-foundation';
const plan = `<!-- slice-table:start -->
| # | Change name | Baseline specs touched | MVP FRs | NFRs travelled | Depends on | Parallel |
|---|---|---|---|---|---|---|
| 1 | \`add-content-foundation\` | content-ingestion | FR-1, FR-4 | — | — | serialize |
| 2 | \`add-app-shell\` | app-shell | FR-14 | — | 1 | serialize |
| 5 | \`add-practice-session\` | practice-session | FR-16 | — | 2 | serialize |
<!-- slice-table:end -->
<!-- vision-schedule:start -->
| Requirement | Due with slice(s) | Screens |
|---|---|---|
| FR-4 | 5 | S4 |
<!-- vision-schedule:end -->
`;
// Proposed machine binding: the eventual implementation must also verify these
// scenario anchors and coverage against approved source specs. This fixture
// supplies real anchors, not arbitrary ID exclusions.
const schedule = rows => `<!-- acceptance-schedule:start -->
| Requirement | Method | Scenario anchor | Due with slice(s) |
|---|---|---|---|
${rows.map(([id, method, anchor, slices]) => `| ${id} | ${method} | openspec/specs/fixture/spec.md#${anchor} | ${slices} |`).join('\n')}
<!-- acceptance-schedule:end -->\n`;
function fixture(rows, bindings, run) {
  const dir = mkdtempSync(join(tmpdir(), 'pd16-acceptance-'));
  const put = (path, body) => { mkdirSync(dirname(join(dir, path)), { recursive: true }); writeFileSync(join(dir, path), body); };
  try {
    for (const script of scripts) {
      const bytes = readFileSync(join(sourceRoot, 'scripts', script));
      put(`scripts/${script}`, bytes);
      assert.equal(hash(readFileSync(join(dir, 'scripts', script))), hash(bytes), 'fixture checker must be byte-identical');
    }
    put('docs/requirements.md', '| ID | Phase | Area | Requirement | Verification |\n|---|---|---|---|---|\n' + rows.map(([id, phase, methods]) => `| ${id} | ${phase} | Fixture | Fixture obligation | verify: ${methods} |`).join('\n'));
    put('docs/mvp-capability-plan.md', plan + schedule(bindings));
    put('openspec/specs/fixture/spec.md', '# Fixture contract\n' + [...new Set(bindings.map(r => r[2]))].map(anchor => `### ${anchor}\nFixture scenario.\n`).join('\n'));
    put('package.json', JSON.stringify({ scripts: { 'test:run': 'node --test', 'test:e2e': 'playwright test', 'check:a11y': 'node scripts/check-a11y.mjs', 'check:vision': 'node scripts/check-vision.mjs' }, devDependencies: { '@playwright/test': 'fixture-only' } }));
    // Scaffold existence must not make all subsequent capabilities due.
    put('app/page.tsx', 'export default function Page() { return null; }\n');
    put('content/fixture/example.json', '{}\n');
    const invoke = args => {
      const r = spawnSync(process.execPath, ['scripts/check-acceptance-methods.mjs', '--mode=artifact', ...args], { cwd: dir, encoding: 'utf8' });
      assert.equal(r.signal, null);
      const map = JSON.parse(readFileSync(join(dir, 'trace/acceptance-contracts.json'), 'utf8'));
      return { ...r, output: r.stdout + r.stderr, contracts: map.contracts };
    };
    run({ dir, put, invoke });
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
const rows = [['FR-1','MVP','local-verifiable'], ['FR-16','MVP','e2e']];
const bindings = [['FR-1','local-verifiable','dataset',1], ['FR-16','e2e','screen',5]];
const trace = ({put}) => put('tests/dataset.test.mjs', '// @trace FR-1\n');

test('RED R1: later UI is visible not-due, while slice 1 trace evidence is checked', () => fixture(rows, bindings, f => {
  trace(f);
  const r = f.invoke(['--change', current]);
  assert.equal(r.status, 0, r.output);
  assert.equal(r.contracts['FR-16'][0].status, 'not-due');
  assert.equal(r.contracts['FR-1'][0].status, 'artifact-ok');
}));
test('RED R2: FR-4 dataset due now, a11y due with practice; ID ownership alone is insufficient', () => fixture([['FR-4','MVP','local-verifiable, a11y']], [['FR-4','local-verifiable','dataset',1],['FR-4','a11y','screen',5]], f => {
  f.put('tests/image.test.mjs', '// @trace FR-4\n');
  const r = f.invoke(['--change', current]);
  assert.equal(r.status, 0, r.output);
  assert.equal(r.contracts['FR-4'].find(e => e.method === 'a11y').status, 'not-due');
}));
test('RED R3: Future row is distinct not-due, never artifact-ok or waived', () => fixture([['FR-1','MVP','local-verifiable'],['FR-43','Future','e2e']], [['FR-1','local-verifiable','dataset',1]], f => {
  trace(f);
  const r = f.invoke(['--change', current]);
  assert.equal(r.status, 0, r.output);
  assert.equal(r.contracts['FR-43'][0].status, 'not-due');
}));
test('RED R4: unknown change must fail closed even when all artifacts happen to exist', () => fixture([rows[0]], [bindings[0]], f => {
  trace(f);
  assert.notEqual(f.invoke(['--change','add-typo']).status, 0);
}));
test('RED R5: unmapped declared method must fail closed, not disappear from scoped audit', () => fixture([rows[0]], [], f => {
  trace(f);
  assert.notEqual(f.invoke(['--change',current]).status, 0);
}));
test('RED R6: duplicate binding must fail closed even with a passing trace', () => fixture([rows[0]], [bindings[0],bindings[0]], f => {
  trace(f);
  assert.notEqual(f.invoke(['--change',current]).status, 0);
}));
test('RED R7: current UI obligation becomes due before archive, avoiding circular archive prerequisite', () => fixture([['FR-4','MVP','vision-verify']], [['FR-4','vision-verify','screen',5]], f => {
  f.put('trace/acceptance-contracts.json', JSON.stringify({contracts: {'FR-4': [{method: 'vision-verify'}]}}));
  const r = f.invoke(['--change','add-practice-session']);
  assert.notEqual(r.status, 0, r.output);
}));
test('RED R8: arbitrary --ids selection is rejected, never an escape hatch', () => fixture([rows[0]], [bindings[0]], f => {
  trace(f);
  assert.notEqual(f.invoke(['--change',current,'--ids','FR-1']).status, 0);
}));
test('CONTROL C1: missing slice-1 trace still fails in scoped invocation', () => fixture(rows,bindings,f => {
  const r = f.invoke(['--change',current]);
  assert.notEqual(r.status,0);
  assert.match(r.output,/FAIL\s+\[FR-1\]/);
}));
test('CONTROL C2: default global mode stays red until all declared artifacts exist', () => fixture(rows,bindings,f => {
  trace(f);
  const r = f.invoke([]);
  assert.notEqual(r.status,0);
  assert.match(r.output,/FAIL\s+\[FR-16\]/);
}));
test('CONTROL C3: stale due artifact remains a failure', () => fixture([['FR-1','MVP','e2e']], [['FR-1','e2e','dataset',1]], f => {
  f.put('test-results/.last-run.json','{"status":"passed"}');
  const past = new Date(Date.now() - 200 * 3600000);
  utimesSync(join(f.dir,'test-results/.last-run.json'),past,past);
  const r = f.invoke(['--change',current]);
  assert.notEqual(r.status,0);
  assert.match(r.output,/stale/);
}));
test('CONTROL C4: fresh failing run vetoes sibling HTML evidence', () => fixture([['FR-1','MVP','e2e']], [['FR-1','e2e','dataset',1]], f => {
  f.put('test-results/.last-run.json','{"status":"failed"}');
  f.put('playwright-report/index.html','<html>Report of a failing run</html>');
  const r = f.invoke(['--change',current]);
  assert.notEqual(r.status,0);
  assert.match(r.output,/status is "failed"/);
}));
test('CONTROL C5: archived earlier obligation is not hidden by selecting a later change', () => fixture(rows,bindings,f => {
  f.put('openspec/changes/archive/2026-12-01-add-content-foundation/tasks.md','# fixture archive marker, not a production archive\n');
  f.put('test-results/.last-run.json','{"status":"passed"}');
  const r = f.invoke(['--change','add-practice-session']);
  assert.notEqual(r.status,0);
  assert.match(r.output,/FAIL\s+\[FR-1\]/);
}));
test('RED R9: unknown scope flag is rejected even when artifacts exist', () => fixture([rows[0]], [bindings[0]], f => {
  trace(f);
  assert.notEqual(f.invoke(['--change',current,'--scope','invented']).status, 0);
}));
test('RED R10: binding to an undeclared requirement is rejected, never ignored', () => fixture([rows[0]], [bindings[0],['FR-999','local-verifiable','unknown',1]], f => {
  trace(f);
  assert.notEqual(f.invoke(['--change',current]).status, 0);
}));
test('CONTROL C6: default global mode retains a Future missing-artifact failure', () => fixture([rows[0],['FR-43','Future','e2e']], [bindings[0]], f => {
  trace(f);
  const r = f.invoke([]);
  assert.notEqual(r.status,0);
  assert.match(r.output,/FAIL\s+\[FR-43\]/);
}));
test('CONTROL C7: archived obligation outside selected change dependencies remains due', () => fixture(rows,bindings,f => {
  trace(f);
  f.put('openspec/changes/archive/2026-12-01-add-practice-session/tasks.md','# fixture archive marker, not a production archive\n');
  const r = f.invoke(['--change','add-app-shell']);
  assert.notEqual(r.status,0);
  assert.match(r.output,/FAIL\s+\[FR-16\]/);
}));
