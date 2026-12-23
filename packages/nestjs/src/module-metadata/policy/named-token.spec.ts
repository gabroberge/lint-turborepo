import { describe, expect, it } from "vitest";

import type { ModuleEntry } from "../model/module-entry";
import type { Reading } from "../model/reading";
import type { TokenIdentity } from "../model/token-identity";
import { referenceTo } from "../testing/reference-to";
import { namedToken } from "./named-token";

const usersModule: TokenIdentity = { kind: "declaration", name: "UsersModule", start: 6 };

const imported = referenceTo("UsersModule").token;

describe(namedToken, () => {
	describe("when the entry names a token of certain identity", () => {
		it.each<[string, ModuleEntry, Reading]>([
			["a reference to a declaration of the file", { kind: "reference", token: usersModule }, "file"],
			[
				"a forward reference to a declaration of the file",
				{ kind: "forward-reference", token: usersModule },
				"file"
			],
			["a reference to a declaration of a program", { kind: "reference", token: usersModule }, "program"]
		])("returns the token of %s", (_, entry, reading) => {
			expect.assertions(1);

			expect(namedToken(entry, reading)).toStrictEqual(usersModule);
		});

		it("returns the token of a reference to a string", () => {
			expect.assertions(1);

			const token: TokenIdentity = { kind: "string", value: "users" };

			expect(namedToken({ kind: "reference", token }, "file")).toStrictEqual(token);
		});
	});

	describe("when the entry names an import read from one file, which may be bound to an object", () => {
		it.each<[string, ModuleEntry]>([
			["a reference", { kind: "reference", token: imported }],
			["a forward reference", { kind: "forward-reference", token: imported }]
		])("returns an unknown token for %s", (_, entry) => {
			expect.assertions(1);

			expect(namedToken(entry, "file")).toStrictEqual({ kind: "unknown" });
		});
	});

	describe("when the entry names an import read from a program, which is a class or a token of a package", () => {
		it.each<[string, ModuleEntry]>([
			["a reference", { kind: "reference", token: imported }],
			["a forward reference", { kind: "forward-reference", token: imported }]
		])("returns the token of %s", (_, entry) => {
			expect.assertions(1);

			expect(namedToken(entry, "program")).toStrictEqual(imported);
		});
	});

	describe("when the entry is not written as a name", () => {
		it.each<[string, ModuleEntry, Reading]>([
			["a provider object", { kind: "provider", token: usersModule, use: "useClass" }, "file"],
			["a dynamic module call", { kind: "dynamic-module", method: "forRoot", token: usersModule }, "file"],
			[
				"a dynamic module call of a program",
				{ kind: "dynamic-module", method: "forRoot", token: usersModule },
				"program"
			],
			["an unknown entry", { kind: "unknown" }, "program"]
		])("returns an unknown token for %s", (_, entry, reading) => {
			expect.assertions(1);

			expect(namedToken(entry, reading)).toStrictEqual({ kind: "unknown" });
		});
	});
});
