import {readFileSync,writeFileSync,mkdtempSync,mkdirSync,copyFileSync,symlinkSync,rmSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const root=process.cwd(), out=[], sha=b=>createHash('sha256').update(b).digest('hex');
const source=readFileSync('scripts/qa-verify.mjs','utf8');
const classifySource=source.slice(source.indexOf('function classify(output, exitCode) {'), source.indexOf('\nconst startedAt = new Date();'));
const sandbox={postPhase:true};vm.createContext(sandbox);vm.runInContext(classifySource,sandbox);
const files=['scripts/run-tests.mjs','scripts/check-eval-ratchet.mjs','scripts/qa-verify.mjs','vitest.config.mts','playwright.config.ts'];
out.push('Current producer empty-scope reproduction; copied native runners + extracted unchanged qa classify function. No full battery or product acceptance.');
for(const f of files)out.push(f+' SHA256 '+sha(readFileSync(f)));
const dir=mkdtempSync(join(tmpdir(),'pd15-empty-'));mkdirSync(join(dir,'scripts'));mkdirSync(join(dir,'e2e'));symlinkSync(join(root,'node_modules'),join(dir,'node_modules'));
for(const f of files.filter(x=>x!=='scripts/qa-verify.mjs'))copyFileSync(f,join(dir,f));
writeFileSync(join(dir,'package.json'),JSON.stringify({type:'module',private:true}));
for(const [family,args] of [['unit',['scripts/run-tests.mjs','unit']],['integration',['scripts/run-tests.mjs','integration']],['e2e',['scripts/run-tests.mjs','e2e']],['eval',['scripts/check-eval-ratchet.mjs']]]){
 const r=spawnSync(process.execPath,args,{cwd:dir,encoding:'utf8',env:{...process.env,BASE_URL:'http://127.0.0.1:39999',FACTORY_TELEMETRY:'off'}}), text=(r.stdout??'')+(r.stderr??'');
 assert.equal(r.status,0,'native empty producer exit');assert.equal(r.signal,null);
 const c=sandbox.classify(text,r.status);out.push('\n'+family+' command: node '+args.join(' ')+'\n'+text+'EXIT '+r.status+'\nqa classify post-product: '+JSON.stringify(c));
 if(c.status!=='NOT-EARNED'||c.scopeN!==0||!/Result: SKIP-pending/.test(text))throw Error('unexpected '+family);
 sandbox.postPhase=false;const pre=sandbox.classify(text,r.status);assert.equal(pre.status,'SKIP-pending');assert.equal(pre.scopeN,0);out.push('qa classify pre-product: '+JSON.stringify(pre));sandbox.postPhase=true;
}
out.push('\nAssertions matched: all four native empty producers explicitly SKIP-pending/exit0; same unchanged classifier NOT-EARNED with product context. This demonstrates current bounded zero-scope behavior, not historical raw output or independently approved mechanism repair. Temporary native configs were byte-identical copies; empty fixtures intentionally contain no tests/results.');
rmSync(dir,{recursive:true,force:true});
writeFileSync('docs/qa/improvements/PD-15/recovery-zero-scope-evidence.txt',out.join('\n')+'\n');
console.log(out.join('\n'));
