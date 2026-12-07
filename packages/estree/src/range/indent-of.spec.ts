import { describe, expect, it } from "vitest";

import { indentOf } from "./indent-of";

describe(indentOf, () => {
	it("returns the tabs and spaces before the node", () => {
		expect.assertions(1);

		expect(indentOf("x\n\t  y", { range: [5, 6] })).toBe("\t  ");
	});

	it("returns an empty string at the start of a line", () => {
		expect.assertions(1);

		expect(indentOf("x\ny", { range: [2, 3] })).toBe("");
	});

	it("returns an empty string when code comes before the node", () => {
		expect.assertions(1);

		expect(indentOf("\ta; b", { range: [4, 5] })).toBe("");
	});
});
