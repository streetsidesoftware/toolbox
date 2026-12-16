# @streetsidesoftware/test-each

Table-driven tests for [`node:test`](https://nodejs.org/api/test.html), written as tagged-template tables like
vitest's `test.each` and `describe.each`, or as lists like its `test.for` and `describe.for`.

## Install

```sh
npm install --save-dev @streetsidesoftware/test-each
```

## Usage

Use `testEach` to register one `test` per row of a table.

Write the table as a tagged template:

- The first line names the columns, separated by `|`.
- Each line after it is one row, with one `${value}` per column.

The test function gets the row, with a property for each column:

<!--- @@inject: examples/usage.test.ts --->

```ts
import assert from 'node:assert/strict';

import { testEach } from '@streetsidesoftware/test-each';

testEach`
  a    | b    | sum
  ${1} | ${2} | ${3}
  ${2} | ${3} | ${5}
`('$a + $b', ({ a, b, sum }) => {
  assert.equal(a + b, sum);
});
// ✔ 1 + 2
// ✔ 2 + 3
```

<!--- @@inject-end: examples/usage.test.ts --->

The row's values are typed `any`, so a test can use the columns without declaring their types. To have TypeScript
check them, pass the row's type, as in `testEach<{ a: number; b: number; sum: number }>`.

### Test context

The test function also gets the `node:test` `TestContext` as its second argument, with [`t.each` and
`t.for`](#test-and-describe) added. Each row has its own test, so it also has its own context. What you do through the
context applies only to that row:

- `t.todo()` and `t.skip()` mark the row.
- `t.diagnostic()` adds a message to the row's result.
- Mocks from `t.mock` are restored when the row's test ends.

For example, mark a row with a known gap as todo:

<!--- @@inject: examples/todo.test.ts --->

```ts
import assert from 'node:assert/strict';

import { testEach } from '@streetsidesoftware/test-each';

type Row = { input: string; expected: number; todo: string };

testEach<Row>`
  input    | expected | todo
  ${'1.5'} | ${1.5}   | ${''}
  ${'1,5'} | ${1.5}   | ${'decimal comma'}
`('parse $input', ({ input, expected, todo }, t) => {
  if (todo) t.todo(todo);
  assert.equal(Number.parseFloat(input), expected);
});
// ✔ parse '1.5'
// ⚠ parse '1,5' # decimal comma
```

<!--- @@inject-end: examples/todo.test.ts --->

A todo row still runs, but its failure doesn't fail the run.

Snapshots work per row too. Each row's snapshot is named after its test title.

For example, snapshot how each path is parsed:

<!--- @@inject: examples/snapshot.test.ts --->

```ts
import path from 'node:path';

import { testEach } from '@streetsidesoftware/test-each';

testEach`
  file
  ${'/home/user/notes.txt'}
  ${'archive.tar.gz'}
`('parse $file', ({ file }, t) => {
  t.assert.snapshot(path.posix.parse(file));
});
// The snapshot file holds `parse '/home/user/notes.txt' 1` and `parse 'archive.tar.gz' 1`.
```

<!--- @@inject-end: examples/snapshot.test.ts --->

To write or update the snapshot file, see [snapshot testing](https://nodejs.org/api/test.html#snapshot-testing) in the
Node.js docs.

Give each row its own title. Rows that share a title are told apart only by a number in row order. Reordering those
rows makes their snapshots fail.

### `describeEach`

Use `describeEach` to register one `describe` suite per row instead.

The suite function gets the row. Register the row's tests inside it:

<!--- @@inject: examples/describe-each.test.ts --->

```ts
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { describeEach } from '@streetsidesoftware/test-each';

describeEach`
  name       | input
  ${'empty'} | ${''}
  ${'word'}  | ${'hello'}
`('$name', ({ input }) => {
  test('round-trips', () => {
    assert.equal(JSON.parse(JSON.stringify(input)), input);
  });
});
```

<!--- @@inject-end: examples/describe-each.test.ts --->

The suite function also gets the `node:test` `SuiteContext` as its second argument.

### `testFor` and `describeFor`

Use `testFor` to register one `test` per item of a list. The list can be built when the tests load, such as from the
files in a folder.

For example, check each file in a package's `exports`:

<!--- @@inject: examples/test-for.test.ts --->

```ts
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

import { testFor } from '@streetsidesoftware/test-each';

const { exports } = JSON.parse(readFileSync('package.json', 'utf8'));
const items = Object.entries<string>(exports).map(([name, file]) => ({
  name,
  file,
}));

testFor(items)('$name points to a file', ({ file }) => {
  assert.ok(existsSync(file));
});
// ✔ '.' points to a file
// ✔ './package.json' points to a file
```

<!--- @@inject-end: examples/test-for.test.ts --->

Use `describeFor` to register one `describe` suite per item instead.

- The function gets the item as it is, and the context as its second argument. An array isn't spread into separate
  arguments.
- TypeScript takes the item's type from the list. To have it check the items, pass their type, as in
  `testFor<{ name: string; file: string }>`.
- An empty list registers nothing.

Both also take a table, which works as it does in `testEach` and `describeEach`:

<!--- @@inject: examples/test-for-table.test.ts --->

```ts
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';

import { testFor } from '@streetsidesoftware/test-each';

testFor`
  file             | exists
  ${'README.md'}   | ${true}
  ${'missing.txt'} | ${false}
`('$file exists: $exists', ({ file, exists }) => {
  assert.equal(existsSync(file), exists);
});
// ✔ 'README.md' exists: true
// ✔ 'missing.txt' exists: false
```

<!--- @@inject-end: examples/test-for-table.test.ts --->

### `test` and `describe`

The package also exports its own `test` and `describe`. They take the same arguments as the ones from
`node:test`, and carry the functions above:

- `test.each` and `test.for` are the same as `testEach` and `testFor`.
- `describe.each` and `describe.for` are the same as `describeEach` and `describeFor`.

Use this `test` to register several subtests at once. Its context has `t.each` for a table and `t.for` for a list.

For example, check several files in one test:

<!--- @@inject: examples/subtests.test.ts --->

```ts
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';

import { test } from '@streetsidesoftware/test-each';

test('has the files', (t) => {
  t.for(['LICENSE', 'README.md'])('$0', (file) => {
    assert.ok(existsSync(file));
  });
});
// ▶ has the files
//   ✔ 'LICENSE'
//   ✔ 'README.md'
```

<!--- @@inject-end: examples/subtests.test.ts --->

- The test waits for its subtests, so they don't need an `await`.
- To run code after the subtests, pass an `async` function and await the call, as in
  `await t.for(files)('$0', async (file) => { ... })`.
- The functions above, such as `testFor`, register subtests too when they're called inside this `test`. Don't call them
  inside a `test` from `node:test`. It can end before its subtests run.
- To nest tests, use `t.test` or this `test`, not the one from `node:test`.

Everything else, such as hooks and mocks, still comes from `node:test`. Hooks get its context, without `t.each` and
`t.for`.

### Test locations

For every test registered through this package, Node.js reports a line in the package as its location. The stack trace
of a failure still shows your file.

Node.js can't rerun only the failed tests with this package, since it recognizes a test by its location. With
`--test-rerun-failures`, importing the package throws an error.

### Titles

A title can use the row's values:

- A `$column` is replaced by that row's value, formatted with
  [`util.inspect`](https://nodejs.org/api/util.html#utilinspectobject-options). A string is quoted: `'empty'`.
- A path such as `$input.length` or `$a.val` reaches into the value, as in vitest. A missing key gives `undefined`.
- A `$name` that isn't a column is left as it is.

For a list:

- Each property of an object works like a column.
- `$0` is the item itself, such as a string or a class. A path works too, so `$0.name` is the name of a class.
- For an array, `$0` is the first element, `$1` the second, and so on.

For example, show each file name in the title:

<!--- @@inject: examples/item-title.test.ts --->

```ts
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';

import { testFor } from '@streetsidesoftware/test-each';

testFor(['LICENSE', 'README.md'])('has a $0 file', (file) => {
  assert.ok(existsSync(file));
});
// ✔ has a 'LICENSE' file
// ✔ has a 'README.md' file
```

<!--- @@inject-end: examples/item-title.test.ts --->

The `%` codes of vitest, such as `%s`, stay as written.

### Options

To pass `node:test` options, such as `timeout` or `skip`, put them between the title and the function. The test or
suite of every row or item gets the same options.

For example, give each row's test a time limit:

<!--- @@inject: examples/options.test.ts --->

```ts
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

import { testEach } from '@streetsidesoftware/test-each';

testEach`
  key
  ${'name'}
  ${'version'}
`('package.json has $key', { timeout: 1000 }, async ({ key }) => {
  const json = JSON.parse(await readFile('package.json', 'utf8'));
  assert.ok(Object.hasOwn(json, key));
});
// ✔ package.json has 'name'
// ✔ package.json has 'version'
```

<!--- @@inject-end: examples/options.test.ts --->

To skip or mark a single row or item of `testEach` or `testFor`, call the [test context](#test-context) instead, such
as `t.skip()`.

### Errors

A malformed table throws when it's tagged, before any test is registered:

- The first line is empty, has an empty column name (`a || b`), or names a column twice.
- The values don't fill the last row.
- Values in a row aren't separated by `|`, or a row has anything after its last value.

## Requirements

<!--- @@inject: ../../static/requirements.md#values-file=:package.json --->

Requires Node.js >=22.18.0. ESM only.

<!--- @@inject-end: ../../static/requirements.md#values-file=:package.json --->

For rare problems, see the
[known limitations](https://github.com/streetsidesoftware/toolbox/blob/main/packages/test-each/docs/known-limitations.md).

## License

MIT

## Support Future Development

<!--- @@inject: ../../static/sponsor.md --->

If our tools save you time, please consider supporting their development.

Please show your support through one of the following sites:

<p align="left">
  <a href="https://github.com/sponsors/streetsidesoftware" title="GitHub Sponsor"><picture><source media="(prefers-color-scheme: dark)" srcset="https://streetsidesoftware.com/img/sponsor/github-sponsor-dark.png" /><img alt="GitHub Sponsor" src="https://streetsidesoftware.com/img/sponsor/github-sponsor.png" width="180" /></picture></a> &nbsp; <a href="https://thanks.dev/u/gh/streetsidesoftware" title="thanks.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="https://streetsidesoftware.com/img/sponsor/thanks-dev-dark.png" /><img alt="thanks.dev" src="https://streetsidesoftware.com/img/sponsor/thanks-dev.png" width="180" /></picture></a> &nbsp; <a href="https://opencollective.com/cspell" title="Open Collective"><picture><source media="(prefers-color-scheme: dark)" srcset="https://streetsidesoftware.com/img/sponsor/open-collective-dark.png" /><img alt="Open Collective" src="https://streetsidesoftware.com/img/sponsor/open-collective.png" width="180" /></picture></a> &nbsp; <a href="https://streetsidesoftware.com/sponsor/" title="Street Side Software"><picture><source media="(prefers-color-scheme: dark)" srcset="https://streetsidesoftware.com/img/sponsor/cspell-dark.png" /><img alt="CSpell" src="https://streetsidesoftware.com/img/sponsor/cspell.png" width="180" /></picture></a>
</p>

<!--- @@inject-end: ../../static/sponsor.md --->

<!--- @@inject: ../../static/footer.md --->

<br/>

---

<p align="center">Brought to you by <a href="https://streetsidesoftware.com" title="Street Side Software"><img width="16" alt="Street Side Software Logo" src="https://i.imgur.com/CyduuVY.png" /> Street Side Software</a></p>

<!--- @@inject-end: ../../static/footer.md --->
