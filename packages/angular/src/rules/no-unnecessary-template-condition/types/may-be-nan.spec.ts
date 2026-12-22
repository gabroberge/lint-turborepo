import { lines, typedSource } from "@gabroberge/oxlint-testing";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { mayBeNaN } from "./may-be-nan";

const { typeOf } = typedSource(
	lines(
		"export declare const count: number;",
		"export declare const maybeCount: number | undefined;",
		'export declare const id: number & { readonly brand: "id" };',
		"export declare const anything: any;",
		"export declare const one: 1;",
		"export declare const text: string;",
		"export declare const user: { size: number };"
	),
	fileURLToPath(new URL("nan.ts", import.meta.url))
);

describe(mayBeNaN, () => {
	it.each([
		["a number", "count"],
		["a nullable number", "maybeCount"],
		["a branded number", "id"],
		["any", "anything"]
	])("tells %s", (_name, declaration) => {
		expect.assertions(1);

		expect(mayBeNaN(ts, typeOf(declaration))).toBe(true);
	});

	it.each([
		["a number literal", "one"],
		["a string", "text"],
		["an object", "user"]
	])("does not tell %s", (_name, declaration) => {
		expect.assertions(1);

		expect(mayBeNaN(ts, typeOf(declaration))).toBe(false);
	});
});
