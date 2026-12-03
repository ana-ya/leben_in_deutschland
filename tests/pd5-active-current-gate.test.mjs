// PD-5 follow-up RED: task 6.8 may be exempted only by an exact current-gate contract.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync, rmSync, mkdtempSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';

const ROOT = process.cwd();
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };

function fixture(mutateReview = () => {}, mutateTrace = () => {}) {
  const dir = mkdtempSync(join(tmpdir(), 'pd5-current-gate-'));
  const put = (path, body) => { mkdirSync(dirname(join(dir, path)), { recursive: true }); writeFileSync(join(dir, path), body); };
  const git = (...args) => { const r = spawnSync('git', args, { cwd: dir, env, encoding: 'utf8' }); assert.equal(r.status, 0, r.stdout + r.stderr); };
  try {
    put('scripts/check-trajectory.mjs', readFileSync(join(ROOT, 'scripts/check-trajectory.mjs')));
    put('scripts/check-active-trajectory.mjs', readFileSync(join(ROOT, 'scripts/check-active-trajectory.mjs')));
    put('scripts/check-traceability.mjs', "console.log('Scope: 1 requirement(s)'); console.log('Result: PASS');\n");
    put('docs/current-state.md', '# State\nCurrent phase: Phase 4\n');
    put('openspec/changes/add-example/design.md', '# Design\n');
    put('openspec/changes/add-example/tasks.md', '# Tasks\n\n- [x] 1.1 Build the value.\n- [ ] 6.8 Run traceability and trajectory.\n- [ ] 9.1 Archive the OpenSpec change.\n');
    put('lib/example/value.ts', 'export const value = 1;\n');
    put('docs/qa/example-review.md', '# Independent review\n');
    const sources = {
      'openspec/changes/add-example/design.md': sha(readFileSync(join(dir, 'openspec/changes/add-example/design.md'))),
      'openspec/changes/add-example/tasks.md': sha(readFileSync(join(dir, 'openspec/changes/add-example/tasks.md'))),
      'lib/example/value.ts': sha(readFileSync(join(dir, 'lib/example/value.ts'))),
    };
    const review = {
      change: 'add-example', scope: 'add-example', clean: true, blockers: 0,
      reviewers: ['independent-reviewer'], findings: [],
      reviewBinding: { generatedAt: new Date().toISOString(), maker: 'maker', reviewer: 'independent-reviewer', sources,
        reports: [{ path: 'docs/qa/example-review.md', sha256: sha(readFileSync(join(dir, 'docs/qa/example-review.md'))) }], lifecycleTasks: [
          { id: '6.8', kind: 'current-gate', checks: ['traceability', 'trajectory'], commands: ['node scripts/check-traceability.mjs', 'node scripts/check-trajectory.mjs --change add-example'] },
          { id: '9.1', kind: 'archive' },
        ] },
    };
    mutateReview(review);
    put('openspec/changes/add-example/review-findings.json', JSON.stringify(review, null, 2));
    mutateTrace({ put });
    git('init', '-q'); git('add', '.');
    git('-c', 'core.hooksPath=/dev/null', '-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', '-c', 'commit.gpgsign=false', 'commit', '-qm', 'Synthetic active gate\n\nSlice: add-example');
    const r = spawnSync(process.execPath, ['scripts/check-trajectory.mjs', '--change', 'add-example'], { cwd: dir, env, encoding: 'utf8' });
    return { status: r.status, output: r.stdout + r.stderr };
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

test('exact current-gate task 6.8 is the only permitted self-verification exception', () => {
  const r = fixture();
  assert.equal(r.status, 0, r.output);
});

test('current-gate commands must match traceability plus selected trajectory exactly', () => {
  const r = fixture(review => { review.reviewBinding.lifecycleTasks[0].commands = ['npm run test:run']; });
  assert.notEqual(r.status, 0, r.output);
});

test('current-gate fails when traceability execution fails or is empty', () => {
  const r = fixture(() => {}, ({ put }) => put('scripts/check-traceability.mjs', "console.log('Scope: 0 requirement(s)'); console.log('Result: NOT-EARNED'); process.exit(1);\n"));
  assert.notEqual(r.status, 0, r.output);
});
