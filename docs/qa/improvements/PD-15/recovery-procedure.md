# PD-15 bounded historical recovery proposal

Prepared 2026-12-02, Europe/Berlin, by a fresh process-auditor. **Proposal only:** no checker, lock, baseline, original ledger, historical disposition or PD status changed. The separate accounting candidate in `proposal.md` does not implement this recovery policy. Installing either design requires approval of its own exact diff; approval of PD-5 does not approve PD-15.

## What the evidence establishes

All eleven original records explicitly say `meta.status=NOT-EARNED`, `meta.notEarned=true`, scope zero and child exit zero. The exit code belongs to the child command; it does not establish that the QA consumer accepted the evidence. Each is correlated to the nearest subsequent `battery-run` with matching recorded gitHead/phase; those batteries record non-success. This is bounded correlation, not an invocation-ID guarantee. The immutable event manifest retains each battery's exact original line and fingerprint. Inspect the records rather than treating historical telemetry's “vacuous passes” label as eleven proven producer PASS verdicts.

Authentic raw output for the last trajectory event is retained from Git blob identified in `recovery-events.proposed.json`: `recovery-retained-2026-11-30-battery.md:198` records wrapper NOT-EARNED and child scope zero / raw PASS at line 209. Thus there is at least one confirmed incorrect historical producer verdict, alongside a rejecting consumer. The other ten producer verdicts remain unknown. Dirty=true on every original event prevents reconstructing executed source solely from recorded gitHead; rerunning a committed script is not historical stdout. The earlier raw outputs must never be invented or backfilled.

The event-by-event manifest `recovery-events.proposed.json` contains exact line numbers, timestamps, gitHead, dirty flag, original metadata, exact raw UTF-8 bytes including LF, SHA256 identities, correlated battery identities, and pending closure prerequisites. `recovery-ledger.snapshot.jsonl` is the immutable input copy, pinned by SHA256 and byte count. Appended current telemetry cannot change the selected identities. A matching timestamp alone is never sufficient.

## Per-event proposed recovery

Every row below refers to its exact full fingerprint in the manifest, not an allowlist by check name. Every proposed closure remains `pending-owner-review` with implementation and review identities null.

| Original line | Timestamp UTC | Family | Historical statement retained | Closure prerequisite |
|---|---|---|---|---|
| 26 | 2026-11-30T09:52:16.416Z | trajectory | wrapper NOT-EARNED; raw unknown | T + C |
| 32 | 2026-11-30T09:52:17.367Z | unit | wrapper NOT-EARNED; raw unknown | U + C |
| 33 | 2026-11-30T09:52:18.041Z | integration | wrapper NOT-EARNED; raw unknown | I + C |
| 34 | 2026-11-30T09:52:18.848Z | E2E | wrapper NOT-EARNED; raw unknown | B + C |
| 35 | 2026-11-30T09:52:18.907Z | eval | wrapper NOT-EARNED; raw unknown | E + C |
| 58 | 2026-11-30T12:42:50.828Z | trajectory | wrapper NOT-EARNED; raw unknown | T + C |
| 64 | 2026-11-30T12:42:51.731Z | unit | wrapper NOT-EARNED; raw unknown | U + C |
| 65 | 2026-11-30T12:42:52.308Z | integration | wrapper NOT-EARNED; raw unknown | I + C |
| 66 | 2026-11-30T12:42:53.122Z | E2E | wrapper NOT-EARNED; raw unknown | B + C |
| 67 | 2026-11-30T12:42:53.181Z | eval | wrapper NOT-EARNED; raw unknown | E + C |
| 96 | 2026-11-30T16:27:11.503Z | trajectory | wrapper NOT-EARNED; raw PASS confirmed | T + C; preserve confirmed incorrect verdict |

**T:** complete already approved PD-5 GREEN implementation milestone with its actual commit hash, exact source identities and independent review. Assert empty product-present default and release are NOT-EARNED/nonzero; pre-product default is visible SKIP-pending; release emptiness stays non-success; nonempty valid and invalid archive controls preserve acceptance. A local milestone's narrow hook handling must not approve archive/merge. RED commit d24e4e9 is a prerequisite identity, not proof of repair. Fill the eventual GREEN identity only after it exists.

**U/I:** bind the unchanged native producer behavior demonstrated below to committed source identities plus independently reviewed contract tests: empty project returns explicit SKIP-pending, QA normalizes to NOT-EARNED when product exists, and overall battery fails; future due missing tests cannot become artifact coverage. Current nonempty unit/integration runs establish bounded evidence only. Integration here is synthetic, never real-DB validation. If no producer fix is needed, record “existing producer verified at commit X” and fix the defective consumer accounting; do not manufacture a code repair.

**B:** the same empty Playwright-list/QA contract; no browser is needed for listing. Distinguish current non-success from scheduled future browser acceptance. Closing a historical accounting incident does not produce E2E evidence or authorize an unrelated scope waiver. Due scenario/method lifecycle ownership must be explicit under PD-16 before future missing evidence can be exempted from a slice gate.

