import { describe, expect, it } from "vitest";

import type { ModuleEntry, ModuleMetadata } from "../../../module-metadata";
import { unregisteredExports } from "./unregistered-exports";

const usersService: ModuleEntry = { kind: "reference", token: { kind: "declaration", name: "UsersService", start: 6 } };

const usersRepository: ModuleEntry = {
	kind: "reference",
	token: { kind: "declaration", name: "UsersRepository", start: 30 }
};

const users: ModuleEntry = { kind: "reference", token: { kind: "string", value: "USERS" } };

const usersAlias: ModuleEntry = { kind: "provider", token: { kind: "string", value: "USERS" }, use: "useExisting" };

const importedService: ModuleEntry = {
	kind: "reference",
	token: { kind: "import", name: "OrdersService", source: "./orders.service" }
};

/** Metadata with resolved `imports` and `providers` holding the given entries. */
function registering(providers: ModuleEntry[], imports: ModuleEntry[] = []): ModuleMetadata {
	return {
		controllers: { entries: [], resolved: true },
		exports: { entries: [], resolved: true },
		imports: { entries: imports, resolved: true },
		providers: { entries: providers, resolved: true }
	};
}

describe(unregisteredExports, () => {
	describe("when an exported token is certainly neither provided nor imported", () => {
		it("returns its entry", () => {
			expect.assertions(1);

			const exported = { entries: [usersService, usersRepository], resolved: true };

			expect(unregisteredExports(exported, registering([usersService]), "file")).toStrictEqual([usersRepository]);
		});

		it("returns every such entry, in source order", () => {
			expect.assertions(1);

			const exported = { entries: [usersRepository, usersService, users], resolved: true };

			expect(unregisteredExports(exported, registering([usersService]), "file")).toStrictEqual([
				usersRepository,
				users
			]);
		});

		it("returns an exported provider object whose token is not provided", () => {
			expect.assertions(1);

			const exported = { entries: [usersAlias], resolved: true };

			expect(unregisteredExports(exported, registering([usersService]), "file")).toStrictEqual([usersAlias]);
		});

		it("returns the readable entries of an array that could not be read as a whole", () => {
			expect.assertions(1);

			const exported = { entries: [usersRepository], resolved: false };

			expect(unregisteredExports(exported, registering([usersService]), "file")).toStrictEqual([usersRepository]);
		});
	});

	describe("when every exported token is provided or imported", () => {
		it.each<[string, ModuleEntry, ModuleMetadata]>([
			["a provided class", usersService, registering([usersService])],
			["the token of a provider object", users, registering([usersAlias])],
			["a provider object for a provided token", usersAlias, registering([usersAlias])],
			["an imported module", usersService, registering([], [usersService])]
		])("returns nothing for %s", (_, entry, registered) => {
			expect.assertions(1);

			expect(unregisteredExports({ entries: [entry], resolved: true }, registered, "file")).toStrictEqual([]);
		});
	});

	describe("when the token of an export is not certain", () => {
		it.each<[string, ModuleEntry]>([
			["an unknown entry", { kind: "unknown" }],
			["an imported name, which may be bound to a provider object", importedService]
		])("returns nothing for %s", (_, entry) => {
			expect.assertions(1);

			expect(
				unregisteredExports({ entries: [entry], resolved: true }, registering([usersService]), "file")
			).toStrictEqual([]);
		});
	});

	describe("when the entries were read from a program", () => {
		it("returns an imported name that no entry registers", () => {
			expect.assertions(1);

			const exported = { entries: [usersService, importedService], resolved: true };

			expect(unregisteredExports(exported, registering([usersService]), "program")).toStrictEqual([
				importedService
			]);
		});

		it("returns nothing for an imported name that `providers` hold", () => {
			expect.assertions(1);

			const exported = { entries: [importedService], resolved: true };

			expect(unregisteredExports(exported, registering([importedService]), "program")).toStrictEqual([]);
		});
	});

	describe("when an entry that may register the export cannot be read", () => {
		it.each<[string, ModuleMetadata]>([
			["an unknown provider", registering([{ kind: "unknown" }])],
			["an unknown import", registering([], [{ kind: "unknown" }])],
			["an imported name in `providers`", registering([importedService])],
			["an imported name in `imports`", registering([], [importedService])],
			[
				"providers that could not be read as a whole",
				{ ...registering([]), providers: { entries: [usersService], resolved: false } }
			]
		])("returns nothing for %s", (_, registered) => {
			expect.assertions(1);

			expect(
				unregisteredExports({ entries: [usersRepository], resolved: true }, registered, "file")
			).toStrictEqual([]);
		});
	});
});
