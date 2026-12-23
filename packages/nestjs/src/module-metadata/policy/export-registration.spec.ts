import { describe, expect, it } from "vitest";

import type { ModuleEntry } from "../model/module-entry";
import type { ModuleMetadata } from "../model/module-metadata";
import type { TokenIdentity } from "../model/token-identity";
import { metadataOf } from "../testing/metadata-of";
import { referenceTo } from "../testing/reference-to";
import { exportRegistration } from "./export-registration";

const users = referenceTo("USERS").token;

const cache: TokenIdentity = { kind: "string", value: "cache" };

const usersService: TokenIdentity = { kind: "declaration", name: "UsersService", start: 6 };

const ordersModule: TokenIdentity = { kind: "declaration", name: "OrdersModule", start: 48 };

const usersProvider: ModuleEntry = { kind: "provider", token: users, use: "useValue" };

const localService: ModuleEntry = { kind: "reference", token: usersService };

const localModule: ModuleEntry = { kind: "reference", token: ordersModule };

const importedName = referenceTo("DatabaseModule");

const call: ModuleEntry = { kind: "dynamic-module", method: "forRoot", token: importedName.token };

describe(exportRegistration, () => {
	describe("when an entry certainly registers the token", () => {
		it.each<[string, TokenIdentity, ModuleMetadata]>([
			["a provider object for it", users, metadataOf({ providers: [usersProvider] })],
			["a class of the file in `providers`", usersService, metadataOf({ providers: [localService] })],
			["a class of the file in `imports`", ordersModule, metadataOf({ imports: [localModule] })],
			[
				"a forward reference to a class of the file in `imports`",
				ordersModule,
				metadataOf({ imports: [{ kind: "forward-reference", token: ordersModule }] })
			],
			[
				"a provider object beside entries that cannot be read",
				users,
				metadataOf({ imports: [call], providers: [usersProvider, { kind: "unknown" }, importedName] })
			]
		])("is present for %s", (_, token, metadata) => {
			expect.assertions(1);

			expect(exportRegistration(metadata, token, "file")).toBe("present");
		});
	});

	describe("when the entries were read from a program", () => {
		it("is present for a token an imported name registers in `providers`", () => {
			expect.assertions(1);

			const metadata = metadataOf({ providers: [importedName] });

			expect(exportRegistration(metadata, importedName.token, "program")).toBe("present");
		});

		it("is present for a module an imported name is in `imports`", () => {
			expect.assertions(1);

			const metadata = metadataOf({ imports: [importedName] });

			expect(exportRegistration(metadata, importedName.token, "program")).toBe("present");
		});

		it("is absent for a token no imported name is", () => {
			expect.assertions(1);

			const metadata = metadataOf({ imports: [importedName], providers: [importedName] });

			expect(exportRegistration(metadata, users, "program")).toBe("absent");
		});

		it("is unknown beside a call in `imports`, which may return a module of any class", () => {
			expect.assertions(1);

			const metadata = metadataOf({ imports: [call], providers: [importedName] });

			expect(exportRegistration(metadata, users, "program")).toBe("unknown");
		});
	});

	describe("when no entry registers the token and every entry is known", () => {
		it.each<[string, TokenIdentity, ModuleMetadata]>([
			["a module without providers nor imports", users, metadataOf()],
			[
				"providers and imports of other tokens",
				users,
				metadataOf({ imports: [localModule], providers: [localService] })
			],
			[
				"a token listed in `controllers` and `exports` only",
				usersService,
				metadataOf({ controllers: [localService], exports: [localService] })
			],
			[
				"a string beside imports that cannot be read",
				cache,
				metadataOf({ imports: [call, importedName], providers: [usersProvider] })
			]
		])("is absent for %s", (_, token, metadata) => {
			expect.assertions(1);

			expect(exportRegistration(metadata, token, "file")).toBe("absent");
		});
	});

	describe("when an entry that may register the token cannot be read", () => {
		it.each<[string, ModuleEntry]>([
			["an imported name, which may be bound to a provider object", importedName],
			["a call", call],
			[
				"a provider object whose token is unknown",
				{ kind: "provider", token: { kind: "unknown" }, use: "useValue" }
			],
			["an unknown entry", { kind: "unknown" }]
		])("is unknown for %s in `providers`", (_, entry) => {
			expect.assertions(1);

			const metadata = metadataOf({ providers: [usersProvider, entry] });

			expect(exportRegistration(metadata, cache, "file")).toBe("unknown");
		});

		it.each<[string, ModuleEntry]>([
			["an imported name, which may be bound to a dynamic module", importedName],
			["a forward reference to an imported name", { kind: "forward-reference", token: importedName.token }],
			["a call, which may return a module of any class", call],
			["an unknown entry", { kind: "unknown" }]
		])("is unknown for %s in `imports`", (_, entry) => {
			expect.assertions(1);

			const metadata = metadataOf({ imports: [localModule, entry] });

			expect(exportRegistration(metadata, users, "file")).toBe("unknown");
		});

		it("is unknown for `providers` that could not be read as a whole", () => {
			expect.assertions(1);

			const metadata = { ...metadataOf(), providers: { entries: [usersProvider], resolved: false } };

			expect(exportRegistration(metadata, cache, "file")).toBe("unknown");
		});

		it("is unknown for `imports` that could not be read as a whole", () => {
			expect.assertions(1);

			const metadata = { ...metadataOf(), imports: { entries: [], resolved: false } };

			expect(exportRegistration(metadata, usersService, "file")).toBe("unknown");
		});
	});

	describe("when the token is unknown", () => {
		it("is unknown", () => {
			expect.assertions(1);

			const metadata = metadataOf({ providers: [usersProvider] });

			expect(exportRegistration(metadata, { kind: "unknown" }, "file")).toBe("unknown");
		});
	});
});
