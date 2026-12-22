import { describe, expect, it } from "vitest";

import type { ModuleEntry } from "../model/module-entry";
import type { TokenIdentity } from "../model/token-identity";
import { providedToken } from "./provided-token";

const token: TokenIdentity = { kind: "import", name: "UsersService", source: "./users.service" };

describe(providedToken, () => {
	describe("when the entry is a provider", () => {
		it.each<[string, ModuleEntry]>([
			["a class reference", { kind: "reference", token }],
			["a provider object", { kind: "provider", token, use: "useClass" }],
			[
				"a factory provider",
				{ inject: { entries: [], resolved: true }, kind: "provider", token, use: "useFactory" }
			]
		])("returns the token of %s", (_, entry) => {
			expect.assertions(1);

			expect(providedToken(entry)).toStrictEqual(token);
		});

		it("returns the unknown token of a provider object whose `provide` cannot be read", () => {
			expect.assertions(1);

			expect(providedToken({ kind: "provider", token: { kind: "unknown" }, use: "useValue" })).toStrictEqual({
				kind: "unknown"
			});
		});
	});

	describe("when the entry is not a provider", () => {
		it.each<[string, ModuleEntry]>([
			["a dynamic module call", { kind: "dynamic-module", method: "forRoot", token }],
			["a forward reference", { kind: "forward-reference", token }],
			["an unknown entry", { kind: "unknown" }]
		])("returns an unknown token for %s", (_, entry) => {
			expect.assertions(1);

			expect(providedToken(entry)).toStrictEqual({ kind: "unknown" });
		});
	});
});
