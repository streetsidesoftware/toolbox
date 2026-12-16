# Writing comments and JSDoc

How to write comments and JSDoc in this repo, in every package and in `scripts/`:

- [Voice](#voice) covers the voice of every comment.
- [Every comment](#every-comment) covers all comments.
- [Layout](#layout) covers how a doc comment is laid out.
- [Internal functions](#internal-functions) covers functions a package doesn't export.
- [Exported functions and types](#exported-functions-and-types) covers the JSDoc users read on hover.

A package's `CONTRIBUTING.md` may add rules of its own. Read it too before writing a comment in that package.

The text of a package's examples, which make up most of its README, follows these rules too, since the same user reads
it.

Apply these rules to the comments you write or change. Bring existing comments in line in a PR of their own, one package
at a time.

## Voice

The voice is how a comment's summary starts. The details after it are plain statements, such as "A newline in it starts
a new line."

| Comment on                                                             | Voice                                       | Example                                           |
| ---------------------------------------------------------------------- | ------------------------------------------- | ------------------------------------------------- |
| A function or method                                                   | Imperative                                  | "Create bold text."                               |
| A property that holds a function                                       | Imperative                                  | "Return the text for a placeholder."              |
| A function type                                                        | Third person, present tense                 | "Returns the replacement for a placeholder name." |
| Any other class, interface, type or property, a constant or a variable | Noun phrase, or third person, present tense | "The marker around italic text."                  |

A property that holds a function runs when called, like a method, so its comment is imperative.

In the last row, use whichever best describes the intent. A noun phrase suits most comments, and a verb suits booleans.

## Every comment

- A comment clears something up, so the reader never has to decode it. It covers the "what" and, only when it's
  non-obvious, a bit of the "why".
- When you rewrite a comment, start from the code. The old comment may be wrong.
- Write short sentences, one idea each, as many as the comment needs. Don't squeeze several facts into one long line.
  There's no one-line limit.
- A comment covers its own subject. A type's comment doesn't explain how a function creates a value of that type.
  That goes in the function's comment.
- A type's comment says what the type is for, not what it holds. Its members already show that, and they change.
- Don't open with a verb that adds nothing. "Holds the URL." says no more than "The URL.", and "Describes a link." no
  more than "A link."
- Use a list when a comment covers several cases.
- Don't write a paragraph full of code references. Split it into sentences or a list.
- Give a boolean a list when its values do different things, with a line for `undefined` when that behaves differently
  too. A boolean that only turns one effect on or off gets a sentence that says what `true` does.
- Don't restate what a well-named identifier already says.
- Leave out alternatives you rejected.
- Say what the caller should pass. The code may accept more, such as `null` where the comment says `undefined`. Don't
  loosen the comment to match.
- A function's doc comment says what the function does, then what it needs. Give a `@param` for every parameter or for
  none. A list of only some looks like a mistake.
  - When no parameter needs explaining, leave the list out. Lines that only repeat the names are bookkeeping.
  - When only one of several needs explaining, say it in the text.
  - When more do, or when the text would get crowded, give every parameter a `@param`, in order, and keep the obvious
    ones short. Short `@param` lines read better than a description packed with parameters.
- In tests, the test name states the intent. Comment only on setup that isn't obvious.
- Keep a comment line to 140 characters or fewer.

Source code uses [explicit escape sequences](../CONTRIBUTING.md#style). The one exception is a U+200B (zero-width
space) in a comment, to break up text that JSDoc, TypeScript or editors would misread:

- A placeholder such as `{@ name @}`, which TypeScript reads as an inline tag. Put a U+200B between `{` and `@` and
  between `@` and `}`.
- A glob such as `src/**/*.ts`, whose `*/` ends the comment. Put a U+200B between `*` and `/`.

This doc leaves them out, since they can't be seen.

## Layout

A doc comment is the `/** … */` comment on a function, class, type, property or variable. These rules cover all of
them, internal and exported.

- The summary is the first line: one sentence on a line of its own, followed by a blank line, even when only tags such
  as `@param` follow. Where [Voice](#voice) allows a noun phrase, it can be that instead of a sentence. When there's
  nothing to add, the summary is the whole comment.
- Rules, exceptions and edge cases go in the details, after the summary.
- Give each point a paragraph of its own, or use a list when the points are parallel. Two facts about the same function
  are two points.
- Keep sentences together only when they make the same point, such as a rule and its reason, or two sides of one rule.
- Markdown joins consecutive lines into one paragraph, so a new line isn't enough. Put a blank line between points.

Before: three points run together.

```ts
/**
 * Choose the ref to copy from, with a description of it to print. An undefined ref is the default branch.
 * The latest release is looked up once, so every file comes from the same release.
 */
```

After: the summary, then a paragraph for each point. The last one keeps its reason.

```ts
/**
 * Choose the ref to copy from, with a description of it to print.
 *
 * An undefined ref is the default branch.
 *
 * The latest release is looked up once, so every file comes from the same release.
 */
```

## Internal functions

An internal function's comment is for a maintainer. It lets them call or change the function correctly without reading
its body.

The name, the parameter names, the types and the comment work together. The comment carries only what the others can't:

- To call the function: the contract the types don't show, such as what an `undefined` result means.
- To change it: the reason behind anything that looks arbitrary, so nobody "fixes" something deliberate.

Leave out:

- what the code already says
- a step-by-step of how the body works
- history, which belongs in the commit message

A name and its comment don't restate their context: what the file and the code around them already make clear. A
helper in `htmlBlocks.ts` doesn't need "HTML" in its name.

A comment that's hard to write can mean the name is wrong. Fix the name first.

The rules for exported functions don't apply. An internal function needs no `@example`, and internal terms such as
"node" are fine.

To check a comment, cover the body and read only the signature and the comment. Could you call the function correctly?
Would you leave its deliberate parts alone?

When a function changes:

- After a rename, reread its comment.
- When it moves away from its context, such as to another file or away from its only caller, read its name and
  comment as a reader there would. Add what the old context used to supply.

Examples:

The contract in one sentence, including what an `undefined` result means:

```ts
/** Read the frontmatter at the very start of a whole file, or return `undefined` if it has none. */
```

What it does, then why it doesn't escape, so nobody adds escaping:

```ts
/**
 * Render Markdown nodes as text, without a trailing newline.
 *
 * Escaping is left to remark, which knows where each node sits.
 */
```

A contract with several cases, as a list:

```ts
/**
 * Look up a placeholder name.
 *
 * Each top-level key acts as a declaration, and the newest one wins:
 * - Keys are tried from last to first.
 * - A key matches when it equals the name, or a leading part of it whose rest resolves inside its value.
 * - A key that doesn't supply the name doesn't stop the search.
 */
```

## Exported functions and types

The JSDoc of a function or type a package exports, and of a type's methods, is what a user sees on hover. These rules
apply to every package. Where they say "function", they mean a type or method too, except where a rule names them
separately.

### What gets this treatment

- Every function a package exports gets a full comment: summary, details where needed, and an `@example`.
- An exported class, interface or type gets a summary only when it says something its name and members can't: what
  it's for when the name doesn't say, what its values mean, or a rule its users must follow. Never summarize its
  members or name the functions that use it, since both change. An exported method or property always gets a
  summary. Add an `@example` when the summary and details aren't enough.
- A `const` alias gets one line: `/** The same as {@link p}. */`. A renamed re-export, such as markdown-toolkit's
  `parseFragment`, gets none: the hover shows the original's comment.

### Who reads it

The reader is the person importing the package, deciding which function to use and how. They read the hover, which
renders the comment as Markdown.

- Describe what the function gives the reader. Never describe how the package builds it.
- Help the reader choose. When another function fits a case better, point to it: "For a string that's already
  Markdown, use {@link parse}." Never tell the reader not to use a function.
- Use plain words.
- Follow the [style rules](../CONTRIBUTING.md#style) for text users read.

### The summary

The summary tells the reader what the function does. [Voice](#voice) says how it starts, and [Layout](#layout) where it
goes.

- Say what it makes or does, from the reader's side: "Create bold text.", "Start a new line without starting a new
  paragraph."
- Keep advice out of it. "Use it for notes to tools" tells the reader when to call the function, not what it does.

### The details

The paragraphs after the summary answer what a user would ask next: what the function accepts, what it gives back, and
which function to use instead.

- Use a list when there are several parallel rules or cases.
- Say what isn't allowed and, when another function allows it, point to that function: "A cell holds text, links,
  formatting or code, but not lists or paragraphs. For those, use {@link htmlTable}."
- What an argument can hold goes in the details, where the hover gives it room. A short fact about writing one
  argument, such as a range or a naming rule, goes in its `@param` when the comment has them, or else
  in a paragraph of its own.
- Drop a sentence that answers nothing the reader would ask.

### Tags

- `@default` on a line of its own for a field's default: `@default true`. Quote a string: `@default '{@'`.
- No `@throws`. It goes stale fast and misleads. Say what isn't allowed in the details instead.
- Name another exported function with `{@link name}`, so the hover links to it.
- One `@example` per function, two only when a second shows something the first can't. With two, give each a
  `<caption>`, the only text the hover shows outside the code.
- An example shows the call, then its result as `//` comments.
- An example uses only the function it documents, and other functions only when it can't do without them.
- A line starting with three backticks would end the hover's code block, so a fence in the result goes in `//` comments
  too.

### Changing a comment

When behavior changes, or a fact needs adding:

1. Reread the whole comment: the summary, the details, every `@param` and every example. Then reread the code
   behind that behavior.
2. Find where the new fact belongs: the summary, a details paragraph, a list, a `@param` when the comment has them, or an
   example. Rewrite that place so the fact fits, instead of appending it to the nearest sentence.
3. Update every example whose result changed.
4. After renaming a parameter, search the package's README, the other functions' JSDoc and the package's docs for the
   old name.

### Final check

Read each changed comment as the hover a user sees, top to bottom.

- Does every sentence answer something that user would ask?
- Is each sentence in the right place: summary, details, `@param` or example?
- Does anything describe the package's internals where the result is what matters?

### Examples

Before and after, from markdown-toolkit's rewrite in PR [#92](https://github.com/streetsidesoftware/toolbox/pull/92).
The "after" summaries are in the imperative, as this guide asks. PR 92 wrote them in the third person.
They show the general rules. Their `// The page shows` lines follow
[markdown-toolkit's own rule for examples](../packages/markdown-toolkit/CONTRIBUTING.md#writing-jsdoc).

#### Text

Before: describes internals and the source, and leaves the reader wondering what a newline or a placeholder does to
them.

```ts
/**
 * Text, for use inside a line. A `{@ name @}` placeholder in it is kept as written.
 *
 * A newline stays in the text, and displays as a space.
 */
```

After: says what the reader gets, and shows it.

```ts
/**
 * Create text whose Markdown and HTML show on the page as text, not as formatting.
 *
 * A newline in it starts a new line.
 *
 * @example
 * md.text('Use <details> for *long* notes');
 * // The page shows: Use <details> for *long* notes
 */
```

#### Line break

Before: names the Markdown it writes.

```ts
/**
 * A line break in the form that works where it ends up.
 *
 * In a paragraph or list item it's a Markdown hard break, a `\` at the end of the line.
 */
```

After: says what the reader gets and where it works.

```ts
/**
 * Start a new line without starting a new paragraph.
 *
 * It works anywhere a string can go, even in a heading or a table cell.
 *
 * @example
 * md.p('Line one', md.lineBreak(), 'line two');
 * // The page shows "Line one" and "line two" on separate lines.
 */
```

#### Template

Before: escaping, internal terms ("inline values", "blocks", "kind") and an `@throws`.

```ts
/**
 * Substitute values for a Markdown template's `{@ name @}` placeholders.
 * - A string is inserted as text and escaped.
 * - A placeholder inside a line takes only inline values.
 * - A placeholder that is a whole line also takes blocks. Its paragraph splits around them.
 * - A placeholder inside code or HTML takes only a string, text, or a placeholder, inserted as is.
 *
 * The result decides its kind:
 * - A single paragraph is inline, without the whitespace around it.
 * - Anything else is blocks, rendered in the template's own style.
 *
 * A placeholder with no value is kept as written, so it can be substituted later.
 * @throws if a value doesn't fit where its placeholder is.
 */
```

After: one list for the replacement rules, one paragraph for where the result goes, and the nested-name rule in
the `@param` of `replacements`. Only `replacements` needs explaining, but the text is already full, so the parameters get
a `@param` list. The obvious one stays short.

```ts
/**
 * Create Markdown from a template by replacing its `{@ name @}` placeholders.
 *
 * - A string shows as text, not as formatting, with each newline as a line break.
 * - A placeholder within a sentence takes text, links, formatting or code.
 * - A placeholder on a line of its own can also take a list, table or other block.
 * - A placeholder inside code or HTML takes only a string, which goes in as given.
 * - A placeholder without a replacement stays in place, so a later call can substitute it.
 *
 * A result of one paragraph can go anywhere a string can. A longer one goes where paragraphs can.
 *
 * @param markdown - the template: Markdown with placeholders in it.
 * @param replacements - by placeholder name. A dotted name, such as `engines.cspell`, reaches into a nested object.
 * @example
 * md.template('Install {@name@} with npm.', { name: 'cspell' });
 * // Install cspell with npm.
 */
```

#### Don't: append a fact to the nearest sentence

These come from the fixes that followed the rewrite. Each new fact was added to whatever sentence was nearest.

When `substitutePlaceholders` learned to take a string, a fact about that input went into a paragraph about
replacements:

```ts
/**
 * Placeholders without a replacement stay in place, so you can replace them in steps. A string is text, as given
 * to {@link text}, so Markdown in it shows exactly as written.
 */
```

The two sentences have different subjects, and the hover shows them as one paragraph. Next to the list of replacement
rules, the second reads like a rule for string replacements. The fact is about the input, so it gets a paragraph of its
own, away from the replacement rules.

When a newline in a string started to show as a line break, `blockText` got a sentence about its own newlines, added to
the one about Markdown:

```ts
/**
 * The text shows exactly as given, even if it contains Markdown or HTML. Any other newline shows as a space, so text
 * wrapped at a fixed width reads as normal paragraphs.
 */
```

"Any other newline" points back to the summary's blank lines, past a sentence about something else. Newlines are their
own topic, so they get their own paragraph, or a list with the blank-line rule.

The string fix also gave `substitutePlaceholders` a new summary, by adding "text or" to the old one:

```ts
/**
 * Replaces the `{@ name @}` placeholders in text or an element you've already built, such as a parsed file.
 */
```

"You've already built" and "such as a parsed file" now seem to apply to text too. When a summary gains a case, rewrite
the sentence for all its cases.
