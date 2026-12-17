# Worktree Setup

One-time procedure at the start of an `fx-implement` run. Ensures work happens
in an isolated workspace.

This is a workflow, not a wall: commits belong wherever the work is, and the
work belongs in a worktree.

## 1. Detect first: you may already be in one

```bash
GIT_DIR=$(cd "$(git rev-parse --git-dir)" && pwd -P)
GIT_COMMON=$(cd "$(git rev-parse --git-common-dir)" && pwd -P)
START_HEAD=$(git rev-parse --verify HEAD 2>/dev/null || echo unborn)
```

Keep `START_HEAD` visible: section 2 checks the new worktree against it.

**Submodule guard:** `GIT_DIR != GIT_COMMON` is *also* true inside a submodule.
Before concluding "already in a worktree", check:

```bash
git rev-parse --show-superproject-working-tree
```

Returns a path → you are in a **submodule**, not a worktree. Treat it as a
normal repo.

**Already in a linked worktree** (`GIT_DIR != GIT_COMMON`, not a submodule) →
**do not create another.** Report:

- On a branch: `Already in isolated workspace at <path> on branch <name>.`
- **Detached HEAD:** `Already in isolated workspace at <path> (detached HEAD,
  externally managed). Branch creation needed before any commit.`
  **Do not commit on a detached HEAD**: those commits become unreachable the
  moment HEAD moves. Create a branch first.

**Normal checkout** (`GIT_DIR == GIT_COMMON`) → create the worktree. The user's
standing instruction is that work happens in a worktree, so **do not ask**.

## 2. Prefer the harness's native tool

If one exists (`EnterWorktree`, `WorktreeCreate`, a `/worktree` command, a
`--worktree` flag) **use it.** It owns placement, branching and cleanup. Pass
`START_HEAD` if the tool accepts a base ref.

Some tools move the session into the new worktree; others only return its
path. Run the check below, and all the work, in the new worktree.

**Verify the base commit** (skip when `START_HEAD` is `unborn`). A native tool
may branch from the remote default branch instead of `START_HEAD` and leave
unpushed local commits behind, such as the plan just written. In the new
worktree:

```bash
if [ "$(git rev-parse HEAD)" != "$START_HEAD" ]; then
  if git merge-base --is-ancestor HEAD "$START_HEAD"; then
    git merge --ff-only "$START_HEAD"
  elif ! git merge-base --is-ancestor "$START_HEAD" HEAD; then
    echo "DIVERGED: worktree=$(git rev-parse --short HEAD) start=$START_HEAD"
  fi
fi
```

`DIVERGED:`, or a failed `--ff-only` → stop and ask the user which commit to
build on before resetting anything.

**Using raw `git worktree add` when a native tool exists creates phantom state
the harness cannot see or manage.** This is the most common mistake here.

## 3. Fallback: `git worktree` directly

**Directory priority**: explicit user preference beats observed filesystem
state:

1. A directory the user named
2. An existing `.worktrees/`, else `worktrees/`: **`.worktrees` wins if both
   exist**
3. Default: `.worktrees/` at the project root

**Verify it is git-ignored before creating anything:**

```bash
git check-ignore -q "$LOCATION/"
```

`$LOCATION` is the directory chosen above, not any other worktree directory:
another ignored directory proves nothing about this one. Skip the check when
`$LOCATION` is outside the repository (`git check-ignore` exits 128 there).

Not ignored (exit 1) → add it to `.gitignore` **first**. **An unignored worktree
directory commits the whole tree into the repo.**

Then:

```bash
git worktree add "$LOCATION/$BRANCH_NAME" -b "$BRANCH_NAME"
cd "$LOCATION/$BRANCH_NAME"
```

**Sandbox fallback:** creation fails with a permission error → say the sandbox
blocked it, that you are working in the current directory instead, then run
setup in place.

**Never start implementation on main/master** without the user's explicit
consent.

## Rationalizations

| Excuse | Reality |
|---|---|
| "I'm obviously not in a worktree: no need to check" | Run the detection. Harness-created isolation and submodules both fool eyeballing; the commands settle it. |
| "`git worktree add` is quicker than hunting for a native tool" | A native tool owns placement, branching and cleanup. Bypassing it is the #1 mistake: phantom state the harness can't see. |
| "The worktree directory is surely ignored already" | Run `git check-ignore`. An unignored worktree directory commits the whole tree into the repo. |
| "Any directory name works" | Explicit instructions beat an existing project-local directory, which beats the `.worktrees/` default. |
| "The workspace is fresh: baseline tests can wait" | The exit gate classifies failures against the merge base; a baseline run is not part of setup (ADR 0030). |
