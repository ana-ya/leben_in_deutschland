# PD-16 proposal: explicit change scope for per-slice acceptance artifacts

Status: proposed, unapplied. Independent auditor owns defect registration and verdict.
Recorded: 2026-12-02 (Europe/Berlin).

The G4 artifact audit has no explicit capability scope. It treats the existence of
scaffold/product code as the start of every declared acceptance obligation. In
`docs/qa/phase-4/slice-1-final-gate-preflight.txt`, FR-4 vision is correctly visible as
not due until slice 5, while FR-4 a11y fails immediately; later UI and Future rows
also fail. The default global audit is useful and must remain unchanged. The defect
is using that audit as a per-slice G4 verdict without an explicit schedule.

This proposal does not earn G4, authorize archive, waive evidence, or start slice 2.
No production checker, CI file, baseline, capability plan, registry or archive was
modified. The only delivered artifacts are this proposal and isolated regression
evidence in this directory.

## Primary evidence

- `scripts/check-acceptance-methods.mjs`: CLI reads mode and age only; unknown
  flags are ignored. It merges declarations globally, audits every method in
  `contracts`, and uses `productCode` only when partitioning missing evidence.
  Only `checkVisionLive` supports `not-due`.
- `scripts/check-vision.mjs`: due evidence is currently scheduled only on archive.
  Its default behavior is deliberately unchanged by this proposal. An opt-in
  current-slice G4 path must make the selected slice due before archive.
- `docs/mvp-capability-plan.md` §§2, 4.1, 4.2, 6.1: slice 1 owns data and excludes
  UI; vision has a real machine-read schedule; shell/cross-cutting checks begin
  with slice 2. Existing requirement ownership is insufficient to schedule every
  scenario of a method.
- `docs/requirements.md`: FR-4 declares data, vision and a11y obligations;
  FR-43 and NFR-40 are Future. Source phase is explicit, never inferred from
  presence of `app/` or a missing artifact.
- Active `openspec/changes/add-content-foundation/specs/content-ingestion/spec.md`:
  FR-85 includes README structure plus the fresh-clone outcome at S1; NFR-37
  includes loader/isolation checks plus app/practice rendering scenarios. The
  active delta corrects image counts from the stale baseline's 21 to 43/100.

## Smallest safe implementation sequence

1. First bind obligations, without changing verdicts. Add an explicitly approved,
   machine-readable acceptance schedule beside the capability plan. Index it by
   `(requirement, method, stable scenario anchor)` and list due slices, linked to
   the plan's canonical slice table. Validate every discovered declaration,
   including declarations in specs, against the schedule. Resolve approved active
   delta modifications over the baseline rather than silently dropping either
   source. Source coverage and ambiguous ownership must be errors. A method-level
   fallback to the FR owner is unsafe.
2. Only after that matrix is complete, add an opt-in
   `--mode=artifact --change add-content-foundation` path. Derive due obligations
   from the selected planned change plus all scheduled obligations of already
   archived slices. Preserve previously earned obligations even when they are
   outside the selected change's dependency graph. Reject unknown flags,
   arbitrary `--ids` exclusions, unknown changes, duplicate/malformed mappings,
   missing scenarios, unmapped methods, unknown archived add-* changes and empty
   due scope with a non-success diagnostic. Do not select a scope by source-file
   directory or by the change's top-level FR list.
3. Carry the explicit selected scope to the live vision checker, or extract one
   shared due resolver used by both checkers. Selected current UI obligations are
   due at G4 **before archive**; archived obligations stay due. Do not archive an
   empty change to activate the checker. A command-line scope must never suppress
   live validation errors, invalid bindings or stale screenshots elsewhere.
4. Wire only the per-change G4 consumer to this opt-in path after independent
   review. Default artifact mode, release/global QA, G6/G7, existence-mode G3,
   and CI retain their existing audit scope and behavior. No release consumer may
   obtain the reduced view implicitly from the current branch or active change.

The fixture's `acceptance-schedule` marked table is a proposed input contract,
not an approved or installed project schedule. It contains actual fixture anchors.
Its existence is not itself acceptance evidence. The checker must enforce complete
scenario coverage before using it; a human-reviewed matrix is the prerequisite,
not a runtime waiver.

## Split ownership that the binding step must settle

