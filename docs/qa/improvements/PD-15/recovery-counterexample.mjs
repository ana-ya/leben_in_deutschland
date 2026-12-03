// Proposal-only reproduction. Root ledger and mechanisms are never written.
import {readFileSync,writeFileSync,mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const base='docs/qa/improvements/PD-15/', sha=b=>createHash('sha256').update(b).digest('hex');
const m=JSON.parse(readFileSync(base+'recovery-events.proposed.json')), snap=readFileSync(m.snapshot.path);
assert.equal(sha(snap),m.snapshot.sha256);
const snapshotLines=snap.toString('utf8').match(/.*\n/g)??[];
assert.equal(snap.length,m.snapshot.bytes);
for(const e of m.events){
 assert.equal(snapshotLines[e.ledgerLine-1],e.rawLine,'event must match exact snapshot line');
 assert.deepEqual(JSON.parse(e.rawLine),e.recorded);
 const b=e.batteryCorrelation;
 assert.equal(snapshotLines[b.line-1],b.rawLine,'battery must match exact snapshot line');
 assert.equal(sha(Buffer.from(b.rawLine)),b.sha256);
 assert.deepEqual(JSON.parse(b.rawLine),b.recorded);
 assert.equal(b.recorded.event,'battery-run');
 assert.equal(b.recorded.gitHead,e.recorded.gitHead);
 assert.equal(b.recorded.phase,e.recorded.phase);
 assert.ok(b.line>e.ledgerLine);
 assert.notEqual(b.recorded.exitCode,0);
 const nearest=snapshotLines.slice(e.ledgerLine).findIndex(raw=>{const r=JSON.parse(raw);return r.event==='battery-run'&&r.gitHead===e.recorded.gitHead&&r.phase===e.recorded.phase});
 assert.equal(e.ledgerLine+nearest+1,b.line,'must use nearest matching later battery');
}
const rootLedger=readFileSync('trace/ledger.jsonl'),out=[],temp=mkdtempSync(join(tmpdir(),'pd15-recovery-'));
const put=(p,f,b)=>{mkdirSync(dirname(join(p,f)),{recursive:true});writeFileSync(join(p,f),b)};
const sourceNames=['scripts/ledger-report.mjs','scripts/check-process-ratchet.mjs'];
for(const f of sourceNames)out.push(f+' SHA256 '+sha(readFileSync(f)));
const retained=m.events.map(e=>{assert.equal(sha(Buffer.from(e.rawLine)),e.eventId.slice(7));return e.rawLine}).join('');
assert.equal(new Set(m.events.map(e=>e.eventId)).size,m.events.length);
const positive=JSON.stringify({event:'check-run',check:'synthetic-nonempty-control',exitCode:0,scope_n:1,meta:{status:'PASS',productCode:true}})+'\n';
try{
for(const [name,bytes,blocked] of [['exact retained events plus later nonempty success',retained+positive,true],['separate nonempty synthetic positive control',positive,false]]){
const p=join(temp,String(out.length));mkdirSync(p);for(const f of sourceNames)put(p,f,readFileSync(f));
put(p,'app/page.tsx','export default 1');put(p,'docs/current-state.md','# State\nCurrent phase: 4\n');put(p,'trace/ledger.jsonl',bytes);
put(p,'trace/acceptance-contracts.json',JSON.stringify({contracts:[{reqId:'FR-1',method:'unit',status:'artifact-ok'}]}));
put(p,'quality/telemetry.config.json',JSON.stringify({warningBudgets:{'*':{'0+':0}}}));put(p,'openspec/changes/current/review-findings.json',JSON.stringify({clean:true}));
put(p,'quality/process-baseline.json',JSON.stringify({warningBudgets:{'*':{'0+':0}},acceptanceCoverage:{covered:1,declared:1},vacuousPasses:0}));
for(const [f,args] of [[sourceNames[0],[]],[sourceNames[1],['--strict']]]){
const r=spawnSync(process.execPath,[f,...args],{cwd:p,encoding:'utf8',env:{...process.env,FACTORY_TELEMETRY:'off'}});out.push('\n'+name+'\n$ node '+f+' '+args.join(' ')+'\n'+r.stdout+r.stderr+'EXIT '+r.status);assert.equal(r.status,f===sourceNames[0]?0:blocked?1:0,r.stdout+r.stderr);
}
assert.equal(readFileSync(join(p,'trace/ledger.jsonl'),'utf8'),bytes);
}
assert.ok(readFileSync('trace/ledger.jsonl').subarray(0,rootLedger.length).equals(rootLedger));out.push('Root ledger original bytes preserved; copied snapshot hash verified; all fixture ledgers unchanged. No historical dispositions, check changes, baseline update, lock write or acceptance approval.');
writeFileSync(base+'recovery-counterexample-evidence.txt',out.join('\n')+'\n');console.log(out.join('\n'));
}finally{rmSync(temp,{recursive:true,force:true})}
