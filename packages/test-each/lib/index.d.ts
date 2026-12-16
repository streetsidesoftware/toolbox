import { SuiteContext, TestContext as TestContext$1, TestOptions } from "node:test";
/**
 * One row of a table, by column name.
 *
 * It is `any`, as in vitest, so when no row type is passed, a test can use the columns as they are or annotate the row.
 */
type Row = any;
/** Registers one test per row of a table or item of a list. */
interface EachTest<R = Row> {
  <P extends MaybePromise>(title: string, fn: EachTestFn<R, P>): ResultOf<P>;
  <P extends MaybePromise>(title: string, options: TestOptions, fn: EachTestFn<R, P>): ResultOf<P>;
}
/** Registers one `node:test` suite per row of a table or item of a list. */
interface EachSuite<R = Row> {
  (title: string, fn: EachSuiteFn<R>): void;
  (title: string, options: TestOptions, fn: EachSuiteFn<R>): void;
}
type EachTestFn<R, P = MaybePromise> = (row: R, t: TestContext) => P;
type EachSuiteFn<R> = (row: R, s: SuiteContext) => MaybePromise;
/**
 * The context of a running test.
 *
 * Use it to annotate the `t` of a test function.
 */
interface TestContext extends TestContext$1, EachMethods {
  /**
   * Register a subtest of this test.
   *
   * The test waits for its subtests, so the call doesn't need an `await`.
   */
  readonly test: RegisterTest & EachMethods & TestContext$1["test"];
}
/** The ways to register several subtests of a running test at once. */
interface EachMethods {
  /**
   * Register one subtest per row of a table.
   *
   * It takes the same tables, titles and options as {@link testEach}. The test waits for its subtests, so the call
   * doesn't need an `await`. To run code after the subtests, pass an `async` function and await the call.
   *
   * @example
   * test('adds', (t) => {
   *     t.each`
   *         a    | b    | sum
   *         ${1} | ${2} | ${3}
   *         ${2} | ${3} | ${5}
   *     `('$a + $b', ({ a, b, sum }) => {
   *         assert.equal(a + b, sum);
   *     });
   * });
   * // ▶ adds
   * //   ✔ 1 + 2
   * //   ✔ 2 + 3
   */
  readonly each: TestEach;
  /**
   * Register one subtest per item of a list.
   *
   * It takes the same lists, titles and options as {@link testFor}. The test waits for its subtests, so the call
   * doesn't need an `await`. To run code after the subtests, pass an `async` function and await the call.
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
  readonly for: TestFor;
}
type TestEach = <R = Row>(strings: TemplateStringsArray, ...values: unknown[]) => EachTest<R>;
interface TestFor {
  <R = Row>(strings: TemplateStringsArray, ...values: unknown[]): EachTest<R>;
  <T>(items: readonly T[]): EachTest<T>;
}
/** The call forms of `test` in `node:test`, with our context. */
interface RegisterTest {
  (name?: string, fn?: TestFn): Promise<void>;
  (name?: string, options?: TestOptions, fn?: TestFn): Promise<void>;
  (options?: TestOptions, fn?: TestFn): Promise<void>;
  (fn?: TestFn): Promise<void>;
}
/** The call forms of `describe` in `node:test`. */
interface RegisterSuite {
  (name?: string, fn?: SuiteFn): Promise<void>;
  (name?: string, options?: TestOptions, fn?: SuiteFn): Promise<void>;
  (options?: TestOptions, fn?: SuiteFn): Promise<void>;
  (fn?: SuiteFn): Promise<void>;
}
type TestFn = (t: TestContext, done: Done) => MaybePromise;
type SuiteFn = (s: SuiteContext) => MaybePromise;
type Done = (error?: unknown) => void;
type MaybePromise = void | Promise<void>;
/** A promise when the test function can return one, so a call with a plain function leaves nothing to await. */
type ResultOf<P> = [Extract<P, PromiseLike<unknown>>] extends [never] ? void : Promise<void>;
/** The `describe` function, with the ways to register several suites at once. */
interface Describe extends RegisterSuite {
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
export declare const describe: Describe;
/** The `test` function, with the ways to register several tests at once. */
interface Test extends RegisterTest {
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
export declare function testEach<R = Row>(strings: TemplateStringsArray, ...values: unknown[]): EachTest<R>;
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
export declare function testFor<T>(items: readonly T[]): EachTest<T>;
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
export declare const test: Test;
export type { EachSuite, EachTest, Row, TestContext };