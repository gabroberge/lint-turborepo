import { callExpression, identifier, memberExpression } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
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

		const call = callExpression(memberExpression(identifier("vi"), identifier("fn")));
		const awaitedCall = {
			...call,
			callee: { argument: call.callee, type: "AwaitExpression" }
		} as unknown as ESTree.CallExpression;

		expect(isViOrJestMethodCall(awaitedCall, "fn")).toBe(true);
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
