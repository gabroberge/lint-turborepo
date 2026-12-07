import { callExpression, identifier, memberExpression } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { isSpyOnCall } from "./is-spy-on-call";

describe(isSpyOnCall, () => {
	it.each(["vi", "jest"])("should accept %s.spyOn", (object) => {
		expect.assertions(1);

		expect(isSpyOnCall(callExpression(memberExpression(identifier(object), identifier("spyOn"))))).toBe(true);
	});

	it("should reject vi.fn", () => {
		expect.assertions(1);

		expect(isSpyOnCall(callExpression(memberExpression(identifier("vi"), identifier("fn"))))).toBe(false);
	});

	it("should reject spyOn on another object", () => {
		expect.assertions(1);

		expect(isSpyOnCall(callExpression(memberExpression(identifier("sinon"), identifier("spyOn"))))).toBe(false);
	});
});
