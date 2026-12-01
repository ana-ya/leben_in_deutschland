# Waiver: deploy-gated acceptance method for the six Future rows

- **Status:** open
- **Expires:** at the public-deployment milestone (see the business constraints on legal review before deployment and on
  the local-only MVP scope), when these rows become in scope. Close this waiver then
  and build the deploy-gated mechanism (`npm run deploy:verify` or `check:deploy`) before that milestone's release gate.
- **Approved by:** the project owner, 2026-12-01: "Approve the deployment waiver for the six Future requirements only,
  expiring at the public-deployment milestone."
- **Scope, exactly these requirements and nothing else:** FR-68, NFR-11, NFR-12, NFR-13, NFR-14, NFR-38.
- **Why:** all six are Phase `Future` (public-deployment milestone). The MVP is a locally runnable portfolio project
  with no deployment (business constraint on MVP scope), so there is no live URL to verify. `check-acceptance-methods` ignores a row's phase
  (framework finding F-14), so these Future rows otherwise fail the G3 existence check.
- **Visibility:** the check prints each suppressed failure as `WAIVED [...]`. Because the waiver suppresses by id, it
  also covers the other methods those rows declare (FR-68 e2e, NFR-14 e2e), which are equally Future-only.
