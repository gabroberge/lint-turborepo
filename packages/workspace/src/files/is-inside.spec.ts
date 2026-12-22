import { describe, expect, it } from "vitest";

import { isInside } from "./is-inside";

describe(isInside, () => {
	describe("a file at or below the directory", () => {
		it.each(["/repo/dist/index.js", "/repo/dist/mail/index.js"])("holds %s", (file) => {
			expect.assertions(1);

			expect(isInside("/repo/dist", file)).toBe(true);
		});
	});

	describe("a file elsewhere", () => {
		it.each(["/repo/src/index.ts", "/repo/dist-old/index.js", "/repo/dist"])("does not hold %s", (file) => {
			expect.assertions(1);

			expect(isInside("/repo/dist", file)).toBe(false);
		});
	});
});
