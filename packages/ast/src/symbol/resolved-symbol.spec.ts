import { lines } from "@gabroberge/oxlint-testing";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { typed } from "../testing/typed";
import { resolvedSymbol } from "./resolved-symbol";

const source = typed(
	lines(
		'import { SyntaxKind as Kind } from "typescript";',
		'import * as compiler from "typescript";',
		"// @ts-expect-error The module cannot be resolved.",
		'import { Missing } from "./missing";',
		"class Local {}",
		"export const local = Local;",
		"export const imported = Kind;",
		"export const member = compiler.SyntaxKind;",
		"export const shorthand = { Local };",
		"export const missing = Missing;",
		"// @ts-expect-error The name is not declared.",
		"export const undeclared = nothing;"
	)
);

/** The kind of the declaration of the symbol the initializer of `name` resolves to. */
function declarationKind(name: string): string | undefined {
	return kindOf(source.initializerOf(name));
}

function kindOf(node: ts.Node): string | undefined {
	const declaration = resolvedSymbol(ts, source.checker, node)?.declarations?.[0];
	if (declaration === undefined) {
		return undefined;
	}

	return ts.SyntaxKind[declaration.kind];
}

/** The name of the shorthand property of the object `shorthand` holds. */
function shorthandName(): ts.Node {
	const object = source.initializerOf("shorthand");
	if (!ts.isObjectLiteralExpression(object)) {
		throw new Error("shorthandName: expected an object literal");
	}

	const name = object.properties[0]?.name;
	if (name === undefined) {
		throw new Error("shorthandName: expected a property");
	}

	return name;
}

describe(resolvedSymbol, () => {
	describe("when the name is declared in the file", () => {
		it("gives the symbol of the declaration", () => {
			expect.assertions(1);

			expect(declarationKind("local")).toBe("ClassDeclaration");
		});

		it("gives the variable a shorthand property reads", () => {
			expect.assertions(1);

			expect(kindOf(shorthandName())).toBe("ClassDeclaration");
		});
	});

	describe("when the name is imported", () => {
		it("gives what a named import names, not the import", () => {
			expect.assertions(1);

			expect(declarationKind("imported")).toBe("EnumDeclaration");
		});

		it("gives the member of a namespace import", () => {
			expect.assertions(1);

			expect(declarationKind("member")).toBe("EnumDeclaration");
		});

		it("gives a symbol without declarations for a module that cannot be resolved", () => {
			expect.assertions(1);

			expect(resolvedSymbol(ts, source.checker, source.initializerOf("missing"))?.declarations).toBeUndefined();
		});
	});

	describe("when the name refers to nothing", () => {
		it("returns null", () => {
			expect.assertions(1);

			expect(resolvedSymbol(ts, source.checker, source.initializerOf("undeclared"))).toBeNull();
		});
	});
});
