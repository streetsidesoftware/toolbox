# @streetsidesoftware/env-toolkit

Read environment variables without making Deno prompt or throw.

Under Deno, reading `process.env.X` without permission either prompts in a terminal or throws `NotCapable`, and a
`try`/`catch` doesn't stop the prompt. This package asks Deno's permissions API first, so a read never prompts or
throws. Under Node and Bun it reads `process.env` directly.

## Install

```sh
npm install @streetsidesoftware/env-toolkit
```

## Usage

```ts
import { canReadEnv, getEnv } from '@streetsidesoftware/env-toolkit';

const noColor = getEnv('NO_COLOR');

if (noColor === undefined && !canReadEnv('NO_COLOR')) {
  console.warn('Run with --allow-env=NO_COLOR to honor NO_COLOR.');
}
```

### `getEnv(name)`

Returns the value of the variable, or `undefined` when it isn't set or Deno doesn't allow reading it.

### `canReadEnv(name)`

Returns whether this run may read the variable. Use it to tell an unset variable from a refused one.

Under Deno, both functions treat only the `granted` permission state as allowed. A variable whose permission would
prompt counts as refused.

## Requirements

<!-- @@inject: ../../static/requirements.md#values-file=:package.json -->

## License

<!-- @@inject: ../../static/licenseTpl.md#values-file=:package.json -->

## Support Future Development

<!--- @@inject: ../../static/sponsor.md --->

<!--- @@inject: ../../static/footer.md --->
