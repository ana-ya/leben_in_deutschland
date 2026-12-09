# PD-16 execution for the NFR-26/27/31 slice 2 binding

The Vitest run started at 2026-12-09T09:47:04.129Z at commit `792bf4415b55ef25f100f6267236458ecdda5521` (branch slice/2-app-shell), in the
working tree with no uncommitted change under the execution roots. It replaces the run at `be7ce251e27b`
(`docs/qa/phase-4/pd16-pr4-followup-execution.md`), because `lib/app-shell` gained the NFR-26, NFR-27 and NFR-31 tests,
the UI copy changed and the layout fixes from the vision review landed.

```text
CONTENT_LOCAL=1 npx vitest run lib/content tests/content lib/app-shell --reporter=json --outputFile=node_modules/.cache/pd16-rerun-vitest.json
Exit 0. 555 passed, 0 failed, 1 pending (inactive placeholder), 176 suites.
Raw report SHA-256 00aada821c27489715babc8a83624f7029aed3f3a20ac53d0f8ef3aa739ada68
```

The six new scenario parts (No emoji; Digits, not number words; Rubric review of tone; Listed terms survive in English
and Russian strings; No translated forms in English and Russian strings; No physical inline-direction properties) are
bound to exact assertions of this run, each including a planted-violation control. Every previously bound
execution assertion of a due part was re-read from this run's raw report and passed. Raw Vitest output stays local.
