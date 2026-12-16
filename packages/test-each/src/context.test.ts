import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { describe as nodeDescribe, test as nodeTest } from 'node:test';
import type { TestContext as NodeTestContext } from 'node:test';
import { setTimeout } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

import type { TestContext } from './index.ts';
import { describe, describeEach, describeFor, test, testEach, testFor } from './index.ts';

describe('test', () => {
  const ran: string[] = [];

  test('takes a name and a function', (t) => void ran.push(t.name));
  test('takes options', { timeout: 1000 }, (t) => void ran.push(t.name));
  test(function takesAFunction(t) {
    ran.push(t.name);
  });
  test({ timeout: 1000 }, function takesOptionsAndAFunction(t) {
    ran.push(t.name);
  });
  test('takes only a name');

  test('ran every call form under its name', () => {
    assert.deepEqual(ran, [
      'takes a name and a function',
      'takes options',
      'takesAFunction',
      'takesOptionsAndAFunction',
    ]);
  });

  test('passes `done` to a function with two parameters', (t, done) => {
    t.for([1, 2])('waits for row $0', async () => {
      await setTimeout(5);
      ran.push('row');
    });
    setImmediate(done);
  });

  test('waited for the rows of the callback test', () => {
    assert.equal(ran.filter((name) => name === 'row').length, 2);
  });

  test.skip('skips', () => assert.fail('ran a skipped test'));
  test('skips by option', { skip: 'passed as an option' }, () => assert.fail('ran a skipped test'));

  test.todo('runs a todo test with our context', (t) => void ran.push(typeof t.for));

  test('ran the todo test', () => {
    assert.equal(ran.at(-1), 'function');
  });

  test('carries the table functions', () => {
    assert.equal(test.each, testEach);
    assert.equal(test.for, testFor);
    assert.equal(describe.each, describeEach);
    assert.equal(describe.for, describeFor);
  });
});

describe('a running test', () => {
  const finished: string[] = [];

  // Runs long enough that a parent that doesn't wait would end first.
  async function finish(t: TestContext): Promise<void> {
    await setTimeout(5);
    finished.push(t.fullName.replace('a running test > ', ''));
  }

  test('for', (t) => {
    t.for([1, 2])('a $0', (_, t) => finish(t));
    t.for`
      n
      ${3}
    `('b $n', (_, t) => finish(t));
  });

  test('each', (t) => {
    t.each`
      n
      ${1}
    `('$n', (_, t) => finish(t));
  });

  test('test', (t) => {
    void t.test('plain', finish);
    t.test.for([1])('for $0', (_, t) => finish(t));
    t.test.each`
      n
      ${1}
    `('each $n', (_, t) => finish(t));
  });

  test('nested', (t) => {
    t.for([1])('row $0', (_, t) => {
      t.for(['x'])('deep $0', (_, t) => finish(t));
    });
  });

  test('imported', async () => {
    await setTimeout(1);
    testFor([1])('testFor $0', (_, t) => finish(t));
    testEach`
      n
      ${1}
    `('testEach $n', (_, t) => finish(t));
    void test('test', finish);
  });

  test('suite', () => {
    void describe('describe', () => {
      void test('inside', finish);
    });
    describeFor([1])('describeFor $0', () => {
      testFor([1])('inside $0', (_, t) => finish(t));
    });
  });

  test('waits for its subtests and registers them in order', () => {
    assert.deepEqual(finished, [
      'for > a 1',
      'for > a 2',
      'for > b 3',
      'each > 1',
      'test > plain',
      'test > for 1',
      'test > each 1',
      "nested > row 1 > deep 'x'",
      'imported > testFor 1',
      'imported > testEach 1',
      'imported > test',
      'suite > describe > inside',
      'suite > describeFor 1 > inside 1',
    ]);
  });

  nodeDescribe('after it awaits a promise created outside it', () => {
    const shared = Promise.resolve();
    const options = { timeout: 5000 };
    const names: string[] = [];
    const addName = async (t: TestContext) => {
      await setTimeout(5);
      names.push(t.fullName.split(' > ').slice(2).join(' > '));
    };

    test('rows', options, async () => {
      await shared;
      testFor([1])('row $0', (_, t) => addName(t));
    });

    test('awaited rows', options, async () => {
      await shared;
      await testFor([1])('row $0', (_, t) => addName(t));
    });

    test('a suite', options, async () => {
      await shared;
      describeFor([1])('suite $0', () => {
        testFor([1])('row $0', (_, t) => addName(t));
      });
    });

    test('registered each one under itself', () => {
      assert.deepEqual(names, ['rows > row 1', 'awaited rows > row 1', 'a suite > suite 1 > row 1']);
    });
  });

  test('runs code after the rows when the call is awaited', async (t) => {
    let count = 0;
    await t.for([1, 2])('row $0', async () => {
      await setTimeout(5);
      count++;
    });
    assert.equal(count, 2);
  });

  test('throws at the call when a row cannot be registered', (t) => {
    const options = { timeout: 'not a number' as never };
    assert.throws(() => t.for([1])('row $0', options, () => {}), { code: 'ERR_INVALID_ARG_TYPE' });
  });

  test('fails when a row fails, or when `done` gets an error or is called twice', () => {
    const fixture = fileURLToPath(new URL('fixtures/failing.ts', import.meta.url));
    const { NODE_TEST_CONTEXT: _, ...env } = process.env;
    const { stdout } = spawnSync(process.execPath, ['--test', '--test-reporter=tap', fixture], {
      encoding: 'utf8',
      env,
    });
    const results = stdout.split('\n').filter((line) => /^\s*(not )?ok /.test(line));
    assert.deepEqual(results, [
      '    ok 1 - row 1',
      '    not ok 2 - row 2',
      'not ok 1 - parent of a failing row',
      'not ok 2 - failing callback test',
      'not ok 3 - calls done twice',
    ]);
    assert.match(stdout, /given to done/);
  });
});

