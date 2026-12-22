import { describe, expect, it } from "vitest";

import type { TokenIdentity } from "../model/token-identity";
import { readProbes } from "../testing/read-probes";
import { declaredToken } from "./declared-token";

/** The identity of the name each `probe = name;` of `code` reads. */
function identities(...code: string[]): TokenIdentity[] {
	return readProbes(code, (sourceCode, expression) => {
		if (expression.type !== "Identifier") {
			throw new Error("declaredToken reads a name");
		}

		return declaredToken(sourceCode, expression);
	});
}

describe(declaredToken, () => {
	describe("when the name is bound to a class", () => {
		it("gives the position of the class name", () => {
			expect.assertions(1);

			expect(identities("abstract class UsersRepository {}", "probe = UsersRepository;")).toStrictEqual([
				{ kind: "declaration", name: "UsersRepository", start: 15 }
			]);
		});

		it("gives the same position from inside the class and from outside", () => {
			expect.assertions(1);

			const found = identities(
				"class UsersModule {",
				"\tstatic forRoot(): void {",
				"\t\tprobe = UsersModule;",
				"\t}",
				"}",
				"probe = UsersModule;"
			);

			expect(found).toStrictEqual([
				{ kind: "declaration", name: "UsersModule", start: 6 },
				{ kind: "declaration", name: "UsersModule", start: 6 }
			]);
		});

		it("reads a class declared after the name", () => {
			expect.assertions(1);

			expect(identities("probe = UsersService;", "class UsersService {}")).toStrictEqual([
				{ kind: "declaration", name: "UsersService", start: 28 }
			]);
		});
	});

	describe("when the name is bound to a symbol constant", () => {
		it("gives the position of the constant name", () => {
			expect.assertions(1);

			expect(identities('export const CACHE = Symbol("cache");', "probe = CACHE;")).toStrictEqual([
				{ kind: "declaration", name: "CACHE", start: 13 }
			]);
		});
	});

	describe("when two names may hold the same value", () => {
		it.each<[string, string[]]>([
			["a constant holding another name", ["const CACHE = Symbol();", "const Store = CACHE;", "probe = Store;"]],
			["a constant holding a registered symbol", ['const CACHE = Symbol.for("cache");', "probe = CACHE;"]],
			["a constant holding an object", ["const cacheProvider = { provide: CACHE };", "probe = cacheProvider;"]],
			["a let", ["let CACHE = Symbol();", "probe = CACHE;"]],
			["a parameter", ["function register(token: symbol): void {", "\tprobe = token;", "}"]],
			["a function", ["function CACHE(): void {}", "probe = CACHE;"]],
			["a symbol constant declared after the name", ["probe = CACHE;", "const CACHE = Symbol();"]],
			[
				"a constant holding a call of a local Symbol",
				["function Symbol(): string { return shared; }", "const CACHE = Symbol();", "probe = CACHE;"]
			],
			["a name nothing declares", ["probe = CACHE;"]]
		])("gives an unknown token for %s", (_, code) => {
			expect.assertions(1);

			expect(identities(...code)).toStrictEqual([{ kind: "unknown" }]);
		});
	});
});
