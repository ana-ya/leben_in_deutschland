# Slice 1 G4 fix proposal review

Reviewed independently: 2026-12-02 13:44 Europe/Berlin. Reviewer did not author the proposals or candidates.
Scope: exact PD-5/PD-15 candidates and runners, PD-16 revised binding proposal and consistency proof.
No production checker/hook, policy, CI, lock, raw ledger, historical evidence or proposal file was changed
by this reviewer. Registry changes are additive audit annotations only, preserving every ID/status.

## Decision and priority

No blocker was found to presenting these bounded decisions to the owner, at the exact hashes below.
This is not approval to apply changes, a full unblocking claim, or G4/archive clearance.

| Priority | Proposal | Review label | What approval can authorize |
|---|---|---|---|
| 1 | PD-5 | Exact narrow producer + local-hook candidate, independently exercised | Install precisely the two-file patch, promote its regressions, mechanically reseal only the approved protected files; independently verify the installed result |
| 2 | PD-16 | Binding/amendment decision and staged implementation scope only | Approve the explicit split obligations including FR-85, then bind exact executions and build the slice-1-only resolver; there is no finished checker patch to approve |
| 3 | PD-15 | Exact provenance/accounting-only candidate, independently exercised | Install precisely the two-file patch, promote regressions and mechanically reseal approved files; retain legacy eleven as unresolved/red |

These are direct slice-1 gate-chain problems. Other process backlog remains unchanged. PD-15's safe narrow
patch is useful provenance repair, but cannot alone unblock this slice; no historical disposition design
is hidden in its approval request.

## PD-5: empty trajectory and its local consumer

The candidate shares one verdict across stdout/report/JSON. In the actual slice-1 product/build phase,
empty archive scope becomes NOT-EARNED/exit1; pre-build emptiness is SKIP-pending/exit0; release emptiness
always exits1. Nonempty release controls distinguish genuinely earned from unclean archive evidence.
The paired hook handles the consumer dependency created by that nonzero honest pending verdict.

Its special exit1 branch accepts only final raw NOT-EARNED plus JSON from the named producer, result
NOT-EARNED, zero slices, zero failures and zero overlaps. Missing/malformed/unknown/contradictory/nonempty
or genuinely failed output cannot use that branch. It preserves the pending audit and explicitly limits
the permission to a local milestone. A status0 producer success retains ordinary hook behavior; this
special case does not convert other nonzero failures to successes or change global/release invocation.
Normal integrity checks still apply; resealing needs explicit approval.

The shared runner executes the hook function with mocked subprocess/read inputs, rather than the whole
installed hook. It checks precise pending acceptance and missing JSON, unknown verdict, real failures and
nonempty failures rejecting. This is adequate bounded candidate proof, not integrated-hook certification.
Installation must run the full normal hook stack and current-due checks. The product detector retains an
explicit directory/extension scope; no claim is made for every possible future repository layout.

## PD-15: auditable accounting without clearing eleven

The diff adds future raw producer verdict provenance and a retained zero-scope observation classification.
It does not rewrite ledger events or backfill unknown historical stdout. The existing hard zero-only guard
is unchanged: confirmed raw PASS and ambiguous provenance still contribute blocking risk. Raw PASS with
exit1 remains false success; missing/unknown/contradictory metadata remains ambiguous/red.

Consistent NOT-EARNED and scheduled SKIP remain observable truthful non-success, not earned due evidence.
The known wrapper SKIP-to-NOT-EARNED promotion is treated honestly. All eleven actual legacy observations
lack raw verdicts and still block in default, strict and release+strict controls, including when a new
nonempty successful event is appended. Missing due coverage still fails independently. There is no
cutoff, subtraction, waiver, baseline widening, ledger erasure or blanket historical exclusion.

The runner verifies original root-ledger bytes unchanged as a prefix and every isolated ledger unchanged.
My reproduction retained the exact full root ledger (zero appended bytes), SHA-256
`5066899e9180ab7c7f8ee11d5f96fded8539693ab6c0dfb35347d604bd22ca70`.
The additive parser is exercised in isolation; a complete qa-verify battery with candidate wrapper remains
an installation obligation. Reporter PASS means digest generation only, not process acceptance.

## PD-16: current duties retained, execution still unresolved

The current artifact preserves all 215 diagnostic pairs and raw fields: 16 proposed due-data pairs,
141 later-MVP pairs, 58 Future pairs. All 106 active-delta scenarios appear exactly once and split into
120 parts, each with UNRESOLVED execution binding and PROPOSED_BINDING_ONLY status. Existing raw
artifact-ok/trace links are retained diagnostics; none closes a scenario or becomes product PASS.
The later pair list is explicitly not a complete later-slice scenario matrix.

FR-85's material proposed reconciliation is explicit: slice1 README setup plus ingestion prerequisite;
slice2 complete/incomplete switching; slice4 actual fresh-clone S1-heading outcome. The latter requires
owner approval and normative amendment because it conflicts with the earlier slice2 design table. It
cannot be silently deferred by this review. FR-88 fixture checks remain due now, with approved later
build/e2e wiring; NFR-37 loader isolation/switching remain due now, rendered switching later. FR-4
vision schedule stays at its approved slice5; separate exam/accessibility obligations remain visible.

