import assert from 'node:assert/strict';
import { parseArgs } from 'node:util';

/** The help the command prints for `--help`. */
export const usage = `Usage: tmlanguage-to-caret [options] <grammar file> <source>...

Shows the scopes a tmLanguage grammar gives each source file, as a caret file.

The caret file goes to the standard output, unless --write or --check is given. Each source file has its own part,
which starts with the file's path and the scope name of the grammar.

Arguments:
  grammar file         the grammar, such as example.tmLanguage.json; any other extension is read as XML
  source               a file to show, or a pattern such as 'samples/**/*.txt'; a pattern skips caret files

Caret files:
  --write              write a caret file next to each source, such as sample.txt.caret for sample.txt
  --check              fail when a caret file is missing, or differs from what --write would write;
                       give it the same display options as --write

Display options:
  --all-lines          show the lines without scopes too
  --context-lines <n>  how many lines to show around each line with scopes (default: 1)
  --line-numbers       show the line numbers of the source
  --repeat-source <n>  how many marks to show before repeating the source line (default: 3; 0 never repeats it)
  --show-mask          mark the text that the grammar gives no scope with a row of -
  --tab-width <n>      the number of columns between tab stops (default: 4)
  --width <columns>    wrap lines at this width (default: the width of the terminal; files and pipes don't wrap)

  -h, --help           show this help message
`;

/** The arguments the command was given. */
export interface CommandLine {
  grammarFile: string | undefined;
  /** The paths and patterns of the source files. */
  sources: string[];
  write: boolean;
  check: boolean;
  allLines: boolean;
  contextLines: number | undefined;
  lineNumbers: boolean;
  repeatSource: number;
  showMask: boolean;
  tabWidth: number | undefined;
  width: number | undefined;
  help: boolean;
}

/** Parse the command's arguments. A wrong option throws an error whose message is for the user. */
export function parseCommandLine(args: string[]): CommandLine {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      write: { type: 'boolean', default: false },
      check: { type: 'boolean', default: false },
      'all-lines': { type: 'boolean', default: false },
      'context-lines': { type: 'string' },
      'line-numbers': { type: 'boolean', default: false },
      'repeat-source': { type: 'string' },
      'show-mask': { type: 'boolean', default: false },
      'tab-width': { type: 'string' },
      width: { type: 'string' },
      help: { type: 'boolean', short: 'h', default: false },
    },
  });
  assert(!(values.write && values.check), 'Only one of --write and --check can be given.');

  const [grammarFile, ...sources] = positionals;
  return {
    grammarFile,
    sources,
    write: values.write,
    check: values.check,
    allLines: values['all-lines'],
    contextLines: parseWholeNumber('--context-lines', values['context-lines'], 0),
    lineNumbers: values['line-numbers'],
    repeatSource: parseWholeNumber('--repeat-source', values['repeat-source'], 0) ?? 3,
    showMask: values['show-mask'],
    tabWidth: parseWholeNumber('--tab-width', values['tab-width'], 1),
    width: parseWholeNumber('--width', values.width, 1),
    help: values.help,
  };
}

function parseWholeNumber(option: string, value: string | undefined, minimum: number): number | undefined {
  if (value === undefined) return undefined;
  assert(
    /^\d+$/.test(value) && Number(value) >= minimum,
    `The ${option} option must be a whole number of at least ${minimum}.`,
  );
  return Number(value);
}
