import type { AST } from "@angular/compiler";
import { ASTWithSource, parseTemplate, TmplAstIfBlock } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { unparenthesized } from "./unparenthesized";

function hasSource(expression: AST): expression is ASTWithSource {
	return expression instanceof ASTWithSource;
}

/** The text of the expression that `unparenthesized` gives for `expression`, written as the condition of an `@if`. */
function unwrapped(expression: string): string {
	const template = `@if (${expression}) {}`;
	const [block] = parseTemplate(template, "component.ts").nodes;

	if (!(block instanceof TmplAstIfBlock)) {
		throw new TypeError(`${template} has no @if`);
	}

	const condition = block.branches[0]?.expression;

	if (condition === null || condition === undefined || !hasSource(condition)) {
		throw new TypeError(`${template} has no condition`);
	}

	const { end, start } = unparenthesized(condition.ast).sourceSpan;

	return template.slice(start, end);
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
