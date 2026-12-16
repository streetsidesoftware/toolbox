import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { inspect } from 'node:util';

import { testFor } from './index.ts';
import { formatTitle, parseTable } from './table.ts';
import type { Row } from './types.ts';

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

function table(strings: TemplateStringsArray, ...values: unknown[]): Row[] {
  return parseTable('table', strings, values);
}

/** Build a row as `parseTable` does, without a prototype. */
function row(values: Row): Row {
  return Object.assign(Object.create(null), values);
}
