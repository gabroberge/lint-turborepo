import {
	arrowFunctionExpression,
	callExpression,
	identifier,
	memberExpression,
	parenthesizedExpression
} from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { isBeforeEachCall } from "./is-before-each-call";

describe(isBeforeEachCall, () => {
	it("should accept beforeEach", () => {
		expect.assertions(1);

		expect(isBeforeEachCall(callExpression(identifier("beforeEach"), [arrowFunctionExpression()]))).toBe(true);
	});

	it("should accept a parenthesized beforeEach", () => {
		expect.assertions(1);

		const callee = parenthesizedExpression(identifier("beforeEach"));

		expect(isBeforeEachCall(callExpression(callee, [arrowFunctionExpression()]))).toBe(true);
	});

	it("should reject beforeAll", () => {
		expect.assertions(1);

		expect(isBeforeEachCall(callExpression(identifier("beforeAll"), [arrowFunctionExpression()]))).toBe(false);
	});

	it("should reject afterEach", () => {
		expect.assertions(1);

		expect(isBeforeEachCall(callExpression(identifier("afterEach"), [arrowFunctionExpression()]))).toBe(false);
	});

	it("should reject a member form", () => {
		expect.assertions(1);

		const callee = memberExpression(identifier("beforeEach"), identifier("skip"));

		expect(isBeforeEachCall(callExpression(callee, [arrowFunctionExpression()]))).toBe(false);
	});
});
