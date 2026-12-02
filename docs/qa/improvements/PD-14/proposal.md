# PD-14: CI enforcement of the existing eval ratchet

Status: owner approved; locally applied; **registry proposed**, pending independent commit/retro evidence. No new implementation is made by this reconciliation.

Canonical concrete proposal, exact diff, measured floors, executed isolated red/green proof, single-revert rollback and `Refs: PD-14` commit contract: `docs/qa/phase-4/slice-1-quality-baseline-proposal.md`; exact patch: `docs/qa/phase-4/slice-1-quality-baseline-proposed.patch`; executed proof: `docs/qa/phase-4/slice-1-quality-baseline-proof.txt`.

Owner selected “Approve PD-14 as proposed”, recorded in `docs/qa/phase-4/slice-1-pd14-application.txt`. That record says precisely the two CI lines were applied and the lock resealed to 27 entries, with all 24 other existing hashes and checker scripts unchanged. This supersedes “unapplied” in the preparation snapshot; it does not itself prove a traceable commit or actual GitHub CI invocation. Registry resolution requires the canonical proposal's later metric confirmation, not approval alone.

Metric: CI eval-ratchet invocations 0 → 1 per successful traversal of the quality steps. The existing synthetic comparison rejected score 98 against floor 100 and accepted restored 100, preserving existing tolerance. Missing-result/freshness limitations remain as stated in the original proposal. Default/release G4 acceptance/process ratchet failures are separate PD-15/16 work; no gate waiver is included.
