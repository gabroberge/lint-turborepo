import ts from "typescript";
import { describe, expect, it } from "vitest";

import { typedCode } from "../testing/typed-code";
import type { InjectionScope } from "./injection-scope";
import { typedScopeOfOptions } from "./typed-scope-of-options";

const source = typedCode(
	'import { Scope } from "@nestjs/common";',
	"declare function decorate(...options: unknown[]): void;",
	'const PREFIX = "users";',
	"const stored = { scope: Scope.REQUEST };",
	"const many = [stored];",
	"export const none = decorate();",
	"export const request = decorate({ scope: Scope.REQUEST });",
	"export const durable = decorate({ durable: true });",
	"export const prefix = decorate(PREFIX);",
	'export const prefixes = decorate(["users", "members"]);',
	"export const variable = decorate(stored);",
	"export const spreadArgument = decorate(...many);",
	"export const spreadProperty = decorate({ ...stored });",
	'export const computedKey = decorate({ ["scope"]: Scope.REQUEST });'
);

/** The scope the arguments of the call that initializes `name` declare. */
function scope(name: string): InjectionScope {
	const call = source.initializerOf(name);
	if (!ts.isCallExpression(call)) {
		throw new Error(`${name} is not initialized with a call`);
	}

	return typedScopeOfOptions(ts, source.checker, call.arguments);
}

describe(typedScopeOfOptions, () => {
	describe("when the options declare a scope", () => {
		it("reads the scope of an options object", () => {
			expect.assertions(1);

			expect(scope("request")).toBe("request");
		});
	});

	describe("when the arguments declare no scope", () => {
		it.each([
			["no argument", "none"],
			["an options object without scope", "durable"],
			["a constant route prefix", "prefix"],
			["an array of route prefixes", "prefixes"]
		])("returns default for %s", (_, name) => {
			expect.assertions(1);

			expect(scope(name)).toBe("default");
		});
	});

	describe("when the options cannot be read", () => {
		it.each([
			["options held by a variable", "variable"],
			["a spread argument", "spreadArgument"],
			["an object with a spread", "spreadProperty"],
			["an object with a computed key", "computedKey"]
		])("returns unknown for %s", (_, name) => {
			expect.assertions(1);

			expect(scope(name)).toBe("unknown");
		});
	});
});
