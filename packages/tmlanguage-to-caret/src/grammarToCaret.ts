import type { Annotation, CaretOptions } from '@streetsidesoftware/caret-annotations';
import { caret } from '@streetsidesoftware/caret-annotations';
import type { IGrammar, StateStack } from 'vscode-textmate';

/**
 * Show the scopes a prepared grammar gives each part of a source text, as a segment of a `.caret` file.
 *
 * The scope of the whole text isn't shown, so text without marks has no scope of its own.
 *
 * By default, lines without marks are omitted, apart from one line of context. To show every line, set `collapse` to
 * `false`.
 *
 * @param grammar - a grammar from {@link createGrammar}, or one loaded with `vscode-textmate`.
 * @param source - the text to show.
 * @param options - how to write the segment, the same as for `caret` in `@streetsidesoftware/caret-annotations`.
 * @example
 * const grammar = await createGrammar({
 *   scopeName: 'source.example',
 *   patterns: [{ name: 'constant.numeric', match: '\\d+' }],
 * });
 * grammarToCaret(grammar, 'total = 12');
 * // > total = 12
 * // #         ^^ constant.numeric
 */
export function grammarToCaret(grammar: IGrammar, source: string, options?: CaretOptions): string {
  return caret(source, scopeAnnotations(grammar, source), options);
}

/** Return an annotation for each token that has a scope of its own. */
function* scopeAnnotations(grammar: IGrammar, source: string): Generator<Annotation> {
  // Not `INITIAL`, which only works with grammars from the same copy of vscode-textmate.
  let ruleStack: StateStack | null = null;
  let lineStart = 0;
  for (const lineWithReturn of source.split('\n')) {
    // A grammar's `$` doesn't match before a carriage return.
    const line = lineWithReturn.endsWith('\r') ? lineWithReturn.slice(0, -1) : lineWithReturn;
    const result = grammar.tokenizeLine(line, ruleStack);
    ruleStack = result.ruleStack;
    for (const { startIndex, endIndex, scopes } of result.tokens) {
      const labels = scopes.slice(1);
      // The last token can include the line break, even on an empty line.
      const end = Math.min(endIndex, line.length);
      if (labels.length && startIndex < end) yield { range: [lineStart + startIndex, lineStart + end], labels };
    }
    lineStart += lineWithReturn.length + 1;
  }
}
