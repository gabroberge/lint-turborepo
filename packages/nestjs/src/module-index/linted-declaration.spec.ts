import { visitCode } from "@gabroberge/oxlint-testing";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import type { TokenIdentity } from "../module-metadata";
import { fixtureFile } from "../testing/module-index-fixture/fixture-file";
import { lintedDeclaration } from "./linted-declaration";

const USERS_SERVICE = fixtureFile("apps/api/src/users/users.service.ts");

/** The token a rule gets for each class while ESLint lints `text` as the file `file`. */
function tokens(file: string, text: string): (TokenIdentity | null)[] {
	return visitCode<TokenIdentity | null>(text, file, (context, collect) => ({
		ClassDeclaration(node) {
			collect(lintedDeclaration(context, node)?.token ?? null);
		}
	}));
}

describe(lintedDeclaration, { timeout: 60_000 }, () => {
	describe("a named class of a file of a TypeScript project", () => {
		it("gives the token the index files the class under", () => {
			expect.assertions(1);

			const text = readFileSync(USERS_SERVICE, "utf8");

			expect(tokens(USERS_SERVICE, text)).toStrictEqual([
				{ file: USERS_SERVICE, kind: "declaration", name: "UsersService", start: text.indexOf("UsersService") }
			]);
		});
	});

	describe("a class without a name", () => {
		it("gives null", () => {
			expect.assertions(1);

			expect(tokens(USERS_SERVICE, "export default class {}\n")).toStrictEqual([null]);
		});
	});

	describe("text linted under a name that is not a path of a file", () => {
		it("gives null", () => {
			expect.assertions(1);

			expect(tokens("users.service.ts", "export class UsersService {}\n")).toStrictEqual([null]);
		});
	});
});
