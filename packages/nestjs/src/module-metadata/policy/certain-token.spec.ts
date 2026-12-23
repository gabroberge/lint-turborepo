import { describe, expect, it } from "vitest";

import type { ModuleEntry } from "../model/module-entry";
import type { Reading } from "../model/reading";
import type { TokenIdentity } from "../model/token-identity";
import { referenceTo } from "../testing/reference-to";
import { certainToken } from "./certain-token";

const users = referenceTo("USERS").token;

const usersService: TokenIdentity = { kind: "declaration", name: "UsersService", start: 6 };

describe(certainToken, () => {
	describe("when the entry is a provider object", () => {
		it.each<[string, ModuleEntry]>([
			["a substitution provider", { kind: "provider", token: users, use: "useExisting" }],
			[
				"a factory provider",
				{ inject: { entries: [], resolved: true }, kind: "provider", token: users, use: "useFactory" }
			]
		])("returns the token %s provides, an import included", (_, entry) => {
			expect.assertions(1);

			expect(certainToken(entry, "file")).toStrictEqual(users);
		});

		it("returns the unknown token of a provider object whose `provide` cannot be read", () => {
			expect.assertions(1);

			const entry: ModuleEntry = { kind: "provider", token: { kind: "unknown" }, use: "useValue" };

			expect(certainToken(entry, "program")).toStrictEqual({ kind: "unknown" });
		});
	});

	describe("when the entry is written as a name", () => {
		it("returns the token of a declaration of the file", () => {
			expect.assertions(1);

			expect(certainToken({ kind: "reference", token: usersService }, "file")).toStrictEqual(usersService);
		});

		it("returns an unknown token for an import read from one file, which may be bound to a provider object", () => {
			expect.assertions(1);

			expect(certainToken(referenceTo("UsersService"), "file")).toStrictEqual({ kind: "unknown" });
		});

		it("returns the token of an import read from a program", () => {
			expect.assertions(1);

			expect(certainToken(referenceTo("USERS"), "program")).toStrictEqual(users);
		});
	});

	describe("when the entry is anything else", () => {
		it.each<[string, ModuleEntry, Reading]>([
			["a call on a class", { kind: "dynamic-module", method: "forRoot", token: usersService }, "file"],
			[
				"a call on a class of a program",
				{ kind: "dynamic-module", method: "forRoot", token: usersService },
				"program"
			],
			["an unknown entry", { kind: "unknown" }, "file"]
		])("returns an unknown token for %s", (_, entry, reading) => {
			expect.assertions(1);

			expect(certainToken(entry, reading)).toStrictEqual({ kind: "unknown" });
		});
	});
});
