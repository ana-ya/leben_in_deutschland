# PD-15 recovery proposal: independent review

Reviewed 2026-12-02, Europe/Berlin. Scope: proposal and retained evidence only. **No recovery disposition, policy approval, installation approval or gate clearance is supplied.** The eleven incidents remain unresolved by the installed mechanisms. This report identifies verified provenance and remaining prerequisites; it does not change originals, checker sources, baselines, locks or dispositions.

## Identity and provenance check

Independently verified the snapshot SHA-256 `f32aaee6c836dd151b90d2338c242e1c161b5b43cff235cf6acb950989bc14d9` and byte count 57117; all eleven unique event fingerprints against exact original UTF-8 lines including LF; each parsed metadata copy; and the snapshot's byte-identical prefix in the current ledger. Selected lines are exactly 26, 32–35, 58, 64–67 and 96. All explicitly record child exit 0, scope 0, dirty=true and wrapper NOT-EARNED/notEarned=true.

Independently checked correlated battery lines 40, 72 and 99, their exact raw lines, hashes and metadata, and the declared nearest-subsequent matching gitHead/phase selection. Each battery records exit 1. This verifies the stated correlation rule, not common invocation membership: no invocation identifier binds those records. Dirty source state also prevents a gitHead from reproducing executed source. A fingerprint prevents substitution relative to the snapshot; it does not authenticate historical authorship by itself.

The retained report is byte-identical to `d24e4e9:docs/qa/automated-verification-latest.md`, blob `9a4ec11091ca8b29a50892503442d099c2b0dd54`, SHA-256 `c7b1297702dc2b1b811c58ed1f0d4dee434ccff1c1d6a1f8bd2c5bb93036011e`. It spans the last trajectory timestamp, records overall Fail, wrapper NOT-EARNED/Scope 0 and producer raw PASS. This corroborates one incorrect producer verdict and a rejecting wrapper; the other ten raw verdicts remain unknown. It would be unsupported to describe all eleven as proven raw PASS events or accepted product evidence.

## Executable counterexample

Independently reran both proposal scripts with only their final evidence-file output redirected to disposable temporary files, preserving the existing evidence files. Both exited 0. The counterexample reproduced reporter exit 0 plus eleven observations, strict ratchet exit 1 after adding a later nonempty success, and a separate nonempty synthetic positive-control history with strict exit 0. The counterexample demonstrates lifetime blocking despite later success; it does not demonstrate a recovery implementation.

The zero-scope demonstration reproduced four native paths: unit, integration, empty Playwright list and missing eval summary. Every child returned exit 0/SKIP-pending; the extracted current classifier returned NOT-EARNED with product context and SKIP-pending before product context. This demonstrates current bounded behavior, not historical raw output or full QA battery execution. Synthetic integration remains unrelated to a real-DB smoke.

## Concrete blockers before any closure

1. **No effective transition mechanism exists.** The prose specifies a finite, event-specific “mechanism repaired / ambiguity retained” disposition, but no installed validator or tested disposition schema implements it. The separate accounting candidate intentionally leaves all eleven blocking. Owner review of an exact diff, executed RED-before-GREEN evidence and independent review remain necessary before that policy can affect gate state.
2. **The harnesses do not fully enforce their reported contracts.** `recovery-counterexample.mjs` verifies the snapshot hash and event hashes, but does not itself assert event bytes equal their selected snapshot lines, snapshot byte count, parsed metadata correspondence or correlated battery identities. This reviewer checked those independently; promote those assertions into persistent validation. `recovery-zero-scope-proof.mjs` asserts post-product classification and a SKIP-pending string, but logs rather than asserts child exit 0 and pre-product classification. The current rerun exhibits the expected values, yet future regressions could escape those assertions. Assert exit status, pre-product verdict/scope and valid extraction boundaries explicitly.
3. **Producer/classifier samples are insufficient for battery and due-evidence closure.** Add executable whole-consumer controls proving a NOT-EARNED member prevents overall Pass and yields nonzero, including mixed success/pending members, failing child, missing member and missing due evidence. Preserve native nonempty positive and failing controls for each U/I/B family. A later successful unit run does not resolve an earlier ambiguity or satisfy future due coverage. PD-16 lifecycle applicability must be explicit before a future method can be exempted from a current slice gate.
4. **Eval closure has untested branches.** The reproduction covers missing summary only. Require zero cases with and without dimensions, missing baseline, malformed summary, valid nonempty scores, failing/dropped scores and classifier/battery behavior. The manifest's generic family text must not replace the stronger E matrix in `recovery-procedure.md` when implementing validation. Nonempty output alone does not establish independently judged eval quality.
5. **Finite closure needs adversarial enforcement.** Each exact event decision must bind unique source bytes, reachable implementation identity, current source/evidence hashes, independent reviewer/test identities and actual owner authorization. Test unknown/new event, copied/reused disposition, duplicates, changed source bytes, changed evidence, missing/mismatched hashes, absent/unreachable commits, missing reviewer and pending-as-effective rejection. Preserve the lifetime record and unknown stdout permanently; require stronger producer-repair evidence for the confirmed raw PASS event. Keep current due-artifact, health, baseline, default/strict/release failures independent. None of these disposition controls has GREEN evidence in this proposal.

