import { describe, expect, it } from "vitest";

import type { TokenIdentity } from "../model/token-identity";
import { globalEnhancerToken } from "./global-enhancer-token";

describe(globalEnhancerToken, () => {
	describe("when the token is a global enhancer token of @nestjs/core", () => {
		it.each([
			["APP_FILTER", "filter"],
			["APP_GUARD", "guard"],
			["APP_INTERCEPTOR", "interceptor"],
			["APP_PIPE", "pipe"]
		])("returns %s with the enhancer it registers", (name, enhancer) => {
			expect.assertions(1);

			const token = globalEnhancerToken({ kind: "import", name, source: "@nestjs/core" });

			expect(token).toStrictEqual({ enhancer, name });
		});
	});

	describe("when the token is anything else", () => {
		it.each<[string, TokenIdentity]>([
			["another export of @nestjs/core", { kind: "import", name: "REQUEST", source: "@nestjs/core" }],
			["the same name from another module", { kind: "import", name: "APP_GUARD", source: "./tokens" }],
			["a local constant of that name", { kind: "declaration", name: "APP_GUARD", start: 6 }],
			["a string of that name", { kind: "string", value: "APP_GUARD" }],
			["an unknown token", { kind: "unknown" }]
		])("returns null for %s", (_, token) => {
			expect.assertions(1);

			expect(globalEnhancerToken(token)).toBeNull();
		});
	});
});
