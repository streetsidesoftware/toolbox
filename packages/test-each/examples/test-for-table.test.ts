import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';

import { testFor } from '@streetsidesoftware/test-each';

testFor`
  file             | exists
  ${'README.md'}   | ${true}
  ${'missing.txt'} | ${false}
`('$file exists: $exists', ({ file, exists }) => {
  assert.equal(existsSync(file), exists);
});
// ✔ 'README.md' exists: true
// ✔ 'missing.txt' exists: false
