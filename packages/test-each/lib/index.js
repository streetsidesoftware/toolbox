import { describe, test } from "node:test";
import { inspect } from "node:util";
// src/each.ts
/**
* Register one `test` per row of a table written as a tagged template, like vitest's `test.each`.
*
* - The first line names the columns, separated by `|`. Each column name appears once.
* - Each line after it is one row, with one `${value}` per column.
*
* In the title:
* - A `$column` is replaced by that row's value, as `util.inspect` shows it, so a string keeps its quotes.
* - A path such as `$user.name` reads a property of the value.
* - A `$name` that isn't a column stays as written.
*
* The test function gets the row and the test context.
*
* To pass `node:test` options, such as `timeout` or `skip`, put them between the title and the test function. They
* apply to the test of every row.
*
* For one `describe` suite per row, use {@link describeEach}.
*
* @example
* testEach`
*     a    | b    | sum
*     ${1} | ${2} | ${3}
*     ${2} | ${3} | ${5}
* `('$a + $b', ({ a, b, sum }: { a: number; b: number; sum: number }) => {
*     assert.equal(a + b, sum);
* });
* // ✔ 1 + 2
* // ✔ 2 + 3
*/
function testEach(strings, ...values) {
	const rows = parseTable("testEach", strings, values);
	return (title, ...args) => {
		const [options, fn] = splitArgs(args);
		for (const row of rows) test(formatTitle(title, row), options, (t) => fn(row, t));
	};
}
/**
* Register one `describe` suite per row of a table written as a tagged template, like vitest's `describe.each`.
*
* - The first line names the columns, separated by `|`. Each column name appears once.
* - Each line after it is one row, with one `${value}` per column.
*
* In the title:
* - A `$column` is replaced by that row's value, as `util.inspect` shows it, so a string keeps its quotes.
* - A path such as `$user.name` reads a property of the value.
* - A `$name` that isn't a column stays as written.
*
* The suite function gets the row and the suite context.
*
* To pass `node:test` options, such as `concurrency` or `skip`, put them between the title and the suite function.
* They apply to the suite of every row.
*
* For one `test` per row, use {@link testEach}.
*
* @example
* describeEach`
*     name       | input
*     ${'empty'} | ${''}
*     ${'word'}  | ${'hello'}
* `('$name', ({ input }: { name: string; input: string }) => {
*     test('round-trips', () => {
*         assert.equal(JSON.parse(JSON.stringify(input)), input);
*     });
* });
* // ▶ 'empty'
* //   ✔ round-trips
* // ▶ 'word'
* //   ✔ round-trips
*/
function describeEach(strings, ...values) {
	const rows = parseTable("describeEach", strings, values);
	return (title, ...args) => {
		const [options, fn] = splitArgs(args);
		for (const row of rows) describe(formatTitle(title, row), options, (s) => fn(row, s));
	};
}
function splitArgs(args) {
	return args.length === 1 ? [void 0, args[0]] : args;
}
function parseTable(name, strings, values) {
	const columns = parseColumns(name, strings);
	if (values.length % columns.length) throw new Error(`${name}: ${values.length} values don't fill rows of ${columns.length} columns (${columns.join(", ")})`);
	const rows = [];
	for (let start = 0; start < values.length; start += columns.length) {
		const row = Object.create(null);
		for (const [i, column] of columns.entries()) {
			const separator = strings[start + i + 1]?.trim();
			const expected = i < columns.length - 1 ? "|" : "";
			if (separator !== expected) throw new Error(`${name}: expected "${expected}" after a value in row ${rows.length + 1}, got "${separator}"`);
			row[column] = values[start + i];
		}
		rows.push(row);
	}
	return rows;
}
function parseColumns(name, strings) {
	const header = strings[0]?.trim() ?? "";
	const columns = header.split("|").map((column) => column.trim());
	if (!header || columns.some((column) => !column)) throw new Error(`${name}: the first line must name the columns, separated by "|", got "${header}"`);
	const duplicate = columns.find((column, i) => columns.indexOf(column) !== i);
	if (duplicate) throw new Error(`${name}: the column "${duplicate}" is named twice`);
	return columns;
}
function formatTitle(title, row) {
	return title.replace(/\$(\w+)((?:\.\w+)*)/g, (match, column, path) => Object.hasOwn(row, column) ? inspect(followPath(row[column], path)) : match);
}
function followPath(value, path) {
	for (const key of path.split(".").slice(1)) value = value == null ? void 0 : value[key];
	return value;
}
export { describeEach, testEach };

//# sourceMappingURL=index.js.map