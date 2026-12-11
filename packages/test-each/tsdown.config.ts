import { mergeConfig } from 'tsdown';

import base from '../../.config/tsdown.config.ts';

export default mergeConfig(base, {
  entry: ['src/index.ts'],
  // The output is committed, so other packages' tests can import test-each without a build.
  outDir: 'lib',
  // Keep comments out of the committed JavaScript. The JSDoc stays in `lib/index.d.ts`, where editors read it.
  inputOptions: { experimental: { attachDebugInfo: 'none' } },
  outputOptions: { comments: false },
});
