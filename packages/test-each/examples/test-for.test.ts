import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

import { testFor } from '@streetsidesoftware/test-each';

const { exports } = JSON.parse(readFileSync('package.json', 'utf8'));
const items = Object.entries<string>(exports).map(([name, file]) => ({
  name,
  file,
}));

testFor(items)('$name points to a file', ({ file }) => {
  assert.ok(existsSync(file));
});
// ✔ '.' points to a file
// ✔ './package.json' points to a file
