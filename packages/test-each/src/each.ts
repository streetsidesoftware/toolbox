import { describe, test } from 'node:test';
import type { SuiteContext, TestContext, TestOptions } from 'node:test';
import { inspect } from 'node:util';

/**
 * One row of a table, by column name.
 *
 * Its values are `any`, as in vitest, so a test can use a column without declaring its type. To have TypeScript check
 * the columns, pass the row's type to `testEach` or `describeEach`, as in `testEach<{ a: number }>`.
 */
// oxlint-disable-next-line typescript/no-explicit-any -- a test uses a row without declaring its type, as in vitest
export type Row = Record<string, any>;

// The row's type when none is passed. A test can use its columns without a type, or annotate it, as in vitest.
// oxlint-disable-next-line typescript/no-explicit-any -- a `Row` can't stand in for an annotated row
type AnyRow = any;

/** Registers one `node:test` test per row. */
export interface EachTest<R = AnyRow> {
  (title: string, fn: EachTestFn<R>): void;
  (title: string, options: TestOptions, fn: EachTestFn<R>): void;
}

/** Registers one `node:test` suite per row. */
export interface EachSuite<R = AnyRow> {
  (title: string, fn: EachSuiteFn<R>): void;
  (title: string, options: TestOptions, fn: EachSuiteFn<R>): void;
}

type EachTestFn<R> = (row: R, t: TestContext) => void | Promise<void>;
type EachSuiteFn<R> = (row: R, s: SuiteContext) => void | Promise<void>;

/**
 * Register one `test` per row of a table written as a tagged template, like vitest's `test.each`.
 *
 * - The first line names the columns, separated by `|`. Each column name appears once.
 * - Each line after it is one row, with one `${value}` per column.
 *
 * In the title:
 * - A `$column` is replaced by that row's value, as `util.inspect` shows it, so a string keeps its quotes.
 * - A path such as `$user.name` reads a property of the value.
 * - A `$name` that isn't a column stays as written.
 *
 * The test function gets the row and the test context. To have TypeScript check the row, pass its type, as in
 * `testEach<{ a: number }>`.
 *
 * To pass `node:test` options, such as `timeout` or `skip`, put them between the title and the test function. They
 * apply to the test of every row.
 *
 * For one `describe` suite per row, use {@link describeEach}.
 *
 * @example
 * testEach`
 *     a    | b    | sum
 *     ${1} | ${2} | ${3}
 *     ${2} | ${3} | ${5}
 * `('$a + $b', ({ a, b, sum }) => {
 *     assert.equal(a + b, sum);
 * });
 * // ✔ 1 + 2
 * // ✔ 2 + 3
 */
export function testEach<R = AnyRow>(strings: TemplateStringsArray, ...values: unknown[]): EachTest<R> {
  const rows = parseTable('testEach', strings, values);
  return (title: string, ...args: [EachTestFn<R>] | [TestOptions, EachTestFn<R>]) => {
    const [options, fn] = splitArgs(args);
    for (const row of rows) {
      test(formatTitle(title, row), options, (t) => fn(row as R, t));
    }
  };
}

/**
 * Register one `describe` suite per row of a table written as a tagged template, like vitest's `describe.each`.
 *
 * - The first line names the columns, separated by `|`. Each column name appears once.
 * - Each line after it is one row, with one `${value}` per column.
 *
 * In the title:
 * - A `$column` is replaced by that row's value, as `util.inspect` shows it, so a string keeps its quotes.
 * - A path such as `$user.name` reads a property of the value.
 * - A `$name` that isn't a column stays as written.
 *
 * The suite function gets the row and the suite context. To have TypeScript check the row, pass its type, as in
 * `describeEach<{ a: number }>`.
 *
 * To pass `node:test` options, such as `concurrency` or `skip`, put them between the title and the suite function.
 * They apply to the suite of every row.
 *
 * For one `test` per row, use {@link testEach}.
 *
 * @example
 * describeEach`
 *     name       | input
 *     ${'empty'} | ${''}
 *     ${'word'}  | ${'hello'}
 * `('$name', ({ input }) => {
 *     test('round-trips', () => {
 *         assert.equal(JSON.parse(JSON.stringify(input)), input);
 *     });
 * });
 * // ▶ 'empty'
 * //   ✔ round-trips
 * // ▶ 'word'
 * //   ✔ round-trips
 */
export function describeEach<R = AnyRow>(strings: TemplateStringsArray, ...values: unknown[]): EachSuite<R> {
  const rows = parseTable('describeEach', strings, values);
  return (title: string, ...args: [EachSuiteFn<R>] | [TestOptions, EachSuiteFn<R>]) => {
    const [options, fn] = splitArgs(args);
    for (const row of rows) {
      describe(formatTitle(title, row), options, (s) => fn(row as R, s));
    }
  };
}

function splitArgs<F>(args: [F] | [TestOptions, F]): [TestOptions | undefined, F] {
  return args.length === 1 ? [undefined, args[0]] : args;
}

export function parseTable(name: string, strings: readonly string[], values: readonly unknown[]): Row[] {
  const columns = parseColumns(name, strings);
  if (values.length % columns.length) {
    throw new Error(
      `${name}: ${values.length} values don't fill rows of ${columns.length} columns (${columns.join(', ')})`,
    );
  }
  const rows: Row[] = [];
  for (let start = 0; start < values.length; start += columns.length) {
    const row: Row = Object.create(null);
    for (const [i, column] of columns.entries()) {
      const separator = strings[start + i + 1]?.trim();
      const expected = i < columns.length - 1 ? '|' : '';
      if (separator !== expected) {
        throw new Error(`${name}: expected "${expected}" after a value in row ${rows.length + 1}, got "${separator}"`);
      }
      row[column] = values[start + i];
    }
    rows.push(row);
  }
  return rows;
}

function parseColumns(name: string, strings: readonly string[]): string[] {
  const header = strings[0]?.trim() ?? '';
  const columns = header.split('|').map((column) => column.trim());
  if (!header || columns.some((column) => !column)) {
    throw new Error(`${name}: the first line must name the columns, separated by "|", got "${header}"`);
  }
  const duplicate = columns.find((column, i) => columns.indexOf(column) !== i);
  if (duplicate) {
    throw new Error(`${name}: the column "${duplicate}" is named twice`);
  }
  return columns;
}

export function formatTitle(title: string, row: Row): string {
  return title.replace(/\$(\w+)((?:\.\w+)*)/g, (match, column: string, path: string) =>
    Object.hasOwn(row, column) ? inspect(followPath(row[column], path)) : match,
  );
}

// Follow a `.a.b` path into a value, like vitest's `$a.b`. A missing step gives `undefined`.
function followPath(value: unknown, path: string): unknown {
  for (const key of path.split('.').slice(1)) {
    value = value == null ? undefined : (value as Record<string, unknown>)[key];
  }
  return value;
}
