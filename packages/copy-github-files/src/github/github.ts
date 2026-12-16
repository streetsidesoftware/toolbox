import assert from 'node:assert/strict';

/** The user agent that requests send when the source has no `userAgent`. */
export const defaultUserAgent = 'copy-github-files';

/** Where to read files from on GitHub. */
export interface GitHubSource {
  /** The repository, as `owner/repo`, such as `streetsidesoftware/.github`. */
  repo: string;
  /** The branch, tag or commit to read from. Defaults to the repository's default branch. */
  ref?: string | undefined;
  /** A token for GitHub's API. Needed for a private repository, and raises the rate limit. */
  token?: string | undefined;
  /**
   * The user agent to send with each request.
   *
   * It tells GitHub which tool the request comes from.
   * @default 'copy-github-files'
   */
  userAgent?: string | undefined;
}

export interface FetchOptions {
  /** Stops the request when aborted. */
  signal?: AbortSignal | undefined;
}

/** What a path in a repository holds: a file's content, or a folder's entries. */
export type GitHubPath =
  | { type: 'file'; path: string; content: Uint8Array }
  | {
      type: 'dir';
      path: string;
      entries: { type: 'file' | 'dir' | 'symlink' | 'submodule'; name: string; path: string }[];
    };

/** An error from GitHub, with what was asked for and the HTTP status that says what went wrong. */
export class GitHubError extends Error {
  /** An HTTP status code that says what went wrong, such as 404 when the repository, release, ref or path wasn't found. */
  readonly status: number;
  /** The repository that was asked for, as `owner/repo`. */
  readonly repo: string;
  /**
   * The branch, tag or commit that was asked for.
   *
   * It is undefined for the repository's default branch, and when the latest release was asked for.
   */
  readonly ref: string | undefined;
  /**
   * The path that was asked for, such as `static/sponsor.md`.
   *
   * It is empty for the root of the repository, and when the latest release was asked for.
   */
  readonly path: string;

  constructor(message: string, status: number, source: GitHubSource, path: string) {
    super(message);
    this.name = 'GitHubError';
    this.status = status;
    // Not the whole source: it holds the token, and logging an error prints its fields.
    this.repo = source.repo;
    this.ref = source.ref;
    this.path = path;
  }
}

/**
 * Read one file from a GitHub repository.
 *
 * A folder at the path counts as no file there. To read a folder's entries, use {@link fetchGitHubPath}.
 *
 * @param source - the repository to read from, such as `{ repo: 'streetsidesoftware/.github' }`.
 * @param filePath - the file to read, as a path from the root of the repository, such as `static/sponsor.md`.
 * @param options - a signal that can stop the request, such as `{ signal: AbortSignal.timeout(30_000) }`.
 * @example
 * const content = await fetchGitHubFile({ repo: 'streetsidesoftware/.github' }, 'static/sponsor.md');
 * console.log(new TextDecoder().decode(content));
 * // The text of static/sponsor.md
 */
export async function fetchGitHubFile(
  source: GitHubSource,
  filePath: string,
  options?: FetchOptions,
): Promise<Uint8Array> {
  // Refuses an empty path too: it names the root, which is never a file.
  checkRepoPath(filePath);
  const found = await fetchGitHubPath(source, filePath, options);
  // Asked for a file, a folder means no file was found at the path.
  if (found.type !== 'file') {
    throw new GitHubError(`The path ${filePath} names a folder, not a file.`, 404, source, filePath);
  }
  return found.content;
}

/**
 * Read a path from a GitHub repository: a file's content, or a folder's entries.
 *
 * To read a path that must be a file, use {@link fetchGitHubFile}.
 *
 * @param source - the repository to read from, such as `{ repo: 'streetsidesoftware/.github' }`.
 * @param repoPath - the file or folder to read, as a path from the root of the repository, such as `static/sponsor.md`
 *   or `static`. Empty for the root.
 * @param options - a signal that can stop the request, such as `{ signal: AbortSignal.timeout(30_000) }`.
 * @example
 * const found = await fetchGitHubPath({ repo: 'streetsidesoftware/.github' }, 'static');
 * if (found.type === 'dir') console.log(found.entries.map((entry) => entry.path));
 * // The paths of the files and folders in static, such as static/sponsor.md
 */
