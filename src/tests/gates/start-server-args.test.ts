// Run: node tests/gates/start-server-args.test.js
// start-server.sh must refuse a value flag that has no value. Before the fix,
// `shift 2` with one argument left never shifted, so the loop spun forever.
import * as assert from 'assert';
import * as path from 'path';
import { spawnSync } from 'child_process';

const script = path.join(__dirname, '..', '..', 'skills', 'fx-brainstorm', 'scripts', 'start-server.sh');
for (const flag of ['--project-dir', '--slug', '--host', '--url-host', '--idle-timeout-minutes']) {
  for (const args of [[flag], [flag, '--open']]) {
    const r = spawnSync('bash', [script, ...args], { encoding: 'utf8', timeout: 5000 });
    assert.strictEqual(r.signal, null, `${args.join(' ')}: start-server.sh hung and was killed`);
    assert.strictEqual(r.status, 1, `${args.join(' ')}: exits 1`);
    assert.ok(r.stdout.includes(`Missing value for ${flag}`), `${args.join(' ')}: names the flag: ${r.stdout}`);
  }
}
console.log('start-server-args.test: OK');
