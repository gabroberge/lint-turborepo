import { describe, expect, it } from "vitest";

import { readerOf } from "../../testing/reader-of";
import { typedCode } from "../../testing/typed-code";
import type { MetadataList } from "../model/metadata-list";
import { elementList } from "./element-list";

const source = typedCode(
	"declare function build(): string[];",
	'const COMMON = ["a", "b"];',
	'const WRAPPED = (["a"] as const);',
	"const ALIAS = COMMON;",
	'let mutable = ["a"];',
	"// @ts-expect-error The constant spreads itself.",
	'const circular: string[] = [...circular, "a"];',
	'export const literal = ["a", "b"];',
	"export const held = COMMON;",
	"export const heldWrapped = WRAPPED;",
	'export const spreadConstant = [...COMMON, "c"];',
	'export const hole = ["a", , "c"];',
	'export const spreadCall = ["a", ...build()];',
	"export const call = build();",
	"export const heldAlias = ALIAS;",
	"export const reassignable = mutable;",
	"export const selfSpread = circular;"
);
const reader = readerOf(source);

/** The list the initializer of `name` holds, each element read as its text. */
function list(name: string): MetadataList<string> {
	return elementList(reader, source.initializerOf(name), (element) => element.getText());
}

describe(elementList, () => {
	describe("when the value is an array that can be read as a whole", () => {
		it("reads the elements of an array literal in order", () => {
			expect.assertions(1);

			expect(list("literal")).toStrictEqual({ entries: ['"a"', '"b"'], resolved: true });
		});

		it.each([
			["a constant", "held", ['"a"', '"b"']],
			["a constant whose array is wrapped", "heldWrapped", ['"a"']]
		])("reads the array literal of %s", (_, name, entries) => {
			expect.assertions(1);

			expect(list(name)).toStrictEqual({ entries, resolved: true });
		});

		it("reads the elements a spread of a constant array brings, in place", () => {
			expect.assertions(1);

			expect(list("spreadConstant")).toStrictEqual({ entries: ['"a"', '"b"', '"c"'], resolved: true });
		});

		it("reads a property that is not set as an empty resolved list", () => {
			expect.assertions(1);

			expect(elementList(reader, undefined, () => "")).toStrictEqual({ entries: [], resolved: true });
		});
	});

	describe("when a part of the array cannot be read", () => {
		it.each([
			["a hole", "hole", ['"a"', '"c"']],
			["a spread of a call", "spreadCall", ['"a"']],
			["a constant that spreads itself", "selfSpread", ['"a"']]
		])("keeps the other elements and is unresolved for %s", (_, name, entries) => {
			expect.assertions(1);

			expect(list(name)).toStrictEqual({ entries, resolved: false });
		});

		it.each([
			["a call", "call"],
			["a constant holding another name", "heldAlias"],
			["a let", "reassignable"]
		])("is unresolved and empty for %s", (_, name) => {
			expect.assertions(1);

			expect(list(name)).toStrictEqual({ entries: [], resolved: false });
		});
	});
});
