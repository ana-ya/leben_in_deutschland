// Records a RED run without writing outside this proposal directory except
// disposable fixtures. Exit status deliberately remains the test exit status.
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const base = 'docs/qa/improvements/PD-16/';
const files = ['scripts/check-acceptance-methods.mjs','scripts/check-vision.mjs',`${base}regression.test.mjs`,`${base}capture-red.mjs`];
const hashes = Object.fromEntries(files.map(path => [path, createHash('sha256').update(readFileSync(path)).digest('hex')]));
const args = ['--test','--test-reporter=tap',`${base}regression.test.mjs`];
const run = spawnSync(process.execPath,args,{encoding:'utf8'});
const output = (run.stdout + run.stderr).replaceAll(process.cwd(),'<repo>');
writeFileSync(`${base}red-evidence.txt`,output);
writeFileSync(`${base}run.json`,JSON.stringify({ recordedAt: new Date().toISOString(), node: process.version, command: `node ${args.join(' ')}`, exitCode: run.status, signal: run.signal, pathSanitization: 'Repository absolute path replaced with <repo>; assertion messages and exit status unchanged.', sha256: hashes },null,2)+'\n');
process.stdout.write(output.split('\n').filter(line => /^# (tests|pass|fail)|^not ok|^ok /.test(line)).join('\n')+'\n');
process.exit(run.status ?? 1);
