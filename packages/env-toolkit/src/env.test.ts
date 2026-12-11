import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, mock, test } from 'node:test';

import { describeEach, testEach } from '@streetsidesoftware/test-each';

import { canReadEnv, getEnv } from './index.ts';

const VAR = 'ENV_TOOLKIT_TEST_VAR';

type GlobalWithDeno = typeof globalThis & { Deno?: unknown };

interface PermissionRow {
  deno: string | undefined;
  readable: boolean;
  value: string | undefined;
}

describe('env', () => {
  beforeEach(() => {
    process.env[VAR] = 'value';
  });

  afterEach(() => {
    delete process.env[VAR];
    delete (globalThis as GlobalWithDeno).Deno;
  });

  testEach`
    deno         | readable | value
    ${undefined} | ${true}  | ${'value'}
    ${'granted'} | ${true}  | ${'value'}
    ${'prompt'}  | ${false} | ${undefined}
    ${'denied'}  | ${false} | ${undefined}
  `('Deno permission: $deno', ({ deno, readable, value }: PermissionRow) => {
    const querySync = mock.fn((_descriptor: { name: 'env'; variable: string }) => ({ state: deno ?? '' }));
    if (deno) (globalThis as GlobalWithDeno).Deno = { permissions: { querySync } };

    assert.equal(canReadEnv(VAR), readable);
    assert.equal(getEnv(VAR), value);

    assert.equal(querySync.mock.callCount(), deno ? 2 : 0);
    for (const call of querySync.mock.calls) {
      assert.deepEqual(call.arguments, [{ name: 'env', variable: VAR }]);
    }
  });

  test('an unset variable is readable but undefined', () => {
    delete process.env[VAR];
    assert.equal(canReadEnv(VAR), true);
    assert.equal(getEnv(VAR), undefined);
  });

  describeEach`
    name
    ${'constructor'}
    ${'toString'}
    ${'hasOwnProperty'}
    ${'__proto__'}
  `('a name of an Object.prototype property: $name', ({ name }: { name: string }) => {
    test('is undefined when no variable is set', () => {
      assert.equal(getEnv(name), undefined);
    });

    test('is read when a variable is set', () => {
      process.env[name] = 'value';
      try {
        assert.equal(getEnv(name), 'value');
      } finally {
        delete process.env[name];
      }
    });
  });
});
