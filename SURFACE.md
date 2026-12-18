# The fx surface: Section 1, agreed

What ships, decided. The reasoning behind these choices is in `docs/adr/`.

Working name is **`fx`**: still a placeholder. Renaming is a `sed` across
files and stays cheap until the repo exists.

---

## Lanes: 10 written

Model-selectable, exactly one claimant each. All descriptions are pure trigger
lists; none summarizes a workflow.

**Line budget, revised 2026-09-02.** The 500-line cap was justified as
"paid per subagent dispatch". That was wrong: a lane's `SKILL.md` is read once
by whoever invokes it, and a dispatched implementer reads
`implementer-prompt.md`, not the skill. The real justification is dilution: a longer skill binds less per line, which this session demonstrated when an
agent read `fx-brainstorm` in full, classified correctly, and overrode it.

So the budget is now **by role, not one number**: a coordinator lane
(`fx-implement`, read once per session, procedure-heavy) may run to ~550. A
discipline lane (`fx-tdd`, `fx-debug`, read at the moment of temptation) stays
tight, because dilution is the whole risk there. `fx-implement` sits at 726, over its own ~550 budget and worth a prune
after absorbing ten fixes, and that is accepted rather than compressed: compressing it risked losing a rule, and splitting it behind a pointer would
recreate DEBT #20.

| Skill | Owns | Status |
|---|---|---|
| `fx-brainstorm` | Entry point. Classify → clustered rounds + ledger → confidence check with approaches → design.md written in the file → one file review → gate | ✅ |
| `fx-plan` | Vertical tracer tasks, blocking edges, Consumes/Produces | ✅ |
| `fx-implement` | Works the frontier, worktree, fresh subagent per task, rulings not stalls | ✅ |
| `fx-tdd` | Iron Law, verify-RED (runtime **and** compile-time), confirmed seams | ✅ |
| `fx-review` | Two axes reported separately + triggered risk lenses | ✅ |
| `fx-architecture` | Deepening opportunities in existing code, local HTML report | ✅ |
| `fx-adr` | Writes, supersedes and indexes ADRs in the repo's own format | ✅ |
| `fx-docs` | Markdown docs with an evidence line on every claim; an offered docs step after a build | ✅ |
| `fx-debug` | Feedback loop first, 3-fix circuit breaker, correct-seam rule | ✅ |
| `fx-humanize` | Prose de-slopification: a rearranged copy of humanizer 3.1.0 with local changes and picks from 4.0.0 to 5.0.0 (`skills/fx-humanize/COVERAGE.md`) | ✅ |
| `fx-authoring` | Writing skills, agents, dispatch prompts, CLAUDE.md | ✅ |
| `fx-design` | A screen or component and how it looks. Any template language | ✅ |

## Procedures: 2

Copied verbatim; only the frontmatter `description` was rewritten into a
trigger list, so neither can contest a lane.

| Skill | Lines | Note | |
|---|---|---|---|
| `research` | 12 + 1 | One added paragraph: query terms may not carry module names, file paths or internal service names: searches reach third parties | ✅ |
| `prototype` | 26 + `LOGIC.md` + `UI.md` | Verbatim body. **Called by `fx-brainstorm` §4**, next to the visual companion: a picture answers "what would it look like", a prototype answers "would it work" | ✅ |

Upstream ships an `agents/openai.yaml` beside each. Not copied: fx targets
Codex, but upstream's file restates the `description` we deliberately
rewrote, and Codex reads the skill's own frontmatter without it. fx ships its
own `agents/openai.yaml` only where it has a job: on the nine user-invoked
skills, where it hides the skill from the model on Codex.

**Dropped:** `wizard`, `resolving-merge-conflicts`: merge conflicts are handled
by hand, and infra-setup wizards are rare here.
**Removed from inventory:** the 7 Android skills (`docs/adr/0012`).

## User-invoked skills: 9

`disable-model-invocation: true`: the model never selects them, so they contest
no lane and add no context load. Only the user types them. `fx-audit` and
`fx-system-flow` are skills rather than commands because a skill is given its
own base directory, which is how it finds its templates and sidecars. The other seven are generated from
`commands/` by `scripts/gen-command-skills`, because Codex has no command
surface and reaches them only as skills.

