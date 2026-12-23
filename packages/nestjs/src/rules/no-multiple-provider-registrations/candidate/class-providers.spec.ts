import { describe, expect, it } from "vitest";

import type { ModuleDefinition, ModuleEntry, ModuleMetadata } from "../../../module-metadata";
import { classProviders } from "./class-providers";

const usersService: ModuleEntry = {
	kind: "reference",
	token: { kind: "declaration", name: "UsersService", start: 10 }
};

const logger: ModuleEntry = {
	kind: "reference",
	token: { kind: "import", name: "Logger", source: "@nestjs/common" }
};

const cacheName: ModuleEntry = { kind: "reference", token: { kind: "string", value: "cache" } };

const cacheProvider: ModuleEntry = {
	kind: "provider",
	token: { kind: "declaration", name: "Cache", start: 40 },
	use: "useClass"
};

const forwarded: ModuleEntry = {
	kind: "forward-reference",
	token: { kind: "declaration", name: "Forwarded", start: 70 }
};

const configModule: ModuleEntry = {
	kind: "dynamic-module",
	method: "forRoot",
	token: { kind: "import", name: "ConfigModule", source: "@nestjs/config" }
};

const unreadable: ModuleEntry = { kind: "unknown" };

/** Metadata with `entries` in each of its four arrays. */
function everywhere(...entries: ModuleEntry[]): ModuleMetadata {
	return {
		controllers: { entries, resolved: true },
		exports: { entries, resolved: true },
		imports: { entries, resolved: true },
		providers: { entries, resolved: true }
	};
}

/** A module with `metadata` under `@Module` and `returned` in the objects its static methods return. */
function moduleWith(metadata: ModuleMetadata, ...returned: ModuleMetadata[]): ModuleDefinition {
	return { decorator: metadata, dynamic: returned, dynamicResolved: true };
}

describe(classProviders, () => {
	describe("a name in providers", () => {
		it("is returned once, with the identity of its class, for a class of the project and for one of a package", () => {
			expect.assertions(1);

			expect(classProviders(moduleWith(everywhere(usersService, logger)))).toStrictEqual([
				{ entry: usersService, token: { kind: "declaration", name: "UsersService", start: 10 } },
				{ entry: logger, token: { kind: "import", name: "Logger", source: "@nestjs/common" } }
			]);
		});

		it("is returned for each entry that names the class", () => {
			expect.assertions(1);

			const found = classProviders(moduleWith(everywhere(usersService, usersService)));

			expect(found.map((provider) => provider.entry)).toStrictEqual([usersService, usersService]);
		});

		it("is returned for the object a static method returns, after those of the decorator", () => {
			expect.assertions(1);

			const found = classProviders(moduleWith(everywhere(logger), everywhere(usersService)));

			expect(found.map((provider) => provider.entry)).toStrictEqual([logger, usersService]);
		});

		it("is returned from a list that could not be read as a whole", () => {
			expect.assertions(1);

			const metadata = { ...everywhere(), providers: { entries: [usersService], resolved: false } };

			expect(classProviders(moduleWith(metadata)).map((provider) => provider.entry)).toStrictEqual([
				usersService
			]);
		});
	});

	describe("an entry that names no class", () => {
		it.each([
			["a string", cacheName],
			["a provider object", cacheProvider],
			["a forward reference", forwarded],
			["a dynamic module call", configModule],
			["an entry that cannot be read", unreadable]
		])("is not returned for %s", (_, entry) => {
			expect.assertions(1);

			expect(classProviders(moduleWith(everywhere(entry)))).toStrictEqual([]);
		});
	});
});
