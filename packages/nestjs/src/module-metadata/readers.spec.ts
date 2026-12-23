import { visitCode } from "@gabroberge/oxlint-testing";
import { classDeclarations } from "@gabroberge/typescript-ast";
import { readFileSync } from "node:fs";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { fixtureFile } from "../testing/module-index-fixture/fixture-file";
import { fixtureReader } from "../testing/module-index-fixture/fixture-reader";
import { moduleDefinitionOf } from "./estree/module-definition-of";
import type { ModuleDefinition } from "./model/module-definition";
import { plainDefinition } from "./testing/plain-definition";
import { withoutFiles } from "./testing/without-files";
import { classModuleDefinition } from "./typescript/class-module-definition";

const STANDALONE = "apps/api/src/standalone/standalone.module.ts";

/** The definitions of the modules of the standalone fixture file, as the ESTree reader gives them. */
function fromEstree(): ModuleDefinition[] {
	const file = fixtureFile(STANDALONE);

	return visitCode<ModuleDefinition>(readFileSync(file, "utf8"), file, (context, collect) => ({
		ClassDeclaration(node) {
			const definition = moduleDefinitionOf(context.sourceCode, node);
			if (definition !== null) {
				collect(withoutFiles(plainDefinition(definition)));
			}
		}
	}));
}

/** The definitions of the modules of the standalone fixture file, as the program reader gives them. */
function fromProgram(): ModuleDefinition[] {
	const reader = fixtureReader(STANDALONE);
	const sourceFile = reader.program.getSourceFile(fixtureFile(STANDALONE));
	if (sourceFile === undefined) {
		throw new Error("the standalone module is not in the program");
	}

	return classDeclarations(ts, sourceFile).flatMap((declaration) => {
		const definition = classModuleDefinition(reader, declaration);
		if (definition === null) {
			return [];
		}

		return [withoutFiles(plainDefinition(definition))];
	});
}

describe("module metadata readers", { timeout: 60_000 }, () => {
	describe("when one file tells everything about its modules", () => {
		it("reads both modules of the file", () => {
			expect.assertions(1);

			expect(fromProgram().map((definition) => definition.decorator.providers.entries.length)).toStrictEqual([
				0, 5
			]);
		});

		it("gives the same model from the ESTree and from the program, but for the file of a declaration", () => {
			expect.assertions(1);

			expect(fromProgram()).toStrictEqual(fromEstree());
		});
	});
});