| Skill | Typed as | Does |
|---|---|---|
| `fx-audit` | `/fx:fx-audit`, `/fx-audit` on opencode, `$fx:fx-audit` on Codex | Audits an existing system in four gated phases, ending in a `design.md` for `fx-plan` |
| `fx-system-flow` | `/fx:fx-system-flow`, `/fx-system-flow` on opencode, `$fx:fx-system-flow` on Codex | Investigates a whole system across its repositories and builds an evidenced system flow site; stops for the owner's approval of the plan and never commits |
| `fx-setup`, `fx-critique`, `fx-grill`, `fx-handoff`, `fx-pr`, `fx-retro`, `fx-what` | as the commands below | The same text as the command of the same name |

## Agents: 6 (performance lens cut, `docs/adr/0008`; pipeline lens added, `docs/adr/0014`)

| Agent | Source | Lines | Note |
|---|---|---|---|
| `fx-devils-advocate` | `soe:adversarial-review` |: | ✅ written |
| `fx-lens-database` | `ecc:database-reviewer` | 100 | 6 engines on one Postgres: highest value |
| `fx-lens-security` | `ecc:security-reviewer` | 117 | Devise / devise-jwt / Pundit surface |
| `fx-lens-a11y` | `ecc:a11y-architect` | 149 | axe-core-rspec + Arabic RTL |
| `fx-lens-silent-failure` | `ecc:silent-failure-hunter` | 59 | Sidekiq workers, broker consumers |
| `fx-lens-pipeline` | none: written for fx | n/a | Unbounded enqueue outrunning consumers. Branch review and `/fx:fx-audit` only, never per task |
| ~~`fx-lens-performance`~~ | `ecc:performance-optimizer` | 455 | **Cut: `docs/adr/0008`.** ~370 of 455 lines are React/webpack/bundle advice; the usable residue is `fx-lens-database`'s |

**Models pinned per lens:** `security` and `database` at top tier; `a11y`,
`silent-failure` and `performance` at mid-tier. Those two don't fire on simple
diffs: they need `db/migrate/`, a model, `structure.sql`, or a
Devise/Pundit/JWT path, so **simple tasks see no slowdown; the extra cost lands
only on migrations and auth changes.** `pipeline` is top tier on the same
argument as `security` and `database`: its findings are reasoning problems where
a cheap miss is an incident. It adds no per-task cost, because it fires only on
the branch review and in `/fx:fx-audit`. An omitted model silently inherits the
session's, usually the priciest, so every agent file pins one explicitly.

All read-only: `tools: Read, Grep, Glob` on Claude Code, with no shell. No
lens or devil's advocate can write, but the mechanism differs per runtime, and
on Codex it is fx's own hook rather than the runtime:
`docs/adr/0019` has the table and its measurements.

## Delivery: one bootstrap, four harnesses

`PREAMBLE.md` is a small bootstrap, about 2.9K characters, paid per session
and per subagent dispatch. It makes the model invoke a lane before it acts,
and carries only the rules that must hold with no lane loaded: no attribution
trailers, integration only when asked, nothing leaves the machine, evidence
before claims, and the core prose rule. Routing lives in each skill's own
description, and each lane carries its own rules (`docs/adr/0021`, which
partly supersedes `docs/adr/0002`).

It used to be a router of about 12K, carrying the routing table, the
non-negotiables, the ladder and the prose rules. That no longer fit one
Claude Code hook output, and a split delivered its parts in an unstable
order. `docs/plans/2026-09-21-multi-harness/bootstrap-no-loss-audit.md` maps
every sentence of the old router to its new home.

```
PREAMBLE.md                          ← single source, fx owns it
 │  rendered per runtime by lib/preamble.js
 │                 + lib/plan-state.js  names unfinished plans found on disk
 ├─ Claude Code  hooks/fx-context.js    SessionStart + SubagentStart
 │               hooks/fx-pretooluse.js  PreToolUse · all tools
 ├─ Codex        hooks/fx-codex.js      SessionStart + SubagentStart + PreToolUse
 │                                      plants the review roles, enforces read-only
 ├─ opencode 1.x plugins/fx-opencode-v1.js          experimental.chat.system.transform
 │                                      tool.execute.before
 └─ opencode 2.x plugins/fx-opencode-v2.js          session.hook('context')
                                        permission.evaluate + tool.execute.before + policies
    every runtime  + lib/git-guard.js   fail closed
                   + lib/lane-check.js  fail open, measured firing on file writes
```

Each injector emits two things: the bootstrap, identical every time, and a
block generated from the repo. The generated half exists because the static
text is read once per message, before the agent has looked around and
learned there is a plan waiting. Naming the real slug, path and task count at
`SessionStart` is the only carrier that survives a session boundary. DEBT #33.