## Finite-policy assessment and current identities

The proposed distinction between retained historical observation and repaired current mechanism risk is coherent as a reviewable policy: it provides finite closure without inventing unknown stdout, moving a floor or using a date cutoff. Its safety depends on the explicit per-event prerequisite validator above; prose and present-day success cannot enact it. Correlation uncertainty must remain part of the decision rather than being upgraded into invocation certainty.

PD-5 now has actual GREEN commit `4187580c459a37804db1a472f84d03d6b1bb4511` and RED commit `d24e4e92aacd813296e2f6b87ba1c15d224819f4`. The procedure's future-tense PD-5 step and null manifest implementation identities are stale planning placeholders, not effective approvals; populate a separately reviewed decision only when its required PD-15 implementation also exists. The existing PD-5 independent review applies to its exact recorded source hashes and supplies no PD-15 disposition.

## Reviewed artifact identities

| Artifact | SHA-256 |
|---|---|
| `recovery-procedure.md` | `ea72a6f11ba59f4e2aad998caf0adb9d7b004f1af61111e8a41547bb07b71947` |
| `recovery-events.proposed.json` | `aafd22db07ebb6a71a91ef0951aa6ca615fb253e04c6b22d046026adfaedf3c8` |
| `recovery-counterexample.mjs` | `36747381581fbda60549d39627c9b3457bec0e17b00c18b2ddaa4b85c4a1c6c4` |
| `recovery-zero-scope-proof.mjs` | `f43833f91e4687c938be29b7307c28b14680c8a827e2e522e175009352c083fd` |

Retained outputs: `recovery-counterexample-evidence.txt` and `recovery-zero-scope-evidence.txt`; reviewed source hashes are also printed there. This review supplies no G4, archive, merge, real-DB, browser acceptance, eval-quality or slice-2 clearance.

## Follow-up verification checkpoint — 2026-12-02

The original findings above are retained as review history. The proposal author strengthened both harnesses in response to finding 2. Independently inspected and reran the strengthened copies, redirecting only the evidence output sinks to disposable temporary files. Both harnesses exited 0; strict lifetime-history rejection and the separate nonempty positive control remained unchanged, and all four native empty paths retained the stated product/pre-product classification.

The counterexample now asserts snapshot byte count, exact selected event and battery lines, parsed metadata correspondence, battery hash/type/matching gitHead/phase, subsequent position, rejection and nearest matching correlation. The zero-scope proof now asserts child exit 0/no signal and pre-product SKIP-pending/scope 0. Those enumerated assertion gaps from finding 2 are addressed for these demonstrations. Explicit extraction-boundary hardening remains an additional improvement; no broader classifier/battery coverage is inferred.

Reviewed strengthened SHA-256 identities: `recovery-counterexample.mjs` = `03b4b9bcfb3fd17015a355ea80d1a42ad3a22a1da4c845181f663bd93df45090`; `recovery-zero-scope-proof.mjs` = `2968f60b4d95cc269042938945cc7686d7fd600310e830da1ccda01871d5bdb0`. These supersede only the two harness identities in the initial table. The other closure blockers remain: no installed finite-disposition validator, no full-battery/due-evidence contract controls, no complete eval branch matrix and no event decisions. This checkpoint grants no approval or clearance.
