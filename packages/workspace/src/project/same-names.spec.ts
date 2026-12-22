import { describe, expect, it } from "vitest";

import { sameNames } from "./same-names";

describe(sameNames, () => {
	it.each([
		["the same names in the same order", ["a.ts", "b.ts"], ["a.ts", "b.ts"], true],
		["two empty lists", [], [], true],
		["the same names in another order", ["a.ts", "b.ts"], ["b.ts", "a.ts"], false],
		["a list with one more name", ["a.ts"], ["a.ts", "b.ts"], false],
		["a list with one name less", ["a.ts", "b.ts"], ["a.ts"], false],
		["another name", ["a.ts"], ["b.ts"], false]
	])("for %s, gives %s", (_name, names, others, expected) => {
		expect.assertions(1);

		expect(sameNames(names, others)).toBe(expected);
	});
});
