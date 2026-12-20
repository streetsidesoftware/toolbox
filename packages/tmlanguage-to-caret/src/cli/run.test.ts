import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { cp, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { text } from 'node:stream/consumers';
import type { TestContext } from 'node:test';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { testFor } from '@streetsidesoftware/test-each';
import { unindent } from '@streetsidesoftware/unindent';

import { run } from './run.ts';

const grammarFile = 'fixtures/example.tmLanguage.json';
const packageFolder = fileURLToPath(new URL('../..', import.meta.url));

describe('run', () => {
  testFor([
    {
      name: 'one file',
      args: [grammarFile, 'fixtures/sample.txt'],
      expected: unindent`\
        ---
        source: fixtures/sample.txt
        grammar: source.example
        ---
        > total = 12
        #         ^^ constant.numeric
        > nothing
        @@ 2 lines @@
        > nothing
        > /* a
        # ^^ comment.block
        #   ^^ comment.block
        >
        > b */ end
        # ^^ comment.block
        #   ^^ comment.block
        #      ^^^ keyword.end
      `,
    },
    {
      name: 'several files, as segments',
      args: [grammarFile, 'fixtures/other.txt', 'fixtures/other.txt'],
      expected: unindent`\
        ---
        source: fixtures/other.txt
        grammar: source.example
        ---
        > sum = 3
        #       ^ constant.numeric

        ---
        source: fixtures/other.txt
        grammar: source.example
        ---
        > sum = 3
        #       ^ constant.numeric
      `,
    },
    {
      name: 'an XML grammar',
      args: ['fixtures/example.tmLanguage', 'fixtures/other.txt', '--line-numbers'],
      expected: unindent`\
        ---
        source: fixtures/other.txt
        grammar: source.example
        ---
          1 > sum = 3
            #       ^ constant.numeric
      `,
    },
  ])('shows $name', async ({ args, expected }) => {
    assert.deepEqual(await runWith(args), { code: 0, output: expected, errors: [] });
  });

  test('shows the lines without scopes only with --all-lines', async () => {
    const args = [grammarFile, 'fixtures/sample.txt'];
    assert.match((await runWith(args)).output, /^@@ 2 lines @@$/m);
    assert.doesNotMatch((await runWith([...args, '--all-lines'])).output, /^@@/m);
  });

  test('shows the files a pattern matches, sorted by path', async (t) => {
    const folder = await sampleFolder(t);
    const { output } = await runWith([grammarFile, `${folder}/**/*.txt`]);
    assert.deepEqual(output.match(/^source: .*/gm), [
      `source: ${path.join(folder, 'nested/b.txt')}`,
      `source: ${path.join(folder, 'other.txt')}`,
      `source: ${path.join(folder, 'sample.txt')}`,
    ]);
  });

  test('takes every pattern that Node does', async (t) => {
    const folder = await sampleFolder(t);
    const { output } = await runWith([grammarFile, `${folder}/@(other|none).txt`]);
    assert.deepEqual(output.match(/^source: .*/gm), [`source: ${path.join(folder, 'other.txt')}`]);
  });

  test('leaves out the folders a pattern matches', async (t) => {
    const folder = await sampleFolder(t);
    const { code, output } = await runWith([grammarFile, `${folder}/*`]);
    assert.equal(code, 0);
    assert.equal(output.match(/^source: /gm)?.length, 2);
  });

  test('reads a path that exists as a file, not as a pattern', async (t) => {
    const folder = await sampleFolder(t);
    const file = path.join(folder, '[id].txt');
    await writeFile(file, 'sum = 3');
    assert.match((await runWith([grammarFile, file])).output, /^> sum = 3$/m);
  });

  testFor([
    { options: ['--context-lines', '0'], expected: /^@@ 4 lines @@$/m },
    { options: ['--line-numbers'], expected: /^ {2}1 > total = 12$/m },
    { options: ['--show-mask'], expected: /^# -+$/m },
    { options: ['--width', '20'], expected: /^# +constant\.\\$/m },
  ])('shows the scopes with $options', async ({ options, expected }) => {
    const args = [grammarFile, 'fixtures/sample.txt'];
    assert.doesNotMatch((await runWith(args)).output, expected);
    assert.match((await runWith([...args, ...options])).output, expected);
  });

  test('lines up the marks with the tab stops of --tab-width', async (t) => {
    const folder = await sampleFolder(t);
    const file = path.join(folder, 'tab.txt');
    await writeFile(file, '\t12');
    assert.match((await runWith([grammarFile, file])).output, /^# {5}\^\^ /m);
    assert.match((await runWith([grammarFile, file, '--tab-width', '8'])).output, /^# {9}\^\^ /m);
  });

  test('repeats the source line after 3 marks, or as --repeat-source says', async (t) => {
    const folder = await sampleFolder(t);
    const file = path.join(folder, 'numbers.txt');
    await writeFile(file, '1 2 3 4');
    assert.equal(await rowKinds([grammarFile, file]), '>###^#');
    assert.equal(await rowKinds([grammarFile, file, '--repeat-source', '1']), '>#^#^#^#');
    assert.equal(await rowKinds([grammarFile, file, '--repeat-source', '0']), '>####');
  });

  test('wraps at the width of the terminal, unless --width is given', async () => {
    const args = [grammarFile, 'fixtures/sample.txt'];
    const wrapped = /^# +constant\.\\$/m;
    assert.match((await runWith(args, { terminalWidth: 20 })).output, wrapped);
    assert.doesNotMatch((await runWith([...args, '--width', '80'], { terminalWidth: 20 })).output, wrapped);
  });

  test('shows the usage', async () => {
    const { code, output } = await runWith(['--help']);
    assert.equal(code, 0);
    assert.match(output, /^Usage: tmlanguage-to-caret/);
  });

  testFor([
    { name: 'no source file', args: [grammarFile], expected: /^Name a grammar file/ },
    {
      name: 'a missing file',
      args: [grammarFile, 'fixtures/missing.txt'],
      expected: /^No file matches .*missing\.txt/,
    },
    { name: 'a missing grammar file', args: ['fixtures/missing.json', 'fixtures/other.txt'], expected: /ENOENT/ },
    { name: 'a pattern without matches', args: [grammarFile, 'fixtures/*.none'], expected: /^No file matches/ },
    { name: 'an unknown option', args: ['--unknown'], expected: /--unknown/ },
    { name: 'a width of 0', args: ['--width', '0'], expected: /--width option must be a whole number of at least 1/ },
    { name: 'a word as a number', args: ['--context-lines', 'two'], expected: /--context-lines option must be/ },
    { name: 'both --write and --check', args: ['--write', '--check'], expected: /^Only one of --write and --check/ },
  ])('fails on $name', async ({ args, expected }) => {
    const { code, output, errors } = await runWith(args);
    assert.equal(code, 1);
    assert.equal(output, '');
    assert.match(errors.join('\n'), expected);
  });
});

describe('caret files', () => {
  test('writes a caret file next to each source, with only its name in the front matter', async (t) => {
    const folder = await sampleFolder(t);
    const { code, output, errors } = await runWith([grammarFile, `${folder}/*.txt`, '--write']);
    assert.deepEqual({ code, errors }, { code: 0, errors: [] });
    assert.equal(
      output,
      `Wrote ${path.join(folder, 'other.txt.caret')}\nWrote ${path.join(folder, 'sample.txt.caret')}\n`,
    );
    assert.equal(
      await readFile(path.join(folder, 'other.txt.caret'), 'utf8'),
      unindent`\
        ---
        source: other.txt
        grammar: source.example
        ---
        > sum = 3
        #       ^ constant.numeric
      `,
    );
  });

  test('writes the same caret file in every terminal', async (t) => {
    const folder = await sampleFolder(t);
    const args = [grammarFile, `${folder}/*.txt`];
    await runWith([...args, '--write'], { terminalWidth: 20 });
    assert.equal((await runWith([...args, '--check'], { terminalWidth: 200 })).code, 0);
  });

  test('passes the check, and has nothing to write, when the caret files are up to date', async (t) => {
    const folder = await sampleFolder(t);
    const args = [grammarFile, `${folder}/**/*.txt`];
    await runWith([...args, '--write']);
    const upToDate = { code: 0, output: 'All caret files are up to date.\n', errors: [] };
    assert.deepEqual(await runWith([...args, '--check']), upToDate);
    assert.deepEqual(await runWith([...args, '--write']), upToDate);
  });

  test('skips the caret files that a pattern matches, but not one given by its path', async (t) => {
    const folder = await sampleFolder(t);
    const args = [grammarFile, `${folder}/*`];
    await runWith([...args, '--write']);
    assert.equal((await runWith([...args, '--write'])).output, 'All caret files are up to date.\n');

    const caretFile = path.join(folder, 'other.txt.caret');
    assert.equal((await runWith([grammarFile, caretFile, '--write'])).output, `Wrote ${caretFile}.caret\n`);
  });

  test('fails the check for a missing and a different caret file, and changes neither', async (t) => {
    const folder = await sampleFolder(t);
    const stored = path.join(folder, 'other.txt.caret');
    await writeFile(stored, '> sum = 3\n');
    const { code, output, errors } = await runWith([grammarFile, `${folder}/*.txt`, '--check']);
    assert.deepEqual({ code, output }, { code: 1, output: '' });
    assert.deepEqual(errors, [
      `Differs: ${stored}`,
      `Missing: ${path.join(folder, 'sample.txt.caret')}`,
      'To update the caret files, use --write in place of --check.',
    ]);
    assert.equal(await readFile(stored, 'utf8'), '> sum = 3\n');
    assert.deepEqual((await readdir(folder)).sort(), ['nested', 'other.txt', 'other.txt.caret', 'sample.txt']);
  });

  test('fails when a caret file cannot be read', async (t) => {
    const folder = await sampleFolder(t);
    await mkdir(path.join(folder, 'other.txt.caret'));
    const { code, errors } = await runWith([grammarFile, `${folder}/other.txt`, '--check']);
    assert.equal(code, 1);
    assert.match(errors.join('\n'), /EISDIR/);
  });
});

describe('cli', () => {
  test('ends without an error when the reader closes the pipe', async () => {
    const result = await runCliWithClosedPipe([grammarFile, 'fixtures/sample.txt']);
    assert.deepEqual(result, { code: 0, errors: '' });
  });

  test('writes every caret file when the reader closes the pipe', async (t) => {
    const folder = await sampleFolder(t);
    const result = await runCliWithClosedPipe([grammarFile, `${folder}/**/*.txt`, '--write']);
    assert.deepEqual(result, { code: 0, errors: '' });
    assert.equal((await runWith([grammarFile, `${folder}/**/*.txt`, '--check'])).code, 0);
  });

  test('still fails when the reader closes the pipe before something goes wrong', async (t) => {
    const folder = await sampleFolder(t);
    // A folder can't be read, which only shows after the first source is printed.
    const { code, errors } = await runCliWithClosedPipe([grammarFile, 'fixtures/sample.txt', `${folder}/nested`]);
    assert.equal(code, 1);
    assert.match(errors, /EISDIR/);
  });

  test('writes to the standard output, and errors to the standard error', () => {
    assert.match(runCli([grammarFile, 'fixtures/other.txt']).stdout, /constant\.numeric/);
    const failed = runCli([]);
    assert.equal(failed.status, 1);
    assert.match(failed.stderr, /^Name a grammar file/);
  });
});

async function runWith(
  args: string[],
  options: { terminalWidth?: number } = {},
): Promise<{ code: number; output: string; errors: string[] }> {
  let output = '';
  const errors: string[] = [];
  const code = await run(args, {
    write: (text) => (output += text),
    error: (line) => errors.push(line),
    terminalWidth: options.terminalWidth,
  });
  return { code, output, errors };
}

/** Return the first character of each row below the front matter, such as `>##` for a source line with two rows of marks. */
async function rowKinds(args: string[]): Promise<string> {
  const { output } = await runWith(args);
  return output.replace(/^---\n.*?\n---\n/s, '').replace(/^(.).*\n/gm, '$1');
}

/** Create a folder with `sample.txt`, `other.txt` and `nested/b.txt`, for the length of a test. */
async function sampleFolder(t: TestContext): Promise<string> {
  const folder = await mkdtemp(path.join(tmpdir(), 'tmlanguage-to-caret-'));
  t.after(() => rm(folder, { recursive: true, force: true }));
  await cp('fixtures/sample.txt', path.join(folder, 'sample.txt'));
  await cp('fixtures/other.txt', path.join(folder, 'other.txt'));
  await cp('fixtures/other.txt', path.join(folder, 'nested/b.txt'));
  return folder;
}

function runCli(args: string[]) {
  return spawnSync(process.execPath, ['src/cli.ts', ...args], { cwd: packageFolder, encoding: 'utf8' });
}

async function runCliWithClosedPipe(args: string[]): Promise<{ code: number; errors: string }> {
  const child = spawn(process.execPath, ['src/cli.ts', ...args], { cwd: packageFolder });
  child.stdout.destroy();
  const [errors, [code]] = await Promise.all([text(child.stderr), once(child, 'close')]);
  return { code, errors };
}
