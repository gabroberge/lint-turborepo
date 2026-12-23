import { describe, expect, it } from "vitest";

import type { ModuleEntry } from "../model/module-entry";
import { isCompleteList } from "./is-complete-list";
import { providedToken } from "./provided-token";

const usersService: ModuleEntry = {
	kind: "reference",
	token: { kind: "import", name: "UsersService", source: "./users.service" }
};

const configModule: ModuleEntry = {
	kind: "dynamic-module",
	method: "forRoot",
	token: { kind: "import", name: "ConfigModule", source: "@nestjs/config" }
};

describe(isCompleteList, () => {
	describe("when the array is resolved and every token is known", () => {
		it("returns true", () => {
			expect.assertions(1);

			expect(isCompleteList({ entries: [usersService], resolved: true })).toBe(true);
		});

		it("returns true for an empty list", () => {
			expect.assertions(1);

			expect(isCompleteList({ entries: [], resolved: true })).toBe(true);
		});
	});

	describe("when the array is unresolved", () => {
		it("returns false whatever its readable entries", () => {
			expect.assertions(1);

			expect(isCompleteList({ entries: [usersService], resolved: false })).toBe(false);
		});
	});

	describe("when an entry has no known token", () => {
		it.each<[string, ModuleEntry]>([
			["an unknown entry", { kind: "unknown" }],
			[
				"a provider object with an unknown token",
				{ kind: "provider", token: { kind: "unknown" }, use: "useValue" }
			]
		])("returns false for %s", (_, entry) => {
			expect.assertions(1);

			expect(isCompleteList({ entries: [usersService, entry], resolved: true })).toBe(false);
		});
	});

	describe("when the tokens are read by a given function", () => {
		it("returns false for an entry that function gives no known token", () => {
			expect.assertions(1);

			const list = { entries: [usersService, configModule], resolved: true };

			expect(isCompleteList(list, providedToken)).toBe(false);
		});

		it("returns true for entries that function all gives a known token", () => {
			expect.assertions(1);

			expect(isCompleteList({ entries: [usersService], resolved: true }, providedToken)).toBe(true);
		});
	});
});
