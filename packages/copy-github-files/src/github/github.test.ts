import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { inspect } from 'node:util';

import { testEach } from '@streetsidesoftware/test-each';

import { fakeGitHub } from '../testing/fake-github.ts';
import { fetchGitHubFile, fetchGitHubPath, fetchLatestGitHubReleaseTag, GitHubError } from './github.ts';

describe('fetchGitHubFile', () => {
  test('reads a file from the default branch, without a token', async (t) => {
    const requests = fakeGitHub(t, { 'static/sponsor.md': '# Sponsor\n' });
    const content = await fetchGitHubFile({ repo: 'owner/repo' }, 'static/sponsor.md');

    assert.deepEqual(content, new TextEncoder().encode('# Sponsor\n'));
    assert.equal(requests[0]?.url, 'https://api.github.com/repos/owner/repo/contents/static/sponsor.md');
    assert.equal(requests[0]?.headers['Accept'], 'application/vnd.github.raw+json');
    assert.equal(requests[0]?.headers['Authorization'], undefined);
  });

  test('reads from the ref when one is given', async (t) => {
    const requests = fakeGitHub(t, { 'a.md': '' });
    await fetchGitHubFile({ repo: 'owner/repo', ref: 'v1.0' }, 'a.md');

    assert.equal(requests[0]?.url, 'https://api.github.com/repos/owner/repo/contents/a.md?ref=v1.0');
  });

  test('sends the token as a bearer token', async (t) => {
    const requests = fakeGitHub(t, { 'a.md': '' });
    await fetchGitHubFile({ repo: 'owner/repo', token: 'secret' }, 'a.md');

    assert.equal(requests[0]?.headers['Authorization'], 'Bearer secret');
  });

  testEach`
    userAgent    | expected
    ${undefined} | ${'copy-github-files'}
    ${'my-tool'} | ${'my-tool'}
  `('sends the user agent $expected when given $userAgent', async ({ userAgent, expected }, t) => {
    const requests = fakeGitHub(t, { 'a.md': '' });
    await fetchGitHubFile({ repo: 'owner/repo', userAgent }, 'a.md');

    assert.equal(requests[0]?.headers['User-Agent'], expected);
  });

  test('encodes each segment of the path', async (t) => {
    const requests = fakeGitHub(t, { 'my docs/a#b.md': '' });
    await fetchGitHubFile({ repo: 'owner/repo' }, 'my docs/a#b.md');

    assert.equal(requests[0]?.url, 'https://api.github.com/repos/owner/repo/contents/my%20docs/a%23b.md');
  });

  test('gives the status when GitHub refuses the request', async (t) => {
    fakeGitHub(t, {});

    await assert.rejects(fetchGitHubFile({ repo: 'owner/repo' }, 'a.md'), (error) => {
      assert.ok(error instanceof GitHubError);
      assert.equal(error.status, 404);
      assert.equal(error.path, 'a.md');
      assert.equal(error.name, 'GitHubError');
      assert.equal(error.message, 'GitHub responded with status 404 for a.md in owner/repo');
      return true;
    });
  });

  testEach`
    refusal                                          | status | token        | remaining | message
    ${'the rate limit, without a token'}             | ${403} | ${undefined} | ${'0'}    | ${"GitHub's rate limit was reached. A token raises the limit."}
    ${'the rate limit, with a token'}                | ${403} | ${'secret'}  | ${'0'}    | ${"GitHub's rate limit was reached."}
    ${'the rate limit, as a 429'}                    | ${429} | ${undefined} | ${'0'}    | ${"GitHub's rate limit was reached. A token raises the limit."}
    ${'a 403 with requests left in the limit'}       | ${403} | ${undefined} | ${'12'}   | ${'GitHub responded with status 403 for a.md in owner/repo'}
    ${'a 404 on the request that used up the limit'} | ${404} | ${undefined} | ${'0'}    | ${'GitHub responded with status 404 for a.md in owner/repo'}
  `('says when GitHub refuses a request for $refusal', async ({ status, token, remaining, message }, t) => {
    t.mock.method(
      globalThis,
      'fetch',
      async () => new Response('{}', { status, headers: { 'x-ratelimit-remaining': remaining } }),
    );

    await assert.rejects(fetchGitHubFile({ repo: 'owner/repo', token }, 'a.md'), (error) => {
      assert.ok(error instanceof GitHubError);
      assert.equal(error.status, status);
      assert.equal(error.path, 'a.md');
      assert.equal(error.message, message);
      return true;
    });
  });

  testEach`
    reason                 | files                   | path        | message
    ${'a refused request'} | ${{}}                   | ${'a.md'}   | ${'GitHub responded with status 404 for a.md in owner/repo at v2'}
    ${'a folder'}          | ${{ 'static/a.md': '' }} | ${'static'} | ${'The path static names a folder, not a file.'}
  `('says what was asked for, without the token, in the error for $reason', async ({ files, path, message }, t) => {
    fakeGitHub(t, files);

    await assert.rejects(fetchGitHubFile({ repo: 'owner/repo', ref: 'v2', token: 'secret' }, path), (error) => {
      assert.ok(error instanceof GitHubError);
      assert.deepEqual([error.repo, error.ref, error.path], ['owner/repo', 'v2', path]);
      assert.equal(error.message, message);
      assert.ok(!inspect(error).includes('secret'));
      return true;
    });
  });

  test('finds no file at a folder', async (t) => {
    fakeGitHub(t, { 'static/a.md': '' });

    await assert.rejects(fetchGitHubFile({ repo: 'owner/repo' }, 'static'), (error) => {
      assert.ok(error instanceof GitHubError);
      assert.equal(error.status, 404);
      assert.equal(error.path, 'static');
      assert.equal(error.message, 'The path static names a folder, not a file.');
      return true;
    });
  });

  test('passes the error on when the body fails to arrive', async (t) => {
    t.mock.method(globalThis, 'fetch', async () => {
      const body = new ReadableStream({
        start(controller) {
          controller.error(new Error('connection reset'));
        },
      });
      return new Response(body, { headers: { 'content-type': 'application/vnd.github.raw+json' } });
    });

    await assert.rejects(fetchGitHubFile({ repo: 'owner/repo' }, 'a.md'), { message: 'connection reset' });
  });

  test('passes the signal to the request', async (t) => {
    const requests = fakeGitHub(t, { 'a.md': '' });
    const controller = new AbortController();
    await fetchGitHubFile({ repo: 'owner/repo' }, 'a.md', { signal: controller.signal });

    assert.equal(requests[0]?.signal, controller.signal);
  });

  test('stops when the signal is aborted', async (t) => {
    fakeGitHub(t, { 'a.md': '' });

    await assert.rejects(fetchGitHubFile({ repo: 'owner/repo' }, 'a.md', { signal: AbortSignal.abort() }), {
      name: 'AbortError',
    });
  });

  testEach`
    repo
    ${'owner'}
    ${'owner/repo/extra'}
    ${'https://github.com/owner/repo'}
    ${'../..'}
    ${'owner/..'}
    ${'own.er/repo'}
  `('refuses the repository $repo, without a request', async ({ repo }, t) => {
    const requests = fakeGitHub(t, {});

    await assert.rejects(fetchGitHubFile({ repo }, 'a.md'), {
      message: 'The repository must be written as <owner>/<repo>, such as streetsidesoftware/.github.',
    });
    assert.deepEqual(requests, []);
  });

  test('accepts a repository name with dots', async (t) => {
    const requests = fakeGitHub(t, { 'a.md': '' });
    await fetchGitHubFile({ repo: 'owner/.github' }, 'a.md');

    assert.equal(requests[0]?.url, 'https://api.github.com/repos/owner/.github/contents/a.md');
  });

  test('refuses an empty ref, without a request', async (t) => {
    const requests = fakeGitHub(t, {});

    await assert.rejects(fetchGitHubFile({ repo: 'owner/repo', ref: '' }, 'a.md'), {
      message: 'The ref must name a branch, tag or commit.',
    });
    assert.deepEqual(requests, []);
  });

  test('refuses an empty user agent, without a request', async (t) => {
    const requests = fakeGitHub(t, {});

    await assert.rejects(fetchGitHubFile({ repo: 'owner/repo', userAgent: '' }, 'a.md'), {
      message: 'The user agent must be a string of at least one character.',
    });
    assert.deepEqual(requests, []);
  });

  testEach`
    filePath
    ${'../a.md'}
    ${'/a.md'}
    ${'static/./a.md'}
    ${'static//a.md'}
    ${''}
  `('refuses the path $filePath, without a request', async ({ filePath }, t) => {
    const requests = fakeGitHub(t, {});

    await assert.rejects(fetchGitHubFile({ repo: 'owner/repo' }, filePath), {
      message:
        'A path must be written from the root of the repository, such as static/sponsor.md, without . or .. segments.',
    });
    assert.deepEqual(requests, []);
  });
});

