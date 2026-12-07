import {
	arrowFunctionExpression,
	callExpression,
	identifier,
	memberExpression,
	stringLiteral
} from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { isExecutableTest } from "./is-executable-test";

const title = stringLiteral("is defined");

describe(isExecutableTest, () => {
	it("should accept an it callback", () => {
		expect.assertions(1);

		expect(isExecutableTest(callExpression(identifier("it"), [title, arrowFunctionExpression()]))).toBe(true);
	});

	it("should accept a test callback", () => {
		expect.assertions(1);

		expect(isExecutableTest(callExpression(identifier("test"), [title, arrowFunctionExpression()]))).toBe(true);
	});

	it("should accept a callback passed by identifier", () => {
		expect.assertions(1);

		expect(isExecutableTest(callExpression(identifier("it"), [title, identifier("runCase")]))).toBe(true);
	});

	it("should accept a callback passed by member", () => {
		expect.assertions(1);

		const callback = memberExpression(identifier("helpers"), identifier("run"));

		expect(isExecutableTest(callExpression(identifier("it"), [title, callback]))).toBe(true);
	});

	it("should accept a skipped test with a callback", () => {
		expect.assertions(1);

		const callee = memberExpression(identifier("it"), identifier("skip"));

		expect(isExecutableTest(callExpression(callee, [title, arrowFunctionExpression()]))).toBe(true);
	});

	it("should accept the call that receives an each callback", () => {
		expect.assertions(1);

		const factory = callExpression(memberExpression(identifier("it"), identifier("each")));

		expect(
			isExecutableTest(callExpression(factory, [stringLiteral("returns %s"), arrowFunctionExpression()]))
		).toBe(true);
	});

	it("should reject it.todo even with a callback", () => {
		expect.assertions(1);

		const callee = memberExpression(identifier("it"), identifier("todo"));

		expect(
			isExecutableTest(callExpression(callee, [stringLiteral("returns the result"), arrowFunctionExpression()]))
		).toBe(false);
	});

	it("should reject a factory call", () => {
		expect.assertions(1);

		expect(isExecutableTest(callExpression(memberExpression(identifier("it"), identifier("each"))))).toBe(false);
	});

	it("should reject a skipped test without a callback", () => {
		expect.assertions(1);

		const callee = memberExpression(identifier("it"), identifier("skip"));

		expect(isExecutableTest(callExpression(callee, [stringLiteral("returns the result")]))).toBe(false);
	});

	it("should reject a call that is not it or test", () => {
		expect.assertions(1);

		const node = callExpression(identifier("describe"), [stringLiteral("Worker"), arrowFunctionExpression()]);

		expect(isExecutableTest(node)).toBe(false);
	});
});
