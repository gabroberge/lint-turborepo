import { describe, expect, it } from "vitest";

import type { ModuleEntry } from "../model/module-entry";
import type { TokenIdentity } from "../model/token-identity";
import { entryToken } from "./entry-token";

const token: TokenIdentity = { kind: "import", name: "ConfigModule", source: "@nestjs/config" };

describe(entryToken, () => {
	describe("when the entry can be read", () => {
		it.each<[string, ModuleEntry]>([
			["a reference", { kind: "reference", token }],
			["a provider object", { kind: "provider", token, use: "useClass" }],
			[
				"a factory provider",
				{ inject: { entries: [], resolved: true }, kind: "provider", token, use: "useFactory" }
			],
			["a dynamic module call", { kind: "dynamic-module", method: "forRoot", token }],
			["a forward reference", { kind: "forward-reference", token }]
		])("returns the token of %s", (_, entry) => {
			expect.assertions(1);

			expect(entryToken(entry)).toStrictEqual(token);
		});
	});

	describe("when the entry is unknown", () => {
		it("returns an unknown token", () => {
			expect.assertions(1);

			expect(entryToken({ kind: "unknown" })).toStrictEqual({ kind: "unknown" });
		});
	});
});
