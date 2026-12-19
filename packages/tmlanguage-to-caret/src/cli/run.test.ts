import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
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
        // fixtures/sample.txt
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
        // fixtures/other.txt
        > sum = 3
        #       ^ constant.numeric

        // fixtures/other.txt
        > sum = 3
        #       ^ constant.numeric
      `,
    },
    {
      name: 'files with a byte order mark',
      args: ['fixtures/bom.tmLanguage.json', 'fixtures/bom.txt'],
      expected: '// fixtures/bom.txt\n> b 1\n# ^ first\n',
    },
    {
      name: 'an XML grammar',
      args: ['fixtures/example.tmLanguage', 'fixtures/other.txt', '--line-numbers'],
      expected: unindent`\
        // fixtures/other.txt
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

  test('shows the usage', async () => {
    const { code, output } = await runWith(['--help']);
    assert.equal(code, 0);
    assert.match(output, /^Usage: tmlanguage-to-caret/);
  });

  testFor([
    { name: 'no source file', args: [grammarFile], expected: /^Name a grammar file/ },
    { name: 'a missing file', args: [grammarFile, 'fixtures/missing.txt'], expected: /ENOENT.*missing\.txt/ },
    { name: 'an unknown option', args: ['--unknown'], expected: /--unknown/ },
  ])('fails on $name', async ({ args, expected }) => {
    const { code, output, errors } = await runWith(args);
    assert.equal(code, 1);
    assert.equal(output, '');
    assert.match(errors.join('\n'), expected);
  });
});

describe('cli', () => {
  test('writes to the standard output, and errors to the standard error', () => {
    assert.match(runCli([grammarFile, 'fixtures/other.txt']).stdout, /constant\.numeric/);
    const failed = runCli([]);
    assert.equal(failed.status, 1);
    assert.match(failed.stderr, /^Name a grammar file/);
  });
});

async function runWith(args: string[]): Promise<{ code: number; output: string; errors: string[] }> {
  let output = '';
  const errors: string[] = [];
  const code = await run(args, { write: (text) => (output += text), error: (line) => errors.push(line) });
  return { code, output, errors };
}

function runCli(args: string[]) {
  return spawnSync(process.execPath, ['src/cli.ts', ...args], { cwd: packageFolder, encoding: 'utf8' });
}
