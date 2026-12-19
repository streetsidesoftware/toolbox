import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

import textmate from 'vscode-textmate';

import type { CaretOptions, IGrammar } from '../index.ts';
import { createGrammar, grammarToCaret } from '../index.ts';
import { findSourceFiles } from './findSourceFiles.ts';
import type { CommandLine } from './parse.ts';
import { parseCommandLine, usage } from './parse.ts';

/** Where the command writes to. */
interface RunContext {
  /** Write text to the standard output. */
  write: (text: string) => void;
  /** Write a line about something that went wrong. */
  error: (line: string) => void;
  /** The width of the terminal that the standard output goes to, or `undefined` when it goes elsewhere. */
  terminalWidth: number | undefined;
}

interface LoadedGrammar {
  grammar: IGrammar;
  scopeName: string;
}

/** A caret file to write, or to report. */
interface OutdatedCaretFile {
  caretFile: string;
  /** What the file should contain. */
  text: string;
  isMissing: boolean;
}

/**
 * Run the command with its arguments, and return its exit code.
 *
 * The exit code is 0 when nothing went wrong, and 1 when:
 * - an argument is wrong
 * - a file can't be read or written
 * - a pattern matches no file
 * - `--check` finds a caret file that is missing or differs
 *
 * @param args - the command's arguments, without `node` and the script, as in `process.argv.slice(2)`.
 * @param context - where the output goes. By default, it goes to the console.
 */
export async function run(args: string[], context: RunContext = consoleContext()): Promise<number> {
  try {
    const commandLine = parseCommandLine(args);
    if (commandLine.help) {
      context.write(usage);
      return 0;
    }

    const { grammarFile, sources, write, check } = commandLine;
    if (!grammarFile || !sources.length) {
      context.error('Name a grammar file and at least one source file. See --help.');
      return 1;
    }

    const grammar = await loadGrammar(grammarFile);
    const sourceFiles = (await Promise.all(sources.map(findSourceFiles))).flat();
    if (!write && !check) {
      await printSegments(grammar, sourceFiles, commandLine, context);
      return 0;
    }

    const outdatedFiles = await findOutdatedCaretFiles(grammar, sourceFiles, commandLine);
    if (!outdatedFiles.length) {
      context.write('All caret files are up to date.\n');
      return 0;
    }
    if (write) {
      await writeCaretFiles(outdatedFiles, context);
      return 0;
    }
    reportCaretFiles(outdatedFiles, context);
    return 1;
  } catch (caught) {
    context.error(caught instanceof Error ? caught.message : String(caught));
    return 1;
  }
}

async function loadGrammar(grammarFile: string): Promise<LoadedGrammar> {
  const rawGrammar = textmate.parseRawGrammar(await readFile(grammarFile, 'utf8'), grammarFile);
  return { grammar: await createGrammar(rawGrammar), scopeName: rawGrammar.scopeName };
}

async function printSegments(
  grammar: LoadedGrammar,
  sourceFiles: string[],
  commandLine: CommandLine,
  context: RunContext,
): Promise<void> {
  const options = caretOptions(commandLine, context.terminalWidth);
  for (const [index, sourceFile] of sourceFiles.entries()) {
    const segment = await createSegment(grammar, sourceFile, sourceFile, options);
    context.write(index ? `\n${segment}` : segment);
  }
}

/** Find the caret files that are missing, or that differ from what the grammar gives now. */
async function findOutdatedCaretFiles(
  grammar: LoadedGrammar,
  sourceFiles: string[],
  commandLine: CommandLine,
): Promise<OutdatedCaretFile[]> {
  // A caret file never depends on the terminal, so that everyone gets the same one.
  const options = caretOptions(commandLine, undefined);
  const outdatedFiles: OutdatedCaretFile[] = [];
  for (const sourceFile of sourceFiles) {
    const caretFile = `${sourceFile}.caret`;
    // Without the folder, the caret file is the same wherever the command runs.
    const text = await createSegment(grammar, sourceFile, path.basename(sourceFile), options);
    const storedText = await readIfExists(caretFile);
    if (text !== storedText) outdatedFiles.push({ caretFile, text, isMissing: storedText === undefined });
  }
  return outdatedFiles;
}

async function writeCaretFiles(outdatedFiles: OutdatedCaretFile[], context: RunContext): Promise<void> {
  for (const { caretFile, text } of outdatedFiles) {
    await writeFile(caretFile, text);
    context.write(`Wrote ${caretFile}\n`);
  }
}

function reportCaretFiles(outdatedFiles: OutdatedCaretFile[], context: RunContext): void {
  for (const { caretFile, isMissing } of outdatedFiles) {
    context.error(`${isMissing ? 'Missing' : 'Differs'}: ${caretFile}`);
  }
  context.error('To update the caret files, use --write in place of --check.');
}

/** Create the segment of a source file, with `sourceName` as the source in its front matter. */
async function createSegment(
  loadedGrammar: LoadedGrammar,
  sourceFile: string,
  sourceName: string,
  options: CaretOptions,
): Promise<string> {
  const { grammar, scopeName } = loadedGrammar;
  const source = await readFile(sourceFile, 'utf8');
  return grammarToCaret(grammar, source, { ...options, frontMatter: `source: ${sourceName}\ngrammar: ${scopeName}` });
}

function caretOptions(commandLine: CommandLine, defaultWidth: number | undefined): CaretOptions {
  const { allLines, contextLines, lineNumbers, repeatSource, showMask, tabWidth } = commandLine;
  const { width = defaultWidth } = commandLine;
  return {
    collapse: !allLines,
    contextLines,
    showLineNumbers: lineNumbers,
    annotationsPerSourceLine: repeatSource,
    showMask,
    tabWidth,
    useLineWrapping: width !== undefined,
    lineWrappingWidth: width,
    // The default margin would leave a narrow terminal little room for the source.
    labelMarginWidth: width === undefined ? undefined : Math.min(40, Math.floor(width / 3)),
  };
}

async function readIfExists(file: string): Promise<string | undefined> {
  try {
    return await readFile(file, 'utf8');
  } catch (caught) {
    if ((caught as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
    throw caught;
  }
}

function consoleContext(): RunContext {
  return {
    write: (text) => process.stdout.write(text),
    error: (line) => console.error(line),
    // Some terminals report a width of 0 when they don't know it.
    terminalWidth: process.stdout.columns || undefined,
  };
}
