// Run: node tests/gates/threat-model.test.js
// The optional `## Threat model` section of repo.md: fx-setup asks for it once
// and writes it only when answered; the security lens reads it when present.
// A repo.md without it must leave everything exactly as before.
import * as assert from 'assert';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { render } from '../../lib/preamble';

const root = path.join(__dirname, '..', '..');
const read = (p: string) => fs.readFileSync(path.join(root, p), 'utf8');

const tpl = read('references/templates/threat-model.md');
assert.ok(tpl.includes('\n## Threat model\n'), 'the template carries the exact heading');
for (const part of ['Tenants and isolation', 'Sensitive data', 'Untrusted inputs', 'Trusted parts', 'Accepted risks']) {
  assert.ok(tpl.includes(part), `the template names ${part}`);
}
assert.ok(tpl.includes('anything the security reviewer should know?'), 'the template holds the one question');
assert.ok(/only if (the user|they) answer/i.test(tpl), 'the section is written only when answered');

for (const f of ['commands/fx-setup.md', 'skills/fx-setup/SKILL.md']) {
  assert.ok(read(f).includes('references/templates/threat-model.md'), `${f} points at the threat-model template`);
}

const lens = read('agents/fx-lens-security.md');
assert.ok(lens.includes('`## Threat model`'), 'the security lens reads the section');
assert.ok(/accepted\s+risk/i.test(lens), 'the lens skips accepted risks');
assert.ok(lens.includes('No `## Threat model` section'), 'the lens states the no-section case');
assert.ok(/Critical[^.]*even when[^.]*accepted\s+risk/.test(lens), 'a Critical defect is reported even when it is an accepted risk');
assert.ok(/contradicts the code[^.]*trust the code[^.]*report the mismatch/s.test(lens), 'when the section contradicts the code, trust the code and report the mismatch');
const toml = read('codex/agents/fx-lens-security.toml');
assert.ok(toml.includes('Threat model') && toml.includes('report the mismatch'), 'the Codex role carries the same text');

// No section means no change: the session text for a repo.md without the
// section is byte-identical to the one for a repo.md that has it, because the
// section is read on demand by the lens, never injected.
const dir = (body: string) => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'fx-tm-'));
  fs.writeFileSync(path.join(d, 'repo.md'), body);
  return d;
};
const without = dir('# repo\n\n## Structure\n\n- app/\n');
const withIt = dir('# repo\n\n## Structure\n\n- app/\n\n## Threat model\n\n- Accepted risks: none\n');
for (const harness of ['claude-code', 'codex', 'opencode'] as const) {
  const a = render({ harness, cwd: without }).replace(without, 'CWD');
  const b = render({ harness, cwd: withIt }).replace(withIt, 'CWD');
  assert.strictEqual(a, b, `${harness}: the threat model adds nothing to the session text`);
}
fs.rmSync(without, { recursive: true, force: true });
fs.rmSync(withIt, { recursive: true, force: true });
console.log('threat-model.test: OK');
