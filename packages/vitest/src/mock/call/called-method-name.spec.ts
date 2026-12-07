import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { identifier } from "../testing/identifier";
import { methodCall } from "../testing/method-call";
import { calledMethodName } from "./called-method-name";

describe(calledMethodName, () => {
	it("should return the called method", () => {
		expect.assertions(1);

		expect(calledMethodName(methodCall(identifier("spy"), "mockReset"))).toBe("mockReset");
	});

	it("should reject computed access", () => {
		expect.assertions(1);

		expect(calledMethodName(methodCall(identifier("spy"), "mockReset", { computed: true }))).toBeNull();
	});

	it("should reject a plain function call", () => {
		expect.assertions(1);

		const call = {
			arguments: [],
			callee: identifier("mockReset"),
			optional: false,
			type: "CallExpression"
		} as unknown as ESTree.CallExpression;

		expect(calledMethodName(call)).toBeNull();
	});
});