describe('fetchGitHubPath', () => {
  test('gives a file with its content', async (t) => {
    fakeGitHub(t, { 'static/sponsor.md': '# Sponsor\n' });
    const found = await fetchGitHubPath({ repo: 'owner/repo' }, 'static/sponsor.md');

    assert.deepEqual(found, {
      type: 'file',
      path: 'static/sponsor.md',
      content: new TextEncoder().encode('# Sponsor\n'),
    });
  });

  test('sends the user agent', async (t) => {
    const requests = fakeGitHub(t, { 'static/a.md': '' });
    await fetchGitHubPath({ repo: 'owner/repo', userAgent: 'my-tool' }, 'static');

    assert.equal(requests[0]?.headers['User-Agent'], 'my-tool');
  });

  test('gives a folder with its entries', async (t) => {
    fakeGitHub(t, { 'static/sponsor.md': '', 'static/images/logo.svg': '' });
    const found = await fetchGitHubPath({ repo: 'owner/repo' }, 'static');

    assert.deepEqual(found, {
      type: 'dir',
      path: 'static',
      entries: [
        { type: 'file', name: 'sponsor.md', path: 'static/sponsor.md' },
        { type: 'dir', name: 'images', path: 'static/images' },
      ],
    });
  });

  test('gives the root with its entries, for an empty path', async (t) => {
    const requests = fakeGitHub(t, { 'README.md': '', 'static/sponsor.md': '' });
    const found = await fetchGitHubPath({ repo: 'owner/repo' }, '');

    assert.deepEqual(found, {
      type: 'dir',
      path: '',
      entries: [
        { type: 'file', name: 'README.md', path: 'README.md' },
        { type: 'dir', name: 'static', path: 'static' },
      ],
    });
    assert.equal(requests[0]?.url, 'https://api.github.com/repos/owner/repo/contents/');
  });

  test('names the root when GitHub refuses its listing', async (t) => {
    fakeGitHub(t, {});

    await assert.rejects(fetchGitHubPath({ repo: 'owner/repo', ref: 'v2' }, ''), (error) => {
      assert.ok(error instanceof GitHubError);
      assert.equal(error.path, '');
      assert.equal(error.message, 'GitHub responded with status 404 for the root of owner/repo at v2');
      return true;
    });
  });

  testEach`
    repoPath
    ${'../a.md'}
    ${'/'}
    ${'static/'}
    ${'static/..'}
    ${'.'}
  `('refuses the path $repoPath, without a request', async ({ repoPath }, t) => {
    const requests = fakeGitHub(t, {});

    await assert.rejects(fetchGitHubPath({ repo: 'owner/repo' }, repoPath), {
      message:
        'A path must be written from the root of the repository, such as static/sponsor.md, without . or .. segments.',
    });
    assert.deepEqual(requests, []);
  });

  test('tells a submodule from a file', async (t) => {
    t.mock.method(globalThis, 'fetch', async () => {
      const entries = [
        { type: 'file', name: 'a.md', path: 'docs/a.md', download_url: 'https://example.com/a.md' },
        { type: 'file', name: 'tool', path: 'docs/tool', download_url: null },
        { type: 'dir', name: 'img', path: 'docs/img', download_url: null },
      ];
      return new Response(JSON.stringify(entries), { headers: { 'content-type': 'application/json' } });
    });
    const found = await fetchGitHubPath({ repo: 'owner/repo' }, 'docs');

    assert.deepEqual(found.type === 'dir' && found.entries.map((entry) => entry.type), ['file', 'submodule', 'dir']);
  });

  test('gives the status when nothing is at the path', async (t) => {
    fakeGitHub(t, {});

    await assert.rejects(fetchGitHubPath({ repo: 'owner/repo' }, 'missing.md'), (error) => {
      assert.ok(error instanceof GitHubError);
      assert.equal(error.status, 404);
      assert.equal(error.path, 'missing.md');
      assert.equal(error.message, 'GitHub responded with status 404 for missing.md in owner/repo');
      return true;
    });
  });

  test('refuses an answer that is neither a file nor a folder', async (t) => {
    t.mock.method(
      globalThis,
      'fetch',
      async () => new Response('{"type":"submodule"}', { headers: { 'content-type': 'application/json' } }),
    );

    await assert.rejects(fetchGitHubPath({ repo: 'owner/repo' }, 'vendor'), {
      message: 'The path names neither a file nor a folder.',
    });
  });
});

