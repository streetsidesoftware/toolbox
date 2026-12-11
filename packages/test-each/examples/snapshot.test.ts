import path from 'node:path';

import { testEach } from '@streetsidesoftware/test-each';

testEach`
  file
  ${'/home/user/notes.txt'}
  ${'archive.tar.gz'}
`('parse $file', ({ file }: { file: string }, t) => {
  t.assert.snapshot(path.posix.parse(file));
});
// The snapshot file holds `parse '/home/user/notes.txt' 1` and `parse 'archive.tar.gz' 1`.
