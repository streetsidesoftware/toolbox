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

- **No project references.** Each package has its own flat `tsconfig.json`, and there's intentionally no root
  `tsconfig.json`.
- **Node's built-in test runner runs the tests**, with `node:test` and `node:assert/strict`. Don't add vitest, jest,
  or another test framework. Our own `@streetsidesoftware/test-each` is ideal for any loop that registers tests,
  even one over a single variable. Any package's tests may import it.
  Leave a test-each table's rows untyped unless a type makes the test easier to write, such as a row whose test
  calls `new MapClass<object, Value>()`. Pass that type on the call, as in `describeEach<{ MapClass: AnyMapClass }>`,
  not on the callback's parameter.
- **Tools are root dev dependencies.** Declare a build or test tool once in the root `package.json`, not in a
  package.
- **Our own published packages are root dev dependencies too.** When a package in `packages/*` needs another one only
  for its tests or examples, declare that one in the root `package.json`. Release Please releases every package that
  lists a released package, even in `devDependencies`, so a new `test-each` would otherwise release packages that
  didn't change.

## Dependencies

- **Keep production dependencies few.** Be conservative about adding a `dependencies` entry, and check its
  license first by [dependency licenses](./dependency-licenses.md).

For releasing, see [releasing](./releasing.md).
