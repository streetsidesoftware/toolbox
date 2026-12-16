import { test as nodeTest } from 'node:test';
import type { TestOptions } from 'node:test';

import { getRunningTest, wrapTestFn } from './context.ts';
import { createFor } from './each.ts';
import { parseArgs } from './parseArgs.ts';
import type { EachTest, RegisterTest, Row, TestEach, TestFn, TestFor } from './types.ts';

/** The `test` function, with the ways to register several tests at once. */
export interface Test extends RegisterTest {
  /** Register one test per row of a table. The same as {@link testEach}. */
  readonly each: TestEach;
  /** Register one test per item of a list. The same as {@link testFor}. */
  readonly for: TestFor;
  /** Register a test that is skipped, like the `skip` option. */
  readonly skip: RegisterTest;
  /** Register a test whose failure doesn't fail the run, like the `todo` option. */
  readonly todo: RegisterTest;
  /** Register a test that runs when only selected tests run, like the `only` option. */
  readonly only: RegisterTest;
}

const isDeno = 'Deno' in globalThis;

const eachTest = createFor('testEach', register);
const forTest = createFor('testFor', register);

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
 * Called inside a running {@link test}, it registers the rows as subtests of that test.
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
  return eachTest(strings, ...values) as EachTest<R>;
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
 * Called inside a running {@link test}, it registers the items as subtests of that test.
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
  return forTest(source, ...values) as EachTest<T>;
}

/**
 * Register a test, like `test` from `node:test`.
 *
 * The test function gets the context from `node:test`, with two additions for subtests:
 * - `t.each` registers one subtest per row of a table.
 * - `t.for` registers one subtest per item of a list.
 *
 * The test waits for its subtests, so they don't need an `await`.
 *
 * To register several tests at once, use `test.each` with a table or `test.for` with a list.
 *
 * @example
 * test('has the files', (t) => {
 *     t.for(['LICENSE', 'README.md'])('$0', (file) => {
 *         assert.ok(existsSync(file));
 *     });
 * });
 * // ▶ has the files
 * //   ✔ 'LICENSE'
 * //   ✔ 'README.md'
 */
export const test: Test = Object.assign(createTest(), {
  each: testEach,
  for: testFor,
  skip: createTest({ skip: true }),
  todo: createTest({ todo: true }),
  only: createTest({ only: true }),
});

function createTest(fixed?: TestOptions): RegisterTest {
  return (...args: unknown[]) => {
    const [name, options, fn] = parseArgs<TestFn>(args);
    return register(name, { ...options, ...fixed }, fn);
  };
}

/** Register a test under the running one, or at the top level when none is running. */
function register(name: string | undefined, options: TestOptions | undefined, fn: TestFn | undefined): Promise<void> {
  const running = getRunningTest();
  // Deno's `test` can't register a subtest, so there it goes through the context.
  if (running && isDeno) return running.register(name, options, fn);
  // Node's `test` finds the running test itself, including one from `node:test` that we don't know of.
  const registered = nodeTest(name, options, wrapTestFn(fn));
  running?.subtests.push(registered);
  return registered;
}
