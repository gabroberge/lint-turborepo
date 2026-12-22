import ts from "typescript";
import { describe, expect, it } from "vitest";

import type { TokenIdentity } from "../module-metadata";
import { declarationToken } from "../module-metadata";
import { fixtureClass } from "../testing/module-index-fixture/fixture-class";
import { fixtureReader } from "../testing/module-index-fixture/fixture-reader";
import { readerOf } from "../testing/reader-of";
import { tokenName } from "../testing/token-name";
import { typedCode } from "../testing/typed-code";
import { buildModuleIndex } from "./build-module-index";
import type { ModuleIndex } from "./module-index";

const reader = fixtureReader();
const index = buildModuleIndex(reader);

/** A module whose controller, provider and `useClass` target apply enhancers, beside a class no module names. */
const ENHANCED = typedCode(
	'import { Module, UseGuards, UseInterceptors } from "@nestjs/common";',
	"class RolesGuard {}",
	"class OrphanGuard {}",
	"class AuditInterceptor {}",
	"class UsersController {",
	"	@UseGuards(RolesGuard)",
	"	find(): void {}",
	"}",
	"@UseInterceptors(AuditInterceptor)",
	"class UsersService {}",
	"@UseInterceptors(AuditInterceptor)",
	"class UsersGateway {}",
	"@UseGuards(OrphanGuard)",
	"class Orphan {}",
	"@Module({",
	"	controllers: [UsersController],",
	'	providers: [UsersService, AuditInterceptor, { provide: "gateway", useClass: UsersGateway }]',
	"})",
	"export class UsersModule {}"
);

/** The identity of the class `name` that the file at `path` of the fixture project declares. */
function classToken(path: string, name: string): TokenIdentity {
	const declaration = fixtureClass(reader, path, name);
	if (declaration.name === undefined) {
		throw new Error(`${name} has no name`);
	}

	return declarationToken(declaration.name);
}

/** The name of the class `name` that the in-memory source declares. */
function enhancedClass(name: string): ts.Identifier {
	const declaration = ENHANCED.declarationOf(name);
	if (!ts.isClassDeclaration(declaration) || declaration.name === undefined) {
		throw new Error(`${name} is not a named class`);
	}

	return declaration.name;
}

/** The instantiations of a class in the order of the index, as the name of the module or host and the role or decorator. */
function instantiations(from: ModuleIndex, token: TokenIdentity): string[] {
	const found = from.classOf(token)?.instantiations ?? [];

	return found.map((instantiation) => {
		if (instantiation.kind === "module") {
			return `${tokenName(instantiation.module)}.${instantiation.role}`;
		}

		return `${tokenName(instantiation.host)}.${instantiation.decorator}`;
	});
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

	describe("the places that have Nest instantiate a class", () => {
		it("gives the module that lists a provider, and not the one that only exports it", () => {
			expect.assertions(1);

			expect(instantiations(index, USERS_SERVICE)).toStrictEqual(["UsersModule.providers"]);
		});

		it("gives the module that lists a controller", () => {
			expect.assertions(1);

			const controller = classToken("apps/api/src/users/users.controller.ts", "UsersController");

			expect(instantiations(index, controller)).toStrictEqual(["UsersModule.controllers"]);
		});

		it("gives the module whose provider object names the class with useClass", () => {
			expect.assertions(1);

			const cache = classToken("apps/api/src/users/users.cache.ts", "UsersCache");

			expect(instantiations(index, cache)).toStrictEqual(["UsersModule.useClass"]);
		});

		it("gives nothing for a module, which other modules import", () => {
			expect.assertions(1);

			expect(instantiations(index, SHARED_MODULE)).toStrictEqual([]);
		});
	});

	describe("the enhancers a class applies by name", () => {
		const enhanced = buildModuleIndex(readerOf(ENHANCED));

		it.each([
			["a controller of a module", "RolesGuard", ["UsersController.UseGuards"]],
			[
				"a provider and a useClass target, after the module that provides it",
				"AuditInterceptor",
				["UsersModule.providers", "UsersService.UseInterceptors", "UsersGateway.UseInterceptors"]
			],
			["a class no module names", "OrphanGuard", []]
		])("files an enhancer applied by %s", (_, name, expected) => {
			expect.assertions(1);

			const token = declarationToken(enhancedClass(name));

			expect(instantiations(enhanced, token)).toStrictEqual(expected);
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

	describe("the provider objects that name a token with useExisting", () => {
		it("gives the provider that is another name of a class, with the module that registers it", () => {
			expect.assertions(1);

			const clock = classToken("apps/api/src/standalone/standalone.module.ts", "Clock");
			const standalone = classToken("apps/api/src/standalone/standalone.module.ts", "StandaloneModule");

			expect(index.aliases(clock)).toMatchObject([
				{ module: standalone, provider: { token: { name: "CLOCK" }, use: "useExisting" } }
			]);
		});

		it("gives nothing for a class that useClass names", () => {
			expect.assertions(1);

			expect(index.aliases(classToken("apps/api/src/users/users.cache.ts", "UsersCache"))).toStrictEqual([]);
		});
	});
});
