import { detectMarkdownStyle, paragraphContent, parseNodes, substituteNodes, textNodes } from '../core/index.ts';
import { assertCondition, MarkdownElement } from '../element/index.ts';
import type { MDDocument, MDFragment, MDInlineFragment } from '../types.ts';
import { fragmentOf } from './fragment.ts';
import { documentOf } from './parse.ts';
import { placeholderReplacements, resolverOf } from './replacements.ts';
import type { TemplateReplacements, TemplateResolver } from './replacements.ts';

/**
 * Create Markdown from a template by replacing its `{​@ name @​}` placeholders.
 *
 * Replacements can be strings or other {@link MDElement}s.
 *
 * Unresolved placeholders are not replaced.
 *
 * ## Notes on string replacements
 *
 * - Strings are treated like plain text, not Markdown.
 * - To use strings with markdown, parse them first.
 * - A newline in a string becomes a hard line break.
 *
 * @example
 * md.template('Install {@pkg.name@}:\n\n{@steps@}', { pkg: { name: 'cspell' }, steps: md.list(['Run npm', 'Add a config']) });
 * // Install cspell:
 * //
 * // - Run npm
 * // - Add a config
 * @category templates
 */
export function template(
  markdown: string,
  replacements: TemplateReplacements | TemplateResolver,
): MDFragment | MDInlineFragment {
  const nodes = parseNodes(markdown, false);
  // A replacement keeps positions from its own text, so detect the style before any replacement goes in.
  const style = detectMarkdownStyle(nodes, markdown);
  return fragmentOf(substituteNodes(nodes, placeholderReplacements(resolverOf(replacements)), true), style);
}

/**
 * Create paragraphs and other blocks from a template by replacing its `{​@ name @​}` placeholders.
 *
 * - A string shows as text, not as formatting, with each newline as a line break.
 * - A placeholder within a sentence takes text, links, formatting or code.
 * - A placeholder on a line of its own can also take a list, table or other block.
 * - A placeholder inside code or HTML takes only a string or an {@link htmlEntity}. A string goes in as given. In
 *   HTML, an entity such as {@link nbsp} is written as `&nbsp;`. In code, it's written as the character itself, since
 *   code doesn't read entities.
 * - A placeholder in a link or image URL, a title or a reference definition takes only a string, which goes in as given.
 *   Markdown allows no spaces in a URL, so write `{​@name@​}` there, or wrap the URL in `<…>`.
 * - A placeholder without a replacement stays in place, so a later call can substitute it.
 *
 * @param markdown - the template: Markdown with placeholders in it.
 * @param replacements - by placeholder name, or a {@link TemplateResolver}. In an object, a dotted name, such as
 *   `engines.cspell`, reaches into a nested object.
 * @example
 * md.blockTemplate('Hello {@name@}.', { name: 'world' });
 * // Hello world.
 * @category templates
 */
export function blockTemplate(markdown: string, replacements: TemplateReplacements | TemplateResolver): MDFragment {
  const nodes = parseNodes(markdown, false);
  // A replacement keeps positions from its own text, so detect the style before any replacement goes in.
  const style = detectMarkdownStyle(nodes, markdown);
  const substituted = substituteNodes(nodes, placeholderReplacements(resolverOf(replacements)), true);
  return new MarkdownElement('block', 'fragment', 'a Markdown fragment', substituted, style);
}

/**
 * Create a line of Markdown from a template by replacing its `{​@ name @​}` placeholders.
 *
 * The result can go in a heading, a table cell, a link or a sentence.
 *
 * - A string or number shows as text, not as formatting, with each newline as a line break.
 * - A replacement can be text, a link, formatting or code.
 * - A placeholder without a replacement stays in place, so a later call can substitute it.
 *
 * @param markdown - the template: one paragraph of Markdown with placeholders in it.
 * @param replacements - by placeholder name, or a {@link TemplateResolver}. In an object, a dotted name, such as
 *   `engines.cspell`, reaches into a nested object.
 * @example
 * md.inlineTemplate('Version {@version@}', { version: '2.0' });
 * // Version 2.0
 * @category templates
 */
export function inlineTemplate(
  markdown: string,
  replacements: TemplateReplacements | TemplateResolver,
): MDInlineFragment {
  // The whitespace around the text stays, so the fragment joins the pieces next to it as written.
  const start = markdown.trimStart();
  const lead = markdown.slice(0, markdown.length - start.length);
  const body = start.trimEnd();
  const tail = start.slice(body.length);
  const nodes = parseNodes(body, true);
  assertCondition(paragraphContent(nodes), 'inline template text must be one paragraph');
  const substituted = substituteNodes(nodes, placeholderReplacements(resolverOf(replacements)), false);
  const children = paragraphContent(substituted) ?? [];
  return new MarkdownElement('inline', 'inlineFragment', 'an inline Markdown fragment', [
    ...textNodes(lead),
    ...children,
    ...textNodes(tail),
  ]);
}

/**
 * Create a whole Markdown file from a template by replacing its `{​@ name @​}` placeholders.
 *
 * Placeholders in the frontmatter work too, and a replacement there goes in as given.
 *
 * - A string shows as text, not as formatting, with each newline as a line break.
 * - A placeholder within a sentence takes text, links, formatting or code.
 * - A placeholder on a line of its own can also take a list, table or other block.
 * - A placeholder inside code or HTML takes only a string or an {@link htmlEntity}. A string goes in as given. In
 *   HTML, an entity such as {@link nbsp} is written as `&nbsp;`. In code, it's written as the character itself, since
 *   code doesn't read entities.
 * - A placeholder in a link or image URL, a title or a reference definition takes only a string, which goes in as given.
 *   Markdown allows no spaces in a URL, so write `{​@name@​}` there, or wrap the URL in `<…>`.
 * - A placeholder without a replacement stays in place, so a later call can substitute it.
 *
 * @param markdown - the template: the text of a whole Markdown file, which can start with frontmatter.
 * @param replacements - by placeholder name, or a {@link TemplateResolver}. In an object, a dotted name, such as
 *   `engines.cspell`, reaches into a nested object.
 * @example
 * md.templateDocument('# {@title@}\n\nBody.', { title: 'Dictionaries' });
 * // # Dictionaries
 * //
 * // Body.
 * @category templates
 */
export function templateDocument(markdown: string, replacements: TemplateReplacements | TemplateResolver): MDDocument {
  return documentOf(markdown, resolverOf(replacements));
}
