// Run by deno.test.ts under Deno: print what the package reports for the variable named by the first argument.
import { canReadEnv, getEnv } from '../src/index.ts';

const name = process.argv[2];
console.log(JSON.stringify({ canRead: canReadEnv(name), value: getEnv(name) ?? null }));
