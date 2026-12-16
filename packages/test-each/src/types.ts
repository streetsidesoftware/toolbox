import type { TestContext as NodeTestContext, SuiteContext, TestOptions } from 'node:test';

/**
 * One row of a table, by column name.
 *
 * It is `any`, as in vitest, so when no row type is passed, a test can use the columns as they are or annotate the row.
 */
// oxlint-disable-next-line typescript/no-explicit-any -- a `Record<string, any>` can't stand in for an annotated row
export type Row = any;

/** Registers one test per row of a table or item of a list. */
export interface EachTest<R = Row> {
  <P extends MaybePromise>(title: string, fn: EachTestFn<R, P>): ResultOf<P>;
  <P extends MaybePromise>(title: string, options: TestOptions, fn: EachTestFn<R, P>): ResultOf<P>;
}

/** Registers one `node:test` suite per row of a table or item of a list. */
export interface EachSuite<R = Row> {
  (title: string, fn: EachSuiteFn<R>): void;
  (title: string, options: TestOptions, fn: EachSuiteFn<R>): void;
}

export type EachTestFn<R, P = MaybePromise> = (row: R, t: TestContext) => P;
export type EachSuiteFn<R> = (row: R, s: SuiteContext) => MaybePromise;

/**
 * The context of a running test.
 *
 * Use it to annotate the `t` of a test function.
 */
export interface TestContext extends NodeTestContext, EachMethods {
  /**
   * Register a subtest of this test.
   *
   * The test waits for its subtests, so the call doesn't need an `await`.
   */
  readonly test: RegisterTest & EachMethods & NodeTestContext['test'];
}

/** The ways to register several subtests of a running test at once. */
export interface EachMethods {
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

export type TestEach = <R = Row>(strings: TemplateStringsArray, ...values: unknown[]) => EachTest<R>;

export interface TestFor {
  <R = Row>(strings: TemplateStringsArray, ...values: unknown[]): EachTest<R>;
  <T>(items: readonly T[]): EachTest<T>;
}

/** The call forms of `test` in `node:test`, with our context. */
export interface RegisterTest {
  (name?: string, fn?: TestFn): Promise<void>;
  (name?: string, options?: TestOptions, fn?: TestFn): Promise<void>;
  (options?: TestOptions, fn?: TestFn): Promise<void>;
  (fn?: TestFn): Promise<void>;
}

/** The call forms of `describe` in `node:test`. */
export interface RegisterSuite {
  (name?: string, fn?: SuiteFn): Promise<void>;
  (name?: string, options?: TestOptions, fn?: SuiteFn): Promise<void>;
  (options?: TestOptions, fn?: SuiteFn): Promise<void>;
  (fn?: SuiteFn): Promise<void>;
}

export type TestFn = (t: TestContext, done: Done) => MaybePromise;
export type SuiteFn = (s: SuiteContext) => MaybePromise;
export type Done = (error?: unknown) => void;

type MaybePromise = void | Promise<void>;

/** A promise when the test function can return one, so a call with a plain function leaves nothing to await. */
type ResultOf<P> = [Extract<P, PromiseLike<unknown>>] extends [never] ? void : Promise<void>;
