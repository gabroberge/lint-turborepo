import { lines } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { noDuplicateTestCaseRule } from "./no-duplicate-test-case";
import { lint } from "./testing/lint";

const duplicateCase = {
	messageId: "duplicateCase",
	ruleId: "vitest/no-duplicate-test-case"
};

describe("no-duplicate-test-case meta", () => {
	it("errors by default", () => {
		expect.assertions(1);

		expect(noDuplicateTestCaseRule.defaultSeverity).toBe("error");
	});

	it("is recommended", () => {
		expect.assertions(1);

		expect(noDuplicateTestCaseRule.meta?.docs?.recommended).toBe(true);
	});

	it("offers no autofix", () => {
		expect.assertions(1);

		expect(noDuplicateTestCaseRule.meta?.fixable).toBeUndefined();
	});
});

describe("no-duplicate-test-case", () => {
	describe("when a table repeats an entry", () => {
		it.each([
			["a repeated null", 'it.each([[null], [undefined], [null]])("rejects %s", (value) => {});'],
			["a repeated string", 'it.each(["a", "b", "a"])("handles %s", (value) => {});'],
			["a repeated number", 'it.each([1, 2, 1])("handles %s", (value) => {});'],
			["a repeated negative number", 'it.each([-1, 1, -1])("handles %s", (value) => {});'],
			["a repeated boolean", 'it.each([true, false, true])("handles %s", (value) => {});'],
			["a repeated undefined", 'it.each([undefined, null, undefined])("handles %s", (value) => {});'],
			["a repeated bigint", 'it.each([1n, 2n, 1n])("handles %s", (value) => {});'],
			["a repeated array row", 'it.each([[1, "a"], [2, "b"], [1, "a"]])("handles %s", (value) => {});'],
			["a repeated empty array row", 'it.each([[], [1], []])("handles %s", (value) => {});'],
			[
				"a repeated object row",
				lines(
					"describe.each([",
					"\t{ input: 1, expected: true },",
					"\t{ input: 1, expected: true }",
					'])("when input is $input", ({ input, expected }) => {});'
				)
			],
			["a repeated empty object row", 'it.each([{}, {}])("handles %o", (value) => {});'],
			[
				"a repeated nested structure",
				'it.each([{ user: { roles: ["admin", null] } }, { user: { roles: ["admin", null] } }])("handles %o", (value) => {});'
			],
			["strings with different quote styles", 'it.each(["a", \'a\'])("handles %s", (value) => {});'],
			["a string and a static template literal", 'it.each(["a", `a`])("handles %s", (value) => {});'],
			["1 and 1.0", 'it.each([1, 1.0])("handles %s", (value) => {});'],
			["1 and 0x1", 'it.each([1, 0x1])("handles %s", (value) => {});'],
			["an identifier key and a string key", 'it.each([{ a: 1 }, { "a": 1 }])("handles %o", (value) => {});'],
			[
				"object keys with different quote styles",
				'it.each([{ "a": 1 }, { \'a\': 1 }])("handles %o", (value) => {});'
			],
			["an entry wrapped in as const", 'it.each([[1], [1] as const])("handles %s", (value) => {});'],
			[
				"entries that differ in formatting and comments",
				lines(
					"it.each([",
					'\t{ input: 1, expected: [true, "x"] },',
					"\t{",
					"\t\t// same case again",
					"\t\tinput: 1,",
					"\t\texpected: [ true , /* inline */ 'x' ]",
					"\t}",
					'])("handles %o", (value) => {});'
				)
			],
			["a table wrapped in as const", 'it.each([1, 1] as const)("handles %s", (value) => {});'],
			["a duplicate beside a dynamic entry", 'it.each([1, value, 1])("handles %s", (value) => {});']
		])("reports %s", (_, code) => {
			expect.assertions(2);

			const result = lint(code);

			expect(result.messages).toMatchObject([duplicateCase]);
			expect(result.output).toBe(code);
		});

		it("reports every copy after the first", () => {
			expect.assertions(1);

			expect(lint('it.each([1, 1, 2, 1])("handles %s", (value) => {});').messages).toMatchObject([
				duplicateCase,
				duplicateCase
			]);
		});

		it("reports each repeated entry of a table", () => {
			expect.assertions(1);

			expect(lint('it.each(["a", "b", "b", "a"])("handles %s", (value) => {});').messages).toMatchObject([
				duplicateCase,
				duplicateCase
			]);
		});

		it("reports on the duplicate entry", () => {
			expect.assertions(1);

			expect(lint('it.each([[1], [2], [1]])("handles %s", (value) => {});').messages).toMatchObject([
				{ column: 20, endColumn: 23, line: 1 }
			]);
		});
	});

	describe("when the callee is a supported table call", () => {
		it.each([
			"it.each",
			"it.for",
			"test.each",
			"test.for",
			"describe.each",
			"describe.for",
			"it.only.each",
			"it.skip.for",
			"it.concurrent.each",
			"test.sequential.for",
			"describe.skip.each",
			"describe.only.for",
			"it.skipIf(isCi).each",
			"test.runIf(isCi).for",
			"describe.skipIf(isCi).each",
			"it.concurrent.only.each"
		])("reports %s", (callee) => {
			expect.assertions(1);

			expect(lint(`${callee}([1, 1])("handles %s", (value) => {});`).messages).toMatchObject([duplicateCase]);
		});
	});

	describe("when entries differ", () => {
		it.each([
			["a number and a string", 'it.each([1, "1"])("handles %s", (value) => {});'],
			["null and undefined", 'it.each([null, undefined])("handles %s", (value) => {});'],
			["0 and -0", 'it.each([0, -0])("handles %s", (value) => {});'],
			["a number and a bigint", 'it.each([1, 1n])("handles %s", (value) => {});'],
			["a value and the array holding it", 'it.each([[1], 1])("handles %s", (value) => {});'],
			["a string and the array holding it", 'it.each([["a"], "a"])("handles %s", (value) => {});'],
			["an empty array and an empty object", 'it.each([[], {}])("handles %o", (value) => {});'],
			["false and 0", 'it.each([false, 0])("handles %s", (value) => {});'],
			["an empty string and null", 'it.each(["", null])("handles %s", (value) => {});'],
			["the string null and null", 'it.each(["null", null])("handles %s", (value) => {});'],
			["the string undefined and undefined", 'it.each(["undefined", undefined])("handles %s", (value) => {});'],
			[
				"object keys in a different order",
				'it.each([{ a: 1, b: 2 }, { b: 2, a: 1 }])("handles %o", (value) => {});'
			],
			["objects with a different value", 'it.each([{ a: 1 }, { a: 2 }])("handles %o", (value) => {});'],
			["objects with a different key", 'it.each([{ a: 1 }, { b: 1 }])("handles %o", (value) => {});'],
			["an object with an extra key", 'it.each([{ a: 1 }, { a: 1, b: 2 }])("handles %o", (value) => {});'],
			["arrays of different length", 'it.each([[1], [1, 1]])("handles %s", (value) => {});'],
			["arrays in a different order", 'it.each([[1, 2], [2, 1]])("handles %s", (value) => {});'],
			["a split array and a joined string", 'it.each([["a", "b"], ["a,b"]])("handles %s", (value) => {});'],
			[
				"nested structures that differ deep inside",
				'it.each([{ user: { roles: ["admin"] } }, { user: { roles: ["owner"] } }])("handles %o", (value) => {});'
			],
			["strings that differ in case", 'it.each(["a", "A"])("handles %s", (value) => {});'],
			["strings that differ in whitespace", 'it.each(["a", "a "])("handles %s", (value) => {});']
		])("does not report %s", (_, code) => {
			expect.assertions(2);

			const result = lint(code);

			expect(result.messages).toStrictEqual([]);
			expect(result.output).toBe(code);
		});
	});

	describe("when an entry is not static", () => {
		it.each([
			["a repeated variable", 'it.each([value, value])("handles %s", (value) => {});'],
			["a repeated variable inside a row", 'it.each([[value], [value]])("handles %s", (value) => {});'],
			["a repeated shorthand property", 'it.each([{ value }, { value }])("handles %o", (value) => {});'],
			["a repeated NaN", 'it.each([NaN, NaN])("handles %s", (value) => {});'],
			["a repeated member access", 'it.each([config.value, config.value])("handles %s", (value) => {});'],
			["a repeated call", 'it.each([make(), make()])("handles %s", (value) => {});'],
			["a repeated new expression", 'it.each([new Date(0), new Date(0)])("handles %s", (value) => {});'],
			["a repeated interpolated template", 'it.each([`a${b}`, `a${b}`])("handles %s", (value) => {});'],
			["a repeated regular expression", 'it.each([/a/, /a/])("handles %s", (value) => {});'],
			["a repeated arrow function", 'it.each([() => 1, () => 1])("handles %s", (value) => {});'],
			["a repeated array spread", 'it.each([[...rows], [...rows]])("handles %s", (value) => {});'],
			["a repeated object spread", 'it.each([{ ...base }, { ...base }])("handles %o", (value) => {});'],
			["a repeated computed key", 'it.each([{ [key]: 1 }, { [key]: 1 }])("handles %o", (value) => {});'],
			["a repeated static computed key", 'it.each([{ ["a"]: 1 }, { ["a"]: 1 }])("handles %o", (value) => {});'],
			["a repeated numeric key", 'it.each([{ 1: "a" }, { 1: "a" }])("handles %o", (value) => {});'],
			["a repeated method", 'it.each([{ run() {} }, { run() {} }])("handles %o", (value) => {});'],
			[
				"a repeated getter",
				'it.each([{ get a() { return 1; } }, { get a() { return 1; } }])("handles %o", (value) => {});'
			],
			["a repeated array with a hole", 'it.each([[1, , 2], [1, , 2]])("handles %s", (value) => {});'],
			["a repeated negated non-number", 'it.each([-"1", -"1"])("handles %s", (value) => {});'],
			["a repeated arithmetic expression", 'it.each([1 + 1, 1 + 1])("handles %s", (value) => {});'],
			["a table in a variable", 'it.each(cases)("handles %s", (value) => {});'],
			["a table from a call", 'it.each(getCases())("handles %s", (value) => {});'],
			["a table with a spread", 'it.each([...cases, 1, 1])("handles %s", (value) => {});'],
			[
				"a tagged template table",
				lines("it.each`", "\ta    | b", "\t${1} | ${1}", "\t${1} | ${1}", '`("handles $a", ({ a, b }) => {});')
			],
			["a computed each access", 'it["each"]([1, 1])("handles %s", (value) => {});'],
			["an unknown callee", 'cases.each([1, 1])("handles %s", (value) => {});'],
			["an array outside a table", "const values = [1, 1];"]
		])("does not report %s", (_, code) => {
			expect.assertions(2);

			const result = lint(code);

			expect(result.messages).toStrictEqual([]);
			expect(result.output).toBe(code);
		});
	});

	describe("when undefined is the global value", () => {
		it.each([
			[
				"a table inside a describe",
				'describe("suite", () => { it.each([[undefined], [undefined]])("handles %s", (value) => {}); });'
			],
			[
				"a shadowing parameter in a sibling function",
				lines(
					"function other(undefined) { return undefined; }",
					'it.each([undefined, undefined])("handles %s", (value) => {});'
				)
			],
			[
				"a shadowing declaration in a sibling block",
				lines(
					"{ let undefined = 1; use(undefined); }",
					'it.each([undefined, undefined])("handles %s", (value) => {});'
				)
			],
			[
				"a shadowing callback parameter in a sibling suite",
				lines(
					'describe("other", (undefined) => { use(undefined); });',
					'it.each([{ a: undefined }, { a: undefined }])("handles %o", (value) => {});'
				)
			]
		])("reports a repeated undefined in %s", (_, code) => {
			expect.assertions(1);

			expect(lint(code).messages).toMatchObject([duplicateCase]);
		});
	});

	describe("when undefined is shadowed", () => {
		it.each([
			[
				"a module-level const",
				lines("const undefined = 1;", 'it.each([undefined, undefined])("handles %s", (value) => {});')
			],
			[
				"a block-scoped let",
				lines(
					"{",
					"\tlet undefined = 1;",
					'\tit.each([undefined, undefined])("handles %s", (value) => {});',
					"}"
				)
			],
			[
				"a parameter of an enclosing function",
				lines(
					"function suite(undefined) {",
					'\tit.each([[undefined], [undefined]])("handles %s", (value) => {});',
					"}"
				)
			],
			[
				"a parameter of an enclosing describe callback",
				lines(
					'describe("suite", (undefined) => {',
					'\tit.for([{ a: undefined }, { a: undefined }])("handles %o", (value) => {});',
					"});"
				)
			],
			[
				"a namespace import",
				lines(
					'import * as undefined from "x";',
					'it.each([undefined, undefined])("handles %s", (value) => {});'
				)
			],
			[
				"a function declaration",
				lines("function undefined() {}", 'it.each([undefined, undefined])("handles %s", (value) => {});')
			],
			[
				"a catch binding",
				lines(
					"try {",
					"\tload();",
					"} catch (undefined) {",
					'\tit.each([undefined, undefined])("handles %s", (value) => {});',
					"}"
				)
			]
		])("does not report a repeated undefined under %s", (_, code) => {
			expect.assertions(2);

			const result = lint(code);

			expect(result.messages).toStrictEqual([]);
			expect(result.output).toBe(code);
		});

		it("still reports other repeated entries", () => {
			expect.assertions(1);

			const code = lines(
				"const undefined = 1;",
				'it.each([undefined, 1, undefined, 1])("handles %s", (value) => {});'
			);

			expect(lint(code).messages).toMatchObject([{ ...duplicateCase, column: 35, line: 2 }]);
		});
	});
});
