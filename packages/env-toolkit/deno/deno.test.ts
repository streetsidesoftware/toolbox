import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { describe } from 'node:test';
import { fileURLToPath } from 'node:url';

import { testEach } from '@streetsidesoftware/test-each';

const script = fileURLToPath(new URL('read.ts', import.meta.url));
const name = 'ENV_TOOLKIT_DENO_VAR';

interface FlagsRow {
  flags: string[];
  canRead: boolean;
  value: string | null;
}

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
  testEach`
    flags                                       | canRead  | value
    ${[]}                                       | ${false} | ${null}
    ${[`--allow-env=${name}`]}                  | ${true}  | ${'value'}
    ${['--allow-env']}                          | ${true}  | ${'value'}
    ${[`--deny-env=${name}`]}                   | ${false} | ${null}
    ${['--allow-env', `--deny-env=${name}`]}    | ${false} | ${null}
  `('flags: $flags', ({ flags, canRead, value }: FlagsRow) => {
    assert.deepEqual(runDeno(flags), { canRead, value });
  });

  testEach`
    variable
    ${'constructor'}
    ${'toString'}
    ${'hasOwnProperty'}
    ${'__proto__'}
  `('a name of an Object.prototype property is undefined: $variable', ({ variable }: { variable: string }) => {
    assert.deepEqual(runDeno(['--allow-env'], variable), { canRead: true, value: null });
  });
});
