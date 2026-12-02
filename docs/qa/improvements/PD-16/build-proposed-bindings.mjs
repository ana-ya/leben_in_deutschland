// Proposal artifact generator only. Does not select or run a product gate.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const base = 'docs/qa/improvements/PD-16/';
const paths = ['question-catalogue','content-ingestion'].map(name => `openspec/changes/add-content-foundation/specs/${name}/spec.md`);
const hash = body => createHash('sha256').update(body).digest('hex');
// Exact scenario names are deliberate; no phase/keyword heuristic decides scope.
const later = new Map([
 ['Catalogue number rendering is owned by practice-session',5],
 ['Only the chosen Bundesland\'s questions are relevant',6],
 ['Image shown with visible description on the practice screen',5],
 ['Image shown with description in the exam',7],
 ['Caption label follows the app language, description stays German',5],
 ['Picture options are shown as selectable image cards',5],
 ['Picture option is announced by its text alternative',5],
 ['Picture option can be selected by pointer and by keyboard',5],
 ['Picture options in the exam',7],
 ['Image question in the accessibility gate',5],
 ['Image attribution is specified elsewhere',8],
 ['Grouping note on the topics screen',6],
 ['Bundesland question badge shows the German name',5],
 ['Bundesland card keeps the German name in English',6],
 ['Bundesland card keeps the German name in Russian',6],
 ['App reads the generated dataset (local only; CI uses the synthetic fixture, FR-88)',5],
]);
// Split scenarios retain every present-day data assertion and every later clause.
const split = new Map([
 ['Content is read from the dataset, not from source code',[[1,'gitignore rule (enforced under FR-87)'],[5,'S4 text and options equal dataset'],[6,'option order (FR-25)']]],
 ['Bundesland catalogue numbers are per Land',[[1,'loader numbering 1–10'],[5,'S4 number rendering (FR-16)']]],
 ['Key provenance and use are specified elsewhere',[[1,'answer provenance and hand resolutions (FR-83/89)'],[5,'feedback (FR-19)'],['Future','independent verification (NFR-33), explicit Future designation']]],
 ['A general question with the wrong option count is rejected (derived)',[[1,'loader rejects and names ID'],[2,'S0 incomplete rendering (FR-86)']]],
 ['A Bundesland with a missing question is rejected (derived)',[[1,'loader rejects and names Land/count'],[2,'S0 incomplete rendering (FR-86)']]],
 ['Missing or ambiguous answer-key entry is rejected (derived)',[[1,'loader rejects and names ID'],[2,'S0 incomplete rendering (FR-86)']]],
 ['Image question with missing description is rejected (derived)',[[1,'loader rejects and names ID/option'],[2,'S0 incomplete rendering (FR-86)']]],
 ['Picture-option question with a missing option image is rejected (derived)',[[1,'loader rejects and names ID'],[2,'S0 incomplete rendering (FR-86)']]],
 ['README setup steps reach a working app (manual, local only)',[[1,'README shell commands plus successful ingestion (local setup prerequisite)'],[2,'S0 complete/incomplete switch; does not satisfy full S1 heading'],[4,'full fresh-clone outcome at real S1; proposed reconciliation requiring owner decision']]],
 ['CI runs without source PDFs',[[1,'fixture lint/unit checks, no source dependency'],[2,'build and e2e CONTENT_DIR fixture wiring (CF-07)']]],
 ['Switching datasets needs no code change',[[1,'loader-level equivalent: two schema-valid datasets, no source changes'],[5,'exact carried scenario: built app renders each directory\'s question text']]],
]);
const inputs = Object.fromEntries([...paths,'docs/requirements.md','docs/mvp-capability-plan.md','openspec/changes/add-content-foundation/design.md','docs/qa/phase-4/slice-1-g4-evidence-classification.json'].map(path=>[path,hash(readFileSync(path))]));
const scenarios=[]; const seenOverrides=new Set();
for(const path of paths){
 const text=readFileSync(path,'utf8');
 for(const match of text.matchAll(/^### Requirement: (.+)\n([\s\S]*?)(?=^### Requirement: |$(?![\s\S]))/gm)){
  const requirement=match[1], body=match[2];
  const ids=body.match(/^Covers: (.+)$/m)[1].split(',').map(s=>s.trim());
  for(const s of body.matchAll(/^#### Scenario: (.+)\n([\s\S]*?)(?=^#### Scenario: |$(?![\s\S]))/gm)){
   const title=s[1]; const line=text.slice(0,match.index+match[0].indexOf(s[0])).split('\n').length;
   if(later.has(title)||split.has(title)) seenOverrides.add(title);
   const parts=split.get(title)??[[later.get(title)??1,'whole scenario']];
   scenarios.push({source:path,requirement,scenario:title,line,sourceSha256:hash(s[0]),covers:ids,parts:parts.map(([due,part],i)=>({key:`${path}::${requirement}::${title}::${i+1}`,part,method:'local-verifiable',proposedDue:due,status:'PROPOSED_BINDING_ONLY',evidenceBinding:'UNRESOLVED: bind exact assertions/test names and fresh execution or manual evidence before adopting scoped gate'}))});
  }
 }
}
for(const key of [...later.keys(),...split.keys()]) if(!seenOverrides.has(key))throw new Error(`Unknown scenario override: ${key}`);
const classification=JSON.parse(readFileSync('docs/qa/phase-4/slice-1-g4-evidence-classification.json'));
const pairs=classification.contracts.map(row=>({...row,proposalScope:row.category==='slice1_required'?'DUE_DATA_NOW':row.category==='future_milestone'?'NOT_DUE_FUTURE':'NOT_DUE_LATER_MVP',scopeStatus:'PROPOSED: not an applied verdict',scenarioBinding:row.category==='slice1_required'?'See exact active-delta scenario ledger; local method is split by assertion when needed':'Full later-spec scenario binding remains required before reuse for that selected slice'}));
const result={status:'PROPOSED_UNAPPROVED_NOT_A_GATE',selectedChange:'add-content-foundation',inputs,limits:['All 215 existing pairs retained; this does not recompute or pass any gate.','Only the active slice delta has exact scenario parts. Later declarations are retained by pair, not claimed scenario-complete.','FR-85 slice4 full-S1 outcome conflicts with earlier design slice2: approval required.','All execution bindings unresolved; no scenario evidence success inferred from @trace presence.','Archive obligations are unioned, never removed; no prior archives exist in this repository.'],methodBindings:[{id:'FR-4',method:'local-verifiable',due:[1,5,7,8],rule:'Use exact scenario parts; 1=data; 5=S4; 7=S8; 8=attribution crossreference.'},{id:'FR-4',method:'a11y',due:[5,7],rule:'S4 axe/accessibility parts due5, S8 accessible picture-option/image rendering due7; proposed exact scope, not owner approval.'},{id:'FR-4',method:'vision-verify',due:[5],rule:'Preserve approved vision schedule unchanged; slice7 has its NFR16/20/30 UI gates, do not imply an approved FR4 vision extension.'},{id:'FR-85',method:'local-verifiable',due:[1,2,4],rule:'README+ingestion now; switch2; complete S1 endpoint4 requires explicit approval.'},{id:'FR-88',method:'local-verifiable',due:[1,2],rule:'Full synthetic fixture/checks now; build/e2e wiring2 per CF07.'},{id:'NFR-37',method:'local-verifiable',due:[1,5],rule:'Data separation, loader switching and tracked paths now; rendered switching5.'}],pairs,scenarios};
writeFileSync(base+'proposed-bindings.json',JSON.stringify(result,null,2)+'\n');
console.log(`Proposal only: ${pairs.length} pairs, ${scenarios.length} scenarios, ${scenarios.flatMap(s=>s.parts).length} parts; not a gate result.`);