describe('the context', () => {
  test('forwards to the context of `node:test`', (t: TestContext) => {
    assert.equal(t.name, 'forwards to the context of `node:test`');
    assert.ok(t.signal instanceof AbortSignal);
    assert.equal(t.mock.fn(() => 7)(), 7);
    t.assert.ok(true);
    t.diagnostic('forwarded');
  });

  test('has methods that work without the context', async (t) => {
    const { diagnostic, for: forEachItem, test } = t;
    diagnostic('detached');
    forEachItem([1])('row $0', () => {});
    await test('subtest', () => {});
  });

  test('is `this` in the test function', function (this: unknown, t) {
    assert.equal(this, t);
  });

  test('reports its additions with `in`', (t) => {
    assert.ok('for' in t && 'each' in t && 'name' in t);
    assert.ok(!('missing' in t));
  });

  nodeDescribe('with a hook', () => {
    const helper = Object.assign(() => {}, { calls: 1 });
    nodeTest.beforeEach((t) => Object.assign(t, { helper }));

    test('keeps what a hook sets on it', (t) => {
      assert.equal((t as TestContext & { helper: unknown }).helper, helper);
    });
  });

  test('fits a helper that takes the context of `node:test`', (t) => {
    const nameOf = (context: NodeTestContext) => context.name;
    assert.equal(nameOf(t), t.name);
  });
});

describe('the return type follows the function', () => {
  // Typecheck fails here if the return type is wrong.
  test('void for a plain function', (t) => {
    t.for([1])('row $0', () => {}) satisfies void;
    // @ts-expect-error -- there's no promise to use
    t.for([1])('row $0', () => {}) satisfies Promise<void>;
  });

  test('a promise for a function that returns one', async (t) => {
    await (t.for([1])('row $0', async () => {}) satisfies Promise<void>);
    await (t.for([1])('row $0', { timeout: 1000 }, async () => {}) satisfies Promise<void>);
    const either = (n: number): void | Promise<void> => (n ? Promise.resolve() : undefined);
    await (t.for([0, 1])('row $0', either) satisfies Promise<void>);
  });
});
