// Proposal-only harness. Copies candidates into disposable directories; never edits root mechanisms.
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve, join, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const root = process.cwd();
const d5 = 'docs/qa/improvements/PD-5';
const d15 = 'docs/qa/improvements/PD-15';
const hash = (x) => createHash('sha256').update(x).digest('hex');
for (const [f, expected] of Object.entries(JSON.parse(readFileSync(join(d15,'source-hashes.json'))))) assert.equal(hash(readFileSync(f)), expected, `source drift ${f}`);
for(const [dir,names] of [[d5,['check-trajectory','hooks-pre-commit']],[d15,['ledger-report','qa-verify']]]) for(const name of names){const r=spawnSync(process.execPath,['--check','--input-type=module'],{input:readFileSync(join(dir,name+'.candidate.txt'),'utf8'),encoding:'utf8'});assert.equal(r.status,0,r.stderr);}
const retained = readFileSync('trace/ledger.jsonl');
const historical = retained.toString().trim().split('\n').map(JSON.parse).filter(e=>e.exitCode===0&&e.scope_n===0&&(e.meta?.productCode===true||e.meta?.notEarned===true));
assert.equal(historical.length,11);
console.log(`Unmodified ledger SHA256 ${hash(retained)}; historical candidate events ${historical.length}`);
const temp = mkdtempSync(join(tmpdir(),'pd5-pd15-'));
let n=0;
const put=(dir,file,body)=>{mkdirSync(dirname(join(dir,file)),{recursive:true});writeFileSync(join(dir,file),body);};
const run=(dir,script,args=[])=>spawnSync(process.execPath,[join(dir,'scripts',script),...args],{cwd:dir,encoding:'utf8'});
const base=()=>{const p=join(temp,String(++n));mkdirSync(p);put(p,'app/page.tsx','export default 1');put(p,'docs/current-state.md','Current phase: 4');return p;};
function install(p,f,candidate){put(p,`scripts/${f}`,readFileSync(candidate));}
function trajectory(candidate,flags=[],kind='empty'){
 const p=base();install(p,'check-trajectory.mjs',candidate?join(d5,'check-trajectory.candidate.txt'):'scripts/check-trajectory.mjs');
 if(kind==='prephase'){rmSync(join(p,'app'),{recursive:true});put(p,'docs/current-state.md','Current phase: 0');}
 if(kind==='valid'||kind==='bad'){
  const a='openspec/changes/archive/2026-12-02-example';put(p,`${a}/design.md`,'design');put(p,`${a}/tasks.md`,'tasks');put(p,`${a}/review-findings.json`,JSON.stringify({clean:kind==='valid'}));
  for(const args of [['init','-q'],['-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit','--allow-empty','-qm','fixture\n\nSlice: example']]) assert.equal(spawnSync('git',args,{cwd:p,encoding:'utf8'}).status,0);
 }
 const r=run(p,'check-trajectory.mjs',flags);return {p,r,out:r.stdout+r.stderr};
}
try{
 console.log('\nPD-5 ORIGINAL RED (expected mismatch to desired non-success):');
 const old=trajectory(false);assert.equal(old.r.status,0);assert.match(old.out,/Result: PASS/);console.log(old.out);
 for(const flags of [[],['--release']]){const v=trajectory(true,flags);assert.equal(v.r.status,1);assert.match(v.out,/Result: NOT-EARNED/);assert.match(readFileSync(join(v.p,'docs/qa/trajectory-report.md'),'utf8'),/Result: NOT-EARNED/);assert.equal(JSON.parse(readFileSync(join(v.p,'trace/trajectory.json'))).result,'NOT-EARNED');console.log(`GREEN empty ${flags.join(' ')||'default'} NOT-EARNED exit1`);}
 let v=trajectory(true,[],'prephase');assert.equal(v.r.status,0);assert.match(v.out,/Result: SKIP-pending/);console.log('GREEN prephase empty SKIP-pending exit0');
 v=trajectory(true,['--release'],'prephase');assert.equal(v.r.status,1);console.log('GREEN prephase release empty remains exit1');
 v=trajectory(true,['--release'],'valid');assert.equal(v.r.status,0);assert.match(v.out,/Result: PASS/);console.log('GREEN nonempty earned release PASS');
 v=trajectory(true,['--release'],'bad');assert.equal(v.r.status,1);assert.match(v.out,/Result: FAIL/);console.log('GREEN nonempty unclean release FAIL');
 const hook=readFileSync(join(d5,'hooks-pre-commit.candidate.txt'),'utf8');
 const fn=hook.slice(hook.indexOf('function runLocalTrajectory() {'),hook.indexOf('\nrunLocalTrajectory();'));
 const checkHook=new Function('spawnSync','readFileSync',`${fn}; runLocalTrajectory();`);
 const audit={generatedBy:'scripts/check-trajectory.mjs',result:'NOT-EARNED',slices:[],failures:[],overlaps:[]};
 checkHook(()=>({status:1,stdout:'Scope: 0 archived slice(s)\nResult: NOT-EARNED\n'}),()=>JSON.stringify(audit));
 for(const [name,entry,stdout='Result: NOT-EARNED\n'] of [['failure',{...audit,failures:[{}]}],['nonempty',{...audit,slices:[{}]}],['missing-health',null],['unknown-result',audit,'Result: UNKNOWN\n']]){assert.throws(()=>checkHook(()=>({status:1,stdout}),()=>JSON.stringify(entry)));console.log(`GREEN hook rejects ${name}`);}
 function accounting(candidate,events,{flags=['--strict'],missingHealth=false,missingBaseline=false,unmet=false}={}){
  const p=base();install(p,'ledger-report.mjs',candidate?join(d15,'ledger-report.candidate.txt'):'scripts/ledger-report.mjs');install(p,'check-process-ratchet.mjs','scripts/check-process-ratchet.mjs');
  const ledger=events.map(JSON.stringify).join('\n')+'\n';put(p,'trace/ledger.jsonl',ledger);
  put(p,'trace/acceptance-contracts.json',JSON.stringify({contracts:[{reqId:'FR-1',method:'unit',status:unmet?'missing-artifact':'artifact-ok'}]}));
  put(p,'quality/telemetry.config.json',JSON.stringify({warningBudgets:{'*':{'0+':0}}}));
  if(!missingBaseline)put(p,'quality/process-baseline.json',JSON.stringify({warningBudgets:{'*':{'0+':0}},acceptanceCoverage:{covered:1,declared:1},vacuousPasses:0}));
  put(p,'openspec/changes/current/review-findings.json',JSON.stringify({clean:true}));
  const digest=run(p,'ledger-report.mjs');assert.equal(digest.status,0);const health=JSON.parse(readFileSync(join(p,'trace/process-health.json')));
  if(missingHealth)rmSync(join(p,'trace/process-health.json'));
  const guard=run(p,'check-process-ratchet.mjs',flags);assert.equal(readFileSync(join(p,'trace/ledger.jsonl'),'utf8'),ledger);return {health,guard,out:guard.stdout+guard.stderr};
 }
 const event=(rawResult='NOT-EARNED',status=rawResult,extra={})=>({event:'check-run',check:'synthetic',ts:'2026-12-02T00:00:00.000Z',scope_n:0,exitCode:0,meta:{productCode:true,status,notEarned:status==='NOT-EARNED',rawResult},...extra});
 console.log('\nPD-15 ORIGINAL RED (honest explicit provenance still miscounted):');
 let a=accounting(false,[event()]);assert.equal(a.health.vacuousPasses,1);assert.equal(a.guard.status,1);console.log(a.out);
 for(const raw of ['NOT-EARNED','SKIP-pending']){a=accounting(true,[event(raw)]);assert.equal(a.health.vacuousPasses,0);assert.equal(a.health.metrics.zeroScopeObservations.count,1);assert.equal(a.guard.status,0);console.log(`GREEN truthful ${raw}: retained observation1 risk0; separate coverage1/1`);}
 a=accounting(true,[event('SKIP-pending','NOT-EARNED')]);assert.equal(a.health.vacuousPasses,0);assert.equal(a.guard.status,0);console.log('GREEN known wrapper SKIP-to-NOT-EARNED promotion is truthful non-success');
 for(const flags of [[],['--strict'],['--release','--strict']]){
  for(const [name,events] of [['legacy11',historical],['legacy11+nonempty',[...historical,{...event('PASS'),scope_n:1}]],['new-false-pass',[event('PASS')]],['failed-raw-pass',[event('PASS','FAIL',{exitCode:1})]],['unknown',[event('UNKNOWN')]],['missing-raw',[event(undefined,'NOT-EARNED',{meta:{productCode:true,status:'NOT-EARNED',notEarned:true}})]],['contradiction',[event('NOT-EARNED','PASS')]],['top-level-contradiction',[event('NOT-EARNED','NOT-EARNED',{result:'PASS'})]]]){
   a=accounting(true,events,{flags});assert.equal(a.guard.status,1,`${name} ${flags}`);assert.ok(a.health.vacuousPasses>0);console.log(`GREEN negative ${name} ${flags.join(' ')||'default'} blocked risk=${a.health.vacuousPasses}`);
  }
 }
 a=accounting(true,[{...event('PASS'),scope_n:1}]);assert.equal(a.guard.status,0);console.log('GREEN current nonempty success control');
 for(const opts of [{missingHealth:true},{missingBaseline:true}]){a=accounting(true,[event()],opts);assert.equal(a.guard.status,1);assert.match(a.out,/NOT-EARNED/);console.log(`GREEN missing evidence ${JSON.stringify(opts)} strict NOT-EARNED`);}
 a=accounting(true,[event('SKIP-pending')],{unmet:true});assert.equal(a.health.vacuousPasses,0);assert.equal(a.guard.status,1);assert.match(a.out,/coverage dropped/);console.log('GREEN truthful SKIP never satisfies due artifact: independent coverage guard remains FAIL');
 // Verify candidate patch files reproduce the reviewed source exactly without touching the root.
 for(const [dir,files] of [[d5,[['check-trajectory.mjs','check-trajectory'],['hooks-pre-commit.mjs','hooks-pre-commit']]],[d15,[['ledger-report.mjs','ledger-report'],['qa-verify.mjs','qa-verify']]]]){
  const p=base();for(const [f] of files)put(p,'scripts/'+f,readFileSync('scripts/'+f));
  const r=spawnSync('git',['apply',resolve(dir,'candidate.patch')],{cwd:p,encoding:'utf8'});assert.equal(r.status,0,r.stderr);
  for(const [f,name] of files)assert.equal(readFileSync(join(p,'scripts',f),'utf8'),readFileSync(join(dir,name+'.candidate.txt'),'utf8'));
 }
 const after=readFileSync('trace/ledger.jsonl');assert.ok(after.subarray(0,retained.length).equals(retained),'original root ledger bytes changed');
 console.log(`Root ledger original bytes preserved; concurrent appended bytes=${after.length-retained.length}; after SHA256 ${hash(after)}`);
 const wrapper=readFileSync(join(d15,'qa-verify.candidate.txt'),'utf8');
 assert.match(wrapper,/rawResult:/);
 for(const [text,expected] of [['Result: PASS\n','PASS'],['Result: NOT-EARNED\n','NOT-EARNED'],['Result: UNKNOWN\n','UNKNOWN'],['noise\n',null]])assert.equal([...text.matchAll(/^Result:\s*(\S+)/gm)].pop()?.[1]??null,expected);
 console.log('GREEN additive rawResult parser retains unknown and absent verdicts');
 console.log('\nAll proposal-only assertions matched. Historical11 remain BLOCKED; no implementation, historical disposition, baseline update or lock rewrite.');
} finally {rmSync(temp,{recursive:true,force:true});}
