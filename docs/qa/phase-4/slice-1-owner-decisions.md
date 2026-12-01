# Slice 1 (add-content-foundation) — owner decisions

Date: 2026-12-01 (Europe/Berlin). Context: the task 1.4 spike
(`openspec/changes/add-content-foundation/spike-evidence.txt`) returned bold detection GO and
"one image per image question" NO-GO. Correction COR-4 records the wrong Phase 1 claim of 21 image questions.

## Decisions before the spike

| ID | Decision |
|---|---|
| S1-1 | PDF extraction library: unpdf 2.2.3 (ADR-0004). |
| S1-2 | The synthetic fixture has its own topic mapping, independent of the real one. |
| S1-3 | The commit guard scans for verbatim third-party strings of 20 characters or more. |
| S1-4 | The remaining defaults of the change design (OD-1 to OD-6) are approved. |

## Decisions on the spike finding (owner: "Approve as recommended")

| ID | Decision |
|---|---|
| S1-5 | Amend FR-4 through the requirements amendment protocol (BC-6): 43 image questions — 24 with one question image (8 general, `<Land>-08`) and 19 whose four answer options are images (3 general, `<Land>-01`), 100 images in total. Every image carries its own German text alternative. |
| S1-6 | Update the slice 1 data model: an image may sit on the question or on each answer option. Correct the counts in `docs/input/sources/README.md`. |
| S1-7 | Amend ADR-0004 and treat the amendment as re-approved: `fontExtraProperties: true` is required for bold detection; images are extracted per XObject (question or option); the per-page header logo is excluded; no canvas rendering is needed. |
| S1-8 | Picture options in slice 5 use a Klar-derived layout (a 2×2 grid of selectable image cards) without a separate design input; they are reviewed at the slice 5 vision checks. |
| S1-9 | Topic keys: `politik`, `geschichte`, `gesellschaft`. |
| S1-10 | COR-4 is dispositioned `resolved` once the amendments land, with the amended FR-4 as evidence. |
