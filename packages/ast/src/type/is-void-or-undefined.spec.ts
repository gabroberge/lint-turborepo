import { lines } from "@gabroberge/oxlint-testing";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { typed } from "../testing/typed";
import { isVoidOrUndefined } from "./is-void-or-undefined";

const { typeOf } = typed(
	lines(
		"export declare const nothing: void;",
		"export declare const missing: undefined;",
		"export declare const either: void | undefined;",
		"export declare const empty: null;",
		"export declare const optional: string | undefined;",
		"export declare const voidable: string | void;",
		"export declare const nullish: null | undefined;",
		"export declare const text: string;",
		"export declare const anything: any;",
		"export declare const opaque: unknown;",
		"export declare const impossible: never;",
		"export declare function generic<Item>(item: Item): Item;"
	)
);

describe(isVoidOrUndefined, () => {
	it.each([
		["void", "nothing"],
		["undefined", "missing"],
		["a union of void and undefined", "either"]
	])("tells %s", (_name, declaration) => {
		expect.assertions(1);

		expect(isVoidOrUndefined(ts, typeOf(declaration))).toBe(true);
	});

	it.each([
		["null", "empty"],
		["a value or undefined", "optional"],
		["a value or void", "voidable"],
		["null or undefined", "nullish"],
		["a value", "text"],
		["any", "anything"],
		["unknown", "opaque"],
		["never", "impossible"]
	])("does not tell %s", (_name, declaration) => {
		expect.assertions(1);

		expect(isVoidOrUndefined(ts, typeOf(declaration))).toBe(false);
	});

	it("does not tell a type parameter", () => {
		expect.assertions(1);

		const [signature] = typeOf("generic").getCallSignatures();

		expect(signature !== undefined && isVoidOrUndefined(ts, signature.getReturnType())).toBe(false);
	});
});
