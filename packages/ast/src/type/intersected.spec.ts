import { describe, expect, it } from "vitest";

import { typed } from "../testing/typed";
import { intersected } from "./intersected";

const { typeOf } = typed(
	[
		"export declare const mixin: { a: 1 } & { b: 2 };",
		"export declare const either: { a: 1 } | { b: 2 };",
		"export declare const text: string;"
	].join("\n")
);

describe(intersected, () => {
	it("gives the types of an intersection", () => {
		expect.assertions(1);

		expect(intersected(typeOf("mixin"))).toHaveLength(2);
	});

	it.each([
		["a union", "either"],
		["a primitive", "text"]
	])("gives none for %s", (_name, declaration) => {
		expect.assertions(1);

		expect(intersected(typeOf(declaration))).toStrictEqual([]);
	});
});
