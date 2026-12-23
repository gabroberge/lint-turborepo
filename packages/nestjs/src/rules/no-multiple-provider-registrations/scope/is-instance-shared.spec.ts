import { describe, expect, it } from "vitest";

import { isInstanceShared } from "./is-instance-shared";

describe(isInstanceShared, () => {
	describe("a scope that keeps one instance for the consumers of a module", () => {
		it.each([
			["the default scope", "default"],
			["the request scope", "request"],
			["no declared scope", null]
		] as const)("is shared for %s", (_, scope) => {
			expect.assertions(1);

			expect(isInstanceShared(scope)).toBe(true);
		});
	});

	describe("a scope that may give each consumer its own instance", () => {
		it.each([
			["the transient scope", "transient"],
			["a scope that cannot be read", "unknown"]
		] as const)("is not shared for %s", (_, scope) => {
			expect.assertions(1);

			expect(isInstanceShared(scope)).toBe(false);
		});
	});
});
