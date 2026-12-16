import { AsyncLocalStorage, AsyncResource } from 'node:async_hooks';
import type { TestContext as NodeTestContext, TestOptions } from 'node:test';

import { assertNoReruns } from './assertNoReruns.ts';
import { createFor } from './each.ts';
import { parseArgs } from './parseArgs.ts';
import type { Done, TestContext, TestEach, TestFn, TestFor } from './types.ts';

/** A test that is running, and the subtests it has to wait for. */
export interface RunningTest {
  context: TestContext;
  register: (name: string | undefined, options: TestOptions | undefined, fn: TestFn | undefined) => Promise<void>;
  subtests: Promise<void>[];
  /**
   * Runs a function where `node:test` can tell that this test is running.
   *
   * Node.js loses track of the running test once it awaits a promise that was created outside the test.
   */
  scope: AsyncResource;
}

// Checked on import, so each test file that uses this package fails.
assertNoReruns();

const storage = new AsyncLocalStorage<RunningTest | undefined>();

export function getRunningTest(): RunningTest | undefined {
  return storage.getStore();
}

/** Call a function as if no test is running, so the tests it registers don't become subtests of the running one. */
export function withoutRunningTest<T>(fn: () => T): T {
  return storage.run(undefined, fn);
}

/** Wrap a test function so `node:test` calls it with our context, and waits for the subtests it registers. */
export function wrapTestFn(
  fn: TestFn | undefined,
): ((t: NodeTestContext, done: Done) => void | Promise<void>) | undefined {
  if (!fn) return undefined;
  // `node:test` passes `done` only to a function with two parameters, and rejects a promise from such a function.
  if (fn.length === 2) {
    return (real, done) => {
      const running = startTest(real);
      return callTestFn(running, fn, (error) => {
        // Without subtests there is nothing to wait for, and `node:test` can report a second call to `done`.
        if (error || !running.subtests.length) return done(error);
        void waitForSubtests(running).then(() => done());
      });
    };
  }
  return async (real) => {
    const running = startTest(real);
    await callTestFn(running, fn);
    await waitForSubtests(running);
  };
}

function startTest(real: NodeTestContext): RunningTest {
  const subtests: Promise<void>[] = [];
  return { context: createContext(real, register), register, subtests, scope: new AsyncResource('RunningTest') };

  function register(name: string | undefined, options: TestOptions | undefined, fn: TestFn | undefined): Promise<void> {
    const subtest = real.test(name, options, wrapTestFn(fn));
    subtests.push(subtest);
    return subtest;
  }
}

function callTestFn(running: RunningTest, fn: TestFn, done?: Done): void | Promise<void> {
  const args = [running.context, done] as Parameters<TestFn>;
  return storage.run(running, () => Reflect.apply(fn, running.context, args));
}

async function waitForSubtests(running: RunningTest): Promise<void> {
  // The loop also reaches a subtest that is added while it waits.
  for (const subtest of running.subtests) await subtest;
}

/**
 * Create a context that adds `each` and `for` to the real one, and forwards everything else to it.
 *
 * The methods of the real context read private fields, so they only work when `this` is the real context.
 */
function createContext(real: NodeTestContext, register: RunningTest['register']): TestContext {
  const methods = {
    each: createFor('t.each', register) as TestEach,
    for: createFor('t.for', register) as TestFor,
  };
  const added: Record<PropertyKey, unknown> = { ...methods, test: Object.assign(test, methods) };
  const proxy = new Proxy(real, {
    has: (target, key) => Object.hasOwn(added, key) || Reflect.has(target, key),
    get: (target, key) => {
      if (Object.hasOwn(added, key)) return added[key];
      const value: unknown = Reflect.get(target, key, target);
      // A property set on the context, such as by a hook, is the caller's own, so it isn't bound.
      return typeof value === 'function' && !Object.hasOwn(target, key) ? value.bind(target) : value;
    },
  });
  return proxy as TestContext;

  function test(...args: unknown[]): Promise<void> {
    return register(...parseArgs<TestFn>(args));
  }
}
