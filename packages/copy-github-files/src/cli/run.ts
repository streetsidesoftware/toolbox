import { copyGitHubFiles, fetchLatestGitHubReleaseTag, findGitHubFiles } from '../index.ts';
import type { CommandLine } from './parse.ts';
import { parseCommandLine, usage } from './parse.ts';

/** What the command reads from its environment and writes to the console. A caller can give any part instead. */
export interface RunContext {
  /**
   * A token for GitHub's API. Needed for a private repository.
   * @default process.env['GITHUB_TOKEN']
   */
  token: string | undefined;
  /**
   * Print a line of output, such as a file that was copied.
   * @default console.log
   */
  log: (line: string) => void;
  /**
   * Print a line about something that went wrong, such as a file that couldn't be copied.
   * @default console.error
   */
  error: (line: string) => void;
}

/**
 * Run the command with its arguments, and return its exit code.
 *
 * The exit code is 0 when nothing went wrong, and 1 when:
 * - an argument is wrong
 * - the latest release couldn't be looked up, or `--latest` found none
 * - a pattern matched no file, or a folder it looks in couldn't be listed
 * - a file couldn't be copied
 *
 * @param args - the command's arguments, without `node` and the script, as in `process.argv.slice(2)`.
 * @param context - the token, and where each line goes. Any part left out comes from the environment and the console,
 *   as when the command runs on its own.
 * @example
 * const lines: string[] = [];
 * const code = await run(['streetsidesoftware/.github', 'static/sponsor.md'], { log: (line) => lines.push(line) });
 * // lines is ['Copying from the default branch', 'Copied static/sponsor.md']
 * // code is 0
 */
export async function run(args: string[], context?: Partial<RunContext>): Promise<number> {
  const { token, log, error } = withDefaults(context);
  const commandLine = parseCommandLine(args);
  if (typeof commandLine === 'string') {
    error(commandLine);
    return 1;
  }
  if (commandLine.help) {
    log(usage);
    return 0;
  }

  const { repo, paths, output, exclude, concurrency, userAgent, failFast, silent } = commandLine;
  if (!repo || !paths.length) {
    error('Name a repository and at least one file to copy: copy-github-files <owner>/<repo> <path>...');
    return 1;
  }

  let failed = false;
  try {
    const { ref, description } = await chooseRef(commandLine, token);
    if (!silent) log(`Copying from ${description}`);
    const source = { repo, ref, token, userAgent };
    const found = await findGitHubFiles(source, paths, { exclude });
    for await (const result of copyGitHubFiles(source, found.files, output, { concurrency })) {
      if ('error' in result) {
        error(`Failed to copy ${result.path}: ${result.error.message}`);
        failed = true;
        if (failFast) break;
      } else if (!silent) {
        log(`Copied ${result.file}`);
      }
    }
    for (const pattern of found.unmatched) {
      error(`No file matches ${pattern}`);
      failed = true;
    }
  } catch (caught) {
    error(caught instanceof Error ? caught.message : String(caught));
    return 1;
  }
  return failed ? 1 : 0;
}

/**
 * Choose the ref to copy from, with a description of it to print. An undefined ref is the default branch.
 * The latest release is looked up once, so every file comes from the same release.
 */
async function chooseRef(
  commandLine: CommandLine,
  token: string | undefined,
): Promise<{ ref: string | undefined; description: string }> {
  const { repo, latest, defaultBranch, ref, userAgent } = commandLine;
  if (ref !== undefined) return { ref, description: ref };
  const tag = defaultBranch ? undefined : await fetchLatestGitHubReleaseTag({ repo, token, userAgent });
  if (tag !== undefined) return { ref: tag, description: `${tag}, the latest release` };
  if (latest) throw new Error(`No latest release was found in ${repo}.`);
  return { ref: undefined, description: 'the default branch' };
}

/** Take each part of the context the caller left out from the environment and the console. */
function withDefaults(context: Partial<RunContext> | undefined): RunContext {
  return {
    token: context?.token ?? (process.env['GITHUB_TOKEN'] || undefined),
    log: context?.log ?? ((line) => console.log(line)),
    error: context?.error ?? ((line) => console.error(line)),
  };
}
