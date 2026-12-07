import { callExpression, identifier, memberExpression } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { calledMethodName } from "./called-method-name";

describe(calledMethodName, () => {
	it("should return the called method", () => {
		expect.assertions(1);

		const call = callExpression(memberExpression(identifier("spy"), identifier("mockReset")));

		expect(calledMethodName(call)).toBe("mockReset");
	});

	it("should reject computed access", () => {
		expect.assertions(1);

		const call = callExpression(memberExpression(identifier("spy"), identifier("mockReset"), { computed: true }));

		expect(calledMethodName(call)).toBeNull();
	});

	it("should reject a plain function call", () => {
		expect.assertions(1);

		expect(calledMethodName(callExpression(identifier("mockReset")))).toBeNull();
	});
});
