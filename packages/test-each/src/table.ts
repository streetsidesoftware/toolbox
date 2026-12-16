import assert from 'node:assert/strict';
import { inspect } from 'node:util';

import type { Row } from './types.ts';

export function parseTable(name: string, strings: readonly string[], values: readonly unknown[]): Row[] {
  const columns = parseColumns(name, strings);
  assert(values.length % columns.length === 0, `${name}: each row must have one value per column`);
  const rows: Row[] = [];
  for (let start = 0; start < values.length; start += columns.length) {
    const row: Row = Object.create(null);
    for (const [i, column] of columns.entries()) {
      const separator = strings[start + i + 1]?.trim();
      const expected = i < columns.length - 1 ? '|' : '';
      assert(
        separator === expected,
        `${name}: the values of a row must be separated by "|", with nothing after the last`,
      );
      row[column] = values[start + i];
    }
    rows.push(row);
  }
  return rows;
}

function parseColumns(name: string, strings: readonly string[]): string[] {
  const columns = (strings[0] ?? '').split('|').map((column) => column.trim());
  assert(columns.every(Boolean), `${name}: the first line must name the columns, separated by "|"`);
  assert(new Set(columns).size === columns.length, `${name}: each column name must appear once`);
  return columns;
}

export function formatTitle(title: string, item: unknown): string {
  const isObject = typeof item === 'object' && item !== null;
  return title.replace(/\$(\w+)((?:\.\w+)*)/g, (match, name: string, path: string) => {
    if (isObject && name in item) return inspect(followPath(item, name + path));
    // `$0` is the item itself, unless the item has a `0` of its own, as an array does.
    if (name === '0') return inspect(followPath({ 0: item }, name + path));
    return match;
  });
}

// Follow an `a.b` path into a value, like vitest's `$a.b`. A missing step gives `undefined`.
function followPath(value: unknown, path: string): unknown {
  for (const key of path.split('.')) {
    value = value == null ? undefined : (value as Record<string, unknown>)[key];
  }
  return value;
}
