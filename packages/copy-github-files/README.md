# @streetsidesoftware/copy-github-files

Copy files from a GitHub repository into your own, such as a shared `sponsor.md` that several repositories include.

## Install

```sh
npm install --save-dev @streetsidesoftware/copy-github-files
```

## Usage

Name the repository and the files to copy:

```sh
copy-github-files streetsidesoftware/.github static/sponsor.md static/footer.md
```

Each file keeps its path from the root of the repository, so `static/sponsor.md` is written to `static/sponsor.md` in
the current folder. The command says where it copies from, then lists each file it copied:

```text
Copying from the default branch
Copied static/sponsor.md
Copied static/footer.md
```

Run it again to bring the copies up to date. Every file is written each time, and git shows which ones changed. With
`--silent`, the command shows only failures.

To run it from a script in `package.json`:

```json
{
  "scripts": {
    "copy:static": "copy-github-files streetsidesoftware/.github static/sponsor.md static/footer.md"
  }
}
```

### Latest release

The files come from the repository's latest release. If it has none, they come from its default branch, such as `main`.
The command's first line says which one it was:

```text
Copying from v1.0.0, the latest release
```

The latest release is the one GitHub marks as "Latest". A draft or a prerelease never is.

To choose where the files come from, use one of these options:

| To copy from                                            | Use                |
| ------------------------------------------------------- | ------------------ |
| The latest release, and fail when there is none         | `--latest`         |
| The default branch, even when there is a latest release | `--default-branch` |
| A branch, tag or commit                                 | `--ref v1.0.0`     |

### Patterns

To copy files without naming each one, use a pattern:

```sh
copy-github-files streetsidesoftware/.github 'static/*.md'
```

| To copy                                        | Use                      |
| ---------------------------------------------- | ------------------------ |
| The Markdown files in a folder                 | `'static/*.md'`          |
| The Markdown files in the root folder          | `'*.md'`                 |
| Every file in a folder, but not its subfolders | `'images/*'`             |
| The PNG and SVG files in a folder              | `'images/*.{png,svg}'`   |
| The README of each package                     | `'packages/*/README.md'` |

Quote a pattern, so the shell doesn't expand it against your own files.

A pattern doesn't support `**`. To copy dotfiles, write the dot, as in `'images/.*'`.

