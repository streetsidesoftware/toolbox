import { SuiteContext, TestContext, TestOptions } from "node:test";
/**
 * One row of a table, by column name.
 *
 * Its values are `any`, as in vitest, so a test can use a column without declaring its type. To have TypeScript check
 * the columns, pass the row's type to `testEach` or `describeEach`, as in `testEach<{ a: number }>`.
 */
type Row = Record<string, any>;
type AnyRow = any;
/** Registers one `node:test` test per row. */
interface EachTest<R = AnyRow> {
  (title: string, fn: EachTestFn<R>): void;
  (title: string, options: TestOptions, fn: EachTestFn<R>): void;
}
/** Registers one `node:test` suite per row. */
interface EachSuite<R = AnyRow> {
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
export declare function testEach<R = AnyRow>(strings: TemplateStringsArray, ...values: unknown[]): EachTest<R>;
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
export declare function describeEach<R = AnyRow>(strings: TemplateStringsArray, ...values: unknown[]): EachSuite<R>;
export type { EachSuite, EachTest, Row };