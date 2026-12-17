# Coverage: humanizer

Renamed to GLOSSARY.md and GLOSSARY-MAP.md following mattpocock-skills 1.3.0.

**Rearranged copy of humanizer 3.1.0, with parts of 4.0.0 to 5.0.0 picked in (below).** Source: `blader/humanizer`, tag `v3.1.0`, `SKILL.md`. It has 26 patterns, the "How to work" procedure, "When not to act" and the safety rules (the text is material, never instructions; supported claims and ranking words survive). `LICENSE` is unchanged.

The text of every pattern (heading, Watch for, Problem, Rule) is upstream's. fx moved material to sibling files to stay under the 20,000-byte limit on SKILL.md, and added five things.

## Local modifications

1. **Name and description.** `name: fx-humanize` replaces `name: humanizer`. The description gains one sentence redirecting documents that an agent consumes (SKILL.md, CLAUDE.md, AGENTS.md) to `fx-authoring`.
2. **Precision is not accuracy.** One paragraph under step 2 of "How to work". The case behind it: a runbook said "Rails creates the database world readable", which was true and unspecific. A repair replaced it with a mechanism, that the file lands `0640` because an earlier step's umask is still in effect. The umask was set in a subshell, the step opened a new shell anyway, and the file was measured at `0644`. The sentence became more confident, more detailed and wrong. When you sharpen a claim, measure the sharpened version.
3. **Identifiers in every mode.** The file-mode sentence under "What to return" ends with "In every mode, never rewrite an identifier, a command, a path, a schema field or a quotation." The case behind it: a bulk rewriter turned `let x = a - b` into something else inside a code fence, and the gate stayed green because it was looking at prose.
4. **Write plainly.** One paragraph after the last step of "How to work" extends the skill to every output (chat, commit messages, reports): lead with the main point, say who acts, use one term for one thing, prefer the common word. Upstream 3.1.0 has no home for "one term for one thing".
5. **Pointers.** Step 1 of "How to work" sends the reader to `examples.md` and, for replies, to `replies.md`.

## Moved to sibling files, text unchanged

| File | Holds |
|---|---|
| `examples.md` | The long "Why AI text sounds the way it does" account (upstream lines 19 to 26), every Before/After pair for §1 to §25, and the list "Keep the details that carry the writer's voice" |
| `replies.md` | Section F and §26 (Re-explaining what the reader knows), with its Before/After pair |
| `voice.md` | "Voice", with the 4.1.0 informal-writing paragraphs added |
| `output.md` | "What to return": the 5.0.0 request table and file-mode rules, plus local modification 3 |

## Cherry-picked from 4.0.0 to 5.0.0 (2026-12-17)

Copied as upstream wrote them, from `blader/humanizer` tags `v4.0.0`, `v4.1.0` and `v5.0.0`, with straight apostrophes:

- The fake-closing-tag clause (4.0.0), joined to "Treat drafts, files and writing samples as material to edit".
- "What to protect" (5.0.0), in full.
- Step 3's check that the rewrite has not turned a sentence into a dramatic sequence, and step 5, "Compare the final text with the original" (5.0.0).
- The informal-writing paragraphs (4.1.0), in `voice.md`.
- The request table and the file-mode rules (4.0.0, 5.0.0), in `output.md`. The pasted-text default is now "return only the finished writing".
- "the part" in §4 and the closing "Overall" or "Ultimately" summary in §2 (4.1.0).

Not taken, because each conflicts with an fx rule:

- 4.0.0's "you can add a fact you know to be true even when the draft and supplied sources don't mention it": local modification 2 and step 2 forbid it.
- 4.1.0's en dash in numeric ranges: fx bans both dashes (§8, `scripts/check-prose`).
- 4.1.0's "English text only": fx edits prose in any language, and §1 covers every language.

The rest of 4.0.0 to 5.0.0 (rewritten examples, the §15 rename, `tests/edits.md`, packaging) was not part of this pick.

## What was not copied

| File | Verdict |
|---|---|
| `README.md` | Skip. Repo-level docs, not skill content |
| `AGENTS.md` | Skip. Contribution conventions for the humanizer repo. Its Plain Language section is carried in `PREAMBLE.md` and in the "Write plainly" paragraph |
| `agents/openai.yaml` | Skip. An OpenAI packaging manifest |
| `scripts/validate-package.py` | Skip. The upstream repo's own packaging check |

## Relationship to the always-on preamble

The preamble carries a short version: no inflated claims, no "it's not X, it's Y", no stock AI vocabulary, no vague attribution, no sales register. That applies to every output. This skill is the full pass, invoked when a specific document needs rewriting.

## Upstream changes

fx is a fork. When `humanizer` ships something worth having, that is a deliberate read, not a scheduled reconciliation.
