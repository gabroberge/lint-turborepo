import {
	importDeclaration,
	importDefaultSpecifier,
	importNamespaceSpecifier,
	importSpecifier
} from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { isTypeOnlyImport } from "./is-type-only-import";

function typeDeclaration(specifier: ESTree.ImportDeclarationSpecifier): ESTree.ImportDeclaration {
	return importDeclaration([specifier], { importKind: "type" });
}

describe(isTypeOnlyImport, () => {
	describe("when the declaration is `import type`", () => {
		it.each([
			["a named specifier", importSpecifier("A")],
			["a default specifier", importDefaultSpecifier()],
			["a namespace specifier", importNamespaceSpecifier()]
		])("returns true for %s", (_, specifier) => {
			expect.assertions(1);

			expect(isTypeOnlyImport({ declaration: typeDeclaration(specifier), specifier })).toBe(true);
		});
	});

	describe("when the declaration is a value import", () => {
		it("returns true for a specifier written with an inline type", () => {
			expect.assertions(1);

			const specifier = importSpecifier("A", { importKind: "type" });
			const declaration = importDeclaration([specifier, importSpecifier("B")], { importKind: "value" });

			expect(isTypeOnlyImport({ declaration, specifier })).toBe(true);
		});

		it.each([
			["a named specifier", importSpecifier("A")],
			["a default specifier", importDefaultSpecifier()],
			["a namespace specifier", importNamespaceSpecifier()]
		])("returns false for %s", (_, specifier) => {
			expect.assertions(1);

			const declaration = importDeclaration([specifier, importSpecifier("B", { importKind: "type" })], {
				importKind: "value"
			});

			expect(isTypeOnlyImport({ declaration, specifier })).toBe(false);
		});
	});
});
