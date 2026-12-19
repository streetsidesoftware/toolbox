import type { CaretOptions } from '@streetsidesoftware/caret-annotations';

import type { TmLanguage } from './createGrammar.ts';
import { createGrammar } from './createGrammar.ts';
import { grammarToCaret } from './grammarToCaret.ts';

/**
 * Show the scopes a tmLanguage grammar gives each part of a source text, as a segment of a `.caret` file.
 *
 * It's {@link createGrammar} and {@link grammarToCaret} in one call.
 *
 * The scope of the whole text isn't shown, so text without marks has no scope of its own.
 *
 * By default, lines without marks are omitted, apart from one line of context. To show every line, set `collapse` to
 * `false`.
 *
 * @param tmLanguage - the parsed content of the tmLanguage file.
 * @param source - the text to show.
 * @param options - how to write the segment, the same as for `caret` in `@streetsidesoftware/caret-annotations`.
 * @example
 * const tmLanguage = {
 *   scopeName: 'source.example',
 *   patterns: [{ name: 'constant.numeric', match: '\\d+' }],
 * };
 * await tmLanguageToCaret(tmLanguage, 'total = 12');
 * // > total = 12
 * // #         ^^ constant.numeric
 */
export async function tmLanguageToCaret(
  tmLanguage: TmLanguage,
  source: string,
  options?: CaretOptions,
): Promise<string> {
  return grammarToCaret(await createGrammar(tmLanguage), source, options);
}