**opencode is a full port.** Its plugin API supports system-prompt
injection and tool blocking: `tool.execute.before` blocks by throwing, the same
pattern its docs use to prevent `.env` reads. Shares `PREAMBLE.md` and the guard
predicate with the Claude Code side.

**Subagents are covered too.** opencode implements them as **child sessions**: `TaskTool` calls `Session.create({ parentID })` then `SessionPrompt.prompt()`, so they go through the same session-creation and prompt-construction path as a
top-level session. One mechanism covers both, where Claude Code needs two
separate events. Conformance row 02 measured the preamble reaching a child
session, and task 25 measured it again with the bootstrap.

A subagent can also dispatch its own subagent. Task 21's row 15 measured it on
opencode: the session dispatched `general`, and that `general` dispatched a
second `general`, which returned `NESTED-OK`. The plugin grants `general`
`task: allow` for this, since opencode gives no subagent the task tool
otherwise. Task 21 re-ran row 15 on the final tree, 2026-09-22: PASS, part of
opencode's 18 pass, 0 fail, 0 GAP full matrix
(`/tmp/tmp.wiU1YAo8Ky/logs/final-oc-matrix.out`, per-row log
`final-oc-matrix/15-subagent-dispatches-subagent-opencode.log`).

One caveat: `experimental.chat.system.transform` carries an `experimental.`
prefix and may change: the stable fallback is `~/.config/opencode/AGENTS.md`,
which every session including child sessions reads.

**opencode 2.x is a separate harness** (`docs/adr/0036`). Its plugin,
`plugins/fx-opencode-v2.js`, injects the bootstrap with `session.hook('context')`
and guards shell calls in three layers (`docs/adr/0037`): the full command
inspected in `permission.evaluate`, installer-written policies, and a throwing
`tool.execute.before` as the fallback. The shared `lib/git-guard.js` does not
scan the quoted body of `echo "git reset --hard" | sh`, on any runtime.

The script route (`scripts/fx-opencode-install`) is not a second way to get the
plugin. With plugins turned off there is no bootstrap, no git guard, no lane
check and no `task` grant; `AGENTS.md` is the only bootstrap fallback, and
nothing replaces the guard.

`fx` never writes to `~/.claude/CLAUDE.md`. opencode reads it as a global
fallback, but it's the user's file: `/fx:fx-setup` writes to
`~/.config/opencode/AGENTS.md` instead, so upgrades can replace rather than
merge.

### The git guard: one condition, no unlock

```
the guard no longer resolves repositories at all: where you commit is the workflow's business
GIT_DIR != GIT_COMMON   →  in a worktree   →  allow
```

**"Within a worktree do whatever you like. On the main branch, no write or
commit at all: hard rule."** No unlock command, no expiring token, no escape
hatch to maintain.

`push` follows the same condition: allowed from a worktree branch, so an agent
can open a PR from the branch it just built; a bare push is refused because it names no target, which
already cannot hold a commit to push.

Always blocked regardless of location:
- `reset --hard`, `clean -fdx`, `branch -D`, `push --force` (and
  `--force-with-lease`), `checkout .`
- `--no-verify`
- **Any commit message containing `Co-Authored-By`, `Claude-Session`, or
  "Generated with"**: this is the only mechanism that survives into a dispatched
  subagent, which reads neither CLAUDE.md nor memory

### Stack detection

`.fx.json` in the repo names the stack explicitly; detection only runs when it's
absent. Deterministic, and it survives a repo growing a second language: a Rails repo can carry a `Gemfile`, a `package.json` and over a thousand vendored `.ts`
files, which no priority order resolves honestly.

## Commands: 7

