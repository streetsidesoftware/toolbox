import { inspect } from 'node:util';

import type { Row } from './types.ts';

export function parseTable(name: string, strings: readonly string[], values: readonly unknown[]): Row[] {
  const columns = parseColumns(name, strings);
  if (values.length % columns.length) {
    throw new Error(
      `${name}: ${values.length} values don't fill rows of ${columns.length} columns (${columns.join(', ')})`,
    );
  }
  const rows: Row[] = [];
  for (let start = 0; start < values.length; start += columns.length) {
    const row: Row = Object.create(null);
    for (const [i, column] of columns.entries()) {
      const separator = strings[start + i + 1]?.trim();
      const expected = i < columns.length - 1 ? '|' : '';
      if (separator !== expected) {
        throw new Error(`${name}: expected "${expected}" after a value in row ${rows.length + 1}, got "${separator}"`);
      }
      row[column] = values[start + i];
    }
    rows.push(row);
  }
  return rows;
}

function parseColumns(name: string, strings: readonly string[]): string[] {
  const header = strings[0]?.trim() ?? '';
  const columns = header.split('|').map((column) => column.trim());
  if (!header || columns.some((column) => !column)) {
    throw new Error(`${name}: the first line must name the columns, separated by "|", got "${header}"`);
  }
  const duplicate = columns.find((column, i) => columns.indexOf(column) !== i);
  if (duplicate) {
    throw new Error(`${name}: the column "${duplicate}" is named twice`);
  }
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