**E:** missing-summary empty path, zero-case summary with no dimensions, zero-case summary with dimensions, missing baseline, malformed summary and valid nonempty controls. The executed reproduction covers the missing-summary path only; the remaining branches need independent contract tests before closure. A nonempty eval result and CI wiring alone do not repair the zero-scope contract or establish judged quality.

**C:** owner-approved exact PD-15 recovery implementation, RED committed before GREEN, source identities, independent reviewer/test source identities and retained execution outputs. Demonstrate the per-event transition described next; generic current success is insufficient. Verify known raw PASS events require a producer repair (T), not mere metadata relabeling. Current due-evidence failures stay red independently. This is additional policy beyond the existing two-file accounting candidate, which deliberately leaves all eleven blocking.

## Finite closure rule, without claiming unknowable history

Proposed disposition type is **mechanism repaired / ambiguity retained**, not “historical PASS disproven” or “evidence earned.” For an exact event whose wrapper already recorded NOT-EARNED and whose correlated battery rejected the run, permit moving its *current unresolved mechanism risk* to repaired only when its family prerequisites and C are satisfied and an owner-reviewed event-specific decision records the implementation/review/evidence hashes. Preserve the lifetime observation and, where applicable, the confirmed raw wrong verdict forever. Historical unknown stdout remains unknown forever; it need not masquerade as an unfixed current mechanism after positive bounded repair evidence exists.

An event lacking this historical wrapper/battery evidence needs authentic corroboration or its own separately reviewed incident investigation; this rule must not automatically admit it. No date threshold, subtraction of eleven, baseline widening or waiver is involved. Review may group evidence shared by two unit events, but each event must have its own exact identity and decision. The confirmed raw PASS event has the stronger T producer-repair condition. New raw PASS, missing raw provenance, contradictory metadata or unknown legacy entries remain blocking unless their own exact bounded investigation and repair is approved.

The future validator must hard-fail on absent/mismatched hashes, changed original bytes, duplicate source records, duplicate dispositions, event reuse, unknown event identities, nonexistent/unreachable implementation commits, changed evidence files, stale source identities, missing independent reviewer identity, or a proposed disposition presented as effective. Current generated digest fields never replace source records. Reject a copied valid disposition attached to a new event. Preserve fail-closed default/strict/release negative controls and separate missing-health/baseline/due-artifact failures. No effective disposition is supplied here; this is a design contract awaiting exact implementation proof and approval.

## Executed evidence and limitations

`node docs/qa/improvements/PD-15/recovery-counterexample.mjs` verifies the immutable snapshot and each event hash, then runs unchanged reporter/ratchet copies against the exact retained events plus a synthetic later successful event. The strict gate still fails. A separate nonempty synthetic positive-control history passes. `recovery-counterexample-evidence.txt` retains source hashes/output and unchanged-fixture assertions. This reproduces the recovery defect; it is not GREEN evidence for a new recovery mechanism. Synthetic configs explicitly provide a baseline, one covered contract and clean review so unrelated missing context does not contaminate the control.

`node docs/qa/improvements/PD-15/recovery-zero-scope-proof.mjs` copies current native Vitest/Playwright configurations and producer scripts into an empty temporary project, links installed dependencies, uses real list commands, and evaluates the byte-extracted unchanged QA classifier. `recovery-zero-scope-evidence.txt` records sources and output: all four native empty paths emit SKIP-pending/exit0; QA classifies NOT-EARNED with product context and SKIP-pending before product context. This is a sampled contract demonstration for four specific empty paths, not a full battery, all-branches proof, historical reconstruction, independent GREEN review or product G4 clearance. Escalation before closure is the family matrix above and full battery due-evidence failure controls.

## Practical next actions and decision

1. Finish approved PD-5 RED→GREEN + independent validation and commit the focused GREEN milestone. No new permission is needed for the already approved repair. Preserve both commit identities.
2. Add independent contract tests for the remaining U/I/B/E branches and QA overall rejection/due-evidence behavior. A defect discovered there needs a concrete fix and its own appropriate approval if protected mechanisms change.
3. Prepare one exact PD-15 patch with the validator and the finite event transition, RED evidence first, plus tamper/duplicate/new-event negative controls. Exercise it only in disposable copies until approved. Include the separate accounting candidate explicitly if it is part of that review surface.
4. Ask the owner to approve that concrete PD-15 implementation policy/diff and then the eleven individually identified decisions after prerequisites are populated. Today's request to propose recovery does not approve installation or dispositions. This is a scoped policy approval, not a blanket waiver. Approval is necessary because it changes how historical risk can cease blocking; no decision about unknowable raw stdout is required.

Framework defect: producer/QA/ledger semantic mismatch, lifetime-only blocking without bounded recovery, and missing raw-result provenance are reusable process issues. Agent execution deviations, including a late or misordered TDD commit, must be recorded separately and are not repaired by changing the framework ledger. No archive, push, slice-2 start, real-DB claim or complete G4 verdict follows from this proposal.
