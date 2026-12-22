import { describe, expect, it } from "vitest";

import type { TokenIdentity } from "../model/token-identity";
import { tokenKey } from "./token-key";

const CACHE: TokenIdentity = { file: "/app/cache.ts", kind: "declaration", name: "CACHE", start: 6 };

describe(tokenKey, () => {
	describe("when two tokens are the same", () => {
		it.each<[string, TokenIdentity]>([
			["a declaration of a file", CACHE],
			["an import", { kind: "import", name: "APP_GUARD", source: "@nestjs/core" }],
			["a string", { kind: "string", value: "CACHE" }]
		])("gives one key for %s", (_, token) => {
			expect.assertions(1);

			expect(tokenKey({ ...token })).toBe(tokenKey(token));
		});
	});

	describe("when two tokens differ", () => {
		it.each<[string, TokenIdentity]>([
			["the same name at the same position of another file", { ...CACHE, file: "/app/redis.ts" }],
			["another position of the file", { ...CACHE, start: 48 }],
			["a string of that name", { kind: "string", value: "CACHE" }],
			["an import of that name", { kind: "import", name: "CACHE", source: "/app/cache.ts" }]
		])("gives another key for %s", (_, token) => {
			expect.assertions(1);

			expect(tokenKey(token)).not.toBe(tokenKey(CACHE));
		});
	});

	describe("when the token cannot be named across files", () => {
		it("returns null for an unknown token", () => {
			expect.assertions(1);

			expect(tokenKey({ kind: "unknown" })).toBeNull();
		});

		it("returns null for a declaration read without its file", () => {
			expect.assertions(1);

			expect(tokenKey({ kind: "declaration", name: "CACHE", start: 6 })).toBeNull();
		});
	});
});
