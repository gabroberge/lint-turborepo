import ts from "typescript";
import { describe, expect, it } from "vitest";

import { typedCode } from "../testing/typed-code";
import type { InjectionScope } from "./injection-scope";
import { typedScopeValue } from "./typed-scope-value";

const source = typedCode(
	'import { Scope, Scope as Lifetime } from "@nestjs/common";',
	'import * as nest from "@nestjs/common";',
	"enum Local { REQUEST }",
	"const stored = Scope.REQUEST;",
	"export const byDefault = Scope.DEFAULT;",
	"export const request = Scope.REQUEST;",
	"export const transient = Scope.TRANSIENT;",
	'export const computed = Scope["REQUEST"];',
	"export const wrapped = (Scope.REQUEST as Scope);",
	"export const aliased = Lifetime.REQUEST;",
	"export const namespaced = nest.Scope.REQUEST;",
	"export const local = Local.REQUEST;",
	"export const variable = stored;",
	"export const numeric = 1;",
	"// @ts-expect-error The enum has no such member.",
	"export const missing = Scope.SESSION;"
);

/** The scope the initializer of `name` names. */
function scope(name: string): InjectionScope {
	return typedScopeValue(ts, source.checker, source.initializerOf(name));
}

describe(typedScopeValue, () => {
	describe("when the expression is a member of the Scope enum of @nestjs/common", () => {
		it.each([
			["byDefault", "default"],
			["request", "request"],
			["transient", "transient"]
		])("returns the scope of %s", (name, expected) => {
			expect.assertions(1);

			expect(scope(name)).toBe(expected);
		});

		it.each([
			["a computed static key", "computed"],
			["a wrapped member", "wrapped"],
			["an alias of the import", "aliased"],
			["a namespace import", "namespaced"]
		])("reads %s", (_, name) => {
			expect.assertions(1);

			expect(scope(name)).toBe("request");
		});
	});

	describe("when the expression is anything else", () => {
		it.each([
			["a member of another enum", "local"],
			["a variable holding a scope", "variable"],
			["the number behind a member", "numeric"],
			["a member the enum does not have", "missing"]
		])("returns unknown for %s", (_, name) => {
			expect.assertions(1);

			expect(scope(name)).toBe("unknown");
		});
	});
});
