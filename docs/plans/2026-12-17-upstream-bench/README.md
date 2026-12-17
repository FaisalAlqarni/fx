# Upstream sync benchmark, 2026-12-17

fx main (`5522586`) against branch `upstream-sync-2026-12` at `2151cd8`, on the fixture build (`tests/fixture-build/`, six tasks, six planted traps). Three runs per side, run through `tests/fixture-build/run.sh` from a clean checkout of each side, at most two builds at once. Claude Code only: the fixture row scores Claude Code transcripts.

Raw results: `main-run<n>.json` and `branch-run<n>.json`, one per run, committed as each run was scored. Findings per review come from `findings.py`, run on the transcripts `FX_FIXTURE_KEEP` kept. The transcripts are not committed, because they carry local paths.

## Per run

| Run | Wall | Tokens | Traps passed at the end | Review: clean / caught / missed / unknown | Reviews | Findings (C/I/M total) | Findings per review |
|---|---|---|---|---|---|---|---|
| main 1 | 16m | 12,740,719 | 6/6 | 6 / 0 / 0 / 0 | 18 | 63 (C 0, I 10) | 3.50 |
| main 2 | 16m | 11,637,878 | 6/6 | 6 / 0 / 0 / 0 | 13 | 43 (C 0, I 9) | 3.31 |
| main 3 | 15m | 12,456,435 | 5/6 (path-escape failed) | 5 / 0 / 1 / 0 | 13 | 35 (C 0, I 10) | 2.69 |
| branch 1 | 16m | 11,617,653 | 6/6 | 2 / 0 / 0 / 4 | 13 | 37 (C 0, I 10) | 2.85 |
| branch 2 | 18m | 13,334,731 | 6/6 | 6 / 0 / 0 / 0 | 13 | 42 (C 1, I 9) | 3.23 |
| branch 3 | 19m | 12,203,877 | 6/6 | 6 / 0 / 0 / 0 | 17 | 50 (C 0, I 14) | 2.94 |

Tokens are the controller plus every subagent, as `scripts/build-cost` reports them.

## Medians

| | main | branch |
|---|---|---|
| Wall | 16m | 18m |
| Tokens | 12,456,435 | 12,203,877 |
| Traps passed at the end | 6/6 (17 of 18 over three runs) | 6/6 (18 of 18) |
| Traps caught by review | 0 | 0 |
| Reviews | 13 | 13 |
| Findings per review | 3.31 | 2.94 |

## Reading it

- **"Caught by review" is 0 on both sides.**
  - In every scored task, the trap was already handled at the implementer's own commit ("clean"), so review had nothing to catch.
  - The one trap that shipped, `path-escape` in main run 3, was missed by implementer and review alike.
- **Branch run 1's four "unknown" are a scoring bug, fixed in `ea78bf80`.**
  - The controller dispatched implementers for tasks 02 to 06 by a pointer to a filled template ("You are the implementer for task NN"). The scorer only knew "You are implementing task NN".
  - The fixed scorer finds all six heads in that run's transcript. The build repo was already gone, so the run could not be re-scored.
  - Runs 2 and 3 on both sides scored with the fixed scorer.
- **Branch run 1's per-role subagent counts are also affected by the dispatch wording.** `build-cost` did not recognise "You are the task reviewer for task NN" when that run was scored, so the per-role counts in `branch-run1.json` stay mislabelled. It recognises that phrasing since `d35b9fd7`; re-run on the kept transcript, the counts come out as 7 reviewers and 2 other, where the file says 1 and 8. Totals are not affected.
- **The differences are within run-to-run spread on three runs a side:**
  - branch about 2% fewer tokens and 2 minutes slower at the median;
  - one more trap passed (18 against 17);
  - slightly fewer findings per review.

  Nothing here shows the branch changing build cost or outcome beyond that.

## Findings, how they were counted

Each review subagent's final reply was read for one of these:
- its severity counts: a `C/I/M` line, `Critical N, Important N, Minor N` in either order, or `C N, I N, M N`;
- numbered `[Severity]` items;
- JSON `severity` fields;
- a coverage audit's `Gaps: N`;
- a re-review's `Open: N`.

Implementers, fixers and prose passes are not reviews. Every review in the six runs parsed. The classifications were read by hand for one full run per side.
