import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import process from 'node:process';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const fixture = fileURLToPath(new URL('fixtures/passing.ts', import.meta.url));
const tempDir = fileURLToPath(new URL('../.tmp/assertNoReruns/', import.meta.url));
const option = '--test-rerun-failures';
// Node.js 22 doesn't have the option.
const skip = !process.allowedNodeEnvironmentFlags.has(option);

describe('assertNoReruns', () => {
  test('lets the package be imported without the option', () => {
    const { status, stdout } = runFixture();
    assert.equal(status, 0, stdout);
  });

  test('fails each test file that imports the package with the option', { skip }, () => {
    // A state file left by an earlier run would turn the first run into a rerun.
    rmSync(tempDir, { recursive: true, force: true });
    mkdirSync(tempDir, { recursive: true });

    for (const run of ['first run', 'rerun']) {
      const { status, stdout } = runFixture(`${option}=${tempDir}state.json`);
      assert.equal(status, 1, run);
      assert.match(stdout, /`--test-rerun-failures` is not supported/, run);
    }
  });
});

function runFixture(...args: string[]) {
  // With this variable set, the child would report to this test run instead of writing TAP.
  const { NODE_TEST_CONTEXT: _, ...env } = process.env;
  return spawnSync(process.execPath, ['--test', '--test-reporter=tap', ...args, fixture], { encoding: 'utf8', env });
}
