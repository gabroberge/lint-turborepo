import { describe, expect, it } from "vitest";

import type { TokenIdentity } from "../module-metadata";
import { declarationToken } from "../module-metadata";
import { fixtureClass } from "../testing/module-index-fixture/fixture-class";
import { fixtureReader } from "../testing/module-index-fixture/fixture-reader";
import { tokenName } from "../testing/token-name";
import { buildModuleIndex } from "./build-module-index";

const reader = fixtureReader();
const index = buildModuleIndex(reader);

/** The identity of the class `name` that the file at `path` of the fixture project declares. */
function classToken(path: string, name: string): TokenIdentity {
	const declaration = fixtureClass(reader, path, name);
	if (declaration.name === undefined) {
		throw new Error(`${name} has no name`);
	}

	return declarationToken(declaration.name);
}

/** The listings of a class, as the name of the module and the role, sorted. */
function listings(token: TokenIdentity): string[] {
	const found = index.classOf(token)?.listings ?? [];

	return found.map((listing) => `${tokenName(listing.module)}.${listing.role}`).toSorted();
}

describe(buildModuleIndex, () => {
	const USERS_SERVICE = classToken("apps/api/src/users/users.service.ts", "UsersService");
	const ADMIN_USERS_SERVICE = classToken("apps/api/src/admin/users.service.ts", "UsersService");
	const CACHE_SERVICE = classToken("libs/shared/src/cache.service.ts", "CacheService");
	const SHARED_MODULE = classToken("libs/shared/src/shared.module.ts", "SharedModule");
	const USERS_MODULE = classToken("apps/api/src/users/users.module.ts", "UsersModule");

	describe("the modules of the project", () => {
		it("holds every @Module class of both applications and of the library", () => {
			expect.assertions(1);

			const names = index.modules.map((module) => tokenName(module.token));

			expect(names.toSorted()).toStrictEqual([
				"AdminModule",
				"AppModule",
				"BrokenModule",
				"LaterModule",
				"SharedModule",
				"StandaloneModule",
				"UsersModule",
				"WorkerModule"
			]);
		});

		it("gives a module by the token of its class", () => {
			expect.assertions(1);

			expect(index.moduleOf(USERS_MODULE)?.definition.decorator.exports).toMatchObject({
				entries: [{ kind: "reference", token: USERS_SERVICE }],
				resolved: true
			});
		});

		it("gives no module for a class that is not one", () => {
			expect.assertions(1);

			expect(index.moduleOf(USERS_SERVICE)).toBeNull();
		});
	});

	describe("the completeness of a module", () => {
		it("is complete when every array and static method could be read", () => {
			expect.assertions(1);

			expect(index.moduleOf(SHARED_MODULE)?.complete).toBe(true);
		});

		it("is incomplete when an entry cannot be read", () => {
			expect.assertions(1);

			const broken = classToken("apps/api/src/broken/broken.module.ts", "BrokenModule");

			expect(index.moduleOf(broken)?.complete).toBe(false);
		});
	});

	describe("the classes of the project", () => {
		it("gives a class by its token, with its scope", () => {
			expect.assertions(1);

			expect(index.classOf(ADMIN_USERS_SERVICE)).toMatchObject({
				scope: "transient",
				token: ADMIN_USERS_SERVICE
			});
		});

		it("gives no class for a token that is not a class of the project", () => {
			expect.assertions(1);

			expect(index.classOf({ kind: "import", name: "DiscoveryModule", source: "@nestjs/core" })).toBeNull();
		});

		it("lists a class under each module and array that names it", () => {
			expect.assertions(1);

			expect(listings(USERS_SERVICE)).toStrictEqual([
				"BrokenModule.exports",
				"UsersModule.exports",
				"UsersModule.providers"
			]);
		});

		it("keeps apart the listings of two classes with the same name", () => {
			expect.assertions(1);

			expect(listings(ADMIN_USERS_SERVICE)).toStrictEqual([
				"AdminModule.exports",
				"AdminModule.providers",
				"UsersModule.providers"
			]);
		});

		it("lists a module under the modules of both applications that import it", () => {
			expect.assertions(1);

			expect(listings(SHARED_MODULE)).toStrictEqual([
				"AppModule.imports",
				"UsersModule.imports",
				"WorkerModule.imports"
			]);
		});
	});

	describe("the provider objects registered under a token", () => {
		it("gives the provider that substitutes a class, with the module that registers it", () => {
			expect.assertions(1);

			expect(index.registrations(CACHE_SERVICE)).toMatchObject([
				{ module: USERS_MODULE, provider: { scope: "request", use: "useClass" } }
			]);
		});

		it("gives the providers of a string token, those a static method returns included", () => {
			expect.assertions(1);

			const uses = index.registrations({ kind: "string", value: "cache options" });

			expect(uses).toMatchObject([
				{ module: SHARED_MODULE, provider: { use: "useValue" } },
				{ module: SHARED_MODULE, provider: { use: "useValue" } }
			]);
		});

		it("gives nothing for a token no provider object registers", () => {
			expect.assertions(1);

			expect(index.registrations(USERS_SERVICE)).toStrictEqual([]);
		});
	});
});
