---
description: Draft a pull request description to paste: what and why, changes, evidence, merge danger, deferred minor findings. Never pushes or opens a PR
disable-model-invocation: true
argument-hint: "[base-branch]"
---

# /fx:fx-pr

**Argument:** the base branch. No argument? Use the branch the worktree was cut
from, else the repo's default branch.

Draft a description the owner pastes. **Never run `git push` or any `gh`
command, and never open or edit a pull request.**

## Read

- `git log --oneline <base>..HEAD` and `git diff --stat <base>...HEAD`.
- When the branch came from a plan: `docs/plans/<slug>/design.md` and
  `state.md` (test evidence per task, `Ruling:` lines, and every
  `Task <NN>: minor (deferred): <one-liner>` line for "Deferred minor findings").

## Write

Use the shape in `../references/templates/pr-template.md`.

## Output

Show the draft in chat. When a plan exists, also save it to
`docs/plans/<slug>/pr.md`. Nothing else is written.
