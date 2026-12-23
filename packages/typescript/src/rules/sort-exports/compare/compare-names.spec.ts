import { describe, expect, it } from "vitest";

import { compareNames } from "./compare-names";

describe(compareNames, () => {
	it("orders single names by code unit", () => {
		expect.assertions(2);

		expect(compareNames(["amy"], ["zed"])).toBeLessThan(0);
		expect(compareNames(["zed"], ["amy"])).toBeGreaterThan(0);
	});

	it("puts an uppercase name before a lowercase one", () => {
		expect.assertions(1);

		expect(compareNames(["Zed"], ["amy"])).toBeLessThan(0);
	});

	it("treats the same names as equal regardless of their order", () => {
		expect.assertions(1);

		expect(compareNames(["z", "a"], ["a", "z"])).toBe(0);
	});

	it("compares the names once sorted, not in the order given", () => {
		expect.assertions(1);

		expect(compareNames(["z", "a"], ["b", "c"])).toBeLessThan(0);
	});

	it("decides on the first sorted name that differs", () => {
		expect.assertions(1);

		expect(compareNames(["a", "c", "d"], ["a", "b", "z"])).toBeGreaterThan(0);
	});

	it("lets a differing name outweigh the number of names", () => {
		expect.assertions(1);

		expect(compareNames(["b"], ["a", "c"])).toBeGreaterThan(0);
	});

	it("puts a list before a longer one that starts with the same names", () => {
		expect.assertions(2);

		expect(compareNames(["a"], ["a", "b"])).toBeLessThan(0);
		expect(compareNames(["a", "b"], ["a"])).toBeGreaterThan(0);
	});

	it("puts no names before any name", () => {
		expect.assertions(2);

		expect(compareNames([], ["a"])).toBeLessThan(0);
		expect(compareNames(["a"], [])).toBeGreaterThan(0);
	});

	it("finds two empty lists equal", () => {
		expect.assertions(1);

		expect(compareNames([], [])).toBe(0);
	});

	it("leaves both lists in the order given", () => {
		expect.assertions(2);

		const left = ["z", "a"];
		const right = ["c", "b"];

		compareNames(left, right);

		expect(left).toStrictEqual(["z", "a"]);
		expect(right).toStrictEqual(["c", "b"]);
	});
});
