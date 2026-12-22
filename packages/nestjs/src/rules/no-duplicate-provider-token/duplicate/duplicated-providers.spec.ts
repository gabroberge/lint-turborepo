import { describe, expect, it } from "vitest";

import type { ModuleEntry } from "../../../module-metadata";
import { duplicatedProviders } from "./duplicated-providers";

const cache: ModuleEntry = { kind: "provider", token: { kind: "string", value: "CACHE" }, use: "useClass" };

const redisCache: ModuleEntry = { kind: "provider", token: { kind: "string", value: "CACHE" }, use: "useValue" };

const usersService: ModuleEntry = {
	kind: "reference",
	token: { kind: "import", name: "UsersService", source: "./users.service" }
};

const cachedUsersService: ModuleEntry = {
	kind: "provider",
	token: { kind: "import", name: "UsersService", source: "./users.service" },
	use: "useClass"
};

const authGuard: ModuleEntry = {
	kind: "provider",
	token: { kind: "import", name: "APP_GUARD", source: "@nestjs/core" },
	use: "useClass"
};

const unreadable: ModuleEntry = { kind: "provider", token: { kind: "unknown" }, use: "useClass" };

const configModule: ModuleEntry = {
	kind: "dynamic-module",
	method: "forRoot",
	token: { kind: "import", name: "ConfigModule", source: "@nestjs/config" }
};

describe(duplicatedProviders, () => {
	describe("when an entry registers the token of an earlier entry", () => {
		it("returns the later entry with the earlier one", () => {
			expect.assertions(1);

			expect(duplicatedProviders({ entries: [cache, usersService, redisCache], resolved: true })).toStrictEqual([
				{ earlier: cache, later: redisCache }
			]);
		});

		it("returns a provider object that registers a class listed earlier", () => {
			expect.assertions(1);

			expect(duplicatedProviders({ entries: [usersService, cachedUsersService], resolved: true })).toStrictEqual([
				{ earlier: usersService, later: cachedUsersService }
			]);
		});

		it("returns each later entry with the first one", () => {
			expect.assertions(1);

			const third: ModuleEntry = { ...cache };

			expect(duplicatedProviders({ entries: [cache, redisCache, third], resolved: true })).toStrictEqual([
				{ earlier: cache, later: redisCache },
				{ earlier: cache, later: third }
			]);
		});

		it("returns the entries of an array that could not be read as a whole", () => {
			expect.assertions(1);

			expect(duplicatedProviders({ entries: [cache, redisCache], resolved: false })).toStrictEqual([
				{ earlier: cache, later: redisCache }
			]);
		});
	});

	describe("when no entry registers the token of an earlier entry", () => {
		it.each<[string, ModuleEntry[]]>([
			["different tokens", [cache, usersService]],
			["tokens that are not certain", [unreadable, unreadable]],
			["a global enhancer token registered twice", [authGuard, authGuard]],
			["entries that are not providers", [configModule, configModule]],
			["no entry", []]
		])("returns nothing for %s", (_, entries) => {
			expect.assertions(1);

			expect(duplicatedProviders({ entries, resolved: true })).toStrictEqual([]);
		});
	});
});
