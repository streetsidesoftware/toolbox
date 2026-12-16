# Known limitations

Rare problems that we know about and chose not to fix. Limits that are easier to run into are in the
[README](../README.md).

## A suite inside a running test stops the run in Deno

```ts
import { describe, test } from '@streetsidesoftware/test-each';

test('outer', async () => {
  await describe('inner', () => {
    test('a', () => {});
  });
});
```

Deno exits with code 1 and this error, and the tests after `outer` don't run:

```text
error: Promise resolution is still pending but the event loop has already resolved
```

- **Cause:** in Deno, a `describe` from `node:test` never finishes inside a running test. Our `test` waits for every
  suite started inside it, even one that isn't awaited.
- **Also affected:** `describeFor`.
- **Not affected:** Node.js, and a suite at the top level of a file.
- **Instead:** group the tests with `t.test`.
- **Seen with:** Deno 2.3.7.

## A rerun of only the failed tests isn't always detected

Importing the package throws when Node.js is given `--test-rerun-failures`. With `--test-isolation=none`, the check
misses the option when it's set in one of these ways:

- in `NODE_OPTIONS`
- in a Node.js config file
- spelled with underscores, as `--test_rerun_failures`

A failing test can then be reported as passed without running. It takes a rerun with fewer test files than the first
run:

```sh
export NODE_OPTIONS=--test-rerun-failures=<state-file>
node --test --test-isolation=none <passing-file> <failing-file>
node --test --test-isolation=none <failing-file> # reported as passed
```

- **Cause:** the check reads `process.execArgv`, which holds only the options on the command line, as they were typed.
  With the default isolation, Node.js starts a process for each test file and passes it the option there.
- **Not affected:** the default isolation, however the option is set.
- **Seen with:** Node.js 26.9.0.
