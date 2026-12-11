import assert from 'node:assert/strict';
import { test } from 'node:test';

import { describeEach } from '@streetsidesoftware/test-each';

describeEach`
  name       | input
  ${'empty'} | ${''}
  ${'word'}  | ${'hello'}
`('$name', ({ input }: { name: string; input: string }) => {
  test('round-trips', () => {
    assert.equal(JSON.parse(JSON.stringify(input)), input);
  });
});
