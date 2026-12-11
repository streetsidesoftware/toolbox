interface DenoRuntime {
  permissions: {
    querySync(descriptor: { name: 'env'; variable: string }): { state: string };
  };
}

type GlobalWithDeno = typeof globalThis & { Deno?: DenoRuntime };

/**
 * Read an environment variable without making Deno prompt or throw.
 *
 * It returns `undefined` when the variable isn't set, or when Deno doesn't allow reading it.
 * To tell those two cases apart, use {@link canReadEnv}.
 *
 * Under Deno, it asks the permissions API first and reads the variable only when the permission is `granted`.
 * Under Node and Bun, it reads `process.env` directly.
 *
 * @param name - The name of the environment variable.
 * @example
 * const home = getEnv('HOME');
 * // '/home/user', or undefined when HOME is unset or Deno refuses access
 */
export function getEnv(name: string): string | undefined {
  if (!canReadEnv(name)) return undefined;
  // When no variable is set, a name such as `constructor` reads a property of `Object.prototype` instead.
  const value = process.env[name];
  return typeof value === 'string' ? value : undefined;
}

/**
 * Check whether this run may read an environment variable, without making Deno prompt or throw.
 *
 * It lets a caller tell an unset variable from a refused one when {@link getEnv} returns `undefined`.
 *
 * Under Deno, it asks the permissions API and returns `true` only when the permission is `granted`.
 * A permission that would prompt counts as refused.
 * Under Node and Bun, it always returns `true`.
 *
 * @param name - The name of the environment variable.
 * @example
 * if (!canReadEnv('NO_COLOR')) {
 *   console.warn('Run with --allow-env=NO_COLOR to honor NO_COLOR.');
 * }
 */
export function canReadEnv(name: string): boolean {
  const deno = (globalThis as GlobalWithDeno).Deno;
  return !deno || deno.permissions.querySync({ name: 'env', variable: name }).state === 'granted';
}
