import { describe, expect, it } from "vitest";

import { lineIndent } from "./line-indent";

describe(lineIndent, () => {
	it("should return the tabs and spaces before the node", () => {
		expect.assertions(1);

		expect(lineIndent("x\n\t  y", { range: [5, 6] })).toBe("\t  ");
	});

	it("should return an empty string at the start of a line", () => {
		expect.assertions(1);

		expect(lineIndent("x\ny", { range: [2, 3] })).toBe("");
	});

	it("should accept any whitespace as indentation", () => {
		expect.assertions(1);

		expect(lineIndent("x\n y", { range: [3, 4] })).toBe(" ");
	});

	it("should return null when code comes before the node", () => {
		expect.assertions(1);

		expect(lineIndent("\ta; b", { range: [4, 5] })).toBeNull();
	});
});
