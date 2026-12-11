import assert from 'node:assert/strict';

import { testEach } from '@streetsidesoftware/test-each';

testEach`
  input    | expected | todo
  ${'1.5'} | ${1.5}   | ${''}
  ${'1,5'} | ${1.5}   | ${'decimal comma'}
`(
  'parse $input',
  (
    {
      input,
      expected,
      todo,
    }: { input: string; expected: number; todo: string },
    t,
  ) => {
    if (todo) t.todo(todo);
    assert.equal(Number.parseFloat(input), expected);
  },
);
// ✔ parse '1.5'
// ⚠ parse '1,5' # decimal comma