| Command | Does |
|---|---|
| `/fx:fx-setup` | Writes `.fx.json` · the `AGENTS.md` fx block (opencode delivery) · `docs/plans/` + `docs/agents/*` · `.gitignore` entries for `.fx/` and `.worktrees/` |
| `/fx:fx-critique` | Dispatches `fx-devils-advocate` at any design or plan |
| `/fx:fx-grill` | The interview technique standalone: no classification, no gate. For decisions not heading for code |
| `/fx:fx-handoff` | Compacts the session into a block printed for copying. Not saved: the reason to hand off by hand is that the next session cannot read this disk |
| `/fx:fx-pr` | Drafts a PR description (What and why, Changes, Evidence ending with what did not run, Merge danger, and Deferred minor findings from the run's ledger when it has any). Never pushes or opens a PR; saved to `docs/plans/<slug>/pr.md` when a plan exists. User-invoked, `docs/adr/0055` |
| `/fx:fx-retro` | Looks back at a build from the ledger, transcripts and build-cost; appends lessons to `tasks/lessons.md`, proposes fbrain notes, writes `docs/plans/<slug>/retro.md` |
| `/fx:fx-what` | Re-explains the current state in plain words: asked, done, pending, needs you |

**Glossary migration.** fx reads `GLOSSARY.md` (or `GLOSSARY-MAP.md`) and falls back to `CONTEXT.md`, never creating a second glossary. A repository on the old name gets one notice per session. `/fx:fx-setup` asks once, then renames with `git mv`; a no is stored as `"glossary_rename": "declined"` in `.fx.json` and fx stops asking (`docs/adr/0054`).

**Scratch migration.** `/fx:fx-setup` asks once to move a `.scratch/` with issues into `docs/issues/`, showing the moves, the pointer edits and the `.gitignore` line first; it commits nothing. A no is stored as `"scratch_migrate": "declined"` in `.fx.json` and fx stops asking (`docs/adr/0060`).

Typed as shown on Claude Code. On opencode, drop the plugin prefix: `/fx-setup`.

On Codex each command ships as a skill, typed `$fx:fx-setup`.

`/fx:fx-audit`, or `/fx-audit` on opencode, is typed like a command but is a user-invoked skill, counted under
"User-invoked skills" above, not here.

**`/fx:help` cut**: it printed the routing table, which every runtime already
shows the model as the skill descriptions. A command that prints what you are
already looking at is a no-op paying maintenance.

## References: markdown, the visual kit and its vendored libraries with their licences

```
audit-template.md · docs-lookup.md · wayfinder.md
templates/ adr · bug-report · design · pr · retro · threat-model
harnesses/ claude-code · codex · opencode · opencode-v2
stacks/ docker · dotnet · observability · rails · react · web · web-polish
vendor/ react · react-dom · reactflow (script, style) · elkjs, with their licences
visual/ page-template · tokens · map · svg recipes · archify-adapter · visual-assets · visual-check
vocab/  codebase-design · condition-based-waiting
        defense-in-depth · domain-modeling · fowler-smells · good-tests · good-tests-examples · grilling
        model-selection · receiving-review · root-cause-tracing · skill-testing
        verification · worktree-setup
```

**Leaves.** 0 cross-links. `codebase-design` absorbed `deepening` and
`design-it-twice`: the cycle was the symptom that they were one topic split
three ways. Enforced by `scripts/check-reference-leaves`. See the design doc §2.

**Missing:** none of the stack profiles Section 3 marks written. The six are in
`references/stacks/`; `data.md` is unwritten on purpose, as that table records.

## The routing table

The routing itself lives in each skill's `description`, which is what the
model reads (`docs/adr/0021`). This table summarizes it for people.

| Trigger | Lane |
|---|---|
| new feature · "let's build" · any creative work | `fx-brainstorm` |
| an approved design exists | `fx-plan` |
| tasks exist, build them | `fx-implement` |
| writing or changing code with logic | `fx-tdd` |
| review a diff, branch or PR | `fx-review` |
| structure of existing code is the problem | `fx-architecture` |
| record, supersede or check a decision (ADR) | `fx-adr` |
| write, update or check system docs | `fx-docs` |
| bug · test failure · unexpected behavior | `fx-debug` |
| a screen or component, and how it looks | `fx-design` |
| a prose document needs fixing | `fx-humanize` |
| editing a SKILL.md / CLAUDE.md / AGENTS.md | `fx-authoring` |
| any chart or dashboard | built-in `dataviz` |
| library / framework / API docs | `context7` |

## Stack knowledge: three layers, Section 3

**fx is stack-general.** Nothing in it assumes Rails. Laravel, Spring, Flutter,
Angular or Swift work the day you open the repo, because the required layer is
`.fx.json`, and the ecosystem file is optional enrichment.

| Layer | Owns | Lives | Written by |
|---|---|---|---|
| **Ecosystem** | Rails / .NET / Docker knowledge, true in *any* repo | `references/stacks/*.md`: ships with fx | authored |
| **Repo** | *this* project: structure, patterns, techniques, conventions | `repo.md` at project root | `/fx:fx-setup`, draft reviewed first |
| **Machine** | `stacks: []`, test commands, coverage | `.fx.json` | `/fx:fx-setup` |

**Sole ownership per fact.** `repo.md` never restates a command; it points at
`.fx.json`. Nothing is written twice, so nothing can drift apart.

`stacks` is a **list**, composed per repo: `[rails, docker, postgres]`,
`[dotnet, docker]`. That is how `docker` and `data` fit: not alternatives to
`rails`, additional profiles layered on. One flat namespace, one claimant per
name, so `data.md` and the standalone `postgres` skill cannot both exist.

**A missing profile must degrade, never fail.** Commands live in `.fx.json`,
so an unwritten ecosystem file costs traps, not function.

Ecosystem files defer on anything the repo decides: *"use the test framework
this repo uses"* plus the detection rule: never *"use RSpec"*.

| File | Status |
|---|---|
| `rails.md` | ✓ exemplar: sets the shape, since no template ships |
| `dotnet.md` · `docker.md` · `observability.md` | ✓ |
| `react.md` | ✓ library rules, plus component API shape. `[Next]` marks what needs a framework |
| `web.md` | ✓ browser rules true under any renderer. Cedes accessibility to `fx-lens-a11y` |
| `data.md` | ✗ the standalone `postgres` skill serves it |
| ~~`frontend.md`~~ | dropped: "frontend" is not one ecosystem. **The browser is**, which is what `web.md` covers; the frameworks get their own files |
| ~~`android.md`~~ · ~~`ios.md`~~ | dropped: project facts, see `docs/adr/0012` |

**Adding a stack later:** write the file. No template, no `/fx:stack` command.

## The two skills directories

Claude Code reads `~/.claude/skills/`. **Codex, Copilot CLI, Gemini CLI and
opencode read `~/.agents/skills/`**: a separate tree Claude Code cannot see
except through explicit symlinks.

| | Was | Now |
|---|---:|---|
| `~/.claude/skills/` | 24 | **11**: 7 Android (kept global), `mysql`, `postgres`, `archify`, `find-skills` (symlinks) |
| `~/.agents/skills/` | 44 | **29** |

**Done:** all 15 `planetscale-*` deleted from both trees: self-hosted
Postgres 17 + ClickHouse here, so Vitess, `pscale`, deploy requests and Traffic
Control apply to nothing. Content backed up to `/tmp/planetscale-content-backup.tgz`.

**Kept as standalone skills:** `postgres`, `mysql`. They do **not** contest with
`fx-review`: `postgres` triggers on *"working with a Postgres database"*,
`fx-review` on *"changed code needs checking"*. Different conditions. That
separation only exists because the descriptions were rewritten as trigger lists.

**Deferred: mirror the uninstall in `~/.agents/skills`:** the 19+ skills from
Matt Pocock's skills, `humanizer` and `ui-ux-pro-max` live there too. Uninstalling the Claude
Code plugins does **not** remove them, so **in opencode the selection contest
fx exists to end stays live.** Delete them there **only once fx is installed for
opencode**: doing it now would leave opencode with neither.

## Upstream tracking: withdrawn

**fx is a fork, not a downstream.** The absorbed skills were adapted once and
are now owned here. No provenance ledger, no `/fx:upgrade`, no snapshots.

Consequence, stated once: upstream fixes and new ideas never arrive on their
own. Wanting one later means going and reading that skill deliberately.

The `COVERAGE.md` files stay, but their job changed: they are now a record of
**why** a claim was kept, superseded or dropped, not an input to a
reconciliation. Still the answer to "why doesn't fx-tdd do X", still worth
having; just no longer load-bearing for anything automated.

## Absorbed this round

A Rails project's logging skill → `references/stacks/observability.md`.

932 lines across 5 files, deduplicated to one reference. Its own examples
carried a note apologising for using checkout/cart domains; they are rewritten
in Survey/Campaign/Organization. Added: `I18n.locale` on every event (Arabic is
the default and locale bugs are invisible without it), and the project's
**trace-topology rule**: async jobs nest inside the initiating request's trace
as a child span, and that is not to be changed without asking.

The original skill sat at `.claude/logging-best-practices/` instead of
`.claude/skills/logging-best-practices/` and **never loaded once** between Feb
and Sep 2026.

## Plugins that survive

`context7` · `figma` · `chrome-devtools-mcp` · `playwright` · `ruby-lsp` ·
`security-guidance` · `claude-md-management` · `claude-code-setup`

**Uninstalled:** `ecc` · `superpowers` · Matt Pocock's skills ·
`humanizer` · `frontend-design` · `code-simplifier` · `sp-ecc` · `soe` ·
`kotlin-lsp` · **`impeccable`** · `ui-ux-pro-max` *(pending: `docs/adr/0012` "Still undecided"; its corpus may
still be absorbed before removal)*

Built-ins that stay and are used, not replaced: `/code-review` (the correctness
engine inside `fx-review`), `/simplify`, `dataviz`, `Explore`, `Plan`.
