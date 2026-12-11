import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('read.ts', import.meta.url));
const name = 'ENV_TOOLKIT_DENO_VAR';

/** Run `read.ts` under Deno with the given permission flags, and return what it printed for the variable named `variable`. */
function runDeno(flags: string[], variable = name): unknown {
  const result = spawnSync('deno', ['run', '--no-config', '--no-prompt', ...flags, script, variable], {
    encoding: 'utf8',
    env: { ...process.env, [name]: 'value' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  assert.equal(result.error, undefined, 'Deno must be installed to run this test.');
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
}

describe('under Deno', () => {
  const cases = [
    { flags: [], canRead: false, value: null },
    { flags: [`--allow-env=${name}`], canRead: true, value: 'value' },
    { flags: ['--allow-env'], canRead: true, value: 'value' },
    { flags: [`--deny-env=${name}`], canRead: false, value: null },
    { flags: ['--allow-env', `--deny-env=${name}`], canRead: false, value: null },
  ];

  for (const { flags, canRead, value } of cases) {
    test(`flags: ${flags.join(' ') || 'none'}`, () => {
      assert.deepEqual(runDeno(flags), { canRead, value });
    });
  }

  for (const variable of ['constructor', 'toString', 'hasOwnProperty', '__proto__']) {
    test(`a name of an Object.prototype property is undefined: ${variable}`, () => {
      assert.deepEqual(runDeno(['--allow-env'], variable), { canRead: true, value: null });
    });
  }
});
