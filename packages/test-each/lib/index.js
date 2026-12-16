import { describe, test } from "node:test";
import { inspect } from "node:util";
// src/each.ts
function testEach(strings, ...values) {
	return testFor(parseTable("testEach", strings, values));
}
function describeEach(strings, ...values) {
	return describeFor(parseTable("describeEach", strings, values));
}
function testFor(source, ...values) {
	const items = isTemplate(source) ? parseTable("testFor", source, values) : source;
	return (title, ...args) => {
		const [options, fn] = splitArgs(args);
		for (const item of items) test(formatTitle(title, item), options, (t) => fn(item, t));
	};
}
function describeFor(source, ...values) {
	const items = isTemplate(source) ? parseTable("describeFor", source, values) : source;
	return (title, ...args) => {
		const [options, fn] = splitArgs(args);
		for (const item of items) describe(formatTitle(title, item), options, (s) => fn(item, s));
	};
}
function isTemplate(source) {
	return "raw" in source;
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
function formatTitle(title, item) {
	const isObject = typeof item === "object" && item !== null;
	return title.replace(/\$(\w+)((?:\.\w+)*)/g, (match, name, path) => {
		if (isObject && name in item) return inspect(followPath(item, name + path));
		if (name === "0") return inspect(followPath({ 0: item }, name + path));
		return match;
	});
}
function followPath(value, path) {
	for (const key of path.split(".")) value = value == null ? void 0 : value[key];
	return value;
}
export { describeEach, describeFor, testEach, testFor };

//# sourceMappingURL=index.js.map