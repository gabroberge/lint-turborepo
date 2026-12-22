import { describe, expect, it } from "vitest";

import type { TokenIdentity } from "../model/token-identity";
import { sameToken } from "./same-token";

describe(sameToken, () => {
	describe("when both tokens have the same certain identity", () => {
		it.each<[string, TokenIdentity, TokenIdentity]>([
			[
				"one declaration",
				{ kind: "declaration", name: "CACHE", start: 6 },
				{ kind: "declaration", name: "CACHE", start: 6 }
			],
			[
				"one declaration of one file",
				{ file: "/app/cache.ts", kind: "declaration", name: "CACHE", start: 6 },
				{ file: "/app/cache.ts", kind: "declaration", name: "CACHE", start: 6 }
			],
			[
				"one export of one module",
				{ kind: "import", name: "CACHE", source: "./cache" },
				{ kind: "import", name: "CACHE", source: "./cache" }
			],
			["one string", { kind: "string", value: "CACHE" }, { kind: "string", value: "CACHE" }]
		])("returns true for %s", (_, left, right) => {
			expect.assertions(1);

			expect(sameToken(left, right)).toBe(true);
		});
	});

	describe("when the tokens differ", () => {
		it.each<[string, TokenIdentity, TokenIdentity]>([
			[
				"two declarations of one name",
				{ kind: "declaration", name: "CACHE", start: 6 },
				{ kind: "declaration", name: "CACHE", start: 48 }
			],
			[
				"one name declared at one position of two files",
				{ file: "/app/cache.ts", kind: "declaration", name: "CACHE", start: 6 },
				{ file: "/app/redis.ts", kind: "declaration", name: "CACHE", start: 6 }
			],
			[
				"a declaration with its file and one without",
				{ file: "/app/cache.ts", kind: "declaration", name: "CACHE", start: 6 },
				{ kind: "declaration", name: "CACHE", start: 6 }
			],
			[
				"one name exported by two modules",
				{ kind: "import", name: "CACHE", source: "./cache" },
				{ kind: "import", name: "CACHE", source: "./redis" }
			],
			[
				"two exports of one module",
				{ kind: "import", name: "READ_CACHE", source: "./cache" },
				{ kind: "import", name: "WRITE_CACHE", source: "./cache" }
			],
			["two strings", { kind: "string", value: "READ_CACHE" }, { kind: "string", value: "WRITE_CACHE" }],
			[
				"a string and a declaration of that name",
				{ kind: "string", value: "CACHE" },
				{ kind: "declaration", name: "CACHE", start: 6 }
			]
		])("returns false for %s", (_, left, right) => {
			expect.assertions(1);

			expect(sameToken(left, right)).toBe(false);
		});
	});

	describe("when a token is unknown", () => {
		it("returns false against a known token", () => {
			expect.assertions(1);

			expect(sameToken({ kind: "unknown" }, { kind: "string", value: "CACHE" })).toBe(false);
		});

		it("returns false against another unknown token", () => {
			expect.assertions(1);

			expect(sameToken({ kind: "unknown" }, { kind: "unknown" })).toBe(false);
		});
	});
});
