# PR description template

Four sections, these exact headings, and a fifth when the run deferred any
minor findings:

## What and why
Three lines at most. The point first, then the reason.

## Changes
One line per area, about seven at most.

## Evidence
What ran, with its result. **End with a `Not run:` line** naming what did not
run, or `Not run: nothing.` Never list a pass for a command you did not see run.

## Merge danger
Two lines: one-way or two-way door, and the blast radius.

## Deferred minor findings
Every `minor (deferred)` line from the run's ledger, one per line as the ledger
has it, for the owner to triage before merge. Leave the section out when the
ledger has none or there is no plan.

No code, diff or diagram unless the owner asks.
