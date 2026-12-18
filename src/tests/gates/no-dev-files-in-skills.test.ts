// Run: node tests/gates/no-dev-files-in-skills.test.js
// Everything under skills/ is installed next to SKILL.md, and agents read it
// during normal work. A pressure scenario found there can be taken as live
// instructions, so scenarios and creation logs live under tests/ instead.
import * as assert from 'assert';
import * as fs from 'fs';
import * as path from 'path';

const root = path.join(__dirname, '..', '..');
const walk = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });

const bad = walk(path.join(root, 'skills')).filter((f) => {
  const name = path.basename(f);
  if (name === 'CREATION-LOG.md' || /^test-.*\.md$/.test(name)) return true;
  return name.endsWith('.md') && fs.readFileSync(f, 'utf8').includes('This is a real scenario');
});
assert.deepStrictEqual(bad.map((f) => path.relative(root, f)), [], 'move pressure scenarios and creation logs under tests/');
console.log('no-dev-files-in-skills.test: OK');
