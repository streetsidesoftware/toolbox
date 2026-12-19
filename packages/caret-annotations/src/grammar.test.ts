import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { tmLanguageToCaret } from '@streetsidesoftware/tmlanguage-to-caret';

import grammar from '../caret.tmLanguage.json' with { type: 'json' };

const fixturePath = fileURLToPath(new URL('../fixtures/grammar/line-kinds.caret', import.meta.url));

test('gives each part of a caret file its scopes', async (t) => {
  const segment = await tmLanguageToCaret(grammar, readFileSync(fixturePath, 'utf8'), { collapse: false });
  t.assert.fileSnapshot(segment, `${fixturePath}.caret`, { serializers: [String] });
});
