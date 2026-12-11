import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { test } from 'node:test';

import type * as Builders from './index.ts';
import { isMDElement, link, list, strong } from './index.ts';

// Coverage runs skip this file: Node reports each module of the second copy as a duplicate of the original.

test('a value from another loaded copy is recognized', async () => {
  const other = await importCopy();
  assert.notEqual(other.link, link);
  const item = other.listItem(other.link('docs', 'https://example.com'));
  assert.equal(isMDElement(item), true);
  assert.equal(list([item, strong('x')]).toString(), '- [docs](https://example.com)\n- **x**');
});

// Load a second copy of the package: `?copy` gives index.ts, and each local module it imports, a new module instance.
async function importCopy(): Promise<typeof Builders> {
  registerHooks({
    resolve(specifier, context, nextResolve) {
      const resolved = nextResolve(specifier, context);
      if (!context.parentURL?.endsWith('?copy') || resolved.url.includes('/node_modules/')) return resolved;
      return { ...resolved, url: `${resolved.url}?copy` };
    },
  });
  const copy = './index.ts?copy';
  return import(copy);
}
