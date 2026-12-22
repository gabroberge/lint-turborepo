import { lines } from "@gabroberge/oxlint-testing";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { typed } from "../testing/typed";
import { isNullable } from "./is-nullable";

const { typeOf } = typed(
	lines(
		"export declare const text: string;",
		"export declare const maybeText: string | undefined;",
		"export declare const maybeUser: { name: string } | null;",
		"export declare const nothing: null;",
		"export declare const returned: void;",
		"export declare const user: { name: string };",
		"export declare const anything: any;",
		"export declare const mystery: unknown;"
	)
);

describe(isNullable, () => {
	it.each([
		["a union with undefined", "maybeText"],
		["a union with null", "maybeUser"],
		["null", "nothing"],
		["void", "returned"]
	])("tells %s", (_name, declaration) => {
		expect.assertions(1);

		expect(isNullable(ts, typeOf(declaration))).toBe(true);
	});

	it.each([
		["a primitive", "text"],
		["an object", "user"],
		["any", "anything"],
		["unknown", "mystery"]
	])("does not tell %s", (_name, declaration) => {
		expect.assertions(1);

		expect(isNullable(ts, typeOf(declaration))).toBe(false);
	});
});
