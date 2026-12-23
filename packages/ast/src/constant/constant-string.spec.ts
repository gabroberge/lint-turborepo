import { lines } from "@gabroberge/oxlint-testing";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { typed } from "../testing/typed";
import { constantString } from "./constant-string";

const source = typed(
	lines(
		'import { versionMajorMinor } from "typescript";',
		'const PREFIX = "users";',
		"const COUNT = 2;",
		'let mutable = "users";',
		'enum Token { Users = "users" }',
		"// @ts-expect-error The constant is initialized with itself.",
		'const circular: string = circular + "!";',
		'export const literal = "users";',
		"export const template = `users`;",
		"export const interpolated = `${PREFIX}:${`cache`}`;",
		'export const concatenated = PREFIX + ":" + "cache";',
		"export const named = PREFIX;",
		"export const wrapped = (PREFIX as string) satisfies string;",
		"export const imported = versionMajorMinor;",
		"export const numeric = PREFIX + COUNT;",
		"export const reassignable = mutable;",
		"export const enumMember = Token.Users;",
		"export const called = PREFIX.toUpperCase();",
		"export const selfInitialized = circular;"
	)
);

/** The constant string the initializer of `name` evaluates to. */
function stringOf(name: string): string | null {
	return constantString(ts, source.checker, source.initializerOf(name));
}

describe(constantString, () => {
	describe("when the expression is a constant string", () => {
		it.each([
			["a string literal", "literal", "users"],
			["a template literal", "template", "users"],
			["a template literal with constant interpolations", "interpolated", "users:cache"],
			["a concatenation", "concatenated", "users:cache"],
			["a name bound to a const", "named", "users"],
			["a wrapped expression", "wrapped", "users"]
		])("reads %s", (_, name, value) => {
			expect.assertions(1);

			expect(stringOf(name)).toBe(value);
		});

		it("reads a const another file declares", () => {
			expect.assertions(1);

			expect(stringOf("imported")).toBe(ts.versionMajorMinor);
		});
	});

	describe("when the expression is not a constant string", () => {
		it.each([
			["a number operand", "numeric"],
			["a let", "reassignable"],
			["an enum member", "enumMember"],
			["a call", "called"],
			["a constant initialized with itself", "selfInitialized"]
		])("returns null for %s", (_, name) => {
			expect.assertions(1);

			expect(stringOf(name)).toBeNull();
		});
	});
});
