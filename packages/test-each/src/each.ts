import type { TestOptions } from 'node:test';

import { formatTitle, parseTable } from './table.ts';

/** Registers one test or suite. */
type Register<C> = (
  name: string,
  options: TestOptions | undefined,
  fn: (context: C) => void | Promise<void>,
) => Promise<void>;

type EachFn<C> = (item: unknown, context: C) => void | Promise<void>;

/**
 * Create a function that takes a table or a list, and registers one test or suite for each row or item.
 * @param name - names the function in the errors for a malformed table.
 */
export function createFor<C>(name: string, register: Register<C>) {
  return (source: TemplateStringsArray | readonly unknown[], ...values: unknown[]) => {
    const items = isTemplate(source) ? parseTable(name, source, values) : source;
    // Not `async`, so an error while registering throws at the call, where a caller that doesn't await sees it.
    return (title: string, ...args: unknown[]): Promise<void> => {
      const fn = args.at(-1) as EachFn<C>;
      const options = args.length > 1 ? (args[0] as TestOptions) : undefined;
      // Register every item before waiting, so they are reported in order.
      const registered = items.map((item) => register(formatTitle(title, item), options, (c) => fn(item, c)));
      return Promise.all(registered).then(() => {});
    };
  };
}

function isTemplate(source: TemplateStringsArray | readonly unknown[]): source is TemplateStringsArray {
  return 'raw' in source;
}
