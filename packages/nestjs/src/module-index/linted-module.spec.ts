import { startOf } from "@gabroberge/oxlint-estree";
import { visitCode } from "@gabroberge/oxlint-testing";
import { readFileSync } from "node:fs";
import { relative } from "node:path";
import { describe, expect, it } from "vitest";

import type { TokenIdentity } from "../module-metadata";
import { moduleDefinitionOf } from "../module-metadata";
import { fixtureFile } from "../testing/module-index-fixture/fixture-file";
import { lintedModule } from "./linted-module";
import type { IndexedModule } from "./module-index";

const USERS_MODULE = fixtureFile("apps/api/src/users/users.module.ts");
const USERS_SERVICE = fixtureFile("apps/api/src/users/users.service.ts");

interface ProviderPlaces {
	/** The file and the start of each provider, as the index gives them. */
	indexed: string[];
	/** The linted file and the start of each provider's node, as the ESTree reader gives them. */
	located: string[];
}

/** What a rule gets for each class declaration while ESLint lints `file` with the content `text`. */
function linted(file: string, text = readFileSync(file, "utf8")): (IndexedModule | null)[] {
	return visitCode<IndexedModule | null>(text, file, (context, collect) => ({
		ClassDeclaration(node) {
			collect(lintedModule(context, node));
		}
	}));
}

/** A token as its name and the file that declares it, from the root of the fixture project. */
function place(token: TokenIdentity): string {
	if (token.kind !== "declaration" || token.file === undefined) {
		return token.kind;
	}

	return `${token.name} of ${relative(fixtureFile(""), token.file)}`;
}

/** Where the users module of the fixture project writes its providers, by each reader. */
function providerPlaces(): ProviderPlaces[] {
	return visitCode<ProviderPlaces>(readFileSync(USERS_MODULE, "utf8"), USERS_MODULE, (context, collect) => ({
		ClassDeclaration(node) {
			const located = moduleDefinitionOf(context.sourceCode, node)?.decorator.providers.entries ?? [];
			const indexed = lintedModule(context, node)?.definition.decorator.providers.entries ?? [];

			collect({
				indexed: indexed.map((entry) => `${entry.file}:${entry.start}`),
				located: located.map((entry) => `${USERS_MODULE}:${startOf(entry.node)}`)
			});
		}
	}));
}

describe(lintedModule, { timeout: 60_000 }, () => {
	describe("a module class of a TypeScript project", () => {
		it("gives the module the index holds for the class", () => {
			expect.assertions(1);

			expect(linted(USERS_MODULE).map((module) => module?.token)).toStrictEqual([
				expect.objectContaining({ file: USERS_MODULE, name: "UsersModule" })
			]);
		});

		it("reads an imported name as the class another file declares", () => {
			expect.assertions(1);

			const [module] = linted(USERS_MODULE);
			const references = module?.definition.decorator.providers.entries.filter(
				(entry) => entry.kind === "reference"
			);

			expect(references?.map((entry) => place(entry.token))).toStrictEqual([
				"UsersService of apps/api/src/users/users.service.ts",
				"UsersService of apps/api/src/admin/users.service.ts"
			]);
		});

		it("places each entry where the ESTree reader places the same element", () => {
			expect.assertions(2);

			const [places] = providerPlaces();

			expect(places?.indexed).toHaveLength(3);
			expect(places?.indexed).toStrictEqual(places?.located);
		});
	});

	describe("a class that is not a module", () => {
		it("gives null", () => {
			expect.assertions(1);

			expect(linted(USERS_SERVICE)).toStrictEqual([null]);
		});
	});

	describe("a class without a name", () => {
		it("gives null", () => {
			expect.assertions(1);

			expect(linted(USERS_SERVICE, "export default class {}\n")).toStrictEqual([null]);
		});
	});
});
