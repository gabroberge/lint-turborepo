import {
	identifier,
	importDeclaration,
	importDefaultSpecifier,
	importNamespaceSpecifier,
	importSpecifier,
	stringLiteral
} from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import type { ImportBinding } from "./import-binding";
import { namedImportValue } from "./named-import-value";

function binding(
	specifier: ESTree.ImportDeclarationSpecifier,
	importKind: ESTree.ImportDeclaration["importKind"] = "value"
): ImportBinding {
	return {
		declaration: importDeclaration([specifier], { importKind, source: stringLiteral("@nestjs/common") }),
		specifier
	};
}

describe(namedImportValue, () => {
	describe("when the binding is a named value import", () => {
		it("returns the module and the exported name", () => {
			expect.assertions(1);

			expect(namedImportValue(binding(importSpecifier("Injectable")))).toStrictEqual({
				name: "Injectable",
				source: "@nestjs/common"
			});
		});

		it("returns the exported name of an aliased import", () => {
			expect.assertions(1);

			const specifier = importSpecifier("Injectable", { local: identifier("Service") });

			expect(namedImportValue(binding(specifier))?.name).toBe("Injectable");
		});
	});

	describe("when the binding is not a named value import", () => {
		it.each([
			["a namespace import", binding(importNamespaceSpecifier())],
			["a default import", binding(importDefaultSpecifier())],
			["an inline type import", binding(importSpecifier("Injectable", { importKind: "type" }))],
			["an import of a type-only declaration", binding(importSpecifier("Injectable"), "type")],
			["a missing binding", null]
		])("returns null for %s", (_, found) => {
			expect.assertions(1);

			expect(namedImportValue(found)).toBeNull();
		});
	});
});
