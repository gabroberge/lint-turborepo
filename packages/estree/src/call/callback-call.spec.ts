import { arrowFunctionExpression, callExpression, identifier, withParents } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import type { FunctionNode } from "../function/function-node";
import { callbackCall } from "./callback-call";
import { lastFunctionArgument } from "./last-function-argument";

function firstArgument(call: ESTree.CallExpression): FunctionNode | null {
	const [first] = call.arguments;
	if (first?.type !== "ArrowFunctionExpression") {
		return null;
	}

	return first;
}

describe(callbackCall, () => {
	it("should return the call whose callback is the function", () => {
		expect.assertions(1);

		const callback = arrowFunctionExpression();
		const call = withParents(callExpression(identifier("run"), [callback]));

		expect(callbackCall(callback, lastFunctionArgument)).toBe(call);
	});

	it("should reject an argument the call does not pick as its callback", () => {
		expect.assertions(1);

		const callback = arrowFunctionExpression();
		withParents(callExpression(identifier("run"), [arrowFunctionExpression(), callback]));

		expect(callbackCall(callback, firstArgument)).toBeNull();
	});

	it("should reject a call without a callback", () => {
		expect.assertions(1);

		const callback = arrowFunctionExpression();
		withParents(callExpression(identifier("run"), [callback]));

		expect(callbackCall(callback, () => null)).toBeNull();
	});

	it("should reject a function that is not an argument", () => {
		expect.assertions(1);

		const callback = arrowFunctionExpression();
		withParents(callExpression(callback));

		expect(callbackCall(callback, lastFunctionArgument)).toBeNull();
	});
});
