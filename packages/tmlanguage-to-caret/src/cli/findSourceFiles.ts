import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { glob, stat } from 'node:fs/promises';

const regExpPatternCharacter = /[*?[{]/;

/**
 * Find the files that a path or pattern stands for, sorted by path.
 *
 * A path that exists is never read as a pattern, so a file can be named `[id].txt`.
 *
 * A path without a match is returned as it is, so that reading it gives the error.
 */
export async function findSourceFiles(source: string): Promise<string[]> {
  if (!regExpPatternCharacter.test(source) || existsSync(source)) return [source];

  const files: string[] = [];
  // With `withFileTypes`, the paths would be absolute, even for a relative pattern.
  for await (const file of glob(source)) {
    if (!(await stat(file)).isDirectory()) files.push(file);
  }
  assert(files.length, `No file matches ${source}`);
  return files.sort();
}
