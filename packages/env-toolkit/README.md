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

<!--- @@inject: ../../static/requirements.md#values-file=:package.json --->

Requires Node.js >=22.18.0. ESM only.

<!--- @@inject-end: ../../static/requirements.md#values-file=:package.json --->

## License

<!--- @@inject: ../../static/licenseTpl.md#values-file=:package.json --->

MIT

<!--- @@inject-end: ../../static/licenseTpl.md#values-file=:package.json --->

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

<p align="center">
Brought to you by <a href="https://streetsidesoftware.com" title="Street Side Software">
<img width="16" alt="Street Side Software Logo" src="https://i.imgur.com/CyduuVY.png" /> Street Side Software
</a>
</p>

<!--- @@inject-end: ../../static/footer.md --->
