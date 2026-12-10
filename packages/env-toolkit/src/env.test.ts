import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, mock, test } from 'node:test';

import { canReadEnv, getEnv } from './index.ts';

const VAR = 'ENV_TOOLKIT_TEST_VAR';

type GlobalWithDeno = typeof globalThis & { Deno?: unknown };

describe('env', () => {
  beforeEach(() => {
    process.env[VAR] = 'value';
  });

  afterEach(() => {
    delete process.env[VAR];
    delete (globalThis as GlobalWithDeno).Deno;
  });

  const cases = [
    { deno: undefined, readable: true, value: 'value' },
    { deno: 'granted', readable: true, value: 'value' },
    { deno: 'prompt', readable: false, value: undefined },
    { deno: 'denied', readable: false, value: undefined },
  ] as const;

  for (const { deno, readable, value } of cases) {
    test(`Deno permission: ${deno ?? 'no Deno'}`, () => {
      const querySync = mock.fn((_descriptor: { name: 'env'; variable: string }) => ({ state: deno ?? '' }));
      if (deno) (globalThis as GlobalWithDeno).Deno = { permissions: { querySync } };

      assert.equal(canReadEnv(VAR), readable);
      assert.equal(getEnv(VAR), value);

      assert.equal(querySync.mock.callCount(), deno ? 2 : 0);
      for (const call of querySync.mock.calls) {
        assert.deepEqual(call.arguments, [{ name: 'env', variable: VAR }]);
      }
    });
  }

  test('an unset variable is readable but undefined', () => {
    delete process.env[VAR];
    assert.equal(canReadEnv(VAR), true);
    assert.equal(getEnv(VAR), undefined);
  });

  for (const name of ['constructor', 'toString', 'hasOwnProperty', '__proto__']) {
    test(`a name of an Object.prototype property is undefined: ${name}`, () => {
      assert.equal(getEnv(name), undefined);
    });

    test(`a variable named like an Object.prototype property is read: ${name}`, () => {
      process.env[name] = 'value';
      try {
        assert.equal(getEnv(name), 'value');
      } finally {
        delete process.env[name];
      }
    });
  }
});
