import { awaitExpression, callExpression, identifier, memberExpression } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { isViOrJestMethodCall } from "./is-vi-or-jest-method-call";

describe(isViOrJestMethodCall, () => {
	it.each(["vi", "jest"])("should accept %s.restoreAllMocks", (object) => {
		expect.assertions(1);

		const call = callExpression(memberExpression(identifier(object), identifier("restoreAllMocks")));

		expect(isViOrJestMethodCall(call, "restoreAllMocks")).toBe(true);
	});

	it("should accept an optional callee", () => {
		expect.assertions(1);

		const call = callExpression(memberExpression(identifier("vi"), identifier("fn"), { optional: true }));

		expect(isViOrJestMethodCall(call, "fn")).toBe(true);
	});

	it("should accept an awaited callee", () => {
		expect.assertions(1);

		const awaitedCallee = awaitExpression(memberExpression(identifier("vi"), identifier("fn")));

		expect(isViOrJestMethodCall(callExpression(awaitedCallee), "fn")).toBe(true);
	});

	it("should reject another method", () => {
		expect.assertions(1);

		const call = callExpression(memberExpression(identifier("vi"), identifier("resetAllMocks")));

		expect(isViOrJestMethodCall(call, "restoreAllMocks")).toBe(false);
	});

	it("should reject computed access", () => {
		expect.assertions(1);

		const call = callExpression(memberExpression(identifier("vi"), identifier("spyOn"), { computed: true }));

		expect(isViOrJestMethodCall(call, "spyOn")).toBe(false);
	});

	it("should reject another object", () => {
		expect.assertions(1);

		const call = callExpression(memberExpression(identifier("mock"), identifier("spyOn")));

		expect(isViOrJestMethodCall(call, "spyOn")).toBe(false);
	});
});
