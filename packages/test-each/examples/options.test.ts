import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

import { testEach } from '@streetsidesoftware/test-each';

testEach`
  key
  ${'name'}
  ${'version'}
`(
  'package.json has $key',
  { timeout: 1000 },
  async ({ key }: { key: string }) => {
    const json = JSON.parse(await readFile('package.json', 'utf8'));
    assert.ok(Object.hasOwn(json, key));
  },
);
// ✔ package.json has 'name'
// ✔ package.json has 'version'
