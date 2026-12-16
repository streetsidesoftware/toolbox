import assert from 'node:assert/strict';
import { setTimeout } from 'node:timers/promises';

import { test } from '../index.ts';

test('parent of a failing row', (t) => {
  t.for([1, 2])('row $0', async (n) => {
    await setTimeout(5);
    assert.equal(n, 1);
  });
});

test('failing callback test', (_t, done) => {
  done(new Error('given to done'));
});

test('calls done twice', (_t, done) => {
  done();
  done();
});
