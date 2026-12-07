import { describe, expect, it } from "vitest";

import { lineStartOf } from "./line-start-of";

describe(lineStartOf, () => {
	it("returns 0 on the first line", () => {
		expect.assertions(1);

		expect(lineStartOf("abc", 2)).toBe(0);
	});

	it("returns the offset after the previous newline", () => {
		expect.assertions(1);

		expect(lineStartOf("ab\ncd", 4)).toBe(3);
	});

	it("returns the offset itself when it starts a line", () => {
		expect.assertions(1);

		expect(lineStartOf("ab\ncd", 3)).toBe(3);
	});
});
