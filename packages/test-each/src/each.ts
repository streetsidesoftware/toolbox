import { describe, test } from 'node:test';
import type { SuiteContext, TestContext, TestOptions } from 'node:test';
import { inspect } from 'node:util';

/**
 * One row of a table, by column name.
 *
 * It is `any`, as in vitest, so when no row type is passed, a test can use the columns as they are or annotate the row.
 */
// oxlint-disable-next-line typescript/no-explicit-any -- a `Record<string, any>` can't stand in for an annotated row
export type Row = any;

/** Registers one `node:test` test per row of a table or item of a list. */
export interface EachTest<R = Row> {
  (title: string, fn: EachTestFn<R>): void;
  (title: string, options: TestOptions, fn: EachTestFn<R>): void;
}

/** Registers one `node:test` suite per row of a table or item of a list. */
export interface EachSuite<R = Row> {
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
 * For one `describe` suite per row, use {@link describeEach}. For a list instead of a table, use {@link testFor}.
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
export function testEach<R = Row>(strings: TemplateStringsArray, ...values: unknown[]): EachTest<R> {
  return testFor<R>(parseTable('testEach', strings, values));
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
 * For one `test` per row, use {@link testEach}. For a list instead of a table, use {@link describeFor}.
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
export function describeEach<R = Row>(strings: TemplateStringsArray, ...values: unknown[]): EachSuite<R> {
  return describeFor<R>(parseTable('describeEach', strings, values));
}

/**
 * The same as {@link testEach}.
 *
 * @example
 * testFor`
 *     file             | exists
 *     ${'README.md'}   | ${true}
 *     ${'missing.txt'} | ${false}
 * `('$file exists: $exists', ({ file, exists }) => {
 *     assert.equal(existsSync(file), exists);
 * });
 * // ✔ 'README.md' exists: true
 * // ✔ 'missing.txt' exists: false
 */
export function testFor<R = Row>(strings: TemplateStringsArray, ...values: unknown[]): EachTest<R>;
/**
 * Register one `test` per item of a list, like vitest's `test.for`.
 *
 * The list can be built when the tests load, such as from the files in a folder. An empty list registers no tests.
 *
 * The test function gets the item as it is, and the test context as its second argument. An array isn't spread into
 * separate arguments.
 *
 * TypeScript takes the item's type from the list. To have it check the items, pass their type, as in
 * `testFor<{ a: number }>`.
 *
 * In the title:
 * - For an object, a `$name` is replaced by that property, as `util.inspect` shows it, so a string keeps its quotes.
 * - `$0` is replaced by the item itself, such as a string or a class.
 * - For an array, `$0` is replaced by the first element, `$1` by the second, and so on.
 * - A path such as `$user.name` or `$0.name` reads a property of the value.
 * - Any other `$name` stays as written.
 *
 * To pass `node:test` options, such as `timeout` or `skip`, put them between the title and the test function. They
 * apply to the test of every item.
 *
 * For one `describe` suite per item, use {@link describeFor}.
 *
 * @example
 * testFor([
 *     { a: 1, b: 2, sum: 3 },
 *     { a: 2, b: 3, sum: 5 },
 * ])('$a + $b', ({ a, b, sum }) => {
 *     assert.equal(a + b, sum);
 * });
 * // ✔ 1 + 2
 * // ✔ 2 + 3
 */
export function testFor<T>(items: readonly T[]): EachTest<T>;
export function testFor<T>(source: TemplateStringsArray | readonly T[], ...values: unknown[]): EachTest<T> {
  const items: readonly T[] = isTemplate(source) ? parseTable('testFor', source, values) : source;
  return (title: string, ...args: [EachTestFn<T>] | [TestOptions, EachTestFn<T>]) => {
    const [options, fn] = splitArgs(args);
    for (const item of items) {
      test(formatTitle(title, item), options, (t) => fn(item, t));
    }
  };
}

/**
 * The same as {@link describeEach}.
 *
 * @example
 * describeFor`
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
export function describeFor<R = Row>(strings: TemplateStringsArray, ...values: unknown[]): EachSuite<R>;
/**
 * Register one `describe` suite per item of a list, like vitest's `describe.for`.
 *
 * The list can be built when the tests load, such as from the files in a folder. An empty list registers no suites.
 *
 * The suite function gets the item as it is, and the suite context as its second argument. An array isn't spread into
 * separate arguments.
 *
 * TypeScript takes the item's type from the list. To have it check the items, pass their type, as in
 * `describeFor<{ a: number }>`.
 *
 * In the title:
 * - For an object, a `$name` is replaced by that property, as `util.inspect` shows it, so a string keeps its quotes.
 * - `$0` is replaced by the item itself, such as a string or a class.
 * - For an array, `$0` is replaced by the first element, `$1` by the second, and so on.
 * - A path such as `$user.name` or `$0.name` reads a property of the value.
 * - Any other `$name` stays as written.
 *
 * To pass `node:test` options, such as `concurrency` or `skip`, put them between the title and the suite function.
 * They apply to the suite of every item.
 *
 * For one `test` per item, use {@link testFor}.
 *
 * @example
 * describeFor([
 *     { name: 'empty', input: '' },
 *     { name: 'word', input: 'hello' },
 * ])('$name', ({ input }) => {
 *     test('round-trips', () => {
 *         assert.equal(JSON.parse(JSON.stringify(input)), input);
 *     });
 * });
 * // ▶ 'empty'
 * //   ✔ round-trips
 * // ▶ 'word'
 * //   ✔ round-trips
 */
export function describeFor<T>(items: readonly T[]): EachSuite<T>;
export function describeFor<T>(source: TemplateStringsArray | readonly T[], ...values: unknown[]): EachSuite<T> {
  const items: readonly T[] = isTemplate(source) ? parseTable('describeFor', source, values) : source;
  return (title: string, ...args: [EachSuiteFn<T>] | [TestOptions, EachSuiteFn<T>]) => {
    const [options, fn] = splitArgs(args);
    for (const item of items) {
      describe(formatTitle(title, item), options, (s) => fn(item, s));
    }
  };
}

function isTemplate(source: TemplateStringsArray | readonly unknown[]): source is TemplateStringsArray {
  return 'raw' in source;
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

export function formatTitle(title: string, item: unknown): string {
  const isObject = typeof item === 'object' && item !== null;
  return title.replace(/\$(\w+)((?:\.\w+)*)/g, (match, name: string, path: string) => {
    if (isObject && name in item) return inspect(followPath(item, name + path));
    // `$0` is the item itself, unless the item has a `0` of its own, as an array does.
    if (name === '0') return inspect(followPath({ 0: item }, name + path));
    return match;
  });
}

// Follow an `a.b` path into a value, like vitest's `$a.b`. A missing step gives `undefined`.
function followPath(value: unknown, path: string): unknown {
  for (const key of path.split('.')) {
    value = value == null ? undefined : (value as Record<string, unknown>)[key];
  }
  return value;
}
