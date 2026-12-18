// generated from src/tests/gates/worktree-setup.test.ts by scripts/build: edit there, not here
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
var import_child_process = require("child_process");
const doc = fs.readFileSync(path.join(__dirname, "..", "..", "references", "vocab", "worktree-setup.md"), "utf8");
const m = /\*\*Verify it is git-ignored before creating anything:\*\*[\s\S]*?```bash\n([\s\S]*?)```/.exec(doc);
assert.ok(m && m[1], 'worktree-setup.md keeps a bash block after "Verify it is git-ignored"');
const check = m[1];
const repo = fs.mkdtempSync(path.join(os.tmpdir(), "worktree-setup-"));
(0, import_child_process.execFileSync)("git", ["init", "-q"], { cwd: repo });
fs.writeFileSync(path.join(repo, ".gitignore"), "worktrees/\ntrees/\n");
for (const d of ["worktrees", "trees"]) fs.mkdirSync(path.join(repo, d));
const run = (location) => (0, import_child_process.spawnSync)("bash", ["-c", check], { cwd: repo, env: { ...process.env, LOCATION: location }, encoding: "utf8" }).status;
assert.notStrictEqual(run(".worktrees"), 0, "chosen .worktrees is not ignored: the check fails even though worktrees/ is ignored");
assert.strictEqual(run("worktrees"), 0, "chosen worktrees/ is ignored: the check passes");
assert.strictEqual(run("trees"), 0, "a directory the user named and ignored passes");
assert.notStrictEqual(run("elsewhere"), 0, "a directory the user named but did not ignore fails");
console.log("worktree-setup.test: OK");
