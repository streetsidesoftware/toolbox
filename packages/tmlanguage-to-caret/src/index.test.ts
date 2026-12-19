import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { describe, test } from 'node:test';

import { testFor } from '@streetsidesoftware/test-each';
import { unindent } from '@streetsidesoftware/unindent';

import exampleGrammar from '../fixtures/example.tmLanguage.json' with { type: 'json' };
import * as api from './index.ts';

const { createGrammar, grammarToCaret, tmLanguageToCaret } = api;

describe('index', () => {
  test('exports the three functions', () => {
    assert.deepEqual(Object.keys(api).sort(), ['createGrammar', 'grammarToCaret', 'tmLanguageToCaret']);
  });
});

describe('grammarToCaret', () => {
  testFor([
    {
      name: 'the scope of a token',
      source: 'total = 12',
      expected: unindent`\
        > total = 12
        #         ^^ constant.numeric
      `,
    },
    {
      name: 'a rule over several lines, without marks on an empty line',
      source: '/* a\n\nb */ 1\n',
      expected: unindent`\
        > /* a
        # ^^ comment.block
        #   ^^ comment.block
        >
        > b */ 1
        # ^^ comment.block
        #   ^^ comment.block
        #      ^ constant.numeric
      `,
    },
    { name: 'the end of a line with CRLF', source: 'end\r\nend\r\n', expected: '> end\n# ^^^ keyword.end\n'.repeat(2) },
    { name: 'text without scopes', source: 'plain\n', expected: '> plain\n' },
    { name: 'an empty text', source: '', expected: '' },
  ])('shows $name', async ({ source, expected }) => {
    assert.equal(grammarToCaret(await createGrammar(exampleGrammar), source), expected);
  });

  test('passes the options on', async () => {
    const grammar = await createGrammar(exampleGrammar);
    assert.equal(grammarToCaret(grammar, '7', { header: 'a.txt' }), '// a.txt\n> 7\n# ^ constant.numeric\n');
  });

  test('takes a grammar from another copy of vscode-textmate', async () => {
    const grammar = await createGrammar(exampleGrammar);
    const states: unknown[] = [];
    const recorder: api.IGrammar = {
      tokenizeLine: (line, state) => {
        states.push(state);
        return grammar.tokenizeLine(line, state);
      },
      tokenizeLine2: (line, state) => grammar.tokenizeLine2(line, state),
    };
    grammarToCaret(recorder, '/* a\nb */');
    assert.equal(states.length, 2);
    // `null` starts any copy. The `INITIAL` of one copy fails in another.
    assert.equal(states[0], null);
    assert.ok(states[1]);
  });

  test('starts each source from the beginning', async () => {
    const grammar = await createGrammar(exampleGrammar);
    grammarToCaret(grammar, '/* never closed');
    assert.equal(grammarToCaret(grammar, '7'), '> 7\n# ^ constant.numeric\n');
  });
});

describe('createGrammar', () => {
  test('keeps grammars with the same scope name apart', async () => {
    const rule = { match: 'a' };
    const first = await createGrammar({ scopeName: 'source.same', patterns: [{ ...rule, name: 'first' }] });
    const second = await createGrammar({ scopeName: 'source.same', patterns: [{ ...rule, name: 'second' }] });
    assert.equal(grammarToCaret(first, 'a'), '> a\n# ^ first\n');
    assert.equal(grammarToCaret(second, 'a'), '> a\n# ^ second\n');
  });

  test('rejects a grammar without a scope name', async () => {
    const json = JSON.parse('{ "patterns": [] }');
    await assert.rejects(createGrammar(json), { message: 'The scopeName of a tmLanguage grammar must be a string.' });
  });
});

describe('tmLanguageToCaret', () => {
  test('gives the same as the two steps', async () => {
    const source = await readFile(new URL('../fixtures/sample.txt', import.meta.url), 'utf8');
    const options = { showLineNumbers: true };
    const expected = grammarToCaret(await createGrammar(exampleGrammar), source, options);
    assert.equal(await tmLanguageToCaret(exampleGrammar, source, options), expected);
  });
});
