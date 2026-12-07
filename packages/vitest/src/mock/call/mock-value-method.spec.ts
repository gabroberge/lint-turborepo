import { describe, expect, it } from "vitest";

import { identifier } from "../testing/identifier";
import { methodCall } from "../testing/method-call";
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

		expect(mockValueMethod(methodCall(identifier("spy"), method))).toBe(method);
	});

	it.each(["mockReset", "mockRestore", "mockClear", "mockName"])("should reject %s", (method) => {
		expect.assertions(1);

		expect(mockValueMethod(methodCall(identifier("spy"), method))).toBeNull();
	});

	it("should reject computed access", () => {
		expect.assertions(1);

		expect(mockValueMethod(methodCall(identifier("spy"), "mockReturnValue", { computed: true }))).toBeNull();
	});
});
