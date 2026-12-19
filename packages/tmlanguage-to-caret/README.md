# @streetsidesoftware/tmlanguage-to-caret

Show the scopes a tmLanguage grammar gives a source text, as a
[caret file](https://github.com/streetsidesoftware/toolbox/blob/main/packages/caret-annotations/docs/format.md). It's a
library and a command. Commit the caret files next to a grammar's samples, and a pull request's diff shows what a change
to the grammar did.

## Install

```sh
npm install --save-dev @streetsidesoftware/tmlanguage-to-caret
```

## Command

Give a grammar file and the source files to show. The grammar is JSON when its name ends with `.json`, and XML
otherwise:

```sh
tmlanguage-to-caret example.tmLanguage.json sample.txt
```

The caret file goes to the standard output. Each source file has its own part, which starts with the file's path and the
scope name of the grammar:

```text
---
source: sample.txt
grammar: source.example
---
> total = 12
#         ^^ constant.numeric
```

A source can also be a pattern. Quote it, so that the shell leaves it to the command:

```sh
tmlanguage-to-caret example.tmLanguage.json 'samples/**/*.txt'
```

### Caret files

Use `--write` to write a caret file next to each source, such as `sample.txt.caret` for `sample.txt`:

```sh
tmlanguage-to-caret example.tmLanguage.json 'samples/**/*.txt' --write
```

Use `--check` to compare the caret files with what the grammar gives now. It names each file that is missing or differs,
and fails if there are any:

```sh
tmlanguage-to-caret example.tmLanguage.json 'samples/**/*.txt' --check
```

Both work well as scripts in a `package.json`:

```json
{
  "scripts": {
    "test": "tmlanguage-to-caret example.tmLanguage.json \"samples/**/*.txt\" --check",
    "test:update": "tmlanguage-to-caret example.tmLanguage.json \"samples/**/*.txt\" --write"
  }
}
```

- Give `--check` the same display options as `--write`.
- Use a pattern that names the extension of the sources, so that it doesn't match the caret files too.
- A caret file gives only the name of its source, not the path, so it's the same wherever the command runs.

### Display options

| Option                | Default                   | Meaning                                                                             |
| --------------------- | ------------------------- | ----------------------------------------------------------------------------------- |
| `--all-lines`         |                           | Show the lines without scopes too.                                                  |
| `--context-lines <n>` | `1`                       | How many lines to show before and after each line with scopes.                      |
| `--line-numbers`      |                           | Show the line numbers of the source.                                                |
| `--repeat-source <n>` | `3`                       | How many marks to show before repeating the source line, or `0` to never repeat it. |
| `--show-mask`         |                           | Mark the text that the grammar gives no scope with a row of `-`.                    |
| `--tab-width <n>`     | `4`                       | The number of columns between tab stops.                                            |
| `--width <columns>`   | The width of the terminal | Wrap lines at this width.                                                           |

Without `--width`, lines only wrap in a terminal. Output to a pipe or a file keeps its long lines, and so do the files
that `--write` creates.

## Library

Use `tmLanguageToCaret` with the parsed content of a grammar file and a source text. It returns the text
and writes no files:

```ts
import { tmLanguageToCaret } from '@streetsidesoftware/tmlanguage-to-caret';

import grammar from './example.tmLanguage.json' with { type: 'json' };

const text = await tmLanguageToCaret(grammar, 'total = 12');
```

The text is:

```text
> total = 12
#         ^^ constant.numeric
```

To test a grammar in a test of your own, compare the text with a stored file, such as with the snapshots of Node's test
runner:

```ts
test('sample.txt', async (t) => {
  const source = await readFile('sample.txt', 'utf8');
  const text = await tmLanguageToCaret(grammar, source, { collapse: false });
  t.assert.fileSnapshot(text, 'sample.txt.caret', { serializers: [String] });
});
```

The last argument takes the
[options of caret-annotations](https://github.com/streetsidesoftware/toolbox/tree/main/packages/caret-annotations#options),
such as `header` to add a comment above the source. Set `collapse` to `false`, as in the test above, to show every
line.

For an XML grammar, parse the file with `parseRawGrammar` from `vscode-textmate` first.

### One grammar for many sources

Use `createGrammar` to prepare a grammar once. Then `grammarToCaret` doesn't need an `await`:

```ts
import {
  createGrammar,
  grammarToCaret,
} from '@streetsidesoftware/tmlanguage-to-caret';

const grammar = await createGrammar(tmLanguage);
const texts = sources.map((source) => grammarToCaret(grammar, source));
```

A grammar loaded with `vscode-textmate` works too.

## Limitations

- A grammar can include another one, such as a Markdown grammar that includes `source.css`. Those parts get no scopes
  from the other grammar.
- The scope of the whole text, such as `source.css`, isn't shown.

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

<p align="center">Brought to you by <a href="https://streetsidesoftware.com" title="Street Side Software"><img width="16" alt="Street Side Software Logo" src="https://i.imgur.com/CyduuVY.png" /> Street Side Software</a></p>

<!--- @@inject-end: ../../static/footer.md --->
