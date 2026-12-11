import { SuiteContext, TestContext } from "node:test";
/** One row of a table, by column name. */
type Row = Record<string, unknown>;
/** Registers one `node:test` test per row. */
type EachTest = <R = Row>(title: string, fn: (row: R, t: TestContext) => void | Promise<void>) => void;
/** Registers one `node:test` suite per row. */
type EachSuite = <R = Row>(title: string, fn: (row: R, s: SuiteContext) => void | Promise<void>) => void;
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
 * The test function gets the row and the test context.
 *
 * For one `describe` suite per row, use {@link describeEach}.
 *
 * @example
 * testEach`
 *     a    | b    | sum
 *     ${1} | ${2} | ${3}
 *     ${2} | ${3} | ${5}
 * `('$a + $b', ({ a, b, sum }: { a: number; b: number; sum: number }) => {
 *     assert.equal(a + b, sum);
 * });
 * // ✔ 1 + 2
 * // ✔ 2 + 3
 */
export declare function testEach(strings: TemplateStringsArray, ...values: unknown[]): EachTest;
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
 * The suite function gets the row and the suite context.
 *
 * For one `test` per row, use {@link testEach}.
 *
 * @example
 * describeEach`
 *     name       | input
 *     ${'empty'} | ${''}
 *     ${'word'}  | ${'hello'}
 * `('$name', ({ input }: { name: string; input: string }) => {
 *     test('round-trips', () => {
 *         assert.equal(JSON.parse(JSON.stringify(input)), input);
 *     });
 * });
 * // ▶ 'empty'
 * //   ✔ round-trips
 * // ▶ 'word'
 * //   ✔ round-trips
 */
export declare function describeEach(strings: TemplateStringsArray, ...values: unknown[]): EachSuite;
export type { EachSuite, EachTest, Row };