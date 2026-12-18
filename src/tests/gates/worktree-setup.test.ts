// Run: node tests/gates/worktree-setup.test.js
// The ignore check in worktree-setup.md must test the directory actually chosen
// ($LOCATION), not pass because some other worktree directory is ignored.
import * as assert from 'assert';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { execFileSync, spawnSync } from 'child_process';

const doc = fs.readFileSync(path.join(__dirname, '..', '..', 'references', 'vocab', 'worktree-setup.md'), 'utf8');
const m = /\*\*Verify it is git-ignored before creating anything:\*\*[\s\S]*?```bash\n([\s\S]*?)```/.exec(doc);
assert.ok(m && m[1], 'worktree-setup.md keeps a bash block after "Verify it is git-ignored"');
const check = m[1];

// Scratch repo stays in os.tmpdir() (scratch-env points that at TMPDIR); nothing is deleted.
const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'worktree-setup-'));
execFileSync('git', ['init', '-q'], { cwd: repo });
fs.writeFileSync(path.join(repo, '.gitignore'), 'worktrees/\ntrees/\n');
for (const d of ['worktrees', 'trees']) fs.mkdirSync(path.join(repo, d));
const run = (location: string) => spawnSync('bash', ['-c', check], { cwd: repo, env: { ...process.env, LOCATION: location }, encoding: 'utf8' }).status;

assert.notStrictEqual(run('.worktrees'), 0, 'chosen .worktrees is not ignored: the check fails even though worktrees/ is ignored');
assert.strictEqual(run('worktrees'), 0, 'chosen worktrees/ is ignored: the check passes');
assert.strictEqual(run('trees'), 0, 'a directory the user named and ignored passes');
assert.notStrictEqual(run('elsewhere'), 0, 'a directory the user named but did not ignore fails');
console.log('worktree-setup.test: OK');
