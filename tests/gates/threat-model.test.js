// generated from src/tests/gates/threat-model.test.ts by scripts/build: edit there, not here
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var assert = __toESM(require("assert"));
var fs = __toESM(require("fs"));
var os = __toESM(require("os"));
var path = __toESM(require("path"));
var import_preamble = require("../../lib/preamble");
const root = path.join(__dirname, "..", "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const tpl = read("references/templates/threat-model.md");
assert.ok(tpl.includes("\n## Threat model\n"), "the template carries the exact heading");
for (const part of ["Tenants and isolation", "Sensitive data", "Untrusted inputs", "Trusted parts", "Accepted risks"]) {
  assert.ok(tpl.includes(part), `the template names ${part}`);
}
assert.ok(tpl.includes("anything the security reviewer should know?"), "the template holds the one question");
assert.ok(/only if (the user|they) answer/i.test(tpl), "the section is written only when answered");
for (const f of ["commands/fx-setup.md", "skills/fx-setup/SKILL.md"]) {
  assert.ok(read(f).includes("references/templates/threat-model.md"), `${f} points at the threat-model template`);
}
const lens = read("agents/fx-lens-security.md");
assert.ok(lens.includes("`## Threat model`"), "the security lens reads the section");
assert.ok(/accepted\s+risk/i.test(lens), "the lens skips accepted risks");
assert.ok(lens.includes("No `## Threat model` section"), "the lens states the no-section case");
assert.ok(/Critical[^.]*even when[^.]*accepted\s+risk/.test(lens), "a Critical defect is reported even when it is an accepted risk");
assert.ok(/contradicts the code[^.]*trust the code[^.]*report the mismatch/s.test(lens), "when the section contradicts the code, trust the code and report the mismatch");
const toml = read("codex/agents/fx-lens-security.toml");
assert.ok(toml.includes("Threat model") && toml.includes("report the mismatch"), "the Codex role carries the same text");
const dir = (body) => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "fx-tm-"));
  fs.writeFileSync(path.join(d, "repo.md"), body);
  return d;
};
const without = dir("# repo\n\n## Structure\n\n- app/\n");
const withIt = dir("# repo\n\n## Structure\n\n- app/\n\n## Threat model\n\n- Accepted risks: none\n");
for (const harness of ["claude-code", "codex", "opencode"]) {
  const a = (0, import_preamble.render)({ harness, cwd: without }).replace(without, "CWD");
  const b = (0, import_preamble.render)({ harness, cwd: withIt }).replace(withIt, "CWD");
  assert.strictEqual(a, b, `${harness}: the threat model adds nothing to the session text`);
}
fs.rmSync(without, { recursive: true, force: true });
fs.rmSync(withIt, { recursive: true, force: true });
console.log("threat-model.test: OK");
