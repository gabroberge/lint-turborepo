import { lines } from "@gabroberge/oxlint-testing";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { typed } from "../testing/typed";
import { computedKeySymbols } from "./computed-key-symbols";

const { checker, typeOf } = typed(
	lines(
		"declare const BRAND: unique symbol;",
		"declare const OTHER: unique symbol;",
		"const ALIAS: typeof BRAND = BRAND;",
		"interface First {",
		"	[BRAND]: 1;",
		"}",
		"interface Second {",
		"	[OTHER]: 2;",
		"}",
		"export declare const branded: { [BRAND]: unknown };",
		"export declare const plain: { plain: string };",
		"export declare const aliased: { [ALIAS]: unknown };",
		'export declare const named: { "__@BRAND@1": unknown };',
		"export declare const merged: First & Second;"
	)
);

/** The names of the key symbols of each property of a declaration of the source, by property. */
function keyNames(declaration: string): string[][] {
	return checker
		.getPropertiesOfType(typeOf(declaration))
		.map((property) => computedKeySymbols(ts, checker, property).map((key) => key.name));
}

describe(computedKeySymbols, () => {
	it("gives the symbol a property is keyed by", () => {
		expect.assertions(1);

		expect(keyNames("branded")).toStrictEqual([["BRAND"]]);
	});

	it("gives none for a property with a static name", () => {
		expect.assertions(1);

		expect(keyNames("plain")).toStrictEqual([[]]);
	});

	it("gives the symbol that declares the key, through a constant of its type", () => {
		expect.assertions(1);

		expect(keyNames("aliased")).toStrictEqual([["BRAND"]]);
	});

	it("gives none for a property named as TypeScript names a symbol key", () => {
		expect.assertions(1);

		expect(keyNames("named")).toStrictEqual([[]]);
	});

	it("gives each property of an intersection its own key", () => {
		expect.assertions(1);

		expect(keyNames("merged")).toStrictEqual([["BRAND"], ["OTHER"]]);
	});
});
