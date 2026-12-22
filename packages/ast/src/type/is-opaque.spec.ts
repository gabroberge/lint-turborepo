import { lines } from "@gabroberge/oxlint-testing";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { typed } from "../testing/typed";
import { isOpaque } from "./is-opaque";

const { typeOf } = typed(
	lines(
		"export declare const anything: any;",
		"export declare const mystery: unknown;",
		"export declare const impossible: never;",
		"export declare const maybeAnything: string | any;",
		"export declare function generic<T>(): { value: T };",
		"export declare const user: { name: string } | null;",
		'export declare const kind: "a" | "b";'
	)
);

describe(isOpaque, () => {
	it.each([
		["any", "anything"],
		["unknown", "mystery"],
		["never", "impossible"],
		["a union with any", "maybeAnything"]
	])("tells %s", (_name, declaration) => {
		expect.assertions(1);

		expect(isOpaque(ts, typeOf(declaration))).toBe(true);
	});

	it("tells a type parameter", () => {
		expect.assertions(1);

		const signature = typeOf("generic").getCallSignatures()[0];
		const parameter = signature?.getTypeParameters()?.[0];

		expect(parameter !== undefined && isOpaque(ts, parameter)).toBe(true);
	});

	it.each([
		["a nullable object", "user"],
		["a union of literals", "kind"]
	])("does not tell %s", (_name, declaration) => {
		expect.assertions(1);

		expect(isOpaque(ts, typeOf(declaration))).toBe(false);
	});
});
