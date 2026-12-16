import assert from 'node:assert/strict';
import process from 'node:process';

/**
 * Check that Node.js isn't asked to rerun only the tests that failed.
 *
 * It recognizes a test by its location, which for ours is always a line in this package. So it can take a failing test
 * for one that passed in another file, and report it as passed without running it.
 */
export function assertNoReruns(): void {
  const reruns = process.execArgv.some((arg) => /^--test-rerun-failures(=|$)/.test(arg));
  assert(!reruns, '@streetsidesoftware/test-each: `--test-rerun-failures` is not supported');
}
