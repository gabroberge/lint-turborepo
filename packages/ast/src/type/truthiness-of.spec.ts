import { lines } from "@gabroberge/oxlint-testing";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { typed } from "../testing/typed";
import { truthinessOf } from "./truthiness-of";

const { checker, typeOf } = typed(
	lines(
		"enum Level { Low, High }",
		"enum Size { Small = 1, Large }",
		'type Brand = string & { readonly brand: "id" };',
		"interface User { name: string }",
		"export declare const flag: boolean;",
		"export declare const yes: true;",
		"export declare const no: false;",
		"export declare const text: string;",
		'export declare const empty: "";',
		'export declare const kind: "a" | "b";',
		"export declare const pattern: `id-${string}`;",
		"export declare const count: number;",
		"export declare const zero: 0;",
		"export declare const one: 1;",
		"export declare const big: bigint;",
		"export declare const bigZero: 0n;",
		"export declare const bigOne: 1n;",
		"export declare const level: Level;",
		"export declare const size: Size;",
		"export declare const user: User;",
		"export declare const users: User[];",
		"export declare const format: () => string;",
		"export declare const key: symbol;",
		"export declare const brand: Brand;",
		"export declare const mixin: User & { id: number };",
		"export declare const nothing: null;",
		"export declare const missing: undefined;",
		"export declare const none: void;",
		"export declare const impossible: never;",
		"export declare const anything: any;",
		"export declare const mystery: unknown;",
		"export declare const maybeFlag: boolean | undefined;",
		"export declare const maybeCount: number | null;",
		"export declare const maybeText: string | null | undefined;",
		"export declare const maybeUser: User | undefined;",
		'export declare const maybeKind: "a" | "b" | undefined;',
		"export declare const textOrCount: string | number;",
		"export declare const userOrFalse: User | false;",
		"export declare const anyOrUser: any | User;",
		"export declare function free<T>(): T;",
		"export declare function bound<T extends string | undefined>(): T;",
		"export const freeValue = free;",
		"export const boundValue = bound;"
	)
);

/** The truthiness of what a function declaration returns. */
function returned(declaration: string): unknown {
	const [signature] = typeOf(declaration).getCallSignatures();
	if (signature === undefined) {
		return undefined;
	}

	const { falsy, truthy, unknown } = truthinessOf(ts, checker, signature.getReturnType());

	return { falsy: [...falsy].toSorted(), truthy: [...truthy].toSorted(), unknown };
}

/** The truthiness of a declaration, as sorted lists of its falsy and truthy kinds. */
function truthiness(declaration: string): unknown {
	const { falsy, truthy, unknown } = truthinessOf(ts, checker, typeOf(declaration));

	return { falsy: [...falsy].toSorted(), truthy: [...truthy].toSorted(), unknown };
}

describe(truthinessOf, () => {
	it.each([
		["a boolean", "flag", ["boolean"], ["boolean"]],
		["true", "yes", [], ["boolean"]],
		["false", "no", ["boolean"], []],
		["a string", "text", ["string"], ["string"]],
		["an empty string", "empty", ["string"], []],
		["strings that are not empty", "kind", [], ["string"]],
		["a template literal type", "pattern", ["string"], ["string"]],
		["a number", "count", ["number"], ["number"]],
		["zero", "zero", ["number"], []],
		["a number that is not zero", "one", [], ["number"]],
		["a bigint", "big", ["number"], ["number"]],
		["a bigint zero", "bigZero", ["number"], []],
		["a bigint that is not zero", "bigOne", [], ["number"]],
		["an enum with a zero member", "level", ["number"], ["number"]],
		["an enum without a zero member", "size", [], ["number"]],
		["an object", "user", [], ["object"]],
		["an array", "users", [], ["object"]],
		["a function", "format", [], ["object"]],
		["a symbol", "key", [], ["object"]],
		["a branded string", "brand", ["string"], ["string"]],
		["an intersection of objects", "mixin", [], ["object"]],
		["null", "nothing", ["nullish"], []],
		["undefined", "missing", ["nullish"], []],
		["void", "none", ["nullish"], []],
		["never", "impossible", [], []],
		["a nullable boolean", "maybeFlag", ["boolean", "nullish"], ["boolean"]],
		["a nullable number", "maybeCount", ["nullish", "number"], ["number"]],
		["a nullable string", "maybeText", ["nullish", "string"], ["string"]],
		["a nullable object", "maybeUser", ["nullish"], ["object"]],
		["nullable strings that are not empty", "maybeKind", ["nullish"], ["string"]],
		["a string or a number", "textOrCount", ["number", "string"], ["number", "string"]],
		["an object or false", "userOrFalse", ["boolean"], ["object"]]
	])("gives the falsy and truthy kinds of %s", (_name, declaration, falsy, truthy) => {
		expect.assertions(1);

		expect(truthiness(declaration)).toStrictEqual({ falsy, truthy, unknown: false });
	});

	it.each([
		["any", "anything"],
		["unknown", "mystery"],
		["a union with any", "anyOrUser"]
	])("tells nothing of %s", (_name, declaration) => {
		expect.assertions(1);

		expect(truthiness(declaration)).toStrictEqual({ falsy: [], truthy: [], unknown: true });
	});

	it("tells nothing of a type parameter without a constraint", () => {
		expect.assertions(1);

		expect(returned("freeValue")).toStrictEqual({ falsy: [], truthy: [], unknown: true });
	});

	it("gives the kinds of the constraint of a type parameter", () => {
		expect.assertions(1);

		expect(returned("boundValue")).toStrictEqual({
			falsy: ["nullish", "string"],
			truthy: ["string"],
			unknown: false
		});
	});
});
