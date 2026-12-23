import { visitCode } from "@gabroberge/oxlint-testing";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import type { ModuleMetadata } from "../module-metadata";
import { moduleDefinitionOf } from "../module-metadata";
import { fixtureFile } from "../testing/module-index-fixture/fixture-file";
import { lintedModule } from "./linted-module";
import { locatedEntries } from "./located-entries";

type MetadataKey = keyof ModuleMetadata;

/**
 * The source text of the located entries that `locatedEntries` gives for
 * each module class of a file of the fixture project: those of the
 * decorator's `located` array that the entries of its `sourced` array, as
 * the index reads it, were read from.
 */
function locatedTexts(path: string, sourced: MetadataKey, located: MetadataKey): string[][] {
	const file = fixtureFile(path);

	return visitCode<string[]>(readFileSync(file, "utf8"), file, (context, collect) => ({
		ClassDeclaration(node) {
			const definition = moduleDefinitionOf(context.sourceCode, node);
			const module = lintedModule(context, node);
			if (definition === null || module === null) {
				return;
			}

			const entries = locatedEntries(
				module,
				module.definition.decorator[sourced].entries,
				definition.decorator[located].entries
			);

			collect(entries.map((entry) => context.sourceCode.getText(entry.node)));
		}
	}));
}

describe(locatedEntries, { timeout: 60_000 }, () => {
	describe("entries written in the array of the module", () => {
		it("gives the located entry of each of them", () => {
			expect.assertions(1);

			expect(locatedTexts("apps/api/src/users/users.module.ts", "providers", "providers")).toStrictEqual([
				["UsersService", "AdminUsersService", "{ provide: Cache, useClass: UsersCache, scope: Scope.REQUEST }"]
			]);
		});

		it("gives none of the located entries of another array", () => {
			expect.assertions(1);

			expect(locatedTexts("apps/api/src/users/users.module.ts", "exports", "providers")).toStrictEqual([[]]);
		});
	});

	describe("entries read from an array a constant holds", () => {
		it("gives only the entries the module writes itself beside a spread of a constant of the file", () => {
			expect.assertions(1);

			expect(locatedTexts("apps/api/src/admin/admin.module.ts", "providers", "providers")).toStrictEqual([
				["AdminAudit"]
			]);
		});

		it("gives nothing for the entries of a constant of another file", () => {
			expect.assertions(1);

			expect(locatedTexts("libs/shared/src/shared.module.ts", "providers", "exports")).toStrictEqual([[]]);
		});
	});
});
