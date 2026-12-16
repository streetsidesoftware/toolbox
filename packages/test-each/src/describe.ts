import { describe as nodeDescribe } from 'node:test';
import type { SuiteContext, TestOptions } from 'node:test';

import { getRunningTest, withoutRunningTest } from './context.ts';
import { createFor } from './each.ts';
import { parseArgs } from './parseArgs.ts';
import type { EachSuite, RegisterSuite, Row, SuiteFn } from './types.ts';

/** The `describe` function, with the ways to register several suites at once. */
export interface Describe extends RegisterSuite {
  /** Register one suite per row of a table. The same as {@link describeEach}. */
  readonly each: typeof describeEach;
  /** Register one suite per item of a list. The same as {@link describeFor}. */
  readonly for: typeof describeFor;
  /** Register a suite that is skipped, like the `skip` option. */
  readonly skip: RegisterSuite;
  /** Register a suite whose failures don't fail the run, like the `todo` option. */
  readonly todo: RegisterSuite;
  /** Register a suite that runs when only selected tests run, like the `only` option. */
  readonly only: RegisterSuite;
}

const eachSuite = createFor('describeEach', register);
const forSuite = createFor('describeFor', register);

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
  return eachSuite(strings, ...values) as EachSuite<R>;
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
  return forSuite(source, ...values) as EachSuite<T>;
}

/**
 * Register a suite, like `describe` from `node:test`.
 *
 * To register several suites at once, use `describe.each` with a table or `describe.for` with a list.
 *
 * @example
 * describe('a package', () => {
 *     test.for(['LICENSE', 'README.md'])('has a $0 file', (file) => {
 *         assert.ok(existsSync(file));
 *     });
 * });
 * // ▶ a package
 * //   ✔ has a 'LICENSE' file
 * //   ✔ has a 'README.md' file
 */
export const describe: Describe = Object.assign(createDescribe(), {
  each: describeEach,
  for: describeFor,
  skip: createDescribe({ skip: true }),
  todo: createDescribe({ todo: true }),
  only: createDescribe({ only: true }),
});

function createDescribe(fixed?: TestOptions): RegisterSuite {
  return (...args: unknown[]) => {
    const [name, options, fn] = parseArgs<SuiteFn>(args);
    return register(name, { ...options, ...fixed }, fn);
  };
}

function register(name: string | undefined, options: TestOptions | undefined, fn: SuiteFn | undefined): Promise<void> {
  const suiteFn = fn && ((s: SuiteContext) => withoutRunningTest(() => Reflect.apply(fn, s, [s])));
  const running = getRunningTest();
  if (!running) return nodeDescribe(name, options, suiteFn);
  const suite = running.scope.runInAsyncScope(() => nodeDescribe(name, options, suiteFn));
  running.subtests.push(suite);
  return suite;
}
