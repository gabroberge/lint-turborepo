import { lines } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { typed } from "../testing/typed";
import { unionConstituents } from "./union-constituents";

const { checker, typeOf } = typed(
	lines(
		"export declare const either: { a: 1 } | (() => string);",
		"export declare const both: { a: 1 } & { b: 2 };",
		"export declare const format: () => string;",
		"export declare const maybe: (() => string) | undefined;"
	)
);

/** The constituents of a declaration of the source, as TypeScript prints them. */
function constituents(declaration: string): string[] {
	return unionConstituents(typeOf(declaration)).map((type) => checker.typeToString(type));
}

describe(unionConstituents, () => {
	it("gives the types of a union", () => {
		expect.assertions(1);

		expect(constituents("either")).toStrictEqual(["{ a: 1; }", "() => string"]);
	});

	it("gives undefined as a type of a union", () => {
		expect.assertions(1);

		expect(constituents("maybe")).toStrictEqual(["undefined", "() => string"]);
	});

	it("gives a type that is not a union itself", () => {
		expect.assertions(1);

		expect(unionConstituents(typeOf("format"))).toStrictEqual([typeOf("format")]);
	});

	it("gives an intersection itself", () => {
		expect.assertions(1);

		expect(unionConstituents(typeOf("both"))).toStrictEqual([typeOf("both")]);
	});
});
