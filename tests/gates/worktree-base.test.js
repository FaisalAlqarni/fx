// generated from src/tests/gates/worktree-base.test.ts by scripts/build: edit there, not here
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
const m = /\*\*Verify the base commit\*\*[\s\S]*?```bash\n([\s\S]*?)```/.exec(doc);
assert.ok(m && m[1], 'worktree-setup.md keeps a bash block after "Verify the base commit"');
const check = m[1];
const repo = fs.mkdtempSync(path.join(os.tmpdir(), "worktree-base-"));
const git = (...args) => (0, import_child_process.execFileSync)("git", args, { cwd: repo, encoding: "utf8" }).trim();
git("init", "-q");
git("config", "user.email", "fx@example.invalid");
git("config", "user.name", "fx");
const commit = (msg) => {
  git("commit", "-q", "--allow-empty", "-m", msg);
  return git("rev-parse", "HEAD");
};
const a = commit("A");
const b = commit("B");
const ahead = commit("C");
git("checkout", "-q", "--detach", a);
const diverged = commit("D");
const run = (at) => {
  git("checkout", "-q", "--detach", at);
  const r = (0, import_child_process.spawnSync)("bash", ["-c", check], { cwd: repo, env: { ...process.env, START_HEAD: b }, encoding: "utf8" });
  return { status: r.status, out: r.stdout + r.stderr, head: git("rev-parse", "HEAD") };
};
const behind = run(a);
assert.strictEqual(behind.status, 0, "a worktree behind START_HEAD fast-forwards cleanly");
assert.strictEqual(behind.head, b, "a worktree behind START_HEAD ends on START_HEAD");
assert.ok(!behind.out.includes("DIVERGED"), "a worktree behind START_HEAD is not reported as diverged");
const same = run(b);
assert.strictEqual(same.head, b, "a worktree on START_HEAD stays there");
assert.ok(!same.out.includes("DIVERGED"), "a worktree on START_HEAD is not reported");
const front = run(ahead);
assert.strictEqual(front.head, ahead, "a worktree ahead of START_HEAD is left alone");
assert.ok(!front.out.includes("DIVERGED"), "a worktree ahead of START_HEAD is not reported");
const split = run(diverged);
assert.ok(split.out.includes("DIVERGED:"), "a diverged worktree is reported");
assert.strictEqual(split.head, diverged, "a diverged worktree is never moved");
console.log("worktree-base.test: OK");