The staged plan preserves default/global/existence/release consumers, all archived obligations including
unrelated dependency branches, current-due evidence/freshness/failure vetoes and live vision bindings.
The initial opt-in can support only add-content-foundation and reject other selections. R7's generalized
current-UI-before-archive behavior stays explicitly outside that first implementation and RED until
implemented; unsupported UI selection must fail closed meanwhile.

Before adoption, exact assertion/test/manual execution bindings, source mutation/unknown binding and
archive handling, active-delta reconciliation, supplied live-verdict validity, waiver expiry and consumer
isolation must be implemented and independently proven. The proposal's consistency green does not
supply those missing mechanisms. All sixteen current data pairs stay due throughout.

## Independently executed checks

- `node docs/qa/improvements/PD-15/run-regression.mjs`: exit0, all isolated PD-5/15 assertions matched;
  patch bytes reproduced candidate snapshots; source pins matched; legacy11 still red; root ledger unchanged.
  Retained author evidence: `docs/qa/improvements/PD-5/regression-evidence.txt` and
  `docs/qa/improvements/PD-15/regression-evidence.txt`.
- `node --test docs/qa/improvements/PD-16/proposal-consistency.test.mjs`: 6/6 green, exit0, proposal-only.
  Sources/hashes, exact scenarios, preserved pairs, retained16 and split decisions checked. Retained evidence:
  `docs/qa/improvements/PD-16/proposal-consistency-evidence.txt`.
- `node --test --test-reporter=spec docs/qa/improvements/PD-16/regression.test.mjs`: 17 tests, 10 intended
  failures and 7 preservation controls, exit1 against unchanged checkers, matching the retained
  `red-evidence.txt` and `run.json`. No resolver success is claimed.

## Attribution and historical annotations

PD-5's actual raw zero-scope trajectory PASS is a framework producer defect. PD-15 is the framework
provenance/classification mismatch, not proof every legacy event was a raw PASS. PD-16 is the global-versus-
selected applicability mechanism gap. Agent misuse of any global/scope0 result as slice acceptance is
separate. Delayed local commits and missing executed RED/GREEN Git sequencing are agent execution
failures documented in `slice-1-tdd-sequencing-deviation.md`; none of PD-5/15/16 caused that omission.

Existing registry descriptions of PD-15's broader sketch and PD-16's older 13-case suite remain historical;
new additive annotations link this narrowed candidate and current 17-case/215-pair/106-scenario proposal.
Every defect ID/status and unrelated backlog entry is preserved. No resolution, waiver or metric movement
is asserted. Scope NOT delivered: installed fixes, disposition of eleven, G4/archive/release/push/merge.

## Exact reviewed identities

| Path | SHA-256 |
|---|---|
| `docs/qa/improvements/PD-5/proposal.md` | `f1135dc5f7185934f5c5da069c409029afe4ffb4615a8dacadd3e82d856d13ed` |
| `docs/qa/improvements/PD-5/candidate.patch` | `00e053a17cda5498f723ee44d5cfb187f76cd111fc398e51ebff0406f8f7a0b1` |
| `docs/qa/improvements/PD-5/check-trajectory.candidate.txt` | `695996c3bc271facd65df8f174d6e8762944d8e111dd9a5c8fceac07ad7eb21d` |
| `docs/qa/improvements/PD-5/hooks-pre-commit.candidate.txt` | `4b8b18a5ff931fa4c1a78a102f513259d86c7963dc32e4b186c766e3abc16f83` |
| `docs/qa/improvements/PD-15/proposal.md` | `99778652e3c91422fc96c331f5221dd9b38af496a6e622c12ec20511a9852b88` |
| `docs/qa/improvements/PD-15/candidate.patch` | `7f790775cd3e7bd9477894f20c25e96de52eaaf51114eaac1e126b35b7b2db34` |
| `docs/qa/improvements/PD-15/ledger-report.candidate.txt` | `960d554b640a41073fbe95b27c42f91433196abf13086890c2deec830777d38b` |
| `docs/qa/improvements/PD-15/qa-verify.candidate.txt` | `217910a28a6522efa87b8ccce77e799d9a05481d47e8ce4ad7e6822d33b86462` |
| `docs/qa/improvements/PD-15/run-regression.mjs` | `c1ed0a03af852d23b15d964a4de1a6923bee7bc9189eba578c98de31270c5be6` |
| `docs/qa/improvements/PD-16/proposal.md` | `140cdbc19f859abecd26b276fb3256e3c53af8daf6d12f5e12bf88c8606e9d88` |
| `docs/qa/improvements/PD-16/proposed-bindings.json` | `9d0027cbe6c6dc79cf539e8a0be284abd0bdd08ed0537a7059e792dd68d7d26d` |
| `docs/qa/improvements/PD-16/proposal-consistency.test.mjs` | `a478ea3b197f76905acff73709fb4ad389cad2254dbd0a75a334b646ff775248` |
| `docs/qa/improvements/PD-16/regression.test.mjs` | `2b32be05cfc7decbd9a291da8c0f64d97b6752a1994c67ef603575d14c6c7d68` |
