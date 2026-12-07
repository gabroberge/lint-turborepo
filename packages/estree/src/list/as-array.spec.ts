import { describe, expect, it } from "vitest";

import { asArray } from "./as-array";

describe(asArray, () => {
	it("returns an array as it is", () => {
		expect.assertions(1);

		const items = [1, 2];

		expect(asArray(items)).toBe(items);
	});

	it("puts a single value in an array", () => {
		expect.assertions(1);

		expect(asArray(1)).toStrictEqual([1]);
	});

	it("puts null and undefined in an array too", () => {
		expect.assertions(1);

		expect([asArray(null), asArray(undefined)]).toStrictEqual([[null], [undefined]]);
	});
});
