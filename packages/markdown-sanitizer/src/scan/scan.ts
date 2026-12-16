import type { Code, Html, InlineCode, Root } from 'mdast';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import { unified } from 'unified';
import { visit } from 'unist-util-visit';

import type { HiddenKind } from '../types.ts';
import type { CommentSpan } from './comments.ts';
import { findComments } from './comments.ts';
import { findUnusedDefinitions } from './definitions.ts';
import { findInvisibleCharacters, findInvisibleReferences } from './invisible.ts';
import type { Span } from './spans.ts';
import { byStart, joinTouching, merged, shifted } from './spans.ts';

/**
 * Where hidden text sits, which decides how it can be shown:
 * - `inline`: inside a line of text.
 * - `block`: in lines of its own. `anchor` is where its block starts, after any quote or list markers. Text comes
 *   before it on its first line when `anchor` is before `start`.
 * - `html`: inside other HTML, such as between the tags of a `<div>`, where Markdown doesn't work.
 * - `literal`: inside code or raw HTML, where text shows as it is.
 */
type Placement = 'inline' | 'block' | 'html' | 'literal';

/** A piece of hidden text and where it sits. */
export interface Found extends Span {
  kind: HiddenKind;
  placement: Placement;
  anchor: number;
}

/** The parents an HTML node has when it's a block of its own, not part of a line. */
const blockParents = new Set(['root', 'blockquote', 'listItem', 'footnoteDefinition']);

/**
 * Find the hidden text in Markdown, in order and without overlaps: hidden text inside a comment, definition or
 * footnote is part of it.
 *
 * Code shows on the page as it is, so a comment or character reference in code isn't hidden. A tag character or
 * variation selector is hidden even in code, since the page shows nothing for it.
 */
export function scanHidden(markdown: string): Found[] {
  const offset = markdown.startsWith('\uFEFF') ? 1 : 0;
  const tree = unified().use(remarkParse).use(remarkGfm).parse(markdown.slice(offset));
  const { html, inline, code } = collectNodes(tree);

  const comments = findComments(markdown, html, offset).map((span) => placeComment(span, inline, offset));
  const { definitions, footnotes } = findUnusedDefinitions(tree, offset);
  const blocks = merged([...comments, ...asBlocks(definitions, 'definition'), ...asBlocks(footnotes, 'footnote')]);

  const htmlSpans = shifted(html.map(nodeSpan), offset);
  const characters = findInvisibleCharacters(markdown, blocks);
  const references = findInvisibleReferences(markdown, merged([...blocks, ...shifted(code, offset)]), htmlSpans);
  const literal = merged([...shifted(code, offset), ...htmlSpans]);
  const invisible = placeInvisible(joinTouching([...characters, ...references].sort(byStart)), literal);

  return [...blocks, ...invisible].sort(byStart);
}

interface Nodes {
  /** The HTML nodes, in document order. */
  html: Html[];
  /** The HTML nodes that are part of a line. */
  inline: Set<Html>;
  /** Code, where text shows as it is, with offsets in the parsed text. */
  code: Span[];
}

function collectNodes(tree: Root): Nodes {
  const nodes: Nodes = { html: [], inline: new Set(), code: [] };
  visit(tree, (node, _index, parent) => {
    if (node.type === 'html') {
      nodes.html.push(node);
      if (parent && !blockParents.has(parent.type)) nodes.inline.add(node);
    }
    if (node.type === 'code' || node.type === 'inlineCode') nodes.code.push(nodeSpan(node));
  });
  return nodes;
}

/**
 * Tell where a comment sits. A comment inside other HTML that runs past its node's end can't be shown as HTML code,
 * since a blank line would turn the rest into Markdown, so it's shown as a block after the HTML before it.
 */
function placeComment({ start, end, node }: CommentSpan, inline: Set<Html>, offset: number): Found {
  const nodeStart = (node.position?.start.offset ?? 0) + offset;
  const nodeEnd = (node.position?.end.offset ?? 0) + offset;
  const found = { kind: 'comment' as const, start, end, anchor: nodeStart };
  if (inline.has(node)) return { ...found, placement: 'inline' };
  if (start > nodeStart && end <= nodeEnd) return { ...found, placement: 'html' };
  return { ...found, placement: 'block' };
}

/**
 * Tell where each run of invisible characters sits: in code or raw HTML, or in text.
 * @param runs - the runs, sorted and not overlapping.
 * @param literal - the spans of code and raw HTML, sorted and not overlapping.
 */
function placeInvisible(runs: Span[], literal: Span[]): Found[] {
  let index = 0;
  return runs.map(({ start, end }): Found => {
    while (index < literal.length && literal[index].end <= start) index++;
    const inside = index < literal.length && literal[index].start <= start;
    return { kind: 'invisible', start, end, placement: inside ? 'literal' : 'inline', anchor: start };
  });
}

function nodeSpan(node: Html | Code | InlineCode): Span {
  return { start: node.position?.start.offset ?? 0, end: node.position?.end.offset ?? 0 };
}

function asBlocks(spans: Span[], kind: HiddenKind): Found[] {
  return spans.map(({ start, end }) => ({ kind, start, end, placement: 'block', anchor: start }));
}
