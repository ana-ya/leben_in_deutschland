# Temporary dependency overrides

`package.json` → `overrides` holds pins that work around a vulnerable dependency we cannot upgrade directly. Each one is
**temporary**: remove it as soon as the upstream package ships the fix itself. The security gate (`npm audit
--audit-level=high` in CI) is unchanged. These overrides resolve the advisory; they do not suppress it.

| Override | Why | Added | Remove when |
|---|---|---|---|
| `@fission-ai/openspec` → `cross-spawn` `7.1.2` | Critical advisory GHSA-ghv9-86vm-4v8m (command injection on Windows when spawning batch files) affects `cross-spawn` 7.0.0–7.0.6. The OpenSpec CLI (dev dependency, used only for spec validation) pins exactly `7.0.6`, up to and including its latest release `2.2.0`. `7.1.2` is the patched, semver-compatible release that ESLint already uses here. npm's own fix (`npm audit fix --force`) would downgrade OpenSpec to `1.3.1`, a breaking change. | 2026-12-01 (PR #1, owner-approved) | an `@fission-ai/openspec` release depends on `cross-spawn` ≥ `7.1.0` (or another patched version) by itself. |

## Removing an override

1. Check upstream: `npm view @fission-ai/openspec dependencies.cross-spawn`.
2. If it is patched, upgrade OpenSpec, delete the `overrides` entry, run `npm install`, then `npm audit --audit-level=high`
   (must exit 0), `npx openspec validate --all --strict`, and the CI battery.
3. Remove the row above in the same commit.

Verified at introduction (clean `npm ci`): `npm ls cross-spawn` shows `cross-spawn@7.1.2 overridden` under OpenSpec;
`npm audit --audit-level=high` exits 0 with "found 0 vulnerabilities"; OpenSpec validation passes 9/9.

## Slice 1 tar override (2026-12-02)

Scoped override `@fission-ai/openspec → skills → tar: 8.0.5` remediates GHSA-25mm-r35j-6hgm.
This crosses a major version: it is justified by tests against the actual installed skills extractTar
caller, covering valid archives, byte/file limits, traversal, link exclusion and invalid data.
Evidence: `docs/qa/phase-4/slice-1-audit-remediation-tests.txt`, `tests/content/dependency-compat.test.ts`,
`docs/qa/phase-4/slice-1-audit-remediated.json` (zero vulnerabilities). OpenSpec strict validation passes.
The audit threshold remains high; no exclusions or advisory suppression. Remove this override when
upstream skills depends on a patched tar itself; rerun compatibility, CLI smoke and audit.
Independent remediation review is pending; passing six sampled extraction cases is not full API equivalence.
