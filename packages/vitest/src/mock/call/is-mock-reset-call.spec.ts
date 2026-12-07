import { callExpression, identifier, memberExpression } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { isMockResetCall } from "./is-mock-reset-call";

describe(isMockResetCall, () => {
	it.each(["mockReset", "mockRestore"])("should accept %s", (method) => {
		expect.assertions(1);

		expect(isMockResetCall(callExpression(memberExpression(identifier("spy"), identifier(method))))).toBe(true);
	});

	it.each(["mockClear", "mockReturnValue"])("should reject %s", (method) => {
		expect.assertions(1);

		expect(isMockResetCall(callExpression(memberExpression(identifier("spy"), identifier(method))))).toBe(false);
	});

	it("should reject computed access", () => {
		expect.assertions(1);

		const call = callExpression(memberExpression(identifier("spy"), identifier("mockReset"), { computed: true }));

		expect(isMockResetCall(call)).toBe(false);
	});
});
