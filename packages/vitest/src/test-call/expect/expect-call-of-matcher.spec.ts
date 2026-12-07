import { describe, expect, it } from "vitest";

import { call } from "../testing/call";
import { identifier } from "../testing/identifier";
import { member } from "../testing/member";
import { expectCallOfMatcher } from "./expect-call-of-matcher";

describe(expectCallOfMatcher, () => {
	it("should return the expect call of a matcher", () => {
		expect.assertions(1);

		const expectCall = call(identifier("expect"), [identifier("value")]);

		expect(expectCallOfMatcher(call(member(expectCall, "toBe")))).toBe(expectCall);
	});

	it.each(["not", "resolves", "rejects"])("should walk through .%s", (modifier) => {
		expect.assertions(1);

		const expectCall = call(identifier("expect"), [identifier("value")]);

		expect(expectCallOfMatcher(call(member(member(expectCall, modifier), "toBe")))).toBe(expectCall);
	});

	it("should reject expect.soft", () => {
		expect.assertions(1);

		const softCall = call(member(identifier("expect"), "soft"), [identifier("value")]);

		expect(expectCallOfMatcher(call(member(softCall, "toBe")))).toBeNull();
	});

	it("should reject expect.assertions", () => {
		expect.assertions(1);

		expect(expectCallOfMatcher(call(member(identifier("expect"), "assertions")))).toBeNull();
	});

	it("should reject the expect call itself", () => {
		expect.assertions(1);

		expect(expectCallOfMatcher(call(identifier("expect"), [identifier("value")]))).toBeNull();
	});

	it("should reject a chain broken by another call", () => {
		expect.assertions(1);

		const expectCall = call(identifier("expect"), [identifier("value")]);
		const other = call(member(expectCall, "toBe"));

		expect(expectCallOfMatcher(call(member(other, "then")))).toBeNull();
	});
});
