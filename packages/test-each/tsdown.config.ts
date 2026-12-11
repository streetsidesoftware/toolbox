import { mergeConfig } from 'tsdown';

import base from '../../.config/tsdown.config.ts';

export default mergeConfig(base, {
  entry: ['src/index.ts'],
  // The output is committed, so other packages' tests can import test-each without a build.
  outDir: 'lib',
  // Keep the JSDoc out of the committed JavaScript. It stays in `lib/index.d.ts`, where editors read it.
  outputOptions: { comments: { jsdoc: false } },
});
