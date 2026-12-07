import { arrowFunctionExpression, callExpression, identifier, numericLiteral } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { writtenCallbackFromCall } from "./written-callback-from-call";

describe(writtenCallbackFromCall, () => {
	it("should return the function written on the call", () => {
		expect.assertions(1);

		const callback = arrowFunctionExpression();

		expect(writtenCallbackFromCall(callExpression(identifier("beforeEach"), [callback]))).toBe(callback);
	});

	it("should take the last function argument", () => {
		expect.assertions(1);

		const callback = arrowFunctionExpression();
		const node = callExpression(identifier("beforeEach"), [numericLiteral(1000), callback]);

		expect(writtenCallbackFromCall(node)).toBe(callback);
	});

	it("should ignore a setup passed by identifier", () => {
		expect.assertions(1);

		expect(writtenCallbackFromCall(callExpression(identifier("beforeEach"), [identifier("arrange")]))).toBeNull();
	});
});