Any path with `*`, `?`, `[` or `{` in it is a pattern, with the syntax of Node's
[`path.matchesGlob`](https://nodejs.org/api/path.html#pathmatchesglobpath-pattern).

If a pattern matches no file, the command says so after copying, as `No file matches <pattern>`, and exits with code 1.

### Excluding files

To skip some of the files a pattern matches, use `--exclude`:

```sh
copy-github-files streetsidesoftware/.github 'static/*.md' --exclude footer.md
```

| To skip                        | Use                                       |
| ------------------------------ | ----------------------------------------- |
| A file, in any folder          | `--exclude footer.md`                     |
| One file                       | `--exclude static/footer.md`              |
| All SVG files                  | `--exclude '*.svg'`                       |
| A folder and everything in it  | `--exclude drafts/`                       |
| All SVG files below one folder | `--exclude 'static/**/*.svg'`             |
| All SVG files except the logo  | `--exclude '*.svg' --exclude '!logo.svg'` |

Repeat `--exclude` to skip more. To keep a file that another glob skips, start a glob with `!`. It can't keep a
file in a folder that is skipped.

A path given in full is always copied, even when an exclude matches it.

### Options

| Option                | What it does                                                                      |
| --------------------- | --------------------------------------------------------------------------------- |
| `--output <dir>`      | Write the files below `<dir>` instead of the current folder, keeping their paths. |
| `--latest`            | Copy from the latest release, and fail when there is none.                        |
| `--default-branch`    | Copy from the default branch, even when there is a latest release.                |
| `--ref <ref>`         | Copy from a branch, tag or commit.                                                |
| `--exclude <glob>`    | Skip the files a pattern matches that `<glob>` matches. Repeat it for more globs. |
| `--concurrency <n>`   | Download up to `<n>` files at once. Default: 8.                                   |
| `--user-agent <name>` | Send `<name>` as the user agent of each request. Default: `copy-github-files`.    |
| `--fail-fast`         | Stop at the first file that fails.                                                |
| `--silent`            | Show only failures.                                                               |
| `--help`              | Show the usage.                                                                   |

With `--output docs`, `static/sponsor.md` is written to `docs/static/sponsor.md`.

To name your own tool in the requests to GitHub, use `--user-agent`:

```sh
copy-github-files streetsidesoftware/.github static/sponsor.md --user-agent my-tool
```

### Authentication

A public repository needs no token. When `GITHUB_TOKEN` is set, it authenticates the requests:

- It raises GitHub's limit of 60 unauthenticated requests an hour. Each file is one request, and so are each folder the patterns look in and the search for the latest release.
- It gives access to a private repository, when the token can read that repository.

In a GitHub workflow, pass the workflow's token to copy from a public repository:

```yaml
- run: npm run copy:static
  env:
    GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

The workflow's token can read only the repository the workflow runs in. To copy from another private repository, use
a token with read access to it, such as a fine-grained personal access token or a GitHub App token.

### When a file can't be copied

Each file is copied on its own. If one fails, such as a path that doesn't exist in that release or on that branch, the
others are still copied. The command says which file failed and why, and exits with code 1. With `--fail-fast`, it
stops at the first file that fails.

A pattern is different: if a folder it looks in can't be listed, such as one that doesn't exist, the command shows
the error, copies nothing, and exits with code 1.

GitHub lists at most 1,000 entries of a folder, so a pattern doesn't see the rest of a larger folder.

## Library

The same copy is available from code:

<!--- @@inject: examples/copy-files.ts --->

```ts
import { copyGitHubFiles } from '@streetsidesoftware/copy-github-files';

const source = { repo: 'streetsidesoftware/.github' };
const sourceFilePaths = ['static/sponsor.md', 'static/footer.md'];
const targetFolder = '.';
const results = copyGitHubFiles(
  source,
  sourceFilePaths,
  targetFolder,
);
for await (const result of results) {
  if ('error' in result) {
    console.error(
      `Failed to copy ${result.path}: ${result.error.message}`,
    );
  } else {
    console.log(`Copied ${result.file}`);
  }
}
```

<!--- @@inject-end: examples/copy-files.ts --->

It downloads up to 8 files at once, and gives each file's result as soon as that file is written or fails, so results
can come in any order. A failed file doesn't stop the others.

To stop early, break out of the loop, or pass a signal and abort it. Downloads still running are stopped, and only the
files already given as results are written. An aborted signal ends the loop by throwing its reason, such as the
`TimeoutError` of `AbortSignal.timeout()`:

<!--- @@inject: examples/copy-with-timeout.ts --->

```ts
import { copyGitHubFiles } from '@streetsidesoftware/copy-github-files';

const source = { repo: 'streetsidesoftware/.github' };
const sourceFilePaths = ['static/sponsor.md', 'static/footer.md'];
const options = { signal: AbortSignal.timeout(30_000) };
const targetFolder = '.';
const results = copyGitHubFiles(
  source,
  sourceFilePaths,
  targetFolder,
  options,
);
for await (const result of results) console.log(result);
```

<!--- @@inject-end: examples/copy-with-timeout.ts --->

To change how many files download at once, pass `concurrency`:

<!--- @@inject: examples/copy-two-at-once.ts --->

```ts
import { copyGitHubFiles } from '@streetsidesoftware/copy-github-files';

const source = { repo: 'streetsidesoftware/.github' };
const sourceFilePaths = ['static/sponsor.md', 'static/footer.md'];
const options = { concurrency: 2 };
const targetFolder = '.';
const results = copyGitHubFiles(
  source,
  sourceFilePaths,
  targetFolder,
  options,
);
for await (const result of results) console.log(result);
```

<!--- @@inject-end: examples/copy-two-at-once.ts --->

The source also takes:

- `ref`: the branch, tag or commit to read from. Without it, the files come from the default branch.
- `token`: a token for GitHub's API. A private repository needs it.
- `userAgent`: the user agent to send with each request. Without it, requests send `copy-github-files`, which the
  package exports as `defaultUserAgent`.

To copy from the latest release, use `copyLatestGitHubFiles`:

<!--- @@inject: examples/copy-latest.ts --->

```ts
import { copyLatestGitHubFiles } from '@streetsidesoftware/copy-github-files';

const source = { repo: 'streetsidesoftware/cspell' };
const sourceFilePaths = ['cspell.schema.json'];
const targetFolder = '.';
const results = copyLatestGitHubFiles(
  source,
  sourceFilePaths,
  targetFolder,
);
for await (const result of results) {
  if ('error' in result) {
    console.error(
      `Failed to copy ${result.path}: ${result.error.message}`,
    );
  } else {
    console.log(`Copied ${result.file}`);
  }
}
```

<!--- @@inject-end: examples/copy-latest.ts --->

It takes the same options as `copyGitHubFiles`. When there is no latest release, the loop throws an error.

To copy the files that patterns match, find them with `findGitHubFiles` first, and pass the files it finds to
`copyGitHubFiles`:

<!--- @@inject: examples/copy-matches.ts --->

```ts
import {
  copyGitHubFiles,
  findGitHubFiles,
} from '@streetsidesoftware/copy-github-files';

const source = { repo: 'streetsidesoftware/.github' };
const patterns = ['static/*.md'];
const options = { exclude: ['footer.md'] };
const found = await findGitHubFiles(source, patterns, options);
for (const pattern of found.unmatched) {
  console.error(`No file matches ${pattern}`);
}

const targetFolder = '.';
const results = copyGitHubFiles(source, found.files, targetFolder);
for await (const result of results) {
  if ('error' in result) {
    console.error(
      `Failed to copy ${result.path}: ${result.error.message}`,
    );
  } else {
    console.log(`Copied ${result.file}`);
  }
}
```

<!--- @@inject-end: examples/copy-matches.ts --->

It keeps each path given in full as it is. It lists a file found twice once, and gives in `unmatched` each pattern
that matched no file. If a folder a pattern looks in can't be listed, it rejects with that folder's error.

To match patterns in the latest release, find its tag first with `fetchLatestGitHubReleaseTag`, and use it as the `ref`
for both calls:

<!--- @@inject: examples/copy-latest-matches.ts --->

```ts
import {
  copyGitHubFiles,
  fetchLatestGitHubReleaseTag,
  findGitHubFiles,
} from '@streetsidesoftware/copy-github-files';

const repo = 'streetsidesoftware/cspell';
const ref = await fetchLatestGitHubReleaseTag({ repo });
console.log(`Copying from ${ref ?? 'the default branch'}`);

const source = { repo, ref };
const found = await findGitHubFiles(source, ['*.schema.json']);
const targetFolder = '.';
const results = copyGitHubFiles(source, found.files, targetFolder);
for await (const result of results) {
  if ('error' in result) {
    console.error(
      `Failed to copy ${result.path}: ${result.error.message}`,
    );
  } else {
    console.log(`Copied ${result.file}`);
  }
}
```

<!--- @@inject-end: examples/copy-latest-matches.ts --->

The tag is `undefined` when there is no latest release, and the files then come from the default branch.

To read one file without writing it, use `fetchGitHubFile`:

<!--- @@inject: examples/read-file.ts --->

```ts
import { fetchGitHubFile } from '@streetsidesoftware/copy-github-files';

const source = { repo: 'streetsidesoftware/.github' };
const content = await fetchGitHubFile(source, 'static/sponsor.md');
console.log(new TextDecoder().decode(content));
```

<!--- @@inject-end: examples/read-file.ts --->

To see what's at a path, a file or a folder, use `fetchGitHubPath`:

<!--- @@inject: examples/read-path.ts --->

```ts
import { fetchGitHubPath } from '@streetsidesoftware/copy-github-files';

const source = { repo: 'streetsidesoftware/.github' };
const found = await fetchGitHubPath(source, 'static');
if (found.type === 'dir') {
  for (const entry of found.entries) {
    console.log(`${entry.type} ${entry.path}`);
  }
} else {
  console.log(`A file of ${found.content.length} bytes.`);
}
```

<!--- @@inject-end: examples/read-path.ts --->

To list the root of the repository, pass an empty path.

An error from GitHub is a `GitHubError`. Its `repo`, `ref` and `path` are what was asked for, and its `status` says what
went wrong, such as 404 when the repository, release, ref or path wasn't found. Asked for a file, `fetchGitHubFile` also
gives 404 for a folder, since no file is there. A failed result from `copyGitHubFiles` carries the same error:

<!--- @@inject: examples/missing-file.ts --->

```ts
import {
  copyGitHubFiles,
  GitHubError,
} from '@streetsidesoftware/copy-github-files';

const source = { repo: 'streetsidesoftware/.github' };
const sourceFilePaths = ['static/sponsor.md', 'static/missing.md'];
const targetFolder = '.';
const results = copyGitHubFiles(
  source,
  sourceFilePaths,
  targetFolder,
);
for await (const result of results) {
  if ('error' in result) {
    const { path, error } = result;
    if (error instanceof GitHubError && error.status === 404) {
      console.warn(`No file at ${path}.`);
    } else {
      console.error(`Failed to copy ${path}: ${error.message}`);
    }
  }
}
```

<!--- @@inject-end: examples/missing-file.ts --->

## Requirements

<!--- @@inject: ../../static/requirements.md#values-file=:package.json --->

Requires Node.js >=22.18.0. ESM only.

<!--- @@inject-end: ../../static/requirements.md#values-file=:package.json --->

## License

<!--- @@inject: ../../static/licenseTpl.md#values-file=:package.json --->

MIT

<!--- @@inject-end: ../../static/licenseTpl.md#values-file=:package.json --->

## Support Future Development

<!--- @@inject: ../../static/sponsor.md --->

If our tools save you time, please consider supporting their development.

Please show your support through one of the following sites:

<p align="left">
  <a href="https://github.com/sponsors/streetsidesoftware" title="GitHub Sponsor"><picture><source media="(prefers-color-scheme: dark)" srcset="https://streetsidesoftware.com/img/sponsor/github-sponsor-dark.png" /><img alt="GitHub Sponsor" src="https://streetsidesoftware.com/img/sponsor/github-sponsor.png" width="180" /></picture></a> &nbsp; <a href="https://thanks.dev/u/gh/streetsidesoftware" title="thanks.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="https://streetsidesoftware.com/img/sponsor/thanks-dev-dark.png" /><img alt="thanks.dev" src="https://streetsidesoftware.com/img/sponsor/thanks-dev.png" width="180" /></picture></a> &nbsp; <a href="https://opencollective.com/cspell" title="Open Collective"><picture><source media="(prefers-color-scheme: dark)" srcset="https://streetsidesoftware.com/img/sponsor/open-collective-dark.png" /><img alt="Open Collective" src="https://streetsidesoftware.com/img/sponsor/open-collective.png" width="180" /></picture></a> &nbsp; <a href="https://streetsidesoftware.com/sponsor/" title="Street Side Software"><picture><source media="(prefers-color-scheme: dark)" srcset="https://streetsidesoftware.com/img/sponsor/cspell-dark.png" /><img alt="CSpell" src="https://streetsidesoftware.com/img/sponsor/cspell.png" width="180" /></picture></a>
</p>

<!--- @@inject-end: ../../static/sponsor.md --->

<!--- @@inject: ../../static/footer.md --->

<br/>

---

<p align="center">Brought to you by <a href="https://streetsidesoftware.com" title="Street Side Software"><img width="16" alt="Street Side Software Logo" src="https://i.imgur.com/CyduuVY.png" /> Street Side Software</a></p>

<!--- @@inject-end: ../../static/footer.md --->
