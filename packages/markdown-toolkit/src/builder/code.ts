import { codeNode, inlineCodeNode } from '../core/index.ts';
import { MarkdownElement } from '../element/index.ts';
import type { MDCodeBlock, MDInlineCode } from '../types.ts';

/**
 * Create code within a line of text.
 *
 * Empty code shows as one space of code, so the reader still sees it.
 *
 * @example
 * md.inlineCode('npm install');
 * // `npm install`
 * @category code
 */
export function inlineCode(code: string): MDInlineCode {
  return new MarkdownElement('inline', 'inlineCode', 'inline code', [inlineCodeNode(code)]);
}

/**
 * Create a block of code.
 *
 * @param code - the code itself, without a fence around it.
 * @param lang - the language, such as `ts` or `sh`, so the page can highlight the code.
 * @example
 * md.codeBlock('npm install', 'sh');
 * // ```sh
 * // npm install
 * // ```
 * @category code
 */
export function codeBlock(code: string, lang?: string): MDCodeBlock {
  return new MarkdownElement('block', 'codeBlock', 'a code block', [codeNode(code, lang || null)]);
}
