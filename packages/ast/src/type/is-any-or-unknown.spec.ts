import { lines } from "@gabroberge/oxlint-testing";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { typed } from "../testing/typed";
import { isAnyOrUnknown } from "./is-any-or-unknown";

const { typeOf } = typed(
	lines(
		"export declare const explicit: any;",
		"export declare const nothing: unknown;",
		"export declare const text: string;",
		"export declare const anyList: any[];",
		"export declare const maybe: string | undefined;",
		"export declare const never: never;",
		"export const unresolved = missing;"
	)
);

describe(isAnyOrUnknown, () => {
	it.each([
		["any", "explicit"],
		["unknown", "nothing"],
		["the type of a name that is not declared", "unresolved"]
	])("tells %s", (_name, declaration) => {
		expect.assertions(1);

		expect(isAnyOrUnknown(ts, typeOf(declaration))).toBe(true);
	});

	it.each([
		["a string", "text"],
		["a list of any", "anyList"],
		["a union with undefined", "maybe"],
		["never", "never"]
	])("does not tell %s", (_name, declaration) => {
		expect.assertions(1);

		expect(isAnyOrUnknown(ts, typeOf(declaration))).toBe(false);
	});
});
