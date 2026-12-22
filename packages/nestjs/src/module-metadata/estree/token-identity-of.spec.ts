import { describe, expect, it } from "vitest";

import type { TokenIdentity } from "../model/token-identity";
import { sameToken } from "../policy/same-token";
import { readProbes } from "../testing/read-probes";
import { tokenIdentityOf } from "./token-identity-of";

/** The identity of the right-hand side of each `probe = …;` of `code`. */
function identities(...code: string[]): TokenIdentity[] {
	return readProbes(code, tokenIdentityOf);
}

/** Whether the two `probe = …;` of `code` are written as the same token. */
function sameTokens(...code: string[]): boolean {
	const [left, right] = identities(...code);

	return left !== undefined && right !== undefined && sameToken(left, right);
}

describe(tokenIdentityOf, () => {
	describe("when the token is a string", () => {
		it.each<[string, string[]]>([
			["a literal", ['probe = "CACHE";']],
			["a constant of the file", ['const CACHE = "CACHE";', "probe = CACHE;"]],
			["a template built from constants", ['const NAME = "CACHE";', "probe = `${NAME}`;"]],
			["a literal under a wrapper", ['probe = ("CACHE" as const);']]
		])("gives the string of %s", (_, code) => {
			expect.assertions(1);

			expect(identities(...code)).toStrictEqual([{ kind: "string", value: "CACHE" }]);
		});

		it("reads a string constant and the same string written as a literal as one token", () => {
			expect.assertions(1);

			expect(sameTokens('const CACHE = "cache";', "probe = CACHE;", 'probe = "cache";')).toBe(true);
		});
	});

	describe("when the token is a value import", () => {
		it.each([
			["a named import", 'import { CACHE } from "./cache";', "probe = CACHE;"],
			["an aliased import", 'import { CACHE as Store } from "./cache";', "probe = Store;"],
			["a member of a namespace import", 'import * as cache from "./cache";', "probe = cache.CACHE;"]
		])("gives the module and the exported name of %s", (_, declaration, probe) => {
			expect.assertions(1);

			expect(identities(declaration, probe)).toStrictEqual([
				{ kind: "import", name: "CACHE", source: "./cache" }
			]);
		});

		it("reads one import under two aliases as one token", () => {
			expect.assertions(1);

			const same = sameTokens(
				'import { CACHE, CACHE as Store } from "./cache";',
				"probe = CACHE;",
				"probe = Store;"
			);

			expect(same).toBe(true);
		});

		it("reads one name imported from two modules as two tokens", () => {
			expect.assertions(1);

			const same = sameTokens(
				'import { CACHE } from "./cache";',
				'import { CACHE as RedisCache } from "./redis";',
				"probe = CACHE;",
				"probe = RedisCache;"
			);

			expect(same).toBe(false);
		});
	});

	describe("when the token is declared in the file", () => {
		it("gives the declaration of a class", () => {
			expect.assertions(1);

			expect(identities("class UsersService {}", "probe = UsersService;")).toStrictEqual([
				{ kind: "declaration", name: "UsersService", start: 6 }
			]);
		});

		it("gives the declaration of a symbol constant", () => {
			expect.assertions(1);

			expect(identities('const CACHE = Symbol("cache");', "probe = CACHE;")).toStrictEqual([
				{ kind: "declaration", name: "CACHE", start: 6 }
			]);
		});

		it("reads two uses of one identifier as one token", () => {
			expect.assertions(1);

			expect(sameTokens('const CACHE = Symbol("cache");', "probe = CACHE;", "probe = CACHE;")).toBe(true);
		});

		it("reads two symbols with the same description as two tokens", () => {
			expect.assertions(1);

			const same = sameTokens(
				'const READ_CACHE = Symbol("cache");',
				'const WRITE_CACHE = Symbol("cache");',
				"probe = READ_CACHE;",
				"probe = WRITE_CACHE;"
			);

			expect(same).toBe(false);
		});
	});

	describe("when the identity is not certain", () => {
		it.each<[string, string[]]>([
			["a default import", ['import cache from "./cache";', "probe = cache;"]],
			["a type-only import", ['import type { CACHE } from "./cache";', "probe = CACHE;"]],
			["a member of an object", ["probe = Tokens.CACHE;"]],
			["a call", ["probe = getToken(User);"]],
			["a name nothing declares", ["probe = CACHE;"]],
			["a string that is not constant", ["probe = `cache-${name}`;"]]
		])("gives an unknown token for %s", (_, code) => {
			expect.assertions(1);

			expect(identities(...code)).toStrictEqual([{ kind: "unknown" }]);
		});
	});
});