export async function fetchGitHubPath(
  source: GitHubSource,
  repoPath: string,
  options?: FetchOptions,
): Promise<GitHubPath> {
  checkSource(source);
  if (repoPath) checkRepoPath(repoPath);

  const encodedPath = repoPath.split('/').map(encodeURIComponent).join('/');
  const url = new URL(`https://api.github.com/repos/${source.repo}/contents/${encodedPath}`);
  if (source.ref) url.searchParams.set('ref', source.ref);

  // A file comes back raw. A folder comes back as a JSON list of its entries, whatever is asked for.
  const response = await request(url, 'application/vnd.github.raw+json', source, options);
  if (!response.ok) {
    const ref = source.ref ? ` at ${source.ref}` : '';
    const asked = `${repoPath ? `${repoPath} in` : 'the root of'} ${source.repo}${ref}`;
    throw new GitHubError(refusal(response, source, asked), response.status, source, repoPath);
  }
  if (response.headers.get('content-type')?.startsWith('application/vnd.github.raw')) {
    return { type: 'file', path: repoPath, content: await response.bytes() };
  }
  const listing: unknown = await response.json();
  if (!Array.isArray(listing)) throw new Error('The path names neither a file nor a folder.');
  const entries = (listing as ListedEntry[]).map(({ type, name, path, download_url: downloadUrl }) => {
    // GitHub lists a submodule as a file, with nothing to download.
    const isSubmodule = type === 'file' && downloadUrl === null;
    return { type: isSubmodule ? ('submodule' as const) : type, name, path };
  });
  return { type: 'dir', path: repoPath, entries };
}

/**
 * Find the latest release of a GitHub repository, and return its tag.
 *
 * It is the release GitHub marks as "Latest". A draft or a prerelease never is.
 *
 * Without a latest release, the result is `undefined`. As a `ref`, that means the default branch.
 *
 * To read every file from the same release, ask once and use the tag as the `ref` of each call.
 *
 * @example
 * const tag = await fetchLatestGitHubReleaseTag({ repo: 'streetsidesoftware/cspell' });
 * // The tag of the latest release, such as v10.7.0
 */
export async function fetchLatestGitHubReleaseTag(
  source: Omit<GitHubSource, 'ref'>,
  options?: FetchOptions,
): Promise<string | undefined> {
  checkSource(source);
  const url = new URL(`https://api.github.com/repos/${source.repo}/releases/latest`);
  const response = await request(url, 'application/vnd.github+json', source, options);
  // GitHub gives the same 404 for a repository it can't find. Reading a file from it then fails with its own error.
  if (response.status === 404) return undefined;
  if (!response.ok) {
    const asked = `the latest release of ${source.repo}`;
    throw new GitHubError(refusal(response, source, asked), response.status, source, '');
  }
  const release = (await response.json()) as { tag_name: string };
  return release.tag_name;
}

/** Send a request to GitHub's API, with the token when there is one. A refused request is returned, not thrown. */
function request(url: URL, accept: string, source: GitHubSource, options: FetchOptions | undefined): Promise<Response> {
  const headers: Record<string, string> = {
    Accept: accept,
    'User-Agent': source.userAgent ?? defaultUserAgent,
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (source.token) headers['Authorization'] = `Bearer ${source.token}`;
  return fetch(url, { headers, signal: options?.signal ?? null });
}

/** An entry of a folder, as GitHub lists it. */
interface ListedEntry {
  type: 'file' | 'dir' | 'symlink' | 'submodule';
  name: string;
  path: string;
  download_url: string | null;
}

/**
 * Throw when a part of the source is written wrong, before any request.
 * The check of the repository also keeps a request from reaching another part of GitHub's API.
 */
export function checkSource(source: GitHubSource): void {
  // An owner has no dots, and a repository name is never `.` or `..`.
  const isRepo = /^[\w-]+\/(?!\.\.?$)[\w.-]+$/.test(source.repo);
  assert(isRepo, 'The repository must be written as <owner>/<repo>, such as streetsidesoftware/.github.');
  assert(source.ref !== '', 'The ref must name a branch, tag or commit.');
  assert(source.userAgent !== '', 'The user agent must be a string of at least one character.');
}

/** Throw when a path can't name a file or folder below the root, so a request never reaches outside the repository. */
export function checkRepoPath(repoPath: string): void {
  const isFromRoot = repoPath.split('/').every((segment) => segment !== '' && segment !== '.' && segment !== '..');
  assert(
    isFromRoot,
    'A path must be written from the root of the repository, such as static/sponsor.md, without . or .. segments.',
  );
}

/**
 * Return the message for a refused request: the rate limit when it ran out, or else the status code, since HTTP/2
 * responses carry no status text.
 * The request that uses up the limit is still answered with its own status, so only a 403 or 429 means the limit.
 * In the message, `asked` follows "for", so it's worded as what was asked for, such as `the latest release of <repo>`.
 */
function refusal(response: Response, source: GitHubSource, asked: string): string {
  const limitStatus = response.status === 403 || response.status === 429;
  if (limitStatus && response.headers.get('x-ratelimit-remaining') === '0') {
    return source.token
      ? "GitHub's rate limit was reached."
      : "GitHub's rate limit was reached. A token raises the limit.";
  }
  return `GitHub responded with status ${response.status} for ${asked}`;
}
