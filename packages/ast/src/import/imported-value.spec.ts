import { lines } from "@gabroberge/oxlint-testing";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { typed } from "../testing/typed";
import { importedValue } from "./imported-value";

const source = typed(
	lines(
		'import defaultExport, { SyntaxKind, ScriptTarget as Target } from "typescript";',
		'import * as compiler from "typescript";',
		'import type { Node } from "typescript";',
		'import type * as types from "typescript";',
		'import { Missing } from "./missing";',
		"const local = 1;",
		"export const named = SyntaxKind;",
		"export const aliased = Target;",
		"export const member = compiler.SyntaxKind;",
		"export const unresolved = Missing;",
		"export const byDefault = defaultExport;",
		"export const declared = local;",
		"export const nested = compiler.SyntaxKind.Unknown;",
		"export const shadowed = (SyntaxKind: number) => SyntaxKind;",
		"export let typed: Node;",
		"export let qualified: compiler.Node;",
		"export let typeOnlyNamespace: types.Node;"
	)
);

/** The exported name and module the initializer of `name` reads. */
function imported(name: string): [string, string] | null {
	return summary(source.initializerOf(name));
}

/** The exported name and module the body of the arrow function `name` reads. */
function importedInBody(name: string): [string, string] | null {
	const arrow = source.initializerOf(name);
	if (!ts.isArrowFunction(arrow)) {
		throw new Error(`importedInBody: ${name} is not an arrow function`);
	}

	return summary(arrow.body);
}

/** The exported name and module the name of the type annotation of `name` reads. */
function importedType(name: string): [string, string] | null {
	const declaration = source.declarationOf(name);
	if (!ts.isVariableDeclaration(declaration) || declaration.type === undefined) {
		throw new Error(`importedType: ${name} has no type annotation`);
	}

	if (!ts.isTypeReferenceNode(declaration.type)) {
		throw new Error(`importedType: ${name} is not annotated with a type reference`);
	}

	return summary(declaration.type.typeName);
}

function summary(node: ts.Node): [string, string] | null {
	const value = importedValue(ts, source.checker, node);
	if (value === null) {
		return null;
	}

	return [value.name, value.source];
}

describe(importedValue, () => {
	describe("when the name is bound to a value import", () => {
		it("gives the name and the module of a named import", () => {
			expect.assertions(1);

			expect(imported("named")).toStrictEqual(["SyntaxKind", "typescript"]);
		});

		it("gives the exported name of an aliased import", () => {
			expect.assertions(1);

			expect(imported("aliased")).toStrictEqual(["ScriptTarget", "typescript"]);
		});

		it("gives the member read on a namespace import", () => {
			expect.assertions(1);

			expect(imported("member")).toStrictEqual(["SyntaxKind", "typescript"]);
		});

		it("gives the member a qualified name reads on a namespace import", () => {
			expect.assertions(1);

			expect(importedType("qualified")).toStrictEqual(["Node", "typescript"]);
		});

		it("gives the import of a module that cannot be resolved", () => {
			expect.assertions(1);

			expect(imported("unresolved")).toStrictEqual(["Missing", "./missing"]);
		});

		it("gives the import declaration", () => {
			expect.assertions(1);

			const value = importedValue(ts, source.checker, source.initializerOf("aliased"));

			expect(value?.declaration.getText()).toBe(
				'import defaultExport, { SyntaxKind, ScriptTarget as Target } from "typescript";'
			);
		});
	});

	describe("when the name is not bound to a value import", () => {
		it.each([
			["a default import", "byDefault"],
			["a declaration of the file", "declared"],
			["a member of a member", "nested"]
		])("returns null for %s", (_, name) => {
			expect.assertions(1);

			expect(imported(name)).toBeNull();
		});

		it("returns null for a name a parameter shadows", () => {
			expect.assertions(1);

			expect(importedInBody("shadowed")).toBeNull();
		});

		it.each([
			["a type-only named import", "typed"],
			["a type-only namespace import", "typeOnlyNamespace"]
		])("returns null for %s", (_, name) => {
			expect.assertions(1);

			expect(importedType(name)).toBeNull();
		});
	});
});
