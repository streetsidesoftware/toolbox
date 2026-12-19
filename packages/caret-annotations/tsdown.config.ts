import { mergeConfig } from 'tsdown';

import base from '../../.config/tsdown.config.ts';

export default mergeConfig(base, {
  entry: ['src/index.ts'],
  // The grammar isn't built, so the build has to be told to keep its export.
  exports: { customExports: { './caret.tmLanguage.json': './caret.tmLanguage.json' } },
});
