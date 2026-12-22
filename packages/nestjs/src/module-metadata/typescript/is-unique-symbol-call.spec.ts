import ts from "typescript";
import { describe, expect, it } from "vitest";

import { readerOf } from "../../testing/reader-of";
import { typedCode } from "../../testing/typed-code";
import { isUniqueSymbolCall } from "./is-unique-symbol-call";

const source = typedCode(
	"declare function create(name: string): symbol;",
	'export const unique = Symbol("clock");',
	'export const wrapped = (Symbol("clock") as symbol);',
	'export const shared = Symbol.for("clock");',
	'export const other = create("clock");',
	'export const shadowed = (Symbol: (name: string) => symbol) => Symbol("clock");'
);
const reader = readerOf(source);

/** The call that the arrow function `shadowed` returns. */
function shadowedCall(): ts.Expression {
	const arrow = source.initializerOf("shadowed");
	if (!ts.isArrowFunction(arrow) || ts.isBlock(arrow.body)) {
		throw new Error("expected an arrow function with an expression body");
	}

	return arrow.body;
}

describe(isUniqueSymbolCall, () => {
	describe("when the expression calls the global Symbol", () => {
		it.each(["unique", "wrapped"])("returns true for %s", (name) => {
			expect.assertions(1);

			expect(isUniqueSymbolCall(reader, source.initializerOf(name))).toBe(true);
		});
	});

	describe("when the expression is anything else", () => {
		it.each([
			["Symbol.for()", "shared"],
			["another call", "other"]
		])("returns false for %s", (_, name) => {
			expect.assertions(1);

			expect(isUniqueSymbolCall(reader, source.initializerOf(name))).toBe(false);
		});

		it("returns false for a call of a parameter named Symbol", () => {
			expect.assertions(1);

			expect(isUniqueSymbolCall(reader, shadowedCall())).toBe(false);
		});
	});
});
