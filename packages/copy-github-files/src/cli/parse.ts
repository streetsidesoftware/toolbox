import { parseArgs } from 'node:util';

import { defaultUserAgent } from '../github/index.ts';

/** The help the command prints for `--help`. */
export const usage: string = `Usage: copy-github-files <owner>/<repo> <path>... [options]

Copy files from a GitHub repository. Each file keeps its path from the root of the repository.

A path can be a simple glob pattern, such as 'static/*.md'.

The files come from the latest release, or from the default branch when there is none. To choose, use one of
--latest, --default-branch and --ref.

Options:
  --output <dir>       The folder to write the files below. Default: the current folder.
  --latest             Copy from the latest release, and fail when there is none.
  --default-branch     Copy from the default branch.
  --ref <ref>          Copy from a branch, tag or commit.
  --exclude <glob>     Skip matching files, such as footer.md or '*.svg'. Can be repeated.
                       Start the glob with ! to keep matching files instead.
  --concurrency <n>    How many files to download at once. Default: 8.
  --user-agent <name>  The user agent to send to GitHub. Default: ${defaultUserAgent}.
  --fail-fast          Stop at the first file that fails. Without it, the other files are still copied.
  --silent             Show only failures.
  --help               Show this help.

When GITHUB_TOKEN is set, it authenticates the requests. A private repository needs it.

Examples:
    copy-github-files streetsidesoftware/.github static/sponsor.md
        Copy one file.

    copy-github-files streetsidesoftware/.github 'static/*.md'
        Copy the Markdown files in a folder.

    copy-github-files streetsidesoftware/.github 'static/*.md' --exclude footer.md
        Copy the Markdown files in a folder, except footer.md.`;

/** The options and paths the command was given. */
export interface CommandLine {
  repo: string;
  paths: string[];
  output: string;
  latest: boolean;
  defaultBranch: boolean;
  ref: string | undefined;
  exclude: string[];
  concurrency: number | undefined;
  userAgent: string | undefined;
  failFast: boolean;
  silent: boolean;
  help: boolean;
}

const options = {
  output: { type: 'string', default: '.' },
  latest: { type: 'boolean', default: false },
  'default-branch': { type: 'boolean', default: false },
  ref: { type: 'string' },
  exclude: { type: 'string', multiple: true },
  concurrency: { type: 'string' },
  'user-agent': { type: 'string' },
  'fail-fast': { type: 'boolean', default: false },
  silent: { type: 'boolean', default: false },
  help: { type: 'boolean', default: false },
} as const;

/** The rule for each string option's value, for its error message. */
const valueRules: Record<string, string> = {
  output: 'must name a folder',
  ref: 'must name a branch, tag or commit',
  exclude: 'must name a file or folder, such as footer.md',
  concurrency: 'must be a whole number of at least 1',
  'user-agent': 'must name a user agent, such as my-tool',
};

/**
 * Parse the arguments, or return the message for the first option that's wrong.
 * Strict mode would throw instead, with an error that names the option only in Node's own message.
 */
export function parseCommandLine(args: string[]): CommandLine | string {
  const { values, positionals, tokens } = parseArgs({
    args,
    options,
    allowPositionals: true,
    strict: false,
    tokens: true,
  });
  for (const token of tokens) {
    if (token.kind !== 'option') continue;
    const optionError = checkOption(token);
    if (optionError) return optionError;
  }
  if ([values.latest, values['default-branch'], values.ref !== undefined].filter(Boolean).length > 1) {
    return 'Only one of --latest, --default-branch and --ref can be given.';
  }
  const [repo = '', ...paths] = positionals;
  // The checks above leave each value with its option's type.
  return {
    repo,
    paths,
    output: values.output as string,
    latest: values.latest as boolean,
    defaultBranch: values['default-branch'] as boolean,
    ref: values.ref as string | undefined,
    exclude: (values.exclude as string[] | undefined) ?? [],
    concurrency: values.concurrency === undefined ? undefined : Number(values.concurrency),
    userAgent: values['user-agent'] as string | undefined,
    failFast: values['fail-fast'] as boolean,
    silent: values.silent as boolean,
    help: values.help as boolean,
  };
}

/** Return the message for the rule an option breaks, or `undefined` when it follows them. */
function checkOption(token: {
  name: string;
  rawName: string;
  value?: string | undefined;
  inlineValue?: boolean | undefined;
}): string | undefined {
  const { name, rawName, value, inlineValue } = token;
  if (!Object.hasOwn(options, name)) {
    return `Unknown option ${rawName}. The options are --output, --latest, --default-branch, --ref, --exclude, --concurrency, --user-agent, --fail-fast, --silent and --help.`;
  }
  if (options[name as keyof typeof options].type === 'boolean') {
    return value === undefined ? undefined : `The ${rawName} option takes no value.`;
  }
  // Without strict mode, parseArgs takes the next argument as the value even when it is another option.
  if (
    !value ||
    (!inlineValue && value.length > 1 && value.startsWith('-')) ||
    (name === 'concurrency' && !/^[1-9]\d*$/.test(value))
  ) {
    return `The ${rawName} option ${valueRules[name]}.`;
  }
  return undefined;
}
