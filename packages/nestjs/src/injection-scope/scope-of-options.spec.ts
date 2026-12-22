import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import type { InjectionScope } from "./injection-scope";
import { scopeOfOptions } from "./scope-of-options";

/** The scope the arguments `args` of a decorator call declare. */
function scope(args: string): InjectionScope[] {
	const code = lines('import { Scope } from "@nestjs/common";', 'const PREFIX = "users";', `Controller(${args});`);

	return visitCode<InjectionScope>(code, "users.controller.ts", (context, collect) => ({
		CallExpression(node) {
			collect(scopeOfOptions(context.sourceCode, node.arguments));
		}
	}));
}

describe(scopeOfOptions, () => {
	describe("when the options object sets a scope", () => {
		it.each([
			["alone", "{ scope: Scope.REQUEST }", "request"],
			["beside other options", '{ path: "users", scope: Scope.REQUEST }', "request"],
			["beside durable", "{ durable: true, scope: Scope.REQUEST }", "request"],
			["under a quoted key", '{ "scope": Scope.REQUEST }', "request"],
			["in a wrapped object", "{ scope: Scope.REQUEST } as const", "request"],
			["to transient", "{ scope: Scope.TRANSIENT }", "transient"],
			["to the default", "{ scope: Scope.DEFAULT }", "default"]
		])("returns the scope set %s", (_, args, expected) => {
			expect.assertions(1);

			expect(scope(args)).toStrictEqual([expected]);
		});
	});

	describe("when the arguments set no scope", () => {
		it.each([
			["no argument", ""],
			["an empty object", "{}"],
			["an object without the property", '{ path: "users" }'],
			["a prefix", '"users"'],
			["a prefix read from a constant", "PREFIX"],
			["an array of prefixes", '["users", "members"]']
		])("returns default for %s", (_, args) => {
			expect.assertions(1);

			expect(scope(args)).toStrictEqual(["default"]);
		});
	});

	describe("when the scope cannot be read", () => {
		it.each([
			["a variable", "options"],
			["a member of an object", "config.options"],
			["a spread argument", "...options"],
			["a spread in the object", "{ ...options }"],
			["a computed key", "{ [key]: Scope.REQUEST }"],
			["a variable as the scope", "{ scope }"],
			["a scope chosen at run time", "{ scope: perRequest ? Scope.REQUEST : Scope.DEFAULT }"]
		])("returns unknown for %s", (_, args) => {
			expect.assertions(1);

			expect(scope(args)).toStrictEqual(["unknown"]);
		});
	});
});
