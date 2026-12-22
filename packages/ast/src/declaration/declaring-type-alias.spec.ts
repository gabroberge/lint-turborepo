import { lines } from "@gabroberge/oxlint-testing";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { typed } from "../testing/typed";
import { declaringTypeAlias } from "./declaring-type-alias";

const { typeOf } = typed(
	lines(
		"type Reader<Value> = (() => Value) & { label: string };",
		"type TextReader = Reader<string>;",
		"interface Caller {",
		"	(): string;",
		"}",
		"export declare const reader: Reader<number>;",
		"export declare const textReader: TextReader;",
		"export declare const eitherReader: Reader<number> | Reader<string>;",
		"export declare const caller: Caller;",
		"export const format = (): string => '';",
		"export declare const count: number;"
	)
);

/** The names of the type aliases that declare the call signatures of a declaration of the source. */
function aliasNames(declaration: string): (string | undefined)[] {
	return typeOf(declaration)
		.getCallSignatures()
		.map((signature) => declaringTypeAlias(ts, signature)?.name.text);
}

describe(declaringTypeAlias, () => {
	it.each([
		["a type written with the alias", "reader"],
		["a type written with an alias of the alias", "textReader"],
		["a union of types written with the alias", "eitherReader"]
	])("gives the type alias that declares the call of %s", (_name, declaration) => {
		expect.assertions(1);

		expect(aliasNames(declaration)).toStrictEqual(["Reader"]);
	});

	it.each([
		["a function", "format"],
		["an interface", "caller"]
	])("gives nothing for the call that %s declares", (_name, declaration) => {
		expect.assertions(1);

		expect(aliasNames(declaration)).toStrictEqual([undefined]);
	});

	it("has no signature to ask about for a value that is not callable", () => {
		expect.assertions(1);

		expect(aliasNames("count")).toStrictEqual([]);
	});
});
