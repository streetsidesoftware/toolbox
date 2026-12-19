import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

import oniguruma from 'vscode-oniguruma';
import type { IGrammar, IOnigLib, IRawGrammar } from 'vscode-textmate';
import textmate from 'vscode-textmate';

/** The parsed content of a tmLanguage file, such as an imported `.tmLanguage.json`. */
export interface TmLanguage {
  /** The scope of the whole text, such as `source.js`. */
  readonly scopeName: string;
  /** The rules to match at the top level of the text. */
  readonly patterns: readonly object[];
  /** Rules that other rules include by name. */
  readonly repository?: object | undefined;
  /** Rules to add in the scopes that match a selector. */
  readonly injections?: object | undefined;
  /** The scopes of other grammars to add this one to. It has no effect here. */
  readonly injectionSelector?: string | undefined;
  /** The name of the language. */
  readonly name?: string | undefined;
  /** The file extensions of the language, without the dot. */
  readonly fileTypes?: readonly string[] | undefined;
  /** A regular expression for the first line of a file in the language. */
  readonly firstLineMatch?: string | undefined;
}

let regExpEngine: Promise<IOnigLib> | undefined;

/**
 * Prepare a tmLanguage grammar, to use it for many source texts.
 *
 * A rule that includes another grammar, such as `source.css`, matches nothing.
 *
 * @example
 * const grammar = await createGrammar({
 *   scopeName: 'source.example',
 *   patterns: [{ name: 'constant.numeric', match: '\\d+' }],
 * });
 * grammarToCaret(grammar, 'total = 12');
 * // > total = 12
 * // #         ^^ constant.numeric
 */
export async function createGrammar(tmLanguage: TmLanguage): Promise<IGrammar> {
  assert(typeof tmLanguage.scopeName === 'string', 'The scopeName of a tmLanguage grammar must be a string.');
  regExpEngine ??= loadRegExpEngine();
  const registry = new textmate.Registry({ onigLib: regExpEngine, loadGrammar: async () => null });
  // The raw type also requires rules that vscode-textmate adds to the repository itself.
  return registry.addGrammar(tmLanguage as unknown as IRawGrammar);
}

async function loadRegExpEngine(): Promise<IOnigLib> {
  await oniguruma.loadWASM(await readFile(fileURLToPath(import.meta.resolve('vscode-oniguruma/release/onig.wasm'))));
  return oniguruma;
}

// cspell:ignore onig
