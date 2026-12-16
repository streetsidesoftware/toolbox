import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';

import { testFor } from '@streetsidesoftware/test-each';

testFor(['LICENSE', 'README.md'])('has a $0 file', (file) => {
  assert.ok(existsSync(file));
});
// ✔ has a 'LICENSE' file
// ✔ has a 'README.md' file
