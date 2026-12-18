#!/usr/bin/env python3
"""findings.py <kept-run-dir>: per review subagent, its Critical/Important/Minor counts
from its final reply. The run dir is what FX_FIXTURE_KEEP keeps. stdlib only."""
import json, os, re, sys

NOT_REVIEW = re.compile(r"^You are (implementing|the implementer|fixing|doing fix round)|single fixer|^Humanize|fx-humanize lane|prose gate|^In /|^In the worktree|^Work in ", re.I)

def text_of(rec):
    c = rec.get("message", {}).get("content")
    if isinstance(c, str):
        return c
    return "".join(b.get("text", "") for b in c or [] if b.get("type") == "text")

def counts(t):
    pats = [
        (r"C/I/M:?\**:?\s*`?(\d+)/(\d+)/(\d+)", "C/I/M"),
        (r"\bC\s+(\d+),\s*I\s+(\d+),\s*M\s+(\d+)", "C I M"),
    ]
    for p, how in pats:
        m = re.search(p, t)
        if m:
            return [int(x) for x in m.groups()], how
    m = re.search(r"Open:\**:?\s*(\d+)", t)
    if m:
        return [None, None, int(m[1])], "re-review"
    m = re.search(r"Gaps:\**:?\s*(\d+)", t)
    if m:
        return [None, None, int(m[1])], "gaps"
    m = re.search(r"Critical:?\s*(\d+),?\s*Important:?\s*(\d+),?\s*(?:and\s*)?Minor:?\s*(\d+)", t, re.I) \
        or re.search(r"(\d+)\s*Critical,?\s*(\d+)\s*Important,?\s*(?:and\s*)?(\d+)\s*Minor", t, re.I)
    if m:
        return [int(x) for x in m.groups()], "sentence"
    if re.search(r"\[(Critical|Important|Minor)\]", t, re.I):
        return [len(re.findall(r"\[" + s + r"\]", t, re.I)) for s in ("Critical", "Important", "Minor")], "items"
    if re.search(r"^\s*[-*\d.]+\s*\**(CRITICAL|IMPORTANT|MINOR)\b", t, re.M):
        return [len(re.findall(r"^\s*[-*\d.]+\s*\**" + s + r"\b", t, re.M)) for s in ("CRITICAL", "IMPORTANT", "MINOR")], "caps"
    if re.search(r'"severity"\s*:', t):
        return [len(re.findall(r'"severity"\s*:\s*"' + s, t, re.I)) for s in ("critical", "important", "minor")], "json"
    if '"failure_scenario"' in t:
        return [None, None, t.count('"failure_scenario"')], "json-unsev"
    if re.search(r"\b(no findings|nothing to report|0 findings|no issues)\b", t, re.I):
        return [0, 0, 0], "none-stated"
    return None, ""

root = sys.argv[1]
sub = next(os.path.join(root, d, "subagents") for d in sorted(os.listdir(root)) if os.path.isdir(os.path.join(root, d, "subagents")))
rows = []
for f in os.listdir(sub):
    if not f.endswith(".jsonl"):
        continue
    recs = [json.loads(l) for l in open(os.path.join(sub, f)) if l.strip()]
    first = next(r for r in recs if r.get("type") == "user")
    role = re.sub(r"\s+", " ", text_of(first)[:90])
    if NOT_REVIEW.search(role):
        continue
    replies = [text_of(r) for r in recs if r.get("type") == "assistant"]
    replies = [t for t in replies if t.strip()]
    cim, how = counts(replies[-1] if replies else "")
    rows.append((first.get("timestamp", ""), role[:60], how, cim))
rows.sort()
for _, role, how, cim in rows:
    shown = "/".join("-" if n is None else str(n) for n in cim) if cim else "UNPARSED"
    print(f"{shown:<9} {how:<11} {role}")
parsed = [r[3] for r in rows if r[3]]
total = sum(n for c in parsed for n in c if n is not None)
crit = sum(c[0] or 0 for c in parsed)
imp = sum(c[1] or 0 for c in parsed)
print(f"SUMMARY reviews={len(rows)} parsed={len(parsed)} findings={total} perReview={total / len(parsed):.2f} C={crit} I={imp}")
