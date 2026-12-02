// Proposal consistency only; no product gate or implemented resolver is tested.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const base='docs/qa/improvements/PD-16/';
const proposed=JSON.parse(readFileSync(base+'proposed-bindings.json'));
const original=JSON.parse(readFileSync('docs/qa/phase-4/slice-1-g4-evidence-classification.json'));
const hash=body=>createHash('sha256').update(body).digest('hex');
const scenario=title=>{const rows=proposed.scenarios.filter(s=>s.scenario===title);assert.equal(rows.length,1);return rows[0];};

test('proposal source hashes are fresh; proposal is explicitly unapproved',()=>{
 assert.equal(proposed.status,'PROPOSED_UNAPPROVED_NOT_A_GATE');
 for(const [path,digest]of Object.entries(proposed.inputs))assert.equal(hash(readFileSync(path)),digest,path);
});
test('all 215 diagnostic pairs retain every raw field and status',()=>{
 assert.equal(proposed.pairs.length,215);
 assert.equal(new Set(proposed.pairs.map(r=>`${r.id}/${r.method}`)).size,215);
 for(const row of original.contracts){const actual=proposed.pairs.find(r=>r.id===row.id&&r.method===row.method);for(const [k,v]of Object.entries(row))assert.deepEqual(actual[k],v,`${row.id}/${row.method}/${k}`);}
 assert.equal(proposed.pairs.filter(r=>r.proposalScope==='DUE_DATA_NOW').length,16);
 assert.equal(proposed.pairs.filter(r=>r.proposalScope==='NOT_DUE_LATER_MVP').length,141);
 assert.equal(proposed.pairs.filter(r=>r.proposalScope==='NOT_DUE_FUTURE').length,58);
});
test('every active-delta scenario represented once with exact title, requirement, source line and hash',()=>{
 const paths=[...new Set(proposed.scenarios.map(s=>s.source))];let count=0;
 for(const path of paths){const lines=readFileSync(path,'utf8').split('\n');let requirement;
  for(let i=0;i<lines.length;i++){
   if(lines[i].startsWith('### Requirement: '))requirement=lines[i].slice('### Requirement: '.length);
   if(!lines[i].startsWith('#### Scenario: '))continue;
   const title=lines[i].slice('#### Scenario: '.length);const entries=proposed.scenarios.filter(s=>s.source===path&&s.requirement===requirement&&s.scenario===title);
   assert.equal(entries.length,1,`${requirement}/${title}`);assert.equal(entries[0].line,i+1);count++;
  }
 }
 assert.equal(count,106);assert.equal(proposed.scenarios.length,count);
 const keys=proposed.scenarios.flatMap(s=>s.parts.map(p=>p.key));assert.equal(new Set(keys).size,keys.length);
});
test('every current data pair has a due-now scenario part and no evidence completion is invented',()=>{
 for(const pair of proposed.pairs.filter(r=>r.proposalScope==='DUE_DATA_NOW'))assert.ok(proposed.scenarios.some(s=>s.covers.includes(pair.id)&&s.parts.some(p=>p.proposedDue===1)),pair.id);
 for(const s of proposed.scenarios)for(const p of s.parts){assert.equal(p.status,'PROPOSED_BINDING_ONLY');assert.match(p.evidenceBinding,/^UNRESOLVED:/);assert.ok([1,2,4,5,6,7,8,'Future'].includes(p.proposedDue));}
});
test('FR85, FR88 and NFR37 exact split decisions retain now and later',()=>{
 assert.deepEqual(scenario('README setup steps reach a working app (manual, local only)').parts.map(p=>p.proposedDue),[1,2,4]);
 assert.match(scenario('README setup steps reach a working app (manual, local only)').parts.at(-1).part,/requiring owner decision/);
 assert.deepEqual(scenario('CI runs without source PDFs').parts.map(p=>p.proposedDue),[1,2]);
 assert.deepEqual(scenario('Switching datasets needs no code change').parts.map(p=>p.proposedDue),[1,5]);
});
test('FR4 current data and practice/exam duties are distinct; approved vision schedule preserved',()=>{
 assert.deepEqual(scenario('Dataset has image questions with descriptions').parts.map(p=>p.proposedDue),[1]);
 assert.deepEqual(scenario('Image shown with visible description on the practice screen').parts.map(p=>p.proposedDue),[5]);
 assert.deepEqual(scenario('Picture options in the exam').parts.map(p=>p.proposedDue),[7]);
 assert.deepEqual(proposed.methodBindings.find(r=>r.id==='FR-4'&&r.method==='vision-verify').due,[5]);
 assert.deepEqual(proposed.methodBindings.find(r=>r.id==='FR-4'&&r.method==='a11y').due,[5,7]);
});
