import type { CaretOptions } from '@streetsidesoftware/caret-annotations';

import type { TmLanguage } from './createGrammar.ts';
import { createGrammar } from './createGrammar.ts';
import { grammarToCaret } from './grammarToCaret.ts';

/**
 * Show the scopes a tmLanguage grammar gives each part of a source text, as a segment of a `.caret` file.
 *
 * It's {@link createGrammar} and {@link grammarToCaret} in one call.
 *
 * @param tmLanguage - the content of the tmLanguage file.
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
