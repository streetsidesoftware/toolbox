import type { TestContext } from 'node:test';

/** A request the fake received. */
export interface FakeRequest {
  url: string;
  headers: Record<string, string>;
  signal: AbortSignal | null | undefined;
}

/**
 * Replace the global `fetch` for one test with a fake of GitHub's contents and releases API for `owner/repo`.
 * A path in `files` gives its content, a folder of those paths gives its listing, and any other path gives a 404.
 * The latest release has the tag `latestTag`. Without one, asking for it gives a 404.
 */
export function fakeGitHub(t: TestContext, files: Record<string, string>, latestTag?: string): FakeRequest[] {
  const requests: FakeRequest[] = [];
  t.mock.method(globalThis, 'fetch', async (input: string | URL | Request, init?: RequestInit) => {
    const url = new URL(String(input));
    requests.push({ url: url.href, headers: (init?.headers ?? {}) as Record<string, string>, signal: init?.signal });
    init?.signal?.throwIfAborted();
    if (latestTag && url.pathname.endsWith('/releases/latest')) {
      return new Response(JSON.stringify({ tag_name: latestTag }), { headers: { 'content-type': 'application/json' } });
    }
    const filePath = decodeURIComponent(url.pathname.replace(/^\/repos\/[^/]+\/[^/]+\/contents\//, ''));
    const content = files[filePath];
    if (content !== undefined) {
      return new Response(content, { headers: { 'content-type': 'application/vnd.github.raw+json; charset=utf-8' } });
    }
    const entries = listFolder(files, filePath);
    if (entries.length) {
      return new Response(JSON.stringify(entries), { headers: { 'content-type': 'application/json; charset=utf-8' } });
    }
    // No status text: HTTP/2 responses from GitHub carry none.
    return new Response('{}', { status: 404 });
  });
  return requests;
}

/**
 * The entries directly in a folder, in the form GitHub lists them, or none when no file is below it.
 * An empty folder is the root.
 */
function listFolder(files: Record<string, string>, folder: string) {
  const entries = new Map<string, { type: 'file' | 'dir'; name: string; path: string; download_url: string | null }>();
  const prefix = folder && `${folder}/`;
  for (const filePath of Object.keys(files)) {
    if (!filePath.startsWith(prefix)) continue;
    const [name = '', ...rest] = filePath.slice(prefix.length).split('/');
    const type = rest.length ? 'dir' : 'file';
    const entryPath = `${prefix}${name}`;
    const downloadUrl = type === 'file' ? `https://raw.githubusercontent.com/owner/repo/main/${entryPath}` : null;
    entries.set(name, { type, name, path: entryPath, download_url: downloadUrl });
  }
  return [...entries.values()];
}
