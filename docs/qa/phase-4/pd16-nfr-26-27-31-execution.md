# PD-16 execution for the NFR-26/27/31 slice 2 binding

The Vitest run started at 2026-12-09T10:19:34.590Z at commit `ab1968bb5cce688c21e77c618e36dd65f7fe4c1d` (branch slice/2-app-shell), in the
working tree with no uncommitted change under the execution roots. It replaces the run at `792bf4415b55`, because
`lib/app-shell` gained the TabBar syllable break hints after Linux CI run 48276570234 broke labels mid-word. That run
had in turn replaced the run at `be7ce251e27b` (`docs/qa/phase-4/pd16-pr4-followup-execution.md`).

```text
CONTENT_LOCAL=1 npx vitest run lib/content tests/content lib/app-shell --reporter=json --outputFile=node_modules/.cache/pd16-rerun-vitest.json
Exit 0. 568 passed, 0 failed, 1 pending (inactive placeholder), 178 suites.
Raw report SHA-256 faec7f1e1080b8423b65d6d21186dc01552b60ac9fa98ad9cc290047b540e589
```

The six new scenario parts (No emoji; Digits, not number words; Rubric review of tone; Listed terms survive in English
and Russian strings; No translated forms in English and Russian strings; No physical inline-direction properties) are
bound to exact assertions of this run, each including a planted-violation control. Every previously bound
execution assertion of a due part was re-read from this run's raw report and passed. Raw Vitest output stays local.
