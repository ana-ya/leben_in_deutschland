# Eval Report — slice 1

Executed formatter outputs: `docs/qa/phase-4/slice-1-eval-inputs.json`. Each case was graded by a separate fresh eval-judge agent following the eval-suite procedure; Codex has no native Claude Workflow runner. Threshold 70, critical misses fail. All three scores are outside the double-judge band.

| Case | Dimension | Score | Verdict | Judges |
|---|---|---|---|---|
| eval-content-missing-source-pdf | error-clarity | 100 | pass | 1 |
| eval-content-hash-mismatch | error-clarity | 100 | pass | 1 |
| eval-content-unresolved-answers | error-clarity | 100 | pass | 1 |

Error-clarity mean: 100. Scope: these three synthetic formatter outputs only; this does not prove real-data acceptance or overall slice completion.

## eval-content-missing-source-pdf

All six criteria are directly evidenced by the complete output. It names the PDF, supplies the public download URL and exact destination, gives the re-run command, and explicitly states that no dataset was created or changed; the concise, neutral instructions expose no stack trace or internals.

Full rubric verdict: `docs/qa/phase-4/slice-1-eval-missing-source-verdict.json`.

## eval-content-hash-mismatch

All five rubric criteria are directly evidenced in the supplied output, including the critical absence of stack traces and library internals. The affected filename and both hash labels make the mismatch identifiable, while the named source, exact destination path, rerun command, and reviewed-hash alternative give actionable recovery steps. The final sentence explicitly preserves the existing dataset, so the output merits 100 and a passing verdict.

Full rubric verdict: `docs/qa/phase-4/slice-1-eval-hash-mismatch-verdict.json`.

## eval-content-unresolved-answers

All five rubric criteria are directly evidenced in the captured output, including the critical restriction against exposing question, option or answer text. The message lists the two unresolved IDs, supplies the exact resolution path and entry-format guidance, and explicitly states that no dataset was created or changed.

Full rubric verdict: `docs/qa/phase-4/slice-1-eval-unresolved-verdict.json`.
