# With semble present, code search goes to semble first

Status: accepted, 2026-12-18; amended 2026-12-18 (context: where the live check's evidence is), before it merged.

Supersedes: 0032 (the default text, "Companion tools. Use each one this runtime has, and skip silently any it lacks: semble for codebase search...")

## Context

ADR 0032 put a companion tools line in every session and subagent, and it listed semble as one optional tool for code search. On 2026-12-18 the owner made a standing rule: find code with semble first, and keep grep for every occurrence of an exact string or for filtering command output.

The new line was checked live with Sonnet, an isolated config home, the fx plugin and the prompt "Where in this repository does fx refuse a force push?". With the semble MCP server present, both runs searched with semble first. With semble absent, both runs fell back to grep without an error. The four runs were made in the owner's 2026-12-18 session, two with semble and two without. Their transcripts are not committed, because they carry local paths, so this paragraph reports the check rather than citing committed evidence.

## Decision

1. The default companions line, with the lane named the way the runtime addresses it, is the text below.
   Evidence: `src/lib/preamble.ts` `companions`; `src/lib/preamble.test.ts`

   > Companion tools. Use each one this runtime has, and skip silently any it lacks. When semble is present (its MCP search tool or the `semble` CLI), find code with semble first, and use grep only to list every occurrence of an exact string or to filter command output; when semble is missing or comes up empty, use repowise or any other code-search tool present. The ponytail skill at full; the caveman skill at full; `fx:fx-humanize` on prose written for people.
2. Semble is present when its MCP search tool or its CLI is available. When it is absent, nothing changes: the agent skips semble and uses repowise, another search tool or grep, as before.

## Still in force

Decisions of ADR 0032 that hold, restated as decisions of this ADR:

3. `render()` appends the line after the `repo.md` note and before the plans block, for sessions and subagents on every runtime.
   Evidence: `src/lib/preamble.ts` `render`
4. The wording is conditional, so a runtime without a tool skips it instead of failing.
5. A repository overrides the line with a `companions` key in `.fx.json`, as follows.
   Evidence: `src/lib/preamble.ts` `companions`
   - A string replaces the default and is framed as repo content: `This repository's .fx.json adds: <text>`, cut to 300 characters with an ellipsis. The line reaches every subagent, so a committed file must not be able to pose as the plugin.
   - An empty string turns the line off.
   - A missing file, a missing key or a non-string value means the default.
   - An unreadable or unparseable file means the default plus a note naming the error class only (`not valid JSON`, or a code such as `EACCES`), never the parser's message, which can quote file content.
   - Reading the file never throws.
6. The line sits outside the bootstrap budget, which is measured with companions off; it counts toward the 9,000-character worst case instead. The bootstrap budget is now 3,700 characters (`src/lib/preamble.test.ts`); 0032 cited 3,400 from design.md section 5c.
   Evidence: `src/lib/preamble.test.ts`
7. The line is a conditional pointer under ADR 0006: it invokes nothing and makes fx depend on no companion tool. The default names the owner's own tools, which the owner chose on 2026-09-30. A repository that does not want it sets `companions: ""`.

## Consequences

`plugins/fx-opencode-v1.js` renders once at construction, so an opencode session picks up a changed `.fx.json` on its next start.
