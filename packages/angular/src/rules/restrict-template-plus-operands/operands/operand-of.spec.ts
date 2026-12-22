import { describe, expect, it } from "vitest";

import { templatePluses } from "../template/template-pluses";
import { inlineContext } from "../testing/inline-context";
import { operandOf } from "./operand-of";

/** What `operandOf` gives for the left and right operands of the first `+` of a component whose template is `{{ expression }}`. */
function operands(expression: string): unknown[] {
	const { context } = inlineContext(`{{ ${expression} }}`);
	const [plus] = templatePluses(context.nodes);

	if (plus === undefined) {
		throw new TypeError(`${expression} has no +`);
	}

	return [plus.left, plus.right].map((side) => {
		const operand = operandOf(context, side);

		if (operand === null) {
			return null;
		}

		return {
			isAny: operand.isAny,
			isString: operand.isString,
			poor: [...operand.poor].toSorted(),
			type: operand.type
		};
	});
}

describe(operandOf, { timeout: 60_000 }, () => {
	it("tells a string from a number", () => {
		expect.assertions(1);

		expect(operands("title + price")).toStrictEqual([
			{ isAny: false, isString: true, poor: [], type: "string" },
			{ isAny: false, isString: false, poor: [], type: "number" }
		]);
	});

	it("tells a string literal", () => {
		expect.assertions(1);

		expect(operands("'a' + order()")).toStrictEqual([
			{ isAny: false, isString: true, poor: [], type: '"a"' },
			{ isAny: false, isString: false, poor: ["object"], type: "Order" }
		]);
	});

	it("tells a template literal, which Angular gives no type, from a string", () => {
		expect.assertions(1);

		expect(operands("\\`a\\` + price")).toStrictEqual([
			{ isAny: false, isString: true, poor: [], type: "string" },
			{ isAny: false, isString: false, poor: [], type: "number" }
		]);
	});

	it("tells the kinds of values of a union that stringify poorly", () => {
		expect.assertions(1);

		expect(operands("dueDate() + page")).toStrictEqual([
			{ isAny: false, isString: false, poor: ["nullish"], type: "string | undefined" },
			{ isAny: false, isString: false, poor: ["function"], type: "Signal<number>" }
		]);
	});

	it("tells any", () => {
		expect.assertions(1);

		expect(operands("payload.id + 1")).toStrictEqual([
			{ isAny: true, isString: false, poor: [], type: "any" },
			{ isAny: false, isString: false, poor: [], type: "1" }
		]);
	});

	it("does not tell any for a value cast with $any", () => {
		expect.assertions(1);

		expect(operands("$any(order()) + 1")).toMatchObject([{ isAny: false }, { isAny: false }]);
	});

	it("does not tell any for a name Angular could not resolve, which the compiler reports", () => {
		expect.assertions(1);

		expect(operands("undeclared + 1")).toMatchObject([{ isAny: false }, { isAny: false }]);
	});

	it("does not tell any for an operand that is itself a +", () => {
		expect.assertions(1);

		expect(operands("(payload.id + 1) + 2")).toMatchObject([{ isAny: false }, { isAny: false }]);
	});

	it("looks through parentheses", () => {
		expect.assertions(1);

		expect(operands("(title) + 1")).toMatchObject([{ isString: true, type: "string" }, expect.anything()]);
	});
});
