import assert from 'node:assert/strict';

import { testEach } from '@streetsidesoftware/test-each';

type Row = { a: number; b: number; sum: number };

testEach`
  a    | b    | sum
  ${1} | ${2} | ${3}
  ${2} | ${3} | ${5}
`('$a + $b', ({ a, b, sum }: Row) => {
  assert.equal(a + b, sum);
});
// ✔ 1 + 2
// ✔ 2 + 3
