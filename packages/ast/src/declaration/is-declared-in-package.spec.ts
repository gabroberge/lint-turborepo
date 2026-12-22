import { lines } from "@gabroberge/oxlint-testing";
import type { Node } from "typescript";
import { describe, expect, it } from "vitest";

import { typed } from "../testing/typed";
import { isDeclaredInPackage } from "./is-declared-in-package";

const { typeOf } = typed(
	lines(
		'import type { Program } from "typescript";',
		"interface Local {",
		"	name: string;",
		"}",
		"export declare const program: Program;",
		"export declare const local: Local;"
	)
);

/** The declaration of the type of a declaration of the source. */
function typeDeclaration(declaration: string): Node {
	const [node] = typeOf(declaration).getSymbol()?.declarations ?? [];
	if (node === undefined) {
		throw new Error(`The type of ${declaration} has no declaration`);
	}

	return node;
}

describe(isDeclaredInPackage, () => {
	it("accepts a node written in the package", () => {
		expect.assertions(1);

		expect(isDeclaredInPackage(typeDeclaration("program"), "typescript")).toBe(true);
	});

	it("rejects a node written in another package", () => {
		expect.assertions(1);

		expect(isDeclaredInPackage(typeDeclaration("program"), "vitest")).toBe(false);
	});

	it("rejects a node written in a package whose name only starts the same", () => {
		expect.assertions(1);

		expect(isDeclaredInPackage(typeDeclaration("program"), "type")).toBe(false);
	});

	it("rejects a node written in the code that uses the package", () => {
		expect.assertions(1);

		expect(isDeclaredInPackage(typeDeclaration("local"), "typescript")).toBe(false);
	});
});
