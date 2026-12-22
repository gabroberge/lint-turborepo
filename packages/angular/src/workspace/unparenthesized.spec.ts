import { describe, expect, it } from "vitest";

import { parsedExpression } from "./testing/parsed-expression";
import { unparenthesized } from "./unparenthesized";

/** The text of the expression that `unparenthesized` gives for `expression`. */
function unwrapped(expression: string): string {
	const { ast, textOf } = parsedExpression(expression);

	return textOf(unparenthesized(ast));
}

describe(unparenthesized, () => {
	it.each([
		["parentheses", "(a + b)", "a + b"],
		["nested parentheses", "((a))", "a"],
		["a call inside parentheses", "(a())", "a()"]
	])("gives what %s hold", (_name, expression, expected) => {
		expect.assertions(1);

		expect(unwrapped(expression)).toBe(expected);
	});

	it.each([
		["a read", "a"],
		["a binary expression with a group", "(a) + b"]
	])("gives %s itself", (_name, expression) => {
		expect.assertions(1);

		expect(unwrapped(expression)).toBe(expression);
	});
});
