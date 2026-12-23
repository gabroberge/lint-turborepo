import {
	arrowFunctionExpression,
	callExpression,
	expressionStatement,
	identifier,
	parenthesizedExpression,
	stringLiteral,
	tsAsExpression,
	unsetRootParent,
	withParents
} from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { callOfArgument } from "./call-of-argument";

describe(callOfArgument, () => {
	it("should return the call that receives the argument", () => {
		expect.assertions(1);

		const callback = arrowFunctionExpression();
		const call = withParents(callExpression(identifier("describe"), [stringLiteral("suite"), callback]));

		expect(callOfArgument(callback)).toBe(call);
	});

	it("should climb through transparent wrappers", () => {
		expect.assertions(1);

		const callback = arrowFunctionExpression();
		const wrapped = tsAsExpression(parenthesizedExpression(callback));
		const call = withParents(callExpression(identifier("describe"), [wrapped]));

		expect(callOfArgument(callback)).toBe(call);
	});

	it("should reject the callee of a call", () => {
		expect.assertions(1);

		const callee = arrowFunctionExpression();
		withParents(callExpression(callee));

		expect(callOfArgument(callee)).toBeNull();
	});

	it("should reject a node that is not an argument", () => {
		expect.assertions(1);

		const callback = arrowFunctionExpression();
		withParents(expressionStatement(callback));

		expect(callOfArgument(callback)).toBeNull();
	});

	it("should reject a wrapped root whose parent is undefined", () => {
		expect.assertions(1);

		const callback = arrowFunctionExpression();
		withParents(parenthesizedExpression(callback));
		unsetRootParent(callback);

		expect(callOfArgument(callback)).toBeNull();
	});
});
