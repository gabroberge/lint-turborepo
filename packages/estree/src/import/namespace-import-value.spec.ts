import {
	importDeclaration,
	importDefaultSpecifier,
	importNamespaceSpecifier,
	importSpecifier,
	stringLiteral
} from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import type { ImportBinding } from "./import-binding";
import { namespaceImportValue } from "./namespace-import-value";

function binding(
	specifier: ESTree.ImportDeclarationSpecifier,
	importKind: ESTree.ImportDeclaration["importKind"] = "value"
): ImportBinding {
	return {
		declaration: importDeclaration([specifier], { importKind, source: stringLiteral("@nestjs/common") }),
		specifier
	};
}

describe(namespaceImportValue, () => {
	describe("when the binding is a namespace value import", () => {
		it("returns the module and the member name", () => {
			expect.assertions(1);

			expect(namespaceImportValue(binding(importNamespaceSpecifier()), "Injectable")).toStrictEqual({
				name: "Injectable",
				source: "@nestjs/common"
			});
		});

		it("returns null without a member name", () => {
			expect.assertions(1);

			expect(namespaceImportValue(binding(importNamespaceSpecifier()), null)).toBeNull();
		});
	});

	describe("when the binding is not a namespace value import", () => {
		it.each([
			["a named import", binding(importSpecifier("nest"))],
			["a default import", binding(importDefaultSpecifier())],
			["a type-only namespace import", binding(importNamespaceSpecifier(), "type")],
			["a missing binding", null]
		])("returns null for %s", (_, found) => {
			expect.assertions(1);

			expect(namespaceImportValue(found, "Injectable")).toBeNull();
		});
	});
});
