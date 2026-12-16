import type { TestOptions } from 'node:test';

type Args<F> = [name: string | undefined, options: TestOptions | undefined, fn: F | undefined];

/**
 * Sort out the arguments of a `test` or `describe` call, where each one is optional.
 *
 * The name defaults to the function's own, since the function that reaches `node:test` is a wrapper without it.
 */
export function parseArgs<F extends (...args: never[]) => unknown>(args: readonly unknown[]): Args<F> {
  const name = args.find((arg) => typeof arg === 'string');
  const options = args.find((arg) => typeof arg === 'object' && arg !== null);
  const fn = args.find((arg) => typeof arg === 'function') as F | undefined;
  return [name || fn?.name, options as TestOptions | undefined, fn];
}
