# Threat model section for repo.md

Optional. Read by `fx-setup` (round 2) and by the `fx-lens-security` lens.
The idea comes from the owner-written threat-model file in
cloudflare/security-audit-skill (`skills/security-audit/THREAT-MODEL.md`).

## The question

In round 2, after the workflow questions, ask one optional question:
"anything the security reviewer should know?" Offer "nothing to add" as the
first option. Write the section only if the user answers with something; a
skipped or empty answer means no section, and the lens then reviews exactly as
it always has.

Never infer this section from the code. It records the owner's view, so it
comes only from the answer. Show it in the `repo.md` draft like every other
section, under the same review gate.

## The section

A few lines, at the end of `repo.md`, under this exact heading. Leave out any
line the answer did not cover.

```markdown
## Threat model

- Tenants and isolation: <who shares the system and what keeps them apart>
- Sensitive data: <what must not leak, and where it lives>
- Untrusted inputs: <where attacker-controlled data enters>
- Trusted parts: <callers, services or users the code may trust>
- Accepted risks: <what the owner knows about and does not want reported>
```
