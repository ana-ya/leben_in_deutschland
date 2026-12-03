// PD-16 supplemental source/evidence binding contract; executed RED before corrective implementation.
// Real project-owned sources and reviewed evidence are copied; private datasets/PDFs are never copied.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync, existsSync, rmSync, mkdtempSync } from 'node:fs';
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

test('CONTROL unchanged reviewed source fixture remains valid', () => fixture(f => {
  const r = f.invoke(); assert.equal(r.status, 0, r.output);
}));
test('changed loader implementation invalidates its recorded assertion execution', () => fixture(f => {
  const path = 'lib/content/loader.ts';
  f.put(path, f.read(path) + '\n// Unreviewed implementation change.\n');
  blocked(f.invoke());
}));
test('new product code cannot escape the recorded source inventory', () => fixture(f => {
  f.put('lib/content/unreviewed-source.ts', 'export const unreviewed = true;\n');
  blocked(f.invoke());
}));
test('changed synthetic fixture invalidates recorded fixture assertions', () => fixture(f => {
  const path = 'content/fixture/questions.json';
  f.put(path, f.read(path) + '\n');
  blocked(f.invoke());
}));
test('changed assertion execution report is not the reviewed evidence', () => fixture(f => {
  const path = 'docs/qa/phase-4/pd16-binding-validation.md';
  f.put(path, f.read(path) + '\nUnreviewed execution report edit.\n');
  blocked(f.invoke());
}));
test('CONTROL an extra active spec cannot escape applicability reconciliation', () => fixture(f => {
  f.put('openspec/changes/add-content-foundation/specs/unreviewed/spec.md', '# New active contract\n');
  blocked(f.invoke());
}));
