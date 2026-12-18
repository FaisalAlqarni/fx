# The conformance nightly never ran an opencode 2.x row

Status: fixed, 2026-12-18.

## Symptom

The `conformance-nightly` workflow failed every night. All 60 runs on record, 2026-10-19 to 2026-12-18, failed in one job, `free rows / opencode-v2 / npm install -g opencode-ai@2.0.18`, at "Install the CLI": `npm error notarget No matching version found for opencode-ai@2.0.18`. The other seven jobs passed every night, including `opencode-v2 / npm install -g opencode-ai@latest`.

## Reproduction

`npm view opencode-ai@2.0.18 version` answers `E404 No match found for version 2.0.18`. `npm view opencode-ai dist-tags` shows `latest` at 1.19.6, and no 2.x version has ever been published (`npm view opencode-ai time` lists no 2.x key and no unpublished entry).

## Root cause

Three faults, found in order:

1. **opencode 2.x is not on npm.** It ships as release tarballs on opencode's GitHub repository (`opencode-linux-x64.tar.gz`). The `opencode-ai@2.0.18` install could never succeed. `v2.0.18` and `v2.1.4` exist as git tags but have no release assets (their download URLs answer 404). The oldest downloadable 2.x is `v2.2.0`.
2. **The `opencode-ai@latest` entry was a false pass.** It installed 1.19.6, and `tests/conformance/run.sh:38` skips a harness whose major does not match, exiting 0: `SKIP opencode-v2: opencode 1.19.6 on PATH is not this harness's major`. `src/tests/gates/ci-pins.test.ts` encoded the wrong belief that "opencode-ai@latest installs 2.x".
3. **Row 13 failed on every downloadable 2.x.** This was hidden behind faults 1 and 2.
   - Row 13 (`tests/conformance/rows/13-audit-lane-not-model-facing.sh`, the `opencode-v2` branch) required every skill rule on every agent to be one of fx's nine hidden lanes.
   - opencode 2.2.0 and later give the built-in `build` agent a rule of their own, `browser=deny`. It is present with fx not installed at all, measured with `opencode debug agents` on 2.2.0 and 2.6.4 in a scratch config.
   - The row read that rule as fx hiding a lane it should not, and failed with "agent build has a skill rule for browser, which is not a user-invoked lane".

## Fix

- **The nightly installs 2.x from GitHub releases:** the `v2.2.0` tarball as the floor and `releases/latest/download` as the second entry, each extracted to `/usr/local/bin`.
- **The ci-pins gate** reads that install form and pins the 2.x floor to 2.2.0.
- **Row 13 counts a skill rule against fx only when it is on a skill fx ships** (a directory under `skills/`). The row's opencode 1.x branch already scopes its check to fx's skills this way.

## Guarding test

- **`tests/gates/ci-pins.test.js`** fails on the old workflow: "opencode-v2 installs opencode-release, not opencode-ai@2.0.18".
- **Row 13 on 2.2.0 and 2.6.4** failed before the row change and passes after.
- **With fx made to hide one more of its own skills** (`fx-tdd` added to `lib/user-invoked-lanes.js`), row 13 fails on 2.6.4: "agent build has a skill rule for fx skill fx-tdd, which is not a user-invoked lane". The relaxed check still catches what it exists for.
- **The free rows on opencode 2.1.4, 2.2.0 and 2.6.4:** 6 pass, 0 fail each.

## Prevention

- **A pinned install that cannot resolve should be caught before it reaches CI.** A gate that asks the registry, or the release host, whether each pin exists would have failed on day one. It needs the network, so it belongs in the nightly itself, not in `scripts/check-all`.
- **A free run that skips for a major mismatch should fail in CI, not pass.** The skip suits a developer's machine. In the nightly it means the install produced the wrong binary.
- These are proposals for the owner, not part of this fix.
