import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { setImmediate } from 'node:timers/promises';

import { describeEach, describeFor, testEach, testFor } from './index.ts';

describe('testEach', () => {
  const seen: unknown[] = [];

  testEach`
    a    | b    | sum
    ${1} | ${2} | ${3}
    ${2} | ${3} | ${5}
  `('$a + $b', ({ a, b, sum }, t) => {
    assert.equal(a + b, sum);
    seen.push(t.name);
  });

  test('ran one test per row with the formatted title', () => {
    assert.deepEqual(seen, ['1 + 2', '2 + 3']);
  });

  // Typecheck fails here if a row's columns aren't `any`.
  testEach`
    a    | b    | sum
    ${1} | ${2} | ${3}
  `('uses a row without a type: $a + $b', ({ a, b, sum }) => {
    assert.equal(a + b, sum);
  });

  // Typecheck fails here if the type passed to `testEach` doesn't reach the row.
  testEach<{ a: number; b: number }>`
    a    | b
    ${1} | ${2}
  `('checks the row type: $a + $b', (row) => {
    assert.equal(row.a + row.b, 3);
    // @ts-expect-error -- `c` isn't in the row's type
    assert.equal(row.c, undefined);
  });

  const skipped: unknown[] = [];

  testEach`
    a
    ${1}
    ${2}
  `('skips $a', { skip: 'passed as an option' }, ({ a }) => {
    skipped.push(a);
  });

  test('passes the options to every row', () => {
    assert.deepEqual(skipped, []);
  });

  test('throws when the table is tagged, before any test is registered', () => {
    assert.throws(() => testEach`a | b\n${1}`, /^Error: testEach: 1 values don't fill rows/);
  });
});

describe('describeEach', () => {
  const seen: unknown[] = [];

  describeEach`
    name     | input
    ${'one'} | ${1}
    ${'two'} | ${2}
  `('$name', ({ input }, s) => {
    test('runs inside the suite', () => {
      seen.push([s.name, input]);
    });
  });

  test('ran one suite per row with the formatted title', () => {
    assert.deepEqual(seen, [
      ["'one'", 1],
      ["'two'", 2],
    ]);
  });

  // Typecheck fails here if the type passed to `describeEach` doesn't reach the row.
  describeEach<{ a: number }>`
    a
    ${1}
  `('checks the row type: $a', (row) => {
    test('reads the row', () => {
      assert.equal(row.a, 1);
      // @ts-expect-error -- `c` isn't in the row's type
      assert.equal(row.c, undefined);
    });
  });

  const skipped: unknown[] = [];

  describeEach`
    a
    ${1}
    ${2}
  `('skips $a', { skip: 'passed as an option' }, ({ a }) => {
    skipped.push(a);
    test('would run inside the suite', () => {
      skipped.push(a);
    });
  });

  test('passes the options to every row', () => {
    assert.deepEqual(skipped, []);
  });

  test('throws when the table is tagged', () => {
    assert.throws(() => describeEach`a || b`, /^Error: describeEach: the first line must name the columns/);
  });
});

describe('testFor', () => {
  const seen: unknown[] = [];

  testFor([1, 2].map((a) => ({ a, double: a * 2 })))('twice $a', ({ a, double }, t) => {
    assert.equal(a * 2, double);
    seen.push(t.name);
  });

  test('ran one test per item with the formatted title', () => {
    assert.deepEqual(seen, ['twice 1', 'twice 2']);
  });

  const items = ['text', 1, null, undefined, [1, 2], { a: 1 }, class Named {}];
  const passed: unknown[] = [];

  testFor(items)('passes the item as it is', (item) => {
    passed.push(item);
  });

  test('passed every kind of item as it is', () => {
    assert.equal(passed.length, items.length);
    for (const [i, item] of items.entries()) assert.equal(passed[i], item);
  });

  // Typecheck fails here if the item's type isn't taken from the list.
  testFor([{ a: 1 }])('infers the item type: $a', (item) => {
    assert.equal(item.a.toFixed(1), '1.0');
    // @ts-expect-error -- `c` isn't in the item's type
    assert.equal(item.c, undefined);
  });

  test('checks the items against a type passed to it', () => {
    // @ts-expect-error -- a string isn't a number
    assert.equal(typeof testFor<{ a: number }>([{ a: 'x' }]), 'function');
  });

  testFor([])('an empty list registers no tests', () => {
    assert.fail('ran without an item');
  });

  testFor([1, 2])('skips', { skip: 'passed as an option' }, () => {
    assert.fail('ran a skipped item');
  });

  testFor`
    a    | b    | sum
    ${1} | ${2} | ${3}
  `('takes a table: $a + $b', ({ a, b, sum }, t) => {
    assert.equal(a + b, sum);
    assert.equal(t.name, 'takes a table: 1 + 2');
  });

  test('throws when a malformed table is tagged', () => {
    assert.throws(() => testFor`a | b\n${1}`, /^Error: testFor: 1 values don't fill rows/);
  });
});

describe('describeFor', () => {
  const seen: unknown[] = [];

  describeFor([{ name: 'one' }, { name: 'two' }])('$name', async ({ name }, s) => {
    await setImmediate();
    testFor([`${name}.a`, `${name}.b`])('registered after an await', (item) => {
      seen.push([s.name, item]);
    });
  });

  test('ran the tests each async suite registers after an await', () => {
    assert.deepEqual(seen, [
      ["'one'", 'one.a'],
      ["'one'", 'one.b'],
      ["'two'", 'two.a'],
      ["'two'", 'two.b'],
    ]);
  });

  describeFor([])('an empty list registers no suites', () => {
    assert.fail('ran without an item');
  });

  describeFor([1, 2])('skips', { skip: 'passed as an option' }, () => {
    test('would run inside the suite', () => {
      assert.fail('ran a skipped item');
    });
  });

  describeFor`
    a
    ${1}
  `('takes a table: $a', ({ a }) => {
    test('reads the row', () => {
      assert.equal(a, 1);
    });
  });

  test('throws when a malformed table is tagged', () => {
    assert.throws(() => describeFor`a || b`, /^Error: describeFor: the first line must name the columns/);
  });
});
