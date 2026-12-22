import { lines } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { typed } from "../testing/typed";
import { isCallable } from "./is-callable";

const { checker, typeOf } = typed(
	lines(
		"interface Reader { (): string; readonly size: number }",
		"export declare const format: (value: number) => string;",
		"export declare const reader: Reader;",
		"export declare const maybeFormat: (() => string) | undefined;",
		"export declare const readerOrFormat: Reader | (() => string);",
		"export declare const holder: { format(): string };",
		"export declare const formatOrText: (() => string) | string;",
		"export declare const anything: any;"
	)
);

describe(isCallable, () => {
	it.each([
		["a function", "format"],
		["an object with a call signature", "reader"],
		["a function that may be undefined", "maybeFormat"],
		["a union of callable types", "readerOrFormat"]
	])("tells %s", (_name, declaration) => {
		expect.assertions(1);

		expect(isCallable(checker, typeOf(declaration))).toBe(true);
	});

	it.each([
		["an object", "holder"],
		["a union with a type that cannot be called", "formatOrText"],
		["an untyped value", "anything"]
	])("does not tell %s", (_name, declaration) => {
		expect.assertions(1);

		expect(isCallable(checker, typeOf(declaration))).toBe(false);
	});
});