| Requirement/method/scenario | Due evidence now | Later obligation, retained visibly |
|---|---|---|
| FR-4 local, dataset/image descriptions | slice 1 schema/loader/ingestion checks | practice and exam rendering scenarios need their own bindings to slices 5/7 |
| FR-4 a11y / vision | none at data-only slice 1 | S4 a11y at practice slice 5; vision already scheduled at 5; S8 a11y must remain with exam slice 7 |
| FR-85 local, README contains setup items / ingestion command | slice 1 | fresh-clone end-to-end reaches S1: S1 is introduced by slice 4, not slice 1; bind the scenario explicitly, do not mark whole FR-85 fulfilled from a traced README test |
| NFR-37 local, loader isolation / dataset switching at loader level / tracked paths | slice 1 | scenario that starts app and shows different question text requires a question-rendering slice (candidate 5); confirm ownership against the approved plan rather than silently deferring all NFR-37 |
| FR-88 local, fixture checks | slice 1 | CI build/e2e fixture wiring is explicitly deferred to slice 2 (CF-07), not erased |

The FR-85/NFR-37 later bindings above are proposed reconciliations, not existing
owner-approved amendments. Any unresolved scenario stays blocking for scoped
mode. Do not silently downgrade their current-slice duties while reconciling.
The existing vision schedule is authoritative for vision; it does not by itself
schedule a11y, e2e or local-verifiable obligations.

## Result contract and safeguards

Emit each obligation's scope, source phase, due reason, owning slice, evidence and
status. Later slice/Future obligations remain visible as `not-due`, never
`artifact-ok`, PASS or waived. A due-scope success verifies only those obligations;
print its scope explicitly so no caller mistakes it for release completion. Empty
scope remains NOT-EARNED/SKIP-pending as appropriate; it never becomes a PASS.

Reuse existing artifact validation after scope resolution: age threshold, score
threshold, fresh failing-artifact veto, existing waiver lifecycle, live screenshot/
implementation/fixture binding and global live errors. This proposal introduces
no waiver. Default global Future handling remains unchanged; only the explicit
per-change mode distinguishes Future not-due from current MVP obligations.
Missing mappings fail closed even if an artifact is present. Due with an archived
slice never becomes not-due because a later slice is selected.

Scenario-level scheduling requires scenario-level evidence coverage. Today's
`@trace FR-x` test-file existence is only the existing local artifact mechanism;
it cannot prove every scenario of a split requirement was executed. Do not add a
new success claim on top of that weakness: bind traces/reports to the scenario
anchors or retain a separate blocking scenario-coverage gate before adoption.
This is why a short generic requirement-ID filter is not supplied as a patch.

## Executed regression evidence

Command: `node docs/qa/improvements/PD-16/capture-red.mjs`.

Observed exit **1**, **13 tests: 8 intended RED, 5 control passes**, recorded in
`red-evidence.txt`; exact tested script/test SHA-256 values, Node version and UTC
run timestamp are in `run.json`. The fixture copies both current scripts verbatim
and asserts their byte hashes before execution. It never rewrites those copies.
Every fixture runs in a newly created OS temporary directory and is removed in
`finally`; no project's trace file is written. Repository prefixes in captured
stack paths are replaced with `<repo>` to keep local home paths private.

| Cases | Actual current behavior / desired regression |
|---|---|
| R1 | later UI missing artifact blocks slice 1 despite current trace present; expect visible not-due |
| R2 | FR-4 a11y blocks dataset slice despite data trace; expect method-specific schedule |
| R3 | Future e2e row blocks scoped MVP; expect visible not-due, never pass evidence |
| R4–R6 | unknown change, absent binding, duplicate binding accepted when traced; expect fail closed |
| R7 | selected unarchived practice vision obligation accepted as not-due; expect missing current-slice evidence to block G4 |
| R8 | arbitrary `--ids` ignored; expect explicit rejection |
| C1–C5 | missing current trace, default global missing artifact, stale report, failing-run veto and missing earlier archived evidence remain failures |

R7 seeds only the declaration cross-check file needed by the genuine vision
checker; there is no fabricated screenshot verdict or substituted vision script.
The current scripts' ordinary default vision behavior is not claimed defective
outside the proposed explicit G4 scope.

Limitations: this is RED contract evidence, not a green implementation or full
matrix proof. C5 proves a missing earlier obligation remains red, not screenshot
freshness coverage. The suite does not yet test dependency graph cycles, corrupt
plan syntax, full scenario coverage, active-delta resolution, malformed archive
names, multi-slice screenshot bindings, waiver expiry or all release consumers.
Those need further tests before implementing/adopting scope resolution. The suite
is intentionally outside `test:gates`; it must not be added as a passing gate or
counted as product QA until an independently reviewed implementation satisfies it.
