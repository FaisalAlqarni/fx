// Run: node tests/gates/worktree-base.test.js
// The base-commit check in worktree-setup.md: a native tool's worktree that
// starts behind START_HEAD is fast-forwarded to it, one at or ahead of it is
// left alone, and one that diverged is reported and never moved.
import * as assert from 'assert';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { execFileSync, spawnSync } from 'child_process';

const doc = fs.readFileSync(path.join(__dirname, '..', '..', 'references', 'vocab', 'worktree-setup.md'), 'utf8');
const m = /\*\*Verify the base commit\*\*[\s\S]*?```bash\n([\s\S]*?)```/.exec(doc);
assert.ok(m && m[1], 'worktree-setup.md keeps a bash block after "Verify the base commit"');
const check = m[1];

// Scratch repo stays in os.tmpdir() (scratch-env points that at TMPDIR); nothing is deleted.
const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'worktree-base-'));
const git = (...args: string[]) => execFileSync('git', args, { cwd: repo, encoding: 'utf8' }).trim();
git('init', '-q');
git('config', 'user.email', 'fx@example.invalid');
git('config', 'user.name', 'fx');
const commit = (msg: string) => { git('commit', '-q', '--allow-empty', '-m', msg); return git('rev-parse', 'HEAD'); };
const a = commit('A');
const b = commit('B'); // START_HEAD: the plan the session just wrote
const ahead = commit('C');
git('checkout', '-q', '--detach', a);
const diverged = commit('D');

const run = (at: string) => {
  git('checkout', '-q', '--detach', at);
  const r = spawnSync('bash', ['-c', check], { cwd: repo, env: { ...process.env, START_HEAD: b }, encoding: 'utf8' });
  return { status: r.status, out: r.stdout + r.stderr, head: git('rev-parse', 'HEAD') };
};

const behind = run(a);
assert.strictEqual(behind.status, 0, 'a worktree behind START_HEAD fast-forwards cleanly');
assert.strictEqual(behind.head, b, 'a worktree behind START_HEAD ends on START_HEAD');
assert.ok(!behind.out.includes('DIVERGED'), 'a worktree behind START_HEAD is not reported as diverged');

const same = run(b);
assert.strictEqual(same.head, b, 'a worktree on START_HEAD stays there');
assert.ok(!same.out.includes('DIVERGED'), 'a worktree on START_HEAD is not reported');

const front = run(ahead);
assert.strictEqual(front.head, ahead, 'a worktree ahead of START_HEAD is left alone');
assert.ok(!front.out.includes('DIVERGED'), 'a worktree ahead of START_HEAD is not reported');

const split = run(diverged);
assert.ok(split.out.includes('DIVERGED:'), 'a diverged worktree is reported');
assert.strictEqual(split.head, diverged, 'a diverged worktree is never moved');
console.log('worktree-base.test: OK');
