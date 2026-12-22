import type { PoorStringKind } from "@gabroberge/typescript-ast";
import { describe, expect, it } from "vitest";

import { rendersAs } from "./renders-as";

describe(rendersAs, () => {
	it.each([
		["an object", ["object"], "`[object Object]`"],
		["a function", ["function"], "the source code of the function"],
		["a nullish value", ["nullish"], "`null` or `undefined`"],
		["an object or a function", ["function", "object"], "`[object Object]` and the source code of the function"],
		[
			"each kind, in a fixed order",
			["nullish", "function", "object"],
			"`[object Object]`, the source code of the function, and `null` or `undefined`"
		]
	] as const)("lists what %s is converted to", (_name, kinds, expected) => {
		expect.assertions(1);

		expect(rendersAs(new Set<PoorStringKind>(kinds))).toBe(expected);
	});

	it("lists nothing for no kind", () => {
		expect.assertions(1);

		expect(rendersAs(new Set())).toBe("");
	});
});
