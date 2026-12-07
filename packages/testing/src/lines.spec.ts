import { describe, expect, it } from "vitest";

import { lines } from "./lines";

describe(lines, () => {
	it("joins the rows and ends with a newline", () => {
		expect.assertions(1);

		expect(lines("a", "b")).toBe("a\nb\n");
	});

	it("returns a single newline without rows", () => {
		expect.assertions(1);

		expect(lines()).toBe("\n");
	});
});
