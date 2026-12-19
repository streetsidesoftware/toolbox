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

The caret file goes to the standard output, with the path of each source file above its part:

```text
// sample.txt
> total = 12
#         ^^ constant.numeric
```

| Option           | Meaning                             |
| ---------------- | ----------------------------------- |
| `--all-lines`    | Show every line                     |
| `--line-numbers` | Show the line numbers of the source |

By default, lines without scopes are omitted, apart from one line before and after each line with scopes.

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

To test a grammar, compare the text with a stored file, such as with the snapshots of Node's test runner:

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

<!-- @@inject: ../../static/requirements.md#values-file=:package.json -->

## License

<!-- @@inject: ../../static/licenseTpl.md#values-file=:package.json -->

## Support Future Development

<!--- @@inject: ../../static/sponsor.md --->

<!--- @@inject: ../../static/footer.md --->
