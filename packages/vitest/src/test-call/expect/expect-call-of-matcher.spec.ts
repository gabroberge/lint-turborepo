import { callExpression, identifier, memberExpression } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { expectCallOfMatcher } from "./expect-call-of-matcher";

describe(expectCallOfMatcher, () => {
	it("should return the expect call of a matcher", () => {
		expect.assertions(1);

		const expectCall = callExpression(identifier("expect"), [identifier("value")]);

		expect(expectCallOfMatcher(callExpression(memberExpression(expectCall, identifier("toBe"))))).toBe(expectCall);
	});

	it.each(["not", "resolves", "rejects"])("should walk through .%s", (modifier) => {
		expect.assertions(1);

		const expectCall = callExpression(identifier("expect"), [identifier("value")]);
		const matcher = memberExpression(memberExpression(expectCall, identifier(modifier)), identifier("toBe"));

		expect(expectCallOfMatcher(callExpression(matcher))).toBe(expectCall);
	});

	it("should reject expect.soft", () => {
		expect.assertions(1);

		const softCall = callExpression(memberExpression(identifier("expect"), identifier("soft")), [
			identifier("value")
		]);

		expect(expectCallOfMatcher(callExpression(memberExpression(softCall, identifier("toBe"))))).toBeNull();
	});

	it("should reject expect.assertions", () => {
		expect.assertions(1);

		const call = callExpression(memberExpression(identifier("expect"), identifier("assertions")));

		expect(expectCallOfMatcher(call)).toBeNull();
	});

	it("should reject the expect call itself", () => {
		expect.assertions(1);

		expect(expectCallOfMatcher(callExpression(identifier("expect"), [identifier("value")]))).toBeNull();
	});

	it("should reject a chain broken by another call", () => {
		expect.assertions(1);

		const expectCall = callExpression(identifier("expect"), [identifier("value")]);
		const other = callExpression(memberExpression(expectCall, identifier("toBe")));

		expect(expectCallOfMatcher(callExpression(memberExpression(other, identifier("then"))))).toBeNull();
	});
});
