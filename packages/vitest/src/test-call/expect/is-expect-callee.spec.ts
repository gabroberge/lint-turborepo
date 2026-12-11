import { identifier, memberExpression, parenthesizedExpression } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { isExpectCallee } from "./is-expect-callee";

describe(isExpectCallee, () => {
	it("should accept expect", () => {
		expect.assertions(1);

		expect(isExpectCallee(identifier("expect"))).toBe(true);
	});

	it("should accept a parenthesized expect", () => {
		expect.assertions(1);

		expect(isExpectCallee(parenthesizedExpression(identifier("expect")))).toBe(true);
	});

	it("should reject another identifier", () => {
		expect.assertions(1);

		expect(isExpectCallee(identifier("notExpect"))).toBe(false);
	});

	it("should reject a member access", () => {
		expect.assertions(2);

		expect(isExpectCallee(memberExpression(identifier("foo"), identifier("expect")))).toBe(false);
		expect(isExpectCallee(memberExpression(identifier("expect"), identifier("soft")))).toBe(false);
	});
});
