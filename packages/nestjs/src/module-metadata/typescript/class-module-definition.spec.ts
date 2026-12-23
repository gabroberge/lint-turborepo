import { describe, expect, it } from "vitest";

import { fixtureClass } from "../../testing/module-index-fixture/fixture-class";
import { fixtureFile } from "../../testing/module-index-fixture/fixture-file";
import { fixtureReader } from "../../testing/module-index-fixture/fixture-reader";
import type { ModuleDefinition } from "../model/module-definition";
import type { TokenIdentity } from "../model/token-identity";
import { sameToken } from "../policy/same-token";
import { classModuleDefinition } from "./class-module-definition";
import { declarationToken } from "./declaration-token";
import type { SourcedEntry } from "./sourced-entry";

const reader = fixtureReader();

const USERS_MODULE = "apps/api/src/users/users.module.ts";
const CACHE_OPTIONS: TokenIdentity = { kind: "string", value: "cache options" };

/** The identity of the class `name` that the file at `path` of the fixture project declares. */
function classToken(path: string, name: string): TokenIdentity {
	const declaration = fixtureClass(reader, path, name);
	if (declaration.name === undefined) {
		throw new Error(`${name} has no name`);
	}

	return declarationToken(declaration.name);
}

/** What the class `name` of the file at `path` declares as a module. */
function definition(path: string, name: string): ModuleDefinition<SourcedEntry> {
	const read = classModuleDefinition(reader, fixtureClass(reader, path, name));
	if (read === null) {
		throw new Error(`${name} is not a module`);
	}

	return read;
}

describe(classModuleDefinition, () => {
	const USERS_SERVICE = classToken("apps/api/src/users/users.service.ts", "UsersService");
	const ADMIN_USERS_SERVICE = classToken("apps/api/src/admin/users.service.ts", "UsersService");
	const CACHE_SERVICE = classToken("libs/shared/src/cache.service.ts", "CacheService");
	const SHARED_MODULE = classToken("libs/shared/src/shared.module.ts", "SharedModule");

	describe("when entries are classes imported from other files", () => {
		const { providers } = definition(USERS_MODULE, "UsersModule").decorator;

		it("resolves a class re-exported by a barrel file to its declaration", () => {
			expect.assertions(1);

			expect(providers.entries[0]).toMatchObject({ kind: "reference", token: USERS_SERVICE });
		});

		it("resolves an aliased import to the class of its own file", () => {
			expect.assertions(1);

			expect(providers.entries[1]).toMatchObject({ kind: "reference", token: ADMIN_USERS_SERVICE });
		});

		it("tells two classes with the same name in different files apart", () => {
			expect.assertions(1);

			expect(sameToken(USERS_SERVICE, ADMIN_USERS_SERVICE)).toBe(false);
		});

		it("gives each entry the place of its element in the module file", () => {
			expect.assertions(1);

			expect(providers.entries.map((entry) => entry.file)).toStrictEqual([
				fixtureFile(USERS_MODULE),
				fixtureFile(USERS_MODULE),
				fixtureFile(USERS_MODULE)
			]);
		});
	});

	describe("when entries are provider objects and dynamic module calls", () => {
		const { imports, providers } = definition(USERS_MODULE, "UsersModule").decorator;

		it("reads a provider object whose token is a class re-exported under another name", () => {
			expect.assertions(1);

			expect(providers.entries[2]).toMatchObject({
				kind: "provider",
				scope: "request",
				token: CACHE_SERVICE,
				use: "useClass"
			});
		});

		it("reads a dynamic module call on a class imported through a path alias", () => {
			expect.assertions(1);

			expect(imports.entries).toMatchObject([
				{ kind: "dynamic-module", method: "forRoot", token: SHARED_MODULE }
			]);
		});
	});

	describe("when an array is held by a constant", () => {
		it("reads the array literal of a constant of another file, provider objects held by name included", () => {
			expect.assertions(1);

			const { providers } = definition("libs/shared/src/shared.module.ts", "SharedModule").decorator;

			expect(providers).toMatchObject({
				entries: [
					{ kind: "reference", token: CACHE_SERVICE },
					{ kind: "provider", token: { kind: "declaration", name: "CACHE" }, use: "useExisting" },
					{ kind: "provider", token: CACHE_OPTIONS, use: "useValue" }
				],
				resolved: true
			});
		});

		it("reads a constant of the same file, as the array and as a spread", () => {
			expect.assertions(1);

			const { decorator } = definition("apps/api/src/admin/admin.module.ts", "AdminModule");

			expect([decorator.providers, decorator.exports]).toMatchObject([
				{ entries: [{ token: ADMIN_USERS_SERVICE }, { token: { name: "AdminAudit" } }], resolved: true },
				{ entries: [{ token: ADMIN_USERS_SERVICE }], resolved: true }
			]);
		});
	});

	describe("when entries are written in other forms", () => {
		const { decorator } = definition("apps/api/src/app.module.ts", "AppModule");

		it("reads forwardRef, a member of a namespace import and a class of a package", () => {
			expect.assertions(1);

			expect(decorator.imports.entries).toMatchObject([
				{ kind: "reference", token: { kind: "declaration", name: "UsersModule" } },
				{ kind: "forward-reference", token: { kind: "declaration", name: "AdminModule" } },
				{ kind: "reference", token: SHARED_MODULE },
				{ kind: "reference", token: { kind: "import", name: "DiscoveryModule", source: "@nestjs/core" } }
			]);
		});

		it("keeps a token of a package as its import", () => {
			expect.assertions(1);

			expect(decorator.providers.entries).toMatchObject([
				{ kind: "provider", token: { kind: "import", name: "APP_GUARD", source: "@nestjs/core" } }
			]);
		});
	});

	describe("when a static method returns metadata for the class", () => {
		it("reads the returned object beside the decorator", () => {
			expect.assertions(1);

			const read = definition("libs/shared/src/shared.module.ts", "SharedModule");

			expect(read).toMatchObject({
				dynamic: [
					{
						exports: { entries: [{ kind: "reference", token: CACHE_OPTIONS }], resolved: true },
						providers: { entries: [{ kind: "provider", token: CACHE_OPTIONS }], resolved: true }
					}
				],
				dynamicResolved: true
			});
		});
	});

	describe("when parts of the module cannot be read", () => {
		const read = definition("apps/api/src/broken/broken.module.ts", "BrokenModule");

		it("reads an entry that is not a name as unknown", () => {
			expect.assertions(1);

			expect(read.decorator.imports).toMatchObject({ entries: [{ kind: "unknown" }], resolved: true });
		});

		it("leaves unresolved an array a call builds", () => {
			expect.assertions(1);

			expect(read.decorator.providers).toStrictEqual({ entries: [], resolved: false });
		});

		it("keeps the readable entries beside a spread that cannot be followed", () => {
			expect.assertions(1);

			expect(read.decorator.exports).toMatchObject({ entries: [{ token: USERS_SERVICE }], resolved: false });
		});

		it("leaves the static methods unresolved", () => {
			expect.assertions(1);

			expect(read.dynamicResolved).toBe(false);
		});
	});

	describe("when the class is not a module", () => {
		it("returns null", () => {
			expect.assertions(1);

			const service = fixtureClass(reader, "apps/api/src/users/users.service.ts", "UsersService");

			expect(classModuleDefinition(reader, service)).toBeNull();
		});
	});
});
