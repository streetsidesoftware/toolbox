import { SuiteContext, TestContext, TestOptions } from "node:test";
/**
 * One row of a table, by column name.
 *
 * It is `any`, as in vitest, so when no row type is passed, a test can use the columns as they are or annotate the row.
 */
type Row = any;
/** Registers one `node:test` test per row of a table or item of a list. */
interface EachTest<R = Row> {
  (title: string, fn: EachTestFn<R>): void;
  (title: string, options: TestOptions, fn: EachTestFn<R>): void;
}
/** Registers one `node:test` suite per row of a table or item of a list. */
interface EachSuite<R = Row> {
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
export declare function testEach<R = Row>(strings: TemplateStringsArray, ...values: unknown[]): EachTest<R>;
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
export declare function describeEach<R = Row>(strings: TemplateStringsArray, ...values: unknown[]): EachSuite<R>;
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
export declare function testFor<R = Row>(strings: TemplateStringsArray, ...values: unknown[]): EachTest<R>;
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
export declare function testFor<T>(items: readonly T[]): EachTest<T>;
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
export declare function describeFor<R = Row>(strings: TemplateStringsArray, ...values: unknown[]): EachSuite<R>;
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
export declare function describeFor<T>(items: readonly T[]): EachSuite<T>;
export type { EachSuite, EachTest, Row };