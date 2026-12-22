import type { ValueKind } from "@gabroberge/typescript-ast";
import { describe, expect, it } from "vitest";

import { falsyValues } from "./falsy-values";

describe(falsyValues, () => {
	it.each<[ValueKind[], string]>([
		[["nullish"], "for `null` or `undefined`"],
		[["boolean"], "for `false`"],
		[["number"], "for `0` or `NaN`"],
		[["string"], "for an empty string"],
		[["nullish", "boolean"], "for `null` or `undefined`, and for `false`"],
		[["string", "number"], "for `0` or `NaN`, and for an empty string"],
		[
			["string", "number", "boolean", "nullish"],
			"for `null` or `undefined`, and for `false`, and for `0` or `NaN`, and for an empty string"
		]
	])("lists the falsy values of %j", (kinds, expected) => {
		expect.assertions(1);

		expect(falsyValues(new Set(kinds))).toBe(expected);
	});

	it("lists nothing without a kind", () => {
		expect.assertions(1);

		expect(falsyValues(new Set())).toBe("");
	});
});
