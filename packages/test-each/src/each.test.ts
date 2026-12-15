import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { setImmediate } from 'node:timers/promises';
import { inspect } from 'node:util';

import type { Row } from './each.ts';
import { formatTitle, parseTable } from './each.ts';
import { describeEach, describeFor, testEach, testFor } from './index.ts';

describe('parseTable header', () => {
  test('names the columns from the first line', () => {
    assert.deepEqual(table`a | b\n${1} | ${2}`, [row({ a: 1, b: 2 })]);
  });

  test('ignores the whitespace around the header and its columns', () => {
    const rows = table`
        first   |   second
        ${1}    |   ${2}
    `;
    assert.deepEqual(rows, [row({ first: 1, second: 2 })]);
  });

  test('allows a single column', () => {
    assert.deepEqual(table`a\n${1}\n${2}`, [row({ a: 1 }), row({ a: 2 })]);
  });

  test('returns no rows for a header without values', () => {
    assert.deepEqual(table`a | b`, []);
  });

  test('creates rows without a prototype', () => {
    const [first] = table`a\n${1}`;
    assert.equal(first && Object.getPrototypeOf(first), null);
  });

  test('keeps a column named __proto__ as a key', () => {
    const [first] = table`__proto__ | b\n${1} | ${2}`;
    assert.ok(first && Object.hasOwn(first, '__proto__'));
    assert.equal(first['__proto__'], 1);
  });

  test('keeps values as they are', () => {
    const obj = { x: 1 };
    const [first] = table`a | b | c\n${obj} | ${undefined} | ${'s'}`;
    assert.equal(first?.['a'], obj);
    assert.ok(first && Object.hasOwn(first, 'b'));
    assert.equal(first?.['c'], 's');
  });

  test('rejects an empty header', () => {
    assert.throws(
      () => table`
      ${1}
    `,
      /table: the first line must name the columns, separated by "\|", got ""/,
    );
  });

  test('rejects an empty column name', () => {
    assert.throws(() => table`a || b\n${1} | ${2} | ${3}`, /the first line must name the columns.*got "a \|\| b"/);
    assert.throws(() => table`a | b |\n${1} | ${2}`, /the first line must name the columns/);
  });

  test('rejects a column named twice', () => {
    assert.throws(() => table`a | a\n${1} | ${2}`, /table: the column "a" is named twice/);
  });
});

describe('parseTable rows', () => {
  test('reads several rows', () => {
    const rows = table`
      a    | b
      ${1} | ${2}
      ${3} | ${4}
    `;
    assert.deepEqual(rows, [row({ a: 1, b: 2 }), row({ a: 3, b: 4 })]);
  });

  test('rejects values that do not fill the last row', () => {
    assert.throws(() => table`a | b\n${1} | ${2}\n${3}`, /table: 3 values don't fill rows of 2 columns \(a, b\)/);
  });

  test('rejects a missing separator between values', () => {
    assert.throws(() => table`a | b\n${1} ${2}`, /table: expected "\|" after a value in row 1, got ""/);
  });

  test('rejects a separator after the last value of a row', () => {
    assert.throws(() => table`a | b\n${1} | ${2} |\n${3} | ${4}`, /expected "" after a value in row 1, got "\|"/);
  });

  test('rejects text between values', () => {
    assert.throws(() => table`a | b\n${1} | ${2}\n${3} x | ${4}`, /expected "\|" after a value in row 2, got "x \|"/);
  });
});

describe('formatTitle', () => {
  test('replaces each $column with its value', () => {
    assert.equal(formatTitle('$a + $b', { a: 1, b: 2 }), '1 + 2');
  });

  test('formats values with util.inspect', () => {
    assert.equal(
      formatTitle('$s $n $o $u', { s: 'x', n: null, o: { k: [1] }, u: undefined }),
      "'x' null { k: [ 1 ] } undefined",
    );
  });

  test('follows a $column.path into the value', () => {
    const values = { a: { val: 1, deep: { x: 'y' } }, s: 'abc' };
    assert.equal(formatTitle('add($a.val) $a.deep.x $s.length', values), "add(1) 'y' 3");
  });

  test('gives undefined for a path that is missing', () => {
    assert.equal(formatTitle('$a.missing.x $n.x', { a: {}, n: null }), 'undefined undefined');
  });

  test('leaves a trailing dot as text', () => {
    assert.equal(formatTitle('$a.', { a: 1 }), '1.');
  });

  testFor([null, undefined, 'abc', 5])('treats an item that is not an object as its own element 0: $0', (item) => {
    assert.equal(
      formatTitle('$0 $1 $name $length $constructor', item),
      `${inspect(item)} $1 $name $length $constructor`,
    );
  });

  test('follows a $0.path into an item that is not an object', () => {
    class Named {}
    assert.equal(formatTitle('$0.name', Named), "'Named'");
    assert.equal(formatTitle('$0.length', 'abc'), '3');
  });

  test('replaces each $<n> with that element of an array', () => {
    assert.equal(formatTitle('$1 words in $0, not $2', ['a.dic', 3]), "3 words in 'a.dic', not $2");
    assert.equal(formatTitle('$0.a', [{ a: 1 }]), '1');
  });

  test('reads a property that an object inherits', () => {
    assert.equal(formatTitle('$href', new URL('https://example.com/a')), "'https://example.com/a'");
    assert.equal(formatTitle('$size', new Map([['a', 1]])), '1');
    assert.equal(formatTitle('$name $message', new Error('bad')), "'Error' 'bad'");
  });

  test('shows the whole object for $0', () => {
    assert.equal(formatTitle('$0 $0.a $a', { a: 1 }), '{ a: 1 } 1 1');
  });

  test('leaves $names that are not columns', () => {
    assert.equal(formatTitle('$a $other $constructor $', row({ a: 1 })), '1 $other $constructor $');
  });
});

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

function table(strings: TemplateStringsArray, ...values: unknown[]): Row[] {
  return parseTable('table', strings, values);
}

/** Build a row as `parseTable` does, without a prototype. */
function row(values: Row): Row {
  return Object.assign(Object.create(null), values);
}
