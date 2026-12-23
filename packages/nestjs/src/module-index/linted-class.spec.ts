import { visitCode } from "@gabroberge/oxlint-testing";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { fixtureFile } from "../testing/module-index-fixture/fixture-file";
import { lintedClass } from "./linted-class";
import type { IndexedClass } from "./module-index";

const USERS_CACHE = fixtureFile("apps/api/src/users/users.cache.ts");
const SAVED = readFileSync(USERS_CACHE, "utf8");

/** What a rule gets for each class declaration while ESLint lints the users cache of the fixture project as `text`. */
function linted(text: string): (IndexedClass | null)[] {
	return visitCode<IndexedClass | null>(text, USERS_CACHE, (context, collect) => ({
		ClassDeclaration(node) {
			collect(lintedClass(context, node));
		}
	}));
}

describe(lintedClass, { timeout: 60_000 }, () => {
	describe("a class of a TypeScript project that a module of another file names", () => {
		it("gives the class with the place that has Nest instantiate it", () => {
			expect.assertions(1);

			const [found] = linted(SAVED);

			expect(found).toMatchObject({
				instantiations: [{ kind: "module", module: { name: "UsersModule" }, role: "useClass" }],
				token: { name: "UsersCache" }
			});
		});
	});

	describe("a class the unsaved text adds to the file", () => {
		it("gives the class, which nothing instantiates", () => {
			expect.assertions(1);

			const [, added] = linted(`${SAVED}\nexport class Unsaved {}\n`);

			expect(added?.instantiations).toStrictEqual([]);
		});
	});

	describe("a class without a name", () => {
		it("gives null", () => {
			expect.assertions(1);

			expect(linted("export default class {}\n")).toStrictEqual([null]);
		});
	});
});
