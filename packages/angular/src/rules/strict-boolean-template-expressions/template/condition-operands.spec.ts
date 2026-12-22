import { parseTemplate, TmplAstIfBlock } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { conditionOperands } from "./condition-operands";

/** The text of the operands of `condition`, written as the condition of an `@if`. */
function operands(condition: string): string[] {
	const template = `@if (${condition}) {}`;
	const [block] = parseTemplate(template, "component.ts").nodes;
	const expression = block instanceof TmplAstIfBlock && block.branches[0]?.expression;

	if (expression === false || expression === null || expression === undefined) {
		throw new TypeError(`${template} has no condition`);
	}

	return conditionOperands(expression).map((operand) =>
		template.slice(operand.sourceSpan.start, operand.sourceSpan.end)
	);
}

describe(conditionOperands, () => {
	it.each([
		["a read", "open", ["open"]],
		["a call", "open()", ["open()"]],
		["a comparison", "a === b", ["a === b"]],
		["a ternary", "a ? b : c", ["a ? b : c"]],
		["a pipe expression", "items | async", ["items | async"]],
		["an operation with ??", "a ?? b", ["a ?? b"]]
	])("gives %s itself", (_name, condition, expected) => {
		expect.assertions(1);

		expect(operands(condition)).toStrictEqual(expected);
	});

	it.each([
		["&&", "a && b", ["a", "b"]],
		["||", "a || b", ["a", "b"]],
		["a chain", "a && b || c", ["a", "b", "c"]]
	])("gives both operands of %s", (_name, condition, expected) => {
		expect.assertions(1);

		expect(operands(condition)).toStrictEqual(expected);
	});

	it("gives what parentheses hold", () => {
		expect.assertions(1);

		expect(operands("((a) && (b || c))")).toStrictEqual(["a", "b", "c"]);
	});

	it("gives nothing for a negation", () => {
		expect.assertions(1);

		expect(operands("!a")).toStrictEqual([]);
	});

	it("gives the other operand of an operation with a negation", () => {
		expect.assertions(1);

		expect(operands("!a && b")).toStrictEqual(["b"]);
	});
});
