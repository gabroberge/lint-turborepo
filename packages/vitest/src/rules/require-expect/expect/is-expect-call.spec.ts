import { callExpression, identifier, memberExpression, parenthesizedExpression } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { isExpectCall } from "./is-expect-call";

describe(isExpectCall, () => {
	it("should recognize expect()", () => {
		expect.assertions(1);

		expect(isExpectCall(callExpression(identifier("expect")))).toBe(true);
	});

	it("should recognize expect(x).toBe()", () => {
		expect.assertions(1);

		const matcher = memberExpression(callExpression(identifier("expect")), identifier("toBe"));

		expect(isExpectCall(callExpression(matcher))).toBe(true);
	});

	it("should recognize expect.assertions()", () => {
		expect.assertions(1);

		expect(isExpectCall(callExpression(memberExpression(identifier("expect"), identifier("assertions"))))).toBe(
			true
		);
	});

	it("should unwrap a parenthesized callee", () => {
		expect.assertions(1);

		expect(isExpectCall(callExpression(parenthesizedExpression(identifier("expect"))))).toBe(true);
	});

	it("should reject notExpect()", () => {
		expect.assertions(1);

		expect(isExpectCall(callExpression(identifier("notExpect")))).toBe(false);
	});

	it("should reject foo.expect()", () => {
		expect.assertions(1);

		expect(isExpectCall(callExpression(memberExpression(identifier("foo"), identifier("expect"))))).toBe(false);
	});
});
