# fx-humanize: what to return

Read by [SKILL.md](./SKILL.md) before every response.

Follow the user's requested format. When a rewrite needs no changes, return the original unchanged.

| Request | Response |
|---|---|
| Pasted text or writing inside another task (embedded mode) | Return only the finished writing. Do the checks privately. |
| Show the edits | Give the finished text once, then briefly explain the most useful changes. |
| Review only | Point to the passages worth changing and explain why. Leave files untouched. |
| Edit one or more files (file mode) | Apply the file instructions below to each requested file. Mentioning a path alone doesn't authorize a write. |

**File mode.** Read each current file from disk in full, even if you wrote it earlier. Read long files in chunks until you've covered every section. Edit only prose. Preserve code blocks, inline code, commands, paths, YAML metadata, data and link targets.

Write only the final prose changes. Report the number of sections reviewed and name any you couldn't cover. If no changes are needed, leave the file untouched.

In every mode, never rewrite an identifier, a command, a path, a schema field or a quotation.