describe('fetchLatestGitHubReleaseTag', () => {
  test('gives the tag of the latest release', async (t) => {
    const requests = fakeGitHub(t, {}, 'v1.0.0');
    const controller = new AbortController();
    const source = { repo: 'owner/repo', token: 'secret', userAgent: 'my-tool' };
    const tag = await fetchLatestGitHubReleaseTag(source, { signal: controller.signal });

    assert.equal(tag, 'v1.0.0');
    assert.deepEqual(
      requests.map((request) => request.url),
      ['https://api.github.com/repos/owner/repo/releases/latest'],
    );
    assert.equal(requests[0]?.headers['Authorization'], 'Bearer secret');
    assert.equal(requests[0]?.headers['User-Agent'], 'my-tool');
    assert.equal(requests[0]?.signal, controller.signal);
  });

  test('gives undefined when there is no latest release', async (t) => {
    fakeGitHub(t, { 'a.md': '' });

    assert.equal(await fetchLatestGitHubReleaseTag({ repo: 'owner/repo' }), undefined);
  });

  testEach`
    refusal              | status | remaining | message
    ${'the rate limit'}  | ${403} | ${'0'}    | ${"GitHub's rate limit was reached. A token raises the limit."}
    ${'a server error'}  | ${500} | ${'12'}   | ${'GitHub responded with status 500 for the latest release of owner/repo'}
  `('rejects when GitHub refuses the request for $refusal', async ({ status, remaining, message }, t) => {
    t.mock.method(
      globalThis,
      'fetch',
      async () => new Response('{}', { status, headers: { 'x-ratelimit-remaining': remaining } }),
    );

    await assert.rejects(fetchLatestGitHubReleaseTag({ repo: 'owner/repo' }), (error) => {
      assert.ok(error instanceof GitHubError);
      assert.deepEqual([error.status, error.repo, error.ref, error.path], [status, 'owner/repo', undefined, '']);
      assert.equal(error.message, message);
      return true;
    });
  });

  test('refuses a wrong repository, without a request', async (t) => {
    const requests = fakeGitHub(t, {}, 'v1.0.0');

    await assert.rejects(fetchLatestGitHubReleaseTag({ repo: 'owner' }), {
      message: 'The repository must be written as <owner>/<repo>, such as streetsidesoftware/.github.',
    });
    assert.deepEqual(requests, []);
  });
});
