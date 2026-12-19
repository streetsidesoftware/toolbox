import { readFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';

import textmate from 'vscode-textmate';

import { createGrammar, grammarToCaret } from '../index.ts';

const usage = `Usage: tmlanguage-to-caret [options] <grammar file> <source file>...

Shows the scopes a tmLanguage grammar gives each source file, as a caret file on the standard output.

Arguments:
  grammar file     the grammar, such as example.tmLanguage.json; any other extension is read as XML
  source file      the file to show; each one becomes a segment with its path above it

Options:
  --all-lines      show the lines without scopes too
  --line-numbers   show the line numbers of the source
  -h, --help       show this help message
`;

/** Where the command writes to. */
export interface RunContext {
  /** Write text to the standard output. */
  write: (text: string) => void;
  /** Write a line about something that went wrong. */
  error: (line: string) => void;
}

/**
 * Run the command with its arguments, and return its exit code.
 *
 * The exit code is 0 when nothing went wrong, and 1 when an argument is wrong or a file can't be read.
 *
 * @param args - the command's arguments, without `node` and the script, as in `process.argv.slice(2)`.
 * @param context - where the output goes. By default, it goes to the console.
 */
export async function run(args: string[], context: RunContext = consoleContext()): Promise<number> {
  try {
    const { values, positionals } = parseArgs({
      args,
      allowPositionals: true,
      options: {
        'all-lines': { type: 'boolean' },
        'line-numbers': { type: 'boolean' },
        help: { type: 'boolean', short: 'h' },
      },
    });
    if (values.help) {
      context.write(usage);
      return 0;
    }

    const [grammarFile, ...sourceFiles] = positionals;
    if (!grammarFile || !sourceFiles.length) {
      context.error('Name a grammar file and at least one source file. See --help.');
      return 1;
    }

    const rawGrammar = textmate.parseRawGrammar(await readText(grammarFile), grammarFile);
    const grammar = await createGrammar(rawGrammar);
    for (const [index, sourceFile] of sourceFiles.entries()) {
      const segment = grammarToCaret(grammar, await readText(sourceFile), {
        header: sourceFile,
        collapse: !values['all-lines'],
        showLineNumbers: values['line-numbers'],
      });
      context.write(index ? `\n${segment}` : segment);
    }
    return 0;
  } catch (caught) {
    context.error(caught instanceof Error ? caught.message : String(caught));
    return 1;
  }
}

/** Read a UTF-8 file, without its byte order mark. */
async function readText(file: string): Promise<string> {
  return new TextDecoder().decode(await readFile(file));
}

function consoleContext(): RunContext {
  return {
    write: (text) => process.stdout.write(text),
    error: (line) => console.error(line),
  };
}
