import { lines } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { noConditionalReassignmentRule } from "./no-conditional-reassignment";
import { lint } from "./testing/lint";

const conditionalReassignment = {
	messageId: "conditionalReassignment",
	ruleId: "typescript/no-conditional-reassignment"
};

describe("no-conditional-reassignment meta", () => {
	it("errors by default", () => {
		expect.assertions(1);

		expect(noConditionalReassignmentRule.defaultSeverity).toBe("error");
	});

	it("is not recommended", () => {
		expect.assertions(1);

		expect(noConditionalReassignmentRule.meta?.docs?.recommended).toBeUndefined();
	});

	it("offers no autofix", () => {
		expect.assertions(1);

		expect(noConditionalReassignmentRule.meta?.fixable).toBeUndefined();
	});
});

describe("no-conditional-reassignment", () => {
	describe("when an if selects the value of a let", () => {
		it.each([
			["an if", lines("let result = 1;", "if (condition) {", "\tresult = 2;", "}")],
			[
				"an if/else",
				lines("let result = 1;", "if (condition) {", "\tresult = 2;", "} else {", "\tresult = 3;", "}")
			],
			[
				"an else if",
				lines(
					'let status = "inactive";',
					"if (account.suspended) {",
					'\tstatus = "suspended";',
					"} else if (account.active) {",
					'\tstatus = "active";',
					"}"
				)
			],
			[
				"an else if ending with an else",
				lines(
					"let result = 1;",
					"if (first) {",
					"\tresult = 2;",
					"} else if (second) {",
					"\tresult = 3;",
					"} else {",
					"\tresult = 4;",
					"}"
				)
			],
			["branches without braces", lines("let result = 1;", "if (condition) result = 2;", "else result = 3;")],
			["a type annotation", lines("let result: number = 1;", "if (condition) {", "\tresult = 2;", "}")],
			[
				"no initializer and a final else",
				lines("let result: number;", "if (condition) {", "\tresult = 2;", "} else {", "\tresult = 3;", "}")
			],
			[
				"a value computed from other variables",
				lines("let result = base;", "if (condition) {", "\tresult = compute(other, base);", "}")
			]
		])("reports %s", (_, code) => {
			expect.assertions(1);

			expect(lint(code).messages).toMatchObject([conditionalReassignment]);
		});

		it.each([
			[
				"a function",
				lines(
					"function load() {",
					"\tlet result = 1;",
					"\tif (condition) {",
					"\t\tresult = 2;",
					"\t}",
					"\treturn result;",
					"}"
				)
			],
			[
				"an arrow function",
				lines(
					"const load = () => {",
					"\tlet result = 1;",
					"\tif (condition) {",
					"\t\tresult = 2;",
					"\t}",
					"\treturn result;",
					"};"
				)
			],
			[
				"a class method",
				lines(
					"class Store {",
					"\tload() {",
					"\t\tlet result = 1;",
					"\t\tif (condition) {",
					"\t\t\tresult = 2;",
					"\t\t}",
					"\t\treturn result;",
					"\t}",
					"}"
				)
			],
			[
				"a switch case",
				lines(
					"switch (kind) {",
					"\tcase 1: {",
					"\t\tlet result = 1;",
					"\t\tif (condition) {",
					"\t\t\tresult = 2;",
					"\t\t}",
					"\t\tuse(result);",
					"\t}",
					"}"
				)
			],
			[
				"a loop body",
				lines(
					"for (const item of items) {",
					"\tlet result = 1;",
					"\tif (item.active) {",
					"\t\tresult = 2;",
					"\t}",
					"\tuse(result);",
					"}"
				)
			],
			[
				"a static block",
				lines(
					"class Store {",
					"\tstatic {",
					"\t\tlet result = 1;",
					"\t\tif (condition) {",
					"\t\t\tresult = 2;",
					"\t\t}",
					"\t}",
					"}"
				)
			]
		])("reports it in %s", (_, code) => {
			expect.assertions(1);

			expect(lint(code).messages).toMatchObject([conditionalReassignment]);
		});

		it("reports it on the declared identifier, once", () => {
			expect.assertions(1);

			const result = lint(
				lines("let result = 1;", "if (first) {", "\tresult = 2;", "} else if (second) {", "\tresult = 3;", "}")
			);

			expect(result.messages).toMatchObject([
				{
					column: 5,
					endColumn: 11,
					line: 1,
					message:
						"Declare `result` with `const` and select its value in a named function instead of reassigning it in an `if`."
				}
			]);
		});

		it("reports a variable that is read after the if, closures included", () => {
			expect.assertions(1);

			const result = lint(
				lines(
					"let result = 1;",
					"if (condition) {",
					"\tresult = 2;",
					"}",
					"use(result);",
					"onChange(() => use(result));"
				)
			);

			expect(result.messages).toMatchObject([conditionalReassignment]);
		});
	});

	describe("when a variable of the same name is in another scope", () => {
		it("reports the outer variable when an inner one of the same name is updated", () => {
			expect.assertions(1);

			const result = lint(
				lines(
					"let count = 1;",
					"if (condition) {",
					"\tcount = 2;",
					"}",
					"function tally(items) {",
					"\tlet count = 0;",
					"\tfor (const item of items) {",
					"\t\tcount += item;",
					"\t}",
					"\treturn count;",
					"}"
				)
			);

			expect(result.messages).toMatchObject([{ ...conditionalReassignment, line: 1 }]);
		});

		it("reports the inner variable when an outer one of the same name is updated", () => {
			expect.assertions(1);

			const result = lint(
				lines(
					"let count = 0;",
					"for (const item of items) {",
					"\tcount += item;",
					"}",
					"function label() {",
					"\tlet count = 1;",
					"\tif (condition) {",
					"\t\tcount = 2;",
					"\t}",
					"\treturn count;",
					"}"
				)
			);

			expect(result.messages).toMatchObject([{ ...conditionalReassignment, line: 6 }]);
		});

		it("reports the outer variable when a parameter of the same name is reassigned", () => {
			expect.assertions(1);

			const result = lint(
				lines(
					"let value = 1;",
					"if (condition) {",
					"\tvalue = 2;",
					"}",
					"function reset(value) {",
					"\tvalue = 0;",
					"}"
				)
			);

			expect(result.messages).toMatchObject([conditionalReassignment]);
		});
	});

	describe("when the variable holds evolving state", () => {
		it.each([
			[
				"a loop counter",
				lines(
					"let index = 0;",
					"if (skipFirst) {",
					"\tindex = 1;",
					"}",
					"while (index < items.length) {",
					"\tindex++;",
					"}"
				)
			],
			[
				"an accumulator",
				lines(
					"let total = 0;",
					"if (hasBase) {",
					"\ttotal = base;",
					"}",
					"for (const item of items) {",
					"\ttotal += item;",
					"}"
				)
			],
			[
				"a traversal cursor",
				lines(
					"let node = start;",
					"if (fromRoot) {",
					"\tnode = root;",
					"}",
					"while (node) {",
					"\tnode = node.parent;",
					"}"
				)
			],
			[
				"a variable reassigned in a second if",
				lines("let result = 1;", "if (first) {", "\tresult = 2;", "}", "if (second) {", "\tresult = 3;", "}")
			],
			[
				"a variable reassigned in a closure",
				lines(
					"let result = 1;",
					"if (condition) {",
					"\tresult = 2;",
					"}",
					"onChange(() => {",
					"\tresult = 3;",
					"});"
				)
			],
			[
				"a variable reassigned in a function declared before",
				lines(
					"function reset() {",
					"\tresult = 0;",
					"}",
					"let result = 1;",
					"if (condition) {",
					"\tresult = 2;",
					"}"
				)
			],
			[
				"a variable reassigned by destructuring",
				lines("let result = 1;", "if (condition) {", "\tresult = 2;", "}", "[result] = pair;")
			],
			[
				"a variable reassigned by a for...of",
				lines("let result = 1;", "if (condition) {", "\tresult = 2;", "}", "for (result of items) {}")
			]
		])("does not report %s", (_, code) => {
			expect.assertions(1);

			expect(lint(code).messages).toStrictEqual([]);
		});

		it.each([
			["a compound assignment", lines("let result = 1;", "if (condition) {", "\tresult += 2;", "}")],
			["an increment", lines("let result = 1;", "if (condition) {", "\tresult++;", "}")],
			["a logical assignment", lines("let result = value;", "if (condition) {", "\tresult ??= fallback;", "}")],
			[
				"a self-referencing assignment",
				lines("let result = 1;", "if (condition) {", "\tresult = result + 1;", "}")
			],
			[
				"a call on its own value",
				lines("let result = input;", "if (condition) {", "\tresult = normalize(result);", "}")
			],
			[
				"a self-reference in another branch",
				lines("let result = 1;", "if (condition) {", "\tresult = 2;", "} else {", "\tresult = result * 2;", "}")
			],
			["a condition on its own value", lines("let result = input;", "if (result < 0) {", "\tresult = 0;", "}")],
			[
				"a compound assignment in an else",
				lines("let result = 1;", "if (condition) {", "\tresult = 2;", "} else {", "\tresult -= 1;", "}")
			]
		])("does not report %s in the if", (_, code) => {
			expect.assertions(1);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("when the if does more than select a value", () => {
		it.each([
			["a property assignment", lines("let options = {};", "if (condition) {", "\toptions.force = true;", "}")],
			["an object mutation", lines("let items = [];", "if (condition) {", "\titems.push(1);", "}")],
			[
				"another statement in the branch",
				lines("let result = 1;", "if (condition) {", "\tlog();", "\tresult = 2;", "}")
			],
			["an empty branch", lines("let result = 1;", "if (condition) {", "} else {", "\tresult = 2;", "}")],
			[
				"an else that does something else",
				lines("let result = 1;", "if (condition) {", "\tresult = 2;", "} else {", "\tlog();", "}")
			],
			[
				"an else if that does something else",
				lines("let result = 1;", "if (first) {", "\tresult = 2;", "} else if (second) {", "\tthrow error;", "}")
			],
			["an assignment to another variable", lines("let result = 1;", "if (condition) {", "\tother = 2;", "}")],
			[
				"branches that assign different variables",
				lines("let result = 1;", "if (condition) {", "\tresult = 2;", "} else {", "\tother = 3;", "}")
			],
			[
				"a variable declared in the branch",
				lines("let result = 1;", "if (condition) {", "\tlet result = 2;", "}")
			]
		])("does not report %s", (_, code) => {
			expect.assertions(1);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("when the declaration is outside the pattern", () => {
		it.each([
			[
				"a statement between the declaration and the if",
				lines("let result = 1;", "log();", "if (condition) {", "\tresult = 2;", "}")
			],
			["a var", lines("var result = 1;", "if (condition) {", "\tresult = 2;", "}")],
			["several declarators", lines("let result = 1, other = 2;", "if (condition) {", "\tresult = 3;", "}")],
			["a destructuring declaration", lines("let [result] = pair;", "if (condition) {", "\tresult = 2;", "}")],
			[
				"a definite assignment",
				lines("let result!: number;", "if (condition) {", "\tresult = 2;", "} else {", "\tresult = 3;", "}")
			],
			["an exported declaration", lines("export let result = 1;", "if (condition) {", "\tresult = 2;", "}")],
			["no initializer and no else", lines("let result;", "if (condition) {", "\tresult = 2;", "}")],
			[
				"no initializer and no final else",
				lines("let result;", "if (first) {", "\tresult = 2;", "} else if (second) {", "\tresult = 3;", "}")
			],
			["a for initializer", lines("for (let index = 0; index < 3; index++) {", "\tuse(index);", "}")]
		])("does not report %s", (_, code) => {
			expect.assertions(1);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});
});
