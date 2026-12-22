import { lines, typedSource } from "@gabroberge/oxlint-testing";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { nullishness } from "./nullishness";

const { typeOf } = typedSource(
	lines(
		"export declare const user: { name: string };",
		'export declare const kind: "a" | "b";',
		"export declare const nothing: null;",
		"export declare const missing: undefined | null;",
		"export declare const none: void;",
		"export declare const maybeUser: { name: string } | undefined;",
		"export declare const anything: any;",
		"export declare const impossible: never;"
	),
	fileURLToPath(new URL("nullishness.ts", import.meta.url))
);

describe(nullishness, () => {
	it.each([
		["an object", "user", "never"],
		["a union of literals", "kind", "never"],
		["null", "nothing", "always"],
		["null or undefined", "missing", "always"],
		["void", "none", "always"],
		["a nullable object", "maybeUser", "sometimes"]
	])("tells whether %s is nullish", (_name, declaration, expected) => {
		expect.assertions(1);

		expect(nullishness(ts, typeOf(declaration))).toBe(expected);
	});

	it.each([
		["any", "anything"],
		["never", "impossible"]
	])("does not judge %s", (_name, declaration) => {
		expect.assertions(1);

		expect(nullishness(ts, typeOf(declaration))).toBeNull();
	});
});
