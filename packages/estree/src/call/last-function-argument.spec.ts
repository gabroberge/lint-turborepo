import {
	arrowFunctionExpression,
	awaitExpression,
	callExpression,
	identifier,
	numericLiteral,
	parenthesizedExpression,
	spreadElement,
	tsAsExpression
} from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { lastFunctionArgument } from "./last-function-argument";

describe(lastFunctionArgument, () => {
	it("should return the last written function", () => {
		expect.assertions(1);

		const first = arrowFunctionExpression();
		const last = arrowFunctionExpression();

		expect(lastFunctionArgument(callExpression(identifier("it"), [first, last]))).toBe(last);
	});

	it("should skip a trailing non-function argument", () => {
		expect.assertions(1);

		const callback = arrowFunctionExpression();

		expect(lastFunctionArgument(callExpression(identifier("it"), [callback, numericLiteral(1000)]))).toBe(callback);
	});

	it("should unwrap a parenthesized function", () => {
		expect.assertions(1);

		const callback = arrowFunctionExpression();
		const wrapped = parenthesizedExpression(callback);

		expect(lastFunctionArgument(callExpression(identifier("beforeEach"), [wrapped]))).toBe(callback);
	});

	it("should unwrap a type assertion", () => {
		expect.assertions(1);

		const callback = arrowFunctionExpression();

		expect(lastFunctionArgument(callExpression(identifier("it"), [tsAsExpression(callback)]))).toBe(callback);
	});

	it("should ignore an awaited function", () => {
		expect.assertions(1);

		const awaited = awaitExpression(arrowFunctionExpression());

		expect(lastFunctionArgument(callExpression(identifier("it"), [awaited]))).toBeNull();
	});

	it("should ignore a function passed by reference", () => {
		expect.assertions(1);

		expect(lastFunctionArgument(callExpression(identifier("beforeEach"), [identifier("setup")]))).toBeNull();
	});

	it("should ignore a spread argument", () => {
		expect.assertions(1);

		const spread = spreadElement(arrowFunctionExpression());

		expect(lastFunctionArgument(callExpression(identifier("it"), [spread]))).toBeNull();
	});
});
