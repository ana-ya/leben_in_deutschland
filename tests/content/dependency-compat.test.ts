// @trace NFR-5, FR-85
// Exercise the exact installed skills extraction caller, rather than a reimplementation of it.
// Node's loader exposes its private extractTar function in a child process; normal imports resolve
// the same dependency tree as skills. An explicit tar URL is used only for isolated upgrade trials.
import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";

const probe = String.raw`
import assert from 'node:assert/strict';
import { registerHooks, createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { mkdtempSync, writeFileSync, mkdirSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { gzipSync } from 'node:zlib';
const require = createRequire(join(process.cwd(), 'package.json'));
const chunk = pathToFileURL(join(dirname(require.resolve('skills/package.json')), 'dist/_chunks/remove.mjs')).href;
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === 'tar' && context.parentURL === chunk && process.env.LID_TAR_TEST_OVERRIDE) {
      return { url: process.env.LID_TAR_TEST_OVERRIDE, shortCircuit: true };
    }
    return next(specifier, context);
  },
  load(url, context, next) {
    const result = next(url, context);
    if (url === chunk) return { ...result, source: Buffer.from(result.source).toString() + '\nexport { extractTar };\n' };
    return result;
  },
});
const { extractTar } = await import(chunk);
function entry(name, content = '', type = '0', target = '') {
  const body = Buffer.from(content);
  const header = Buffer.alloc(512);
  header.write(name, 0, 100);
  header.write('0000644\0', 100, 8);
  header.write('0000000\0', 108, 8);
  header.write('0000000\0', 116, 8);
  header.write(body.length.toString(8).padStart(11, '0') + '\0', 124, 12);
  header.write('00000000000\0', 136, 12);
  header.fill(32, 148, 156);
  header.write(type, 156, 1);
  header.write(target, 157, 100);
  header.write('ustar\0', 257, 6);
  header.write('00', 263, 2);
  const sum = header.reduce((a, b) => a + b, 0);
  header.write(sum.toString(8).padStart(6, '0') + '\0 ', 148, 8);
  return Buffer.concat([header, body, Buffer.alloc((512 - body.length % 512) % 512)]);
}
const root = mkdtempSync(join(tmpdir(), 'lid-tar-compat-'));
const limits = { extractMaxBytes: 1024 * 1024, extractMaxFiles: 50 };
const results = [];
async function run(name, entries, limit, verify, rejected = false) {
  const archive = join(root, name + '.tgz');
  const out = join(root, name);
  mkdirSync(out);
  writeFileSync(archive, gzipSync(Buffer.concat([...entries, Buffer.alloc(1024)])));
  if (rejected) await assert.rejects(extractTar(archive, out, limit));
  else await extractTar(archive, out, limit);
  verify(out);
  results.push(name);
}
try {
  await run('valid', [entry('sample/', '', '5'), entry('sample/SKILL.md', 'synthetic skill'), entry('sample/script.sh', 'echo synthetic')], limits,
    out => { assert.equal(readFileSync(join(out, 'sample/SKILL.md'), 'utf8'), 'synthetic skill'); assert.equal(readFileSync(join(out, 'sample/script.sh'), 'utf8'), 'echo synthetic'); });
  await run('byte-limit', [entry('large.txt', 'synthetic data')], { ...limits, extractMaxBytes: 1 }, out => assert.equal(existsSync(join(out, 'large.txt')), false), true);
  await run('file-limit', [entry('first.txt', 'one'), entry('second.txt', 'two')], { ...limits, extractMaxFiles: 1 }, out => assert.equal(existsSync(join(out, 'second.txt')), false), true);
  await run('traversal', [entry('../escape.txt', 'synthetic')], limits, () => assert.equal(existsSync(join(root, 'escape.txt')), false), true);
  await run('links', [entry('safe.txt', 'safe'), entry('link.txt', '', '2', 'safe.txt')], limits,
    out => { assert.equal(existsSync(join(out, 'safe.txt')), true); assert.equal(existsSync(join(out, 'link.txt')), false); });
  const bad = join(root, 'invalid.tgz');
  writeFileSync(bad, gzipSync(Buffer.from('not a tar archive')));
  await assert.rejects(extractTar(bad, join(root, 'valid'), limits));
  results.push('invalid-archive');
  console.log(JSON.stringify({ cases: results }));
} finally {
  rmSync(root, { recursive: true, force: true });
}
`;

describe("skills tar dependency compatibility", () => {
  it("preserves archive extraction, path checks, limits, link exclusion and invalid-data errors", () => {
    const result = execFileSync(process.execPath, ["--input-type=module"], {
      input: probe,
      encoding: "utf8",
      timeout: 15_000,
      env: process.env,
    });
    expect(JSON.parse(result).cases).toEqual([
      "valid", "byte-limit", "file-limit", "traversal", "links", "invalid-archive",
    ]);
  });
});
