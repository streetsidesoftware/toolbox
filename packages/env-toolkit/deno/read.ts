// Run by deno.test.ts under Deno: print what the package reports for one variable.
import { canReadEnv, getEnv } from '../src/index.ts';

const name = 'ENV_TOOLKIT_DENO_VAR';
console.log(JSON.stringify({ canRead: canReadEnv(name), value: getEnv(name) ?? null }));
