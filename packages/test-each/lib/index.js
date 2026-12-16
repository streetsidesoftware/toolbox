import { describe as describe$1, test as test$1 } from "node:test";
import { AsyncLocalStorage } from "node:async_hooks";
import { inspect } from "node:util";
// src/table.ts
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
// src/each.ts
function createFor(name, register) {
	return (source, ...values) => {
		const items = isTemplate(source) ? parseTable(name, source, values) : source;
		return (title, ...args) => {
			const fn = args.at(-1);
			const options = args.length > 1 ? args[0] : void 0;
			const registered = items.map((item) => register(formatTitle(title, item), options, (c) => fn(item, c)));
			return Promise.all(registered).then(() => {});
		};
	};
}
function isTemplate(source) {
	return "raw" in source;
}
// src/parseArgs.ts
function parseArgs(args) {
	const name = args.find((arg) => typeof arg === "string");
	const options = args.find((arg) => typeof arg === "object" && arg !== null);
	const fn = args.find((arg) => typeof arg === "function");
	return [
		name || fn?.name,
		options,
		fn
	];
}
// src/context.ts
const storage = new AsyncLocalStorage();
function getRunningTest() {
	return storage.getStore();
}
function withoutRunningTest(fn) {
	return storage.run(void 0, fn);
}
function wrapTestFn(fn) {
	if (!fn) return void 0;
	if (fn.length === 2) return (real, done) => {
		const running = startTest(real);
		return callTestFn(running, fn, (error) => {
			if (error || !running.subtests.length) return done(error);
			waitForSubtests(running).then(() => done());
		});
	};
	return async (real) => {
		const running = startTest(real);
		await callTestFn(running, fn);
		await waitForSubtests(running);
	};
}
function startTest(real) {
	const subtests = [];
	return {
		context: createContext(real, register),
		register,
		subtests
	};
	function register(name, options, fn) {
		const subtest = real.test(name, options, wrapTestFn(fn));
		subtests.push(subtest);
		return subtest;
	}
}
function callTestFn(running, fn, done) {
	const args = [running.context, done];
	return storage.run(running, () => Reflect.apply(fn, running.context, args));
}
async function waitForSubtests(running) {
	for (const subtest of running.subtests) await subtest;
}
function createContext(real, register) {
	const methods = {
		each: createFor("t.each", register),
		for: createFor("t.for", register)
	};
	const added = {
		...methods,
		test: Object.assign(test, methods)
	};
	return new Proxy(real, {
		has: (target, key) => Object.hasOwn(added, key) || Reflect.has(target, key),
		get: (target, key) => {
			if (Object.hasOwn(added, key)) return added[key];
			const value = Reflect.get(target, key, target);
			return typeof value === "function" && !Object.hasOwn(target, key) ? value.bind(target) : value;
		}
	});
	function test(...args) {
		return register(...parseArgs(args));
	}
}
// src/describe.ts
const eachSuite = createFor("describeEach", register$1);
const forSuite = createFor("describeFor", register$1);
function describeEach(strings, ...values) {
	return eachSuite(strings, ...values);
}
function describeFor(source, ...values) {
	return forSuite(source, ...values);
}
const describe = Object.assign(createDescribe(), {
	each: describeEach,
	for: describeFor,
	skip: createDescribe({ skip: true }),
	todo: createDescribe({ todo: true }),
	only: createDescribe({ only: true })
});
function createDescribe(fixed) {
	return (...args) => {
		const [name, options, fn] = parseArgs(args);
		return register$1(name, {
			...options,
			...fixed
		}, fn);
	};
}
function register$1(name, options, fn) {
	const suite = describe$1(name, options, fn && ((s) => withoutRunningTest(() => Reflect.apply(fn, s, [s]))));
	getRunningTest()?.subtests.push(suite);
	return suite;
}
// src/test.ts
const eachTest = createFor("testEach", register);
const forTest = createFor("testFor", register);
function testEach(strings, ...values) {
	return eachTest(strings, ...values);
}
function testFor(source, ...values) {
	return forTest(source, ...values);
}
const test = Object.assign(createTest(), {
	each: testEach,
	for: testFor,
	skip: createTest({ skip: true }),
	todo: createTest({ todo: true }),
	only: createTest({ only: true })
});
function createTest(fixed) {
	return (...args) => {
		const [name, options, fn] = parseArgs(args);
		return register(name, {
			...options,
			...fixed
		}, fn);
	};
}
function register(name, options, fn) {
	const running = getRunningTest();
	return running ? running.register(name, options, fn) : test$1(name, options, wrapTestFn(fn));
}
export { describe, describeEach, describeFor, test, testEach, testFor };

//# sourceMappingURL=index.js.map