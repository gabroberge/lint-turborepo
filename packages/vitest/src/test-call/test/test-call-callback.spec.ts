import {
	arrowFunctionExpression,
	callExpression,
	identifier,
	memberExpression,
	stringLiteral
} from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { testCallCallback } from "./test-call-callback";

const title = stringLiteral("runs");

describe(testCallCallback, () => {
	it.each(["it", "test"])("should return the body of %s", (name) => {
		expect.assertions(1);

		const body = arrowFunctionExpression();

		expect(testCallCallback(callExpression(identifier(name), [title, body]))).toBe(body);
	});

	it("should return the body of a modified test", () => {
		expect.assertions(1);

		const body = arrowFunctionExpression();
		const callee = memberExpression(identifier("it"), identifier("only"));

		expect(testCallCallback(callExpression(callee, [title, body]))).toBe(body);
	});

	it("should return the body of a parameterized test", () => {
		expect.assertions(1);

		const body = arrowFunctionExpression();
		const factory = callExpression(memberExpression(identifier("it"), identifier("each")), [
			arrowFunctionExpression()
		]);

		expect(testCallCallback(callExpression(factory, [title, body]))).toBe(body);
	});

	it("should reject the factory call of a parameterized test", () => {
		expect.assertions(1);

		const factory = callExpression(memberExpression(identifier("it"), identifier("each")), [
			arrowFunctionExpression()
		]);

		expect(testCallCallback(factory)).toBeNull();
	});

	it("should reject a describe", () => {
		expect.assertions(1);

		expect(testCallCallback(callExpression(identifier("describe"), [title, arrowFunctionExpression()]))).toBeNull();
	});
});
