import { describe, expect, it } from "vitest";

import type { TokenIdentity } from "../model/token-identity";
import { isMultiRegistrationToken } from "./is-multi-registration-token";

describe(isMultiRegistrationToken, () => {
	describe("when the token is a global enhancer token of @nestjs/core", () => {
		it.each(["APP_FILTER", "APP_GUARD", "APP_INTERCEPTOR", "APP_PIPE"])("returns true for %s", (name) => {
			expect.assertions(1);

			expect(isMultiRegistrationToken({ kind: "import", name, source: "@nestjs/core" })).toBe(true);
		});
	});

	describe("when the token is anything else", () => {
		it.each<[string, TokenIdentity]>([
			["another export of @nestjs/core", { kind: "import", name: "REQUEST", source: "@nestjs/core" }],
			["the same name from another module", { kind: "import", name: "APP_GUARD", source: "./tokens" }],
			["a local constant of that name", { kind: "declaration", name: "APP_GUARD", start: 6 }],
			["a string of that name", { kind: "string", value: "APP_GUARD" }],
			["an unknown token", { kind: "unknown" }]
		])("returns false for %s", (_, token) => {
			expect.assertions(1);

			expect(isMultiRegistrationToken(token)).toBe(false);
		});
	});
});
