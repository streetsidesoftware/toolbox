import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { glob, stat } from 'node:fs/promises';

/**
 * Find the files that a path or pattern stands for, sorted by path.
 *
 * A path that exists is never read as a pattern, so a file can be named `[id].txt`.
 */
export async function findSourceFiles(source: string): Promise<string[]> {
  if (existsSync(source)) return [source];

  const files: string[] = [];
  // With `withFileTypes`, the paths would be absolute, even for a relative pattern.
  for await (const file of glob(source)) {
    if (!(await stat(file)).isDirectory()) files.push(file);
  }
  assert(files.length, `No file matches ${source}`);
  return files.sort();
}
