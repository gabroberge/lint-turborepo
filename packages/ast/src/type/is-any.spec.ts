import { lines } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { typed } from "../testing/typed";
import { isAny } from "./is-any";

const { checker, typeOf } = typed(
	lines(
		"type Loose = any;",
		"export declare const explicit: any;",
		"export declare const aliased: Loose;",
		"export declare const parsed: ReturnType<typeof JSON.parse>;",
		"export declare const typedList: string[];",
		"export declare const anyList: any[];",
		"export declare const nothing: unknown;",
		"export declare const never: never;",
		"export declare const text: string | undefined;",
		"export const unresolved = missing;"
	)
);

describe(isAny, () => {
	it.each([
		["an explicit any", "explicit"],
		["an alias of any", "aliased"],
		["an any that a declaration returns", "parsed"]
	])("tells %s", (_name, declaration) => {
		expect.assertions(1);

		expect(isAny(checker, typeOf(declaration))).toBe(true);
	});

	it.each([
		["a list of any", "anyList"],
		["a list of strings", "typedList"],
		["unknown", "nothing"],
		["never", "never"],
		["a union with undefined", "text"],
		["the type of a name that is not declared", "unresolved"]
	])("does not tell %s", (_name, declaration) => {
		expect.assertions(1);

		expect(isAny(checker, typeOf(declaration))).toBe(false);
	});
});
