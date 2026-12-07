import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { identifier } from "../testing/identifier";
import { methodCall } from "../testing/method-call";
import { isViOrJestMethodCall } from "./is-vi-or-jest-method-call";

describe(isViOrJestMethodCall, () => {
	it.each(["vi", "jest"])("should accept %s.restoreAllMocks", (object) => {
		expect.assertions(1);

		expect(isViOrJestMethodCall(methodCall(identifier(object), "restoreAllMocks"), "restoreAllMocks")).toBe(true);
	});

	it("should accept an optional callee", () => {
		expect.assertions(1);

		expect(isViOrJestMethodCall(methodCall(identifier("vi"), "fn", { optional: true }), "fn")).toBe(true);
	});

	it("should accept an awaited callee", () => {
		expect.assertions(1);

		const call = methodCall(identifier("vi"), "fn");
		const awaitedCall = {
			...call,
			callee: { argument: call.callee, type: "AwaitExpression" }
		} as unknown as ESTree.CallExpression;

		expect(isViOrJestMethodCall(awaitedCall, "fn")).toBe(true);
	});

	it("should reject another method", () => {
		expect.assertions(1);

		expect(isViOrJestMethodCall(methodCall(identifier("vi"), "resetAllMocks"), "restoreAllMocks")).toBe(false);
	});

	it("should reject computed access", () => {
		expect.assertions(1);

		expect(isViOrJestMethodCall(methodCall(identifier("vi"), "spyOn", { computed: true }), "spyOn")).toBe(false);
	});

	it("should reject another object", () => {
		expect.assertions(1);

		expect(isViOrJestMethodCall(methodCall(identifier("mock"), "spyOn"), "spyOn")).toBe(false);
	});
});
