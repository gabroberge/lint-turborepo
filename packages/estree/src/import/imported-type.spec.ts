import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { importedType } from "./imported-type";
import type { ImportedValue } from "./named-import-value";

const moduleRef: ImportedValue = { name: "ModuleRef", source: "@nestjs/core" };

/** What the type name of each type reference of `code` resolves to, in source order. */
function importedTypes(...code: string[]): (ImportedValue | null)[] {
	return visitCode<ImportedValue | null>(lines(...code), "index.ts", (context, collect) => ({
		TSTypeReference(node) {
			collect(importedType(context.sourceCode, node.typeName));
		}
	}));
}

describe(importedType, () => {
	describe("when the type name reads an import", () => {
		it.each([
			["a named import", 'import { ModuleRef } from "@nestjs/core";', "let container: ModuleRef;"],
			[
				"an aliased import",
				'import { ModuleRef as Container } from "@nestjs/core";',
				"let container: Container;"
			],
			["a type-only declaration", 'import type { ModuleRef } from "@nestjs/core";', "let container: ModuleRef;"],
			["an inline type specifier", 'import { type ModuleRef } from "@nestjs/core";', "let container: ModuleRef;"],
			[
				"a member of a namespace import",
				'import * as core from "@nestjs/core";',
				"let container: core.ModuleRef;"
			],
			[
				"a member of a type-only namespace import",
				'import type * as core from "@nestjs/core";',
				"let container: core.ModuleRef;"
			]
		])("returns the module and exported name of %s", (_, declaration, usage) => {
			expect.assertions(1);

			expect(importedTypes(declaration, usage)).toStrictEqual([moduleRef]);
		});
	});

	describe("when a closer declaration shadows the import", () => {
		it("returns null inside the shadowing scope only", () => {
			expect.assertions(1);

			const types = importedTypes(
				'import { ModuleRef } from "@nestjs/core";',
				"function register(): void {",
				"\tclass ModuleRef {}",
				"\tlet local: ModuleRef;",
				"}",
				"let container: ModuleRef;"
			);

			expect(types).toStrictEqual([null, moduleRef]);
		});
	});

	describe("when the type name does not read a named export", () => {
		it.each([
			["a default import", 'import ModuleRef from "@nestjs/core";', "let container: ModuleRef;"],
			["a member of a named import", 'import { core } from "./nest";', "let container: core.ModuleRef;"],
			["a nested member", 'import * as nest from "./nest";', "let container: nest.core.ModuleRef;"],
			["an interface of the file", "interface ModuleRef {}", "let container: ModuleRef;"],
			["an undeclared name", "", "let container: ModuleRef;"]
		])("returns null for %s", (_, declaration, usage) => {
			expect.assertions(1);

			expect(importedTypes(declaration, usage)).toStrictEqual([null]);
		});
	});
});
