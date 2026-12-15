import { describe, expect, it } from "vitest";

import { isExposed } from "./is-exposed";

describe(isExposed, () => {
	describe("string pattern", () => {
		it("hides the paths starting with it", () => {
			expect.assertions(2);

			expect(isExposed("internal/repository.ts", "internal")).toBe(false);
			expect(isExposed("internals.ts", "internal")).toBe(false);
		});

		it("exposes the other paths", () => {
			expect.assertions(1);

			expect(isExposed("api.ts", "internal")).toBe(true);
		});
	});

	describe("regular expression pattern", () => {
		it("hides the paths it matches", () => {
			expect.assertions(2);

			expect(isExposed("private/secret.ts", /^private\//)).toBe(false);
			expect(isExposed("api.ts", /^private\//)).toBe(true);
		});
	});
});
