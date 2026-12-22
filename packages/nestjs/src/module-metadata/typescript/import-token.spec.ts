import type { Node } from "typescript";
import { describe, expect, it } from "vitest";

import { fixtureClass } from "../../testing/module-index-fixture/fixture-class";
import { fixtureReader } from "../../testing/module-index-fixture/fixture-reader";
import { readerOf } from "../../testing/reader-of";
import { typedCode } from "../../testing/typed-code";
import { importToken } from "./import-token";
import type { ProgramReader } from "./program-reader";

const source = typedCode(
	'import { APP_GUARD as GUARD } from "@nestjs/core";',
	'import * as core from "@nestjs/core";',
	'import { Missing } from "@nestjs/missing";',
	"class Local {}",
	"export const aliased = GUARD;",
	"export const namespaced = core.APP_GUARD;",
	"export const unresolved = Missing;",
	"export const local = Local;"
);
const reader = readerOf(source);

/** The first name that the users service of the fixture project imports, from `@app/shared`. */
function firstImportedName(project: ProgramReader): Node {
	const { ts } = project;
	const [statement] = fixtureClass(project, "apps/api/src/users/users.service.ts", "UsersService").getSourceFile()
		.statements;
	if (statement === undefined || !ts.isImportDeclaration(statement)) {
		throw new Error("expected an import declaration");
	}

	const bindings = statement.importClause?.namedBindings;
	if (bindings === undefined || !ts.isNamedImports(bindings) || bindings.elements[0] === undefined) {
		throw new Error("expected named imports");
	}

	return bindings.elements[0].name;
}

describe(importToken, { timeout: 60_000 }, () => {
	describe("when the file imports the name straight from a package", () => {
		it.each(["aliased", "namespaced"])("identifies %s by the package and the exported name", (name) => {
			expect.assertions(1);

			expect(importToken(reader, source.initializerOf(name))).toStrictEqual({
				kind: "import",
				name: "APP_GUARD",
				source: "@nestjs/core"
			});
		});
	});

	describe("when the name is not imported from a package the program resolves", () => {
		it.each([
			["a package that cannot be resolved", "unresolved"],
			["a declaration of the file", "local"]
		])("returns unknown for %s", (_, name) => {
			expect.assertions(1);

			expect(importToken(reader, source.initializerOf(name))).toStrictEqual({ kind: "unknown" });
		});

		it("returns unknown for a name imported from the project through a path alias", () => {
			expect.assertions(1);

			const project = fixtureReader();

			expect(importToken(project, firstImportedName(project))).toStrictEqual({ kind: "unknown" });
		});
	});
});
