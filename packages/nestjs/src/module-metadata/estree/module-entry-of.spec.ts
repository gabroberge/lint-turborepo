import { describe, expect, it } from "vitest";

import type { ModuleEntry } from "../model/module-entry";
import { plainEntry } from "../testing/plain-entry";
import { readProbes } from "../testing/read-probes";
import { moduleEntryOf } from "./module-entry-of";

const IMPORTS = [
	'const USERS = Symbol("users");',
	'import { forwardRef } from "@nestjs/common";',
	'import { ConfigModule } from "@nestjs/config";',
	'import { UsersService } from "./users.service";'
];

/** The entry of the element assigned to `probe`, reduced to the model. */
function entry(element: string): ModuleEntry | undefined {
	const [found] = readProbes([...IMPORTS, `probe = ${element};`], (sourceCode, expression) =>
		plainEntry(moduleEntryOf(sourceCode, expression))
	);

	return found;
}

/** The source text of the node of the entry of the element assigned to `probe`. */
function entryText(element: string): string | undefined {
	const [found] = readProbes([...IMPORTS, `probe = ${element};`], (sourceCode, expression) =>
		sourceCode.getText(moduleEntryOf(sourceCode, expression).node)
	);

	return found;
}

describe(moduleEntryOf, () => {
	describe("when the element is a class or a token of known identity", () => {
		it("reads an imported class as a reference", () => {
			expect.assertions(1);

			expect(entry("UsersService")).toStrictEqual({
				kind: "reference",
				token: { kind: "import", name: "UsersService", source: "./users.service" }
			});
		});

		it("reads a class of the file as a reference", () => {
			expect.assertions(1);

			const [found] = readProbes(
				["class UsersRepository {}", "probe = UsersRepository;"],
				(sourceCode, expression) => plainEntry(moduleEntryOf(sourceCode, expression))
			);

			expect(found).toStrictEqual({
				kind: "reference",
				token: { kind: "declaration", name: "UsersRepository", start: 6 }
			});
		});

		it.each([
			["a symbol constant", "USERS", { kind: "declaration", name: "USERS", start: 6 }],
			["a string", '"USERS"', { kind: "string", value: "USERS" }]
		])("reads %s as a reference", (_, element, token) => {
			expect.assertions(1);

			expect(entry(element)).toStrictEqual({ kind: "reference", token });
		});
	});

	describe("when the element is a provider object", () => {
		it("reads its token and strategy", () => {
			expect.assertions(1);

			expect(entry("{ provide: USERS, useExisting: UsersService }")).toStrictEqual({
				kind: "provider",
				token: { kind: "declaration", name: "USERS", start: 6 },
				use: "useExisting"
			});
		});

		it("is unknown for an object that cannot be read", () => {
			expect.assertions(1);

			expect(entry("{ ...usersProvider }")).toStrictEqual({ kind: "unknown" });
		});
	});

	describe("when the element is a call", () => {
		it("reads a dynamic module call", () => {
			expect.assertions(1);

			expect(entry("ConfigModule.forRoot()")).toStrictEqual({
				kind: "dynamic-module",
				method: "forRoot",
				token: { kind: "import", name: "ConfigModule", source: "@nestjs/config" }
			});
		});

		it("reads a forward reference", () => {
			expect.assertions(1);

			expect(entry("forwardRef(() => UsersService)")).toStrictEqual({
				kind: "forward-reference",
				token: { kind: "import", name: "UsersService", source: "./users.service" }
			});
		});
	});

	describe("when the element is anything else", () => {
		it.each([
			["a conditional", "enabled ? UsersService : MockUsersService"],
			["a function call", "createProvider()"],
			["a name nothing declares", "usersProvider"],
			["a member of an object", "providers.users"],
			["an array", "[UsersService]"]
		])("is unknown for %s", (_, element) => {
			expect.assertions(1);

			expect(entry(element)).toStrictEqual({ kind: "unknown" });
		});

		it("is unknown for a name bound to a provider object", () => {
			expect.assertions(1);

			const [found] = readProbes(
				["const usersProvider = { provide: USERS, useClass: UsersService };", "probe = usersProvider;"],
				(sourceCode, expression) => plainEntry(moduleEntryOf(sourceCode, expression))
			);

			expect(found).toStrictEqual({ kind: "unknown" });
		});
	});

	describe("the node of an entry", () => {
		it.each([
			["a reference", "UsersService", "UsersService"],
			[
				"a wrapped provider object",
				"({ provide: USERS, useValue: users } as Provider)",
				"{ provide: USERS, useValue: users }"
			],
			["a call", "ConfigModule.forRoot()", "ConfigModule.forRoot()"],
			["an unknown element", "enabled ? UsersService : null", "enabled ? UsersService : null"]
		])("is the element without its wrappers for %s", (_, element, text) => {
			expect.assertions(1);

			expect(entryText(element)).toBe(text);
		});
	});
});
