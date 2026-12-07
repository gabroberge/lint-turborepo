import { callExpression, identifier, memberExpression } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { mockValueMethod } from "./mock-value-method";

describe(mockValueMethod, () => {
	it.each([
		"mockReturnValue",
		"mockReturnValueOnce",
		"mockResolvedValue",
		"mockResolvedValueOnce",
		"mockRejectedValue",
		"mockRejectedValueOnce",
		"mockImplementation",
		"mockImplementationOnce"
	])("should return %s", (method) => {
		expect.assertions(1);

		expect(mockValueMethod(callExpression(memberExpression(identifier("spy"), identifier(method))))).toBe(method);
	});

	it.each(["mockReset", "mockRestore", "mockClear", "mockName"])("should reject %s", (method) => {
		expect.assertions(1);

		expect(mockValueMethod(callExpression(memberExpression(identifier("spy"), identifier(method))))).toBeNull();
	});

	it("should reject computed access", () => {
		expect.assertions(1);

		const callee = memberExpression(identifier("spy"), identifier("mockReturnValue"), { computed: true });

		expect(mockValueMethod(callExpression(callee))).toBeNull();
	});
});
