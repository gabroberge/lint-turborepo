import { lines } from "@gabroberge/oxlint-testing";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { typed } from "../testing/typed";
import { stringificationOf } from "./stringification-of";

const { checker, typeOf } = typed(
	lines(
		"enum Level { Low, High }",
		'type Brand = string & { readonly brand: "id" };',
		"interface User { name: string }",
		"class Label { toString(): string { return 'label'; } }",
		"class Child extends Label {}",
		"interface Printable { toString(): string }",
		"export declare const text: string;",
		'export declare const kind: "a" | "b";',
		"export declare const pattern: `id-${string}`;",
		"export declare const count: number;",
		"export declare const flag: boolean;",
		"export declare const big: bigint;",
		"export declare const level: Level;",
		"export declare const key: symbol;",
		"export declare const brand: Brand;",
		"export declare const user: User;",
		"export declare const literal: { id: number };",
		"export declare const mixin: User & { id: number };",
		"export declare const anyObject: object;",
		"export declare const date: Date;",
		"export declare const regexp: RegExp;",
		"class CustomFailure extends Error {}",
		"export declare const failure: Error;",
		"export declare const customFailure: CustomFailure;",
		"export declare const address: URL;",
		"export declare const label: Label;",
		"export declare const child: Child;",
		"export declare const printable: Printable;",
		"export declare const promise: Promise<string>;",
		"export declare const format: () => string;",
		"export declare const Constructor: typeof Label;",
		"export declare const texts: string[];",
		"export declare const maybeTexts: (string | undefined)[];",
		"export declare const users: User[];",
		"export declare const readonlyUsers: readonly User[];",
		"export declare const usersMatrix: User[][];",
		"export declare const textsMatrix: string[][];",
		"export declare const tuple: [string, number];",
		"export declare const userTuple: [string, User];",
		"export declare const nothing: null;",
		"export declare const missing: undefined;",
		"export declare const none: void;",
		"export declare const impossible: never;",
		"export declare const anything: any;",
		"export declare const mystery: unknown;",
		"export declare const maybeText: string | undefined;",
		"export declare const maybeUser: User | null;",
		"export declare const textOrUser: string | User;",
		"export declare const userOrFormat: User | (() => void) | undefined;",
		"export declare const anyOrUser: any | User;",
		"export declare const anyTexts: any[];",
		"export declare function free<T>(): T;",
		"export declare function bound<T extends User | undefined>(): T;",
		"export declare function boundText<T extends string>(): T;",
		"export const freeValue = free;",
		"export const boundValue = bound;",
		"export const boundTextValue = boundText;"
	)
);

/** The stringification of what a generic function declaration returns. */
function returned(declaration: string): unknown {
	const [signature] = typeOf(declaration).getCallSignatures();
	if (signature === undefined) {
		return undefined;
	}

	return summary(signature.getReturnType());
}

/** The stringification of a declaration. */
function stringification(declaration: string): unknown {
	return summary(typeOf(declaration));
}

/** What the stringification of a type is, as sorted lists. */
function summary(type: ts.Type): unknown {
	const { poor, unknown } = stringificationOf(ts, checker, type);

	return { poor: [...poor].toSorted(), unknown };
}

describe(stringificationOf, () => {
	it.each([
		["a string", "text"],
		["string literals", "kind"],
		["a template literal type", "pattern"],
		["a number", "count"],
		["a boolean", "flag"],
		["a bigint", "big"],
		["an enum", "level"],
		["a symbol", "key"],
		["a branded string", "brand"],
		["never", "impossible"],
		["a Date", "date"],
		["a RegExp", "regexp"],
		["an Error", "failure"],
		["a class that extends Error", "customFailure"],
		["a URL", "address"],
		["a class with a toString", "label"],
		["a class that inherits a toString", "child"],
		["an interface that declares a toString", "printable"],
		["an array of strings", "texts"],
		["an array of strings and undefined", "maybeTexts"],
		["an array of arrays of strings", "textsMatrix"],
		["a tuple of primitives", "tuple"]
	])("finds nothing poor in %s", (_name, declaration) => {
		expect.assertions(1);

		expect(stringification(declaration)).toStrictEqual({ poor: [], unknown: false });
	});

	it.each([
		["an interface", "user"],
		["an object type", "literal"],
		["an intersection of objects", "mixin"],
		["the object type", "anyObject"],
		["a promise", "promise"],
		["an array of objects", "users"],
		["a readonly array of objects", "readonlyUsers"],
		["an array of arrays of objects", "usersMatrix"],
		["a tuple with an object", "userTuple"]
	])("finds an object without a toString in %s", (_name, declaration) => {
		expect.assertions(1);

		expect(stringification(declaration)).toStrictEqual({ poor: ["object"], unknown: false });
	});

	it.each([
		["a function", "format"],
		["a class constructor", "Constructor"]
	])("finds a function in %s", (_name, declaration) => {
		expect.assertions(1);

		expect(stringification(declaration)).toStrictEqual({ poor: ["function"], unknown: false });
	});

	it.each([
		["null", "nothing"],
		["undefined", "missing"],
		["void", "none"],
		["a nullable string", "maybeText"]
	])("finds a nullish value in %s", (_name, declaration) => {
		expect.assertions(1);

		expect(stringification(declaration)).toStrictEqual({ poor: ["nullish"], unknown: false });
	});

	it.each([
		["a nullable object", "maybeUser", ["nullish", "object"]],
		["a string or an object", "textOrUser", ["object"]],
		["an object, a function or undefined", "userOrFormat", ["function", "nullish", "object"]]
	])("judges %s member by member", (_name, declaration, poor) => {
		expect.assertions(1);

		expect(stringification(declaration)).toStrictEqual({ poor, unknown: false });
	});

	it.each([
		["any", "anything"],
		["unknown", "mystery"],
		["a union with any", "anyOrUser"],
		["an array of any", "anyTexts"]
	])("tells nothing of %s", (_name, declaration) => {
		expect.assertions(1);

		expect(stringification(declaration)).toStrictEqual({ poor: [], unknown: true });
	});

	it("tells nothing of a type parameter without a constraint", () => {
		expect.assertions(1);

		expect(returned("freeValue")).toStrictEqual({ poor: [], unknown: true });
	});

	it("judges a type parameter by its constraint", () => {
		expect.assertions(1);

		expect(returned("boundValue")).toStrictEqual({ poor: ["nullish", "object"], unknown: false });
	});

	it("finds nothing poor in a type parameter constrained to a string", () => {
		expect.assertions(1);

		expect(returned("boundTextValue")).toStrictEqual({ poor: [], unknown: false });
	});
});
