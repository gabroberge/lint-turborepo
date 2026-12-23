import { describe, expect, it } from "vitest";

import type { ModuleEntry, ModuleMetadata } from "../../../module-metadata";
import { classReferences } from "./class-references";

const usersService: ModuleEntry = {
	kind: "reference",
	token: { kind: "import", name: "UsersService", source: "./users.service" }
};

const databaseModule: ModuleEntry = {
	kind: "reference",
	token: { kind: "declaration", name: "DatabaseModule", start: 10 }
};

const ordersModule: ModuleEntry = {
	kind: "forward-reference",
	token: { kind: "import", name: "OrdersModule", source: "./orders.module" }
};

const cacheName: ModuleEntry = { kind: "reference", token: { kind: "string", value: "cache" } };

const cacheProvider: ModuleEntry = { kind: "provider", token: { kind: "string", value: "cache" }, use: "useValue" };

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

describe(classReferences, () => {
	describe("a name that is not a string", () => {
		it("is returned once for each of the three arrays, and not for exports", () => {
			expect.assertions(1);

			expect(classReferences(everywhere(usersService))).toStrictEqual([
				{ array: "controllers", entry: usersService },
				{ array: "imports", entry: usersService },
				{ array: "providers", entry: usersService }
			]);
		});

		it("is returned beside the others of its array, in their order", () => {
			expect.assertions(1);

			const metadata = {
				...everywhere(),
				providers: { entries: [databaseModule, usersService], resolved: false }
			};

			expect(classReferences(metadata)).toStrictEqual([
				{ array: "providers", entry: databaseModule },
				{ array: "providers", entry: usersService }
			]);
		});
	});

	describe("a forward reference", () => {
		it("is returned for imports only", () => {
			expect.assertions(1);

			expect(classReferences(everywhere(ordersModule))).toStrictEqual([
				{ array: "imports", entry: ordersModule }
			]);
		});
	});

	describe("an entry that names no class", () => {
		it.each([
			["a string", cacheName],
			["a provider object", cacheProvider],
			["a dynamic module call", configModule],
			["an entry that cannot be read", unreadable]
		])("is not returned for %s", (_, entry) => {
			expect.assertions(1);

			expect(classReferences(everywhere(entry))).toStrictEqual([]);
		});
	});
});
