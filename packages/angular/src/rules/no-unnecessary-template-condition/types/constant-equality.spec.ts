import { lines, typedSource } from "@gabroberge/oxlint-testing";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { constantEquality } from "./constant-equality";

const { checker, typeOf } = typedSource(
	lines(
		"enum Level { Low, High }",
		"export declare const user: { name: string };",
		"export declare const maybeUser: { name: string } | null;",
		"export declare const optionalUser: { name: string } | undefined;",
		"export declare const nothing: null;",
		"export declare const missing: undefined;",
		"export declare const none: void;",
		"export declare const nullOrMissing: null | undefined;",
		'export declare const edit: "edit";',
		'export declare const otherEdit: "edit";',
		'export declare const mode: "view" | "edit";',
		'export declare const one: "1";',
		"export declare const numberOne: 1;",
		"export declare const bigOne: 1n;",
		"export declare const low: Level.Low;",
		"export declare const zero: 0;",
		"export declare const no: false;",
		"export declare const flag: boolean;",
		"export declare const count: number;",
		"export declare const anything: any;"
	),
	fileURLToPath(new URL("equality.ts", import.meta.url))
);

/** Whether `left` and `right` are always equal, by the types of those declarations. */
function equality(left: string, right: string, loose = false): boolean | null {
	return constantEquality(ts, checker, loose, typeOf(left), typeOf(right));
}

describe(constantEquality, () => {
	describe("with null or undefined", () => {
		it.each([
			["an object and null", "user", "nothing"],
			["an object and undefined", "user", "missing"],
			["null and an object", "nothing", "user"],
			["undefined and null", "missing", "nothing"],
			["an object that may be undefined and null", "optionalUser", "nothing"]
		])("gives %s as never equal", (_name, left, right) => {
			expect.assertions(1);

			expect(equality(left, right)).toBe(false);
		});

		it.each([
			["null and null", "nothing", "nothing"],
			["void and undefined", "none", "missing"]
		])("gives %s as always equal", (_name, left, right) => {
			expect.assertions(1);

			expect(equality(left, right)).toBe(true);
		});

		it.each([
			["a nullable object and null", "maybeUser", "nothing"],
			["null or undefined and null", "nullOrMissing", "nothing"]
		])("does not judge %s", (_name, left, right) => {
			expect.assertions(1);

			expect(equality(left, right)).toBeNull();
		});

		it.each([
			["an object and null", "user", "nothing", false],
			["an object that may be undefined and null", "optionalUser", "nothing", null],
			["undefined and null", "missing", "nothing", true],
			["null or undefined and undefined", "nullOrMissing", "missing", true]
		])("compares loosely %s", (_name, left, right, expected) => {
			expect.assertions(1);

			expect(equality(left, right, true)).toBe(expected);
		});
	});

	describe("with literals", () => {
		it.each([
			["the same string literal", "edit", "otherEdit"],
			["the same enum member and number", "low", "zero"],
			["the same boolean literal", "no", "no"],
			["the same bigint literal", "bigOne", "bigOne"]
		])("gives %s as always equal", (_name, left, right) => {
			expect.assertions(1);

			expect(equality(left, right)).toBe(true);
		});

		it.each([
			["a union of literals and one of them", "mode", "edit"],
			["literals of different kinds with the same text", "one", "numberOne"],
			["a number and a bigint of the same value", "numberOne", "bigOne"],
			["a boolean and false", "flag", "no"],
			["numbers", "count", "count"]
		])("does not judge %s", (_name, left, right) => {
			expect.assertions(1);

			expect(equality(left, right)).toBeNull();
		});
	});

	it("does not judge any", () => {
		expect.assertions(1);

		expect(equality("anything", "nothing")).toBeNull();
	});
});
