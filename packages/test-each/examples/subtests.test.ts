import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';

import { test } from '@streetsidesoftware/test-each';

test('has the files', (t) => {
  t.for(['LICENSE', 'README.md'])('$0', (file) => {
    assert.ok(existsSync(file));
  });
});
// ▶ has the files
//   ✔ 'LICENSE'
//   ✔ 'README.md'
