// PD-5 active-change contract: executable RED before production implementation.
// Disposable repositories contain synthetic process evidence. No real hook is bypassed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, rmSync, mkdtempSync, renameSync, chmodSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';

const ROOT = process.cwd(), CHANGE = 'add-example';
const ACTIVE = `openspec/changes/${CHANGE}`;
const JSON_OUT = `trace/trajectory-${CHANGE}.json`;
const REPORT_OUT = `docs/qa/trajectory-${CHANGE}-report.md`;
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const producer = readFileSync('scripts/check-trajectory.mjs');
const GIT_ENV = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };

function fixture(run, options = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'pd5-active-'));
  const put = (path, body) => { mkdirSync(dirname(join(dir, path)), { recursive: true }); writeFileSync(join(dir, path), body); };
  const read = path => readFileSync(join(dir, path), 'utf8');
  const remove = path => rmSync(join(dir, path), { recursive: true, force: true });
  const git = (...args) => {
    const r = spawnSync('git', args, { cwd: dir, encoding: 'utf8', env: GIT_ENV });
    assert.equal(r.status, 0, r.stdout + r.stderr);
    return r.stdout.trim();
  };
  const commit = (message = `test: synthetic active review\n\nSlice: ${CHANGE}`) => {
    git('add', '.');
    // This is a separate synthetic repository without installed project hooks.
    git('-c', 'core.hooksPath=/dev/null', '-c', 'commit.gpgsign=false', '-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '-qm', message);
  };
  const review = mutate => { const r = JSON.parse(read(`${ACTIVE}/review-findings.json`)); mutate(r); put(`${ACTIVE}/review-findings.json`, JSON.stringify(r, null, 2)); };
  const rebind = () => review(r => { for (const path of Object.keys(r.reviewBinding.sources)) r.reviewBinding.sources[path] = sha(readFileSync(join(dir, path))); });
  const invoke = (args = ['--change', CHANGE]) => {
    const r = spawnSync(process.execPath, ['scripts/check-trajectory.mjs', ...args], { cwd: dir, encoding: 'utf8', env: GIT_ENV, maxBuffer: 8 * 1024 * 1024 });
    assert.equal(r.signal, null);
    return { ...r, output: (r.stdout ?? '') + (r.stderr ?? ''), json: () => JSON.parse(read(JSON_OUT)) };
  };
  function copyScripts(rel = 'scripts') {
    for (const e of readdirSync(join(ROOT, rel), { withFileTypes: true })) {
      const p = `${rel}/${e.name}`;
      if (e.isDirectory()) copyScripts(p);
      else if (/\.mjs$/.test(p)) put(p, readFileSync(join(ROOT, p)));
    }
  }
  try {
    copyScripts();
    assert.equal(sha(readFileSync(join(dir, 'scripts/check-trajectory.mjs'))), sha(producer), 'producer copy must be byte-identical');
    put('docs/current-state.md', '# Synthetic state\nCurrent phase: Phase 4\nLast completed gate: G3\n');
    put(`${ACTIVE}/design.md`, '# Synthetic active design\nImplement one pure value.\n');
    put(`${ACTIVE}/tasks.md`, '# Synthetic active tasks\n\n- [x] 1.1 Build the value.\n- [x] 2.1 Validate the value.\n- [ ] 9.1 Archive the OpenSpec change.\n');
    put('lib/example/value.ts', 'export const value = 1;\n');
    put('docs/qa/example-review.md', '# Synthetic independent review\nNo confirmed or contested findings.\n');
    const sources = Object.fromEntries([`${ACTIVE}/design.md`, `${ACTIVE}/tasks.md`, 'lib/example/value.ts'].map(p => [p, sha(readFileSync(join(dir, p)))]));
    put(`${ACTIVE}/review-findings.json`, JSON.stringify({
      change: CHANGE, scope: CHANGE, clean: true, blockers: 0, reviewers: ['fixture-independent-reviewer'], findings: [],
      reviewBinding: { generatedAt: new Date().toISOString(), maker: 'fixture-maker', reviewer: 'fixture-independent-reviewer', sources,
        reports: [{ path: 'docs/qa/example-review.md', sha256: sha(readFileSync(join(dir, 'docs/qa/example-review.md'))) }],
        lifecycleTasks: [{ id: '9.1', kind: 'archive' }] },
    }, null, 2));
    git('init', '-q');
    commit(options.message);
    run({ dir, put, read, remove, git, commit, review, rebind, invoke });
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
const blocked = r => assert.notEqual(r.status, 0, r.output);

test('valid active first slice earns a strict prearchive audit without creating an archive', () => fixture(f => {
  const r = f.invoke();
  assert.equal(r.status, 0, r.output);
  assert.equal(r.json().result, 'PASS');
  assert.equal(r.json().selectedChange, CHANGE);
  assert.ok(existsSync(join(f.dir, REPORT_OUT)));
  assert.ok(!existsSync(join(f.dir, 'openspec/changes/archive')));
}));
test('active reports never overwrite the archive/default report or JSON', () => fixture(f => {
  f.put('trace/trajectory.json', '{"archiveOnlySentinel":true}\n');
  f.put('docs/qa/trajectory-report.md', '# Archive-only sentinel\n');
  const r = f.invoke();
  assert.equal(f.read('trace/trajectory.json'), '{"archiveOnlySentinel":true}\n');
  assert.equal(f.read('docs/qa/trajectory-report.md'), '# Archive-only sentinel\n');
  assert.equal(r.status, 0, r.output);
}));
test('CONTROL default and release still reject empty archive scope after a valid active audit', () => fixture(f => {
  f.invoke();
  for (const args of [[], ['--release']]) {
    const r = f.invoke(args);
    assert.equal(r.status, 1, r.output);
    assert.match(r.output, /Result: NOT-EARNED/);
    assert.match(r.output, /Scope: 0 archived slice/);
  }
}));
test('active evidence cannot satisfy default release freshness', () => fixture(f => {
  f.invoke();
  f.remove('trace/trajectory.json'); f.remove('docs/qa/trajectory-report.md');
  blocked(f.invoke(['--release', '--check-fresh']));
}));
for (const [name, args] of [
  ['release mixed with active', ['--change', CHANGE, '--release']],
  ['unknown flag', ['--change', CHANGE, '--invented']],
  ['unknown change', ['--change', 'missing-change']],
  ['traversal change', ['--change', '../specs']],
  ['duplicate selector', ['--change', CHANGE, '--change', CHANGE]],
  ['missing selector value', ['--change']],
]) test(`active CLI rejects ${name}`, () => fixture(f => assert.equal(f.invoke(args).status, 2)));

test('missing active independent review is blocking', () => fixture(f => { f.remove(`${ACTIVE}/review-findings.json`); blocked(f.invoke()); }));
test('unclean active independent review is blocking', () => fixture(f => { f.review(r => r.clean = false); blocked(f.invoke()); }));
test('a clean flag cannot hide open confirmed findings', () => fixture(f => {
  f.review(r => { r.findings = [{ id: 'OPEN', status: 'open', disposition: 'fix', severity: 'major' }]; r.blockers = 1; });
  blocked(f.invoke());
}));
test('a clean flag cannot hide contested findings', () => fixture(f => {
  f.review(r => r.findings = [{ id: 'CONTESTED', status: 'contested', severity: 'minor' }]);
  blocked(f.invoke());
}));
test('missing independent source bindings are blocking', () => fixture(f => { f.review(r => delete r.reviewBinding); blocked(f.invoke()); }));
test('stale recorded review is blocking even if the file was just copied', () => fixture(f => {
  f.review(r => r.reviewBinding.generatedAt = new Date(Date.now() - 200 * 3_600_000).toISOString());
  blocked(f.invoke());
}));
test('maker and reviewer cannot be the same identity', () => fixture(f => { f.review(r => r.reviewBinding.reviewer = r.reviewBinding.maker); blocked(f.invoke()); }));
test('missing independent review report is blocking', () => fixture(f => { f.remove('docs/qa/example-review.md'); blocked(f.invoke()); }));
test('changed review report invalidates the pinned verdict', () => fixture(f => { f.put('docs/qa/example-review.md', '# Edited after review\n'); blocked(f.invoke()); }));
test('changed implementation invalidates the recorded review', () => fixture(f => { f.put('lib/example/value.ts', 'export const value = 2;\n'); blocked(f.invoke()); }));
test('new product code in a genuine slice commit must be bound by the review', () => fixture(f => {
  f.put('lib/example/unreviewed.ts', 'export const unreviewed = true;\n'); f.commit();
  blocked(f.invoke());
}));
test('missing active design is blocking', () => fixture(f => { f.remove(`${ACTIVE}/design.md`); blocked(f.invoke()); }));
test('unchecked build task remains blocking after source hashes are refreshed', () => fixture(f => {
  f.put(`${ACTIVE}/tasks.md`, f.read(`${ACTIVE}/tasks.md`).replace('[x] 1.1', '[ ] 1.1')); f.rebind();
  blocked(f.invoke());
}));
test('an archive-looking task is not exempt without its explicit lifecycle ID', () => fixture(f => {
  f.review(r => r.reviewBinding.lifecycleTasks = []);
  blocked(f.invoke());
}));
test('a build task cannot be laundered into the archive lifecycle allowlist', () => fixture(f => {
  f.put(`${ACTIVE}/tasks.md`, f.read(`${ACTIVE}/tasks.md`).replace('[x] 1.1', '[ ] 1.1')); f.rebind();
  f.review(r => r.reviewBinding.lifecycleTasks.push({ id: '1.1', kind: 'archive' }));
  blocked(f.invoke());
}));
test('missing exact Slice trailer remains blocking', () => fixture(f => blocked(f.invoke()), { message: 'test: no slice trailer' }));
test('mentioning a Slice trailer inside prose is not an anchored trailer', () => fixture(f => blocked(f.invoke()), { message: `test: prose\n\nNote about Slice: ${CHANGE}` }));
test('a longer slice name cannot satisfy the selected Slice trailer', () => fixture(f => blocked(f.invoke()), { message: `test: prefix collision\n\nSlice: ${CHANGE}-other` }));
test('unreadable Git history is blocking rather than a skipped scope check', () => fixture(f => {
  renameSync(join(f.dir, '.git'), join(f.dir, '.git-unavailable')); blocked(f.invoke());
}));
function archive(f, { clean = true, domain = 'other' } = {}) {
  const name = 'add-prior', path = `openspec/changes/archive/2026-12-01-${name}`;
  f.put(`${path}/design.md`, '# Prior design\n'); f.put(`${path}/tasks.md`, '- [x] 1.1 Prior implementation\n');
  f.put(`${path}/review-findings.json`, JSON.stringify({ clean }));
  f.put(`lib/${domain}/prior.ts`, 'export const prior = true;\n');
  f.commit(`test: synthetic prior archive\n\nSlice: ${name}`);
}
test('valid prior archive obligations stay in the active audit', () => fixture(f => {
  archive(f);
  const r = f.invoke(); assert.equal(r.status, 0, r.output);
  assert.ok(r.json().slices.some(row => /add-prior/.test(row.slice)));
}));
test('invalid prior archive cannot be hidden behind a valid selected active change', () => fixture(f => {
  archive(f, { clean: false }); blocked(f.invoke());
}));
test('active/prior domain overlap is strict without requiring an extra strictness flag', () => fixture(f => {
  archive(f, { domain: 'example' }); blocked(f.invoke());
}));

// Native consumer invocation tests. A PATH observer records the real child argv,
// then runs the real Node binary. The synthetic acceptance child deliberately FAILS;
// it cannot turn missing evidence into a battery PASS. All missing members stay visible.
function consumer(f, script, args = []) {
  f.put('scripts/check-acceptance-methods.mjs', `console.log('Scope: 1 synthetic invocation probe'); console.log('Result: FAIL'); process.exit(1);\n`);
  f.put('package.json', '{"type":"module","scripts":{}}');
  const observer = '#!' + process.execPath + '\n' + `import fs from 'node:fs'; import cp from 'node:child_process';\nfs.appendFileSync(process.env.PD5_ARGV_LOG, JSON.stringify(process.argv.slice(2))+'\\n');\nconst r=cp.spawnSync(${JSON.stringify(process.execPath)},process.argv.slice(2),{stdio:'inherit',env:process.env});process.exit(r.status??1);\n`;
  f.put('bin/node', observer); chmodSync(join(f.dir, 'bin/node'), 0o755);
  const log = join(f.dir, 'child-argv.jsonl');
  const r = spawnSync(process.execPath, [`scripts/${script}.mjs`, ...args], {
    cwd: f.dir, encoding: 'utf8', maxBuffer: 8 * 1024 * 1024,
    env: { ...GIT_ENV, PATH: join(f.dir, 'bin') + ':' + process.env.PATH, PD5_ARGV_LOG: log },
  });
  assert.equal(r.signal, null); assert.notEqual(r.status, 0, 'synthetic consumer evidence must never earn overall PASS');
  return { calls: existsSync(log) ? readFileSync(log, 'utf8').trim().split('\n').filter(Boolean).map(line => JSON.parse(line)) : [], output: r.stdout + r.stderr };
}
for (const script of ['qa-verify', 'gate-status']) {
  test(`${script} explicit prearchive selector invokes active trajectory and scoped acceptance`, () => fixture(f => {
    const r = consumer(f, script, ['--change', CHANGE]);
    assert.ok(r.calls.some(a => a[0] === 'scripts/check-trajectory.mjs' && a.includes('--change') && a.includes(CHANGE)), r.output);
    assert.ok(r.calls.some(a => a[0] === 'scripts/check-acceptance-methods.mjs' && a.includes('--change') && a.includes(CHANGE)), r.output);
    if (script === 'gate-status') {
      assert.ok(r.calls.some(a => a[0] === 'scripts/check-trajectory.mjs' && a.includes('--release') && !a.includes('--change')), 'G7 keeps archive release command');
      assert.ok(r.calls.some(a => a[0] === 'scripts/check-acceptance-methods.mjs' && !a.includes('--change')), 'G6/G7 keep global artifact command');
      const g4 = r.output.split('\n').find(line => /^\s*G4\s/.test(line));
      assert.match(g4 ?? '', /process-ratchet/, 'G4 retains its required process guard');
      assert.match(g4 ?? '', /--change/);
      for (const id of ['G6', 'G7']) assert.doesNotMatch(r.output.split('\n').find(line => new RegExp('^\\s*' + id + '\\s').test(line)) ?? '', /--change/, id + ' stays global');
    }
  }));
  test(`${script} default invocation never infers an active selector`, () => fixture(f => {
    const r = consumer(f, script);
    assert.ok(r.calls.some(a => a[0] === 'scripts/check-trajectory.mjs'));
    assert.ok(r.calls.filter(a => a[0] === 'scripts/check-trajectory.mjs' || a[0] === 'scripts/check-acceptance-methods.mjs').every(a => !a.includes('--change')));
  }));
}
