# PD-5: unresolved prearchive trajectory applicability

Independent investigation, 2026-12-02, Europe/Berlin. **Confirmed prearchive applicability blocker; proposal only.** The approved PD-5 repair correctly makes empty archive scope NOT-EARNED and permits only bounded local milestones. It does not provide an active-slice audit. Under the required protocol that applicable gates pass before archive, the first slice cannot earn its trajectory prerequisite with the installed command. No NOT-EARNED waiver, archive permission, status resolution or root fix is supplied here.

## Mechanism and ordering evidence

`scripts/check-trajectory.mjs` discovers only directories under `openspec/changes/archive/`; every review/process/trailer row is derived from that collection. It does not read active `openspec/changes/<change>/review-findings.json`. Product/build-phase presence with an empty archive correctly yields NOT-EARNED/exit 1 after the approved repair. Adding clean active review evidence, completed active process files or a Slice trailer cannot change that archive count.

Consumers still invoke archive-only default scope: `scripts/gate-status.mjs` defines `trajectory` with no arguments and includes it in G4; `scripts/qa-verify.mjs` likewise invokes default trajectory. `.project-factory/checklists/quality-gates.md` G4 requires active review evidence with `clean:true` and trajectory green. `.project-factory/skills/project-factory/references/new-project.md:24` explicitly orders review → trajectory → archive. The owner's prearchive-gates constraint precludes archiving first to populate the audit.

There is a native documentation inconsistency: `.project-factory/MASTER-PROMPT.md` Phase 4f describes archive followed by trajectory, with G4 completion including archive. That sequence would avoid an archive-count cycle by moving archive ahead of this check, but contradicts the required prearchive protocol and the reference ordering. It is not authorization to archive. The gap must be resolved through explicit stage/applicability semantics, not by choosing the permissive ordering silently.

Approved scope in `docs/qa/improvements/PD-5/proposal.md` covers empty-result truthfulness and local-hook transport only. RED `d24e4e92aacd813296e2f6b87ba1c15d224819f4`, GREEN `4187580c459a37804db1a472f84d03d6b1bb4511`, `independent-review.md` and `green-current.json` establish that bounded milestone. Neither an active-change option nor G4 consumer adaptation was installed or approved there. Classify this as **unresolved PD-5 consumer/applicability facet**, not a new numbered defect and not a regression in the truthful empty verdict.

## Executed isolated reproduction

Independently executed unchanged installed producer SHA-256 `695996c3bc271facd65df8f174d6e8762944d8e111dd9a5c8fceac07ad7eb21d` in a disposable temporary Git repository. The fixture had product code, Phase 4, active `add-example` design/tasks, synthetic `clean:true` review and a real Git commit carrying `Slice: add-example`; no archive was created. Results:

| Invocation | Exit | Scope | Result |
|---|---:|---|---|
| Default trajectory | 1 | 0 archived slices | NOT-EARNED, 1 warning |
| Trajectory `--release` | 1 | 0 archived slices | NOT-EARNED, 1 warning |
| Trajectory `--change=add-example` | 1 | 0 archived slices | NOT-EARNED, 1 warning |

The last argument is **not implemented**: the installed flags parser ignores it, and it does not select active evidence. Do not prescribe it as a working command. The first two results also had JSON `result: NOT-EARNED` and an empty slice array. The reproduction wrote only temporary fixture reports and removed the fixture afterward; it did not alter repository trajectory artifacts, move a change or fabricate current review cleanliness.

Reproduce the core case from the repository root:

```bash
node --input-type=module <<'JS'
import fs from 'node:fs'; import os from 'node:os';
import path from 'node:path'; import cp from 'node:child_process';
import assert from 'node:assert/strict';
const source=fs.readFileSync('scripts/check-trajectory.mjs');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'pd5-prearchive-'));
const put=(p,b)=>{const f=path.join(dir,p);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,b)};
const git=(...args)=>cp.execFileSync('git',args,{cwd:dir,env:{...process.env,GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_NOSYSTEM:'1'}});
try {
  put('scripts/check-trajectory.mjs',source);
  put('app/page.tsx','export default 1');
  put('docs/current-state.md','Current phase: 4\n');
  for(const name of ['design.md','tasks.md']) put('openspec/changes/add-example/'+name,'Synthetic process\n');
  put('openspec/changes/add-example/review-findings.json','{"clean":true}');
  git('init','-q'); git('add','.');
  git('-c','core.hooksPath=/dev/null','-c','user.name=Fixture','-c','user.email=fixture@example.invalid','-c','commit.gpgsign=false','commit','-qm','Synthetic active slice\n\nSlice: add-example');
  for(const flags of [[],['--release']]) {
    const r=cp.spawnSync(process.execPath,['scripts/check-trajectory.mjs',...flags],{cwd:dir,encoding:'utf8'});
    assert.equal(r.status,1); assert.match(r.stdout,/Scope: 0 archived slice/);
    assert.match(r.stdout,/Result: NOT-EARNED/);
    console.log(flags.join(' ')||'default',r.status,r.stdout);
  }
} finally {fs.rmSync(dir,{recursive:true,force:true})}
JS
```

The real active review currently has `clean:false` and three process findings in `openspec/changes/add-content-foundation/review-findings.json`; that remains an independent blocker. This fixture establishes the trajectory cycle even after hypothetical review cleanup; it does not claim current clean review or G4 completion.

## Minimal proposed repair contract

Prepare an explicitly named active-change trajectory mode, for example `--change <exact-active-id>` (illustrative API only), and wire it only into the explicit prearchive slice consumer. It must audit a real nonempty selected active change: process files, completed build/validation tasks with archive lifecycle tasks handled explicitly, clean and current independent review bindings, genuine Slice-trailer commit history and scope against existing archived slices. Missing, unknown, ambiguous, archived-only or escaping IDs must reject. Unclean/stale/unbound review, missing process/trailers and scope violations must remain failures. Do not just substitute the active directory into the old warning-only default checks and declare that sufficient.

Keep default archive semantics and `--release` strictness unchanged; reject combining active mode with release. Keep active results visibly labeled and scoped, separate from archived trajectory evidence. Selecting an active change must not mutate or populate the archive, mint release evidence or hide failures in existing archive obligations. Define prearchive versus postarchive consumers/output paths explicitly so an active report cannot satisfy release freshness accidentally. Align native checklist/reference/playbook ordering and test the actual G4/QA consumer invocations, not only the producer.

Required RED-first controls include first-slice valid active audit with no archive, unclean/missing/stale review, nonexistent/ambiguous/path-traversal selection, missing or incomplete process, missing trailers, invalid archive coexistence, and scope overlap. Retain all current default/release empty, nonempty valid/invalid and freshness negatives; test active+release rejection and that active artifacts cannot satisfy release freshness. An exact reviewed diff and appropriate approval for protected producer/consumer/integrity changes are prerequisites to installation.

The proposal preserves the archive prohibition until applicable prearchive gates pass. PD-15 accounting/recovery and PD-16 acceptance applicability remain separate unresolved blockers. No push, archive, merge, history rewrite or slice-2 work follows from this report.
