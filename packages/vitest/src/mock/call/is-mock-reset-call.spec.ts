import { describe, expect, it } from "vitest";

import { identifier } from "../testing/identifier";
import { methodCall } from "../testing/method-call";
import { isMockResetCall } from "./is-mock-reset-call";

describe(isMockResetCall, () => {
	it.each(["mockReset", "mockRestore"])("should accept %s", (method) => {
		expect.assertions(1);

		expect(isMockResetCall(methodCall(identifier("spy"), method))).toBe(true);
	});

	it.each(["mockClear", "mockReturnValue"])("should reject %s", (method) => {
		expect.assertions(1);

		expect(isMockResetCall(methodCall(identifier("spy"), method))).toBe(false);
	});

	it("should reject computed access", () => {
		expect.assertions(1);

		expect(isMockResetCall(methodCall(identifier("spy"), "mockReset", { computed: true }))).toBe(false);
	});
});
