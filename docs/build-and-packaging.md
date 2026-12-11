# Build and packaging

How the packages in this repo are built, tested, and packaged for npm.

## Workspace layout

- **`packages/*`**: packages published to npm as `@streetsidesoftware/<name>`. A new one starts `private: true`
  until a maintainer publishes it (see [releasing](./releasing.md#new-packages)); nothing else private goes here.
- **`internal/*`**: private packages used only inside this repo, named `@internal/<name>` with
  `"private": true`. They are never published or bundled into a published package.
- **`scripts/`**: the `@internal/scripts` package with the repo maintenance CLIs. See
  [`scripts/README.md`](../scripts/README.md).

## Toolchain

- **TypeScript only type-checks** (`tsc --noEmit`). It never emits.
- **No project references.** `tsconfig.base.json` sets `noEmit: true`, and each package has its own flat
  `tsconfig.json` extending it. There's intentionally no root `tsconfig.json`.
- **Node's built-in test runner runs the tests.** Each package's `test` script is
  `node --test "src/**/*.test.ts"`, with `node:test` and `node:assert/strict`. Don't add vitest, jest, or another
  test framework. Its `coverage` script runs the same tests with Node's built-in coverage, limited to the package's
  own `src/` files, without the tests and test helpers. It prints a table and writes `coverage/lcov.info`. It skips
  `*.no-coverage.test.ts` files: put a test there when it would distort the report, such as one that loads a second
  copy of the package, which Node reports as duplicate files. Our own `@streetsidesoftware/test-each` is ideal for
  any loop that registers tests, even one over a single variable. Any package may add it as a `workspace:*`
  devDependency.
- **Tools are root dev dependencies.** `tsdown`, `typescript` and `shx` are declared once at the root and
  resolve into packages through Node's ancestor `node_modules` lookup, which works even with
  `nodeLinker: isolated`.

## Dependencies

- **Keep production dependencies few.** Be conservative about adding a `dependencies` entry, and check its
  license first by [dependency licenses](./dependency-licenses.md).

For releasing, see [releasing](./releasing.md).
