# Slice 1 incremental local commits — 2026-12-02

| Commit | Validated milestone | Evidence |
|---|---|---|
| dbd2aa5 | PDF split-word reconstruction | `f9-evidence.txt`, `slice-1-milestone-review.md` |
| 52224b7 | Strict validation, safe labels and source comparison | `red-evidence-r2.txt`, `green-evidence-r2.txt`, `slice-1-milestone-validation.txt` |
| be9ffd8 | Hash scan scope and exact owner-approved name exception | `guard-r2-evidence.txt`, independent milestone source-hash review |
| b2f209e | ID-only topic mapping/all53 decisions, reviewed contracts and COR5 disposition | `content/topic-review.md`, owner-decisions report, correction artifact |
| 6faa818 | QA/smoke/build/review evidence and blocked task checkpoint | `slice-1-milestone-validation.txt`, `slice-1-milestone-build.txt`, evidence-redactions.json |

Files beginning slice-1-* live under `docs/qa/phase-4/`; short execution evidence files live in
`openspec/changes/add-content-foundation/`. All listed commits retained hooks and Slice/Refs trailers.
The first original55-path inventory has been committed except append-only telemetry/generated
process snapshots, included with the final handoff checkpoint. New proposals remain text/isolated
candidates only; protected root mechanisms are unchanged.

Original executed RED/GREEN records are retained. The missed RED-only Git checkpoints are documented
in `slice-1-tdd-sequencing-deviation.md`; none of these commits is a retrospective RED-only commit.
Four diagnostic logs had machine-specific temporary paths redacted; byte-identical originals remain
locally ignored, with original/redacted hashes in `slice-1-evidence-redactions.json`.

Global G4 remains red for current applicability/process defects. No milestone commit grants archive,
merge or release approval. No push, history rewrite, archive or slice2 work occurred.

Proposal-only commits, not installed repairs: d1f9277 (PD5/15 exact candidate patches and shared
isolated proof), bdc5316 (PD16 bindings, deliberately red runtime regressions and proposal checks).
The final documentation checkpoint records handoff/policy/backlog annotations and an append-only
telemetry snapshot. Hooks may append new events after its index snapshot; do not disable hooks to
manufacture a clean ledger. All original55 paths are accounted for; temporary fixture/cache folders
and locally preserved diagnostic originals are ignored, never committed.

Whitespace note: the exact proposed .patch files contain mandatory single-space blank context lines
in unified-diff syntax. Git's general whitespace diagnostic flags those embedded patch lines; they
are retained so the reviewed patches and candidate-reproduction hashes remain exact. No source
assertion, gate command or hook was skipped to suppress that artifact-format diagnostic.

## Approved follow-up milestones — 2026-12-02

- d24e4e9: executed PD5 RED regression checkpoint before root implementation (8 failing/18 controls). Evidence: `docs/qa/improvements/PD-5/red-current.json`.
- 4187580: minimal approved PD5 producer/local-hook fix,26 unchanged GREEN cases, independent review, reseal of one existing target; archive/default/release stay strict. Evidence: `docs/qa/improvements/PD-5/green-current.json`, `docs/qa/improvements/PD-5/independent-review.md`.
- e15c338: independently reviewed PD15 proposal-only finite recovery and immutable eleven-event provenance; no dispositions or installed recovery mechanism. Evidence: `docs/qa/improvements/PD-15/recovery-independent-review.md`.

These later checkpoints supersede the earlier statement that protected root mechanisms are all unchanged: only the explicitly approved PD5 root patch/reseal has since landed. The original slice implementation's missed RED-only checkpoints remain documented separately; the new PD5 RED commit does not retroactively repair them.

- 523ec1f: PD16 canonical/scenario binding audit and sanitized fresh-checkout/source-free current execution evidence. All90currentdata parts bound; no scoped checker installed. Evidence: `pd16-binding-validation.md`, `pd16-current-evidence.md`.
