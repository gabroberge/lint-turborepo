import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import type { InjectionScope } from "./injection-scope";
import { scopeValue } from "./scope-value";

const COMMON_IMPORT = 'import { Scope } from "@nestjs/common";';

/** The scope `expression` names, after `declaration`. */
function scope(expression: string, declaration = COMMON_IMPORT): InjectionScope[] {
	const code = lines(declaration, `probe = ${expression};`);

	return visitCode<InjectionScope>(code, "users.service.ts", (context, collect) => ({
		AssignmentExpression(node) {
			collect(scopeValue(context.sourceCode, node.right));
		}
	}));
}

describe(scopeValue, () => {
	describe("when the expression is a member of the Scope enum of @nestjs/common", () => {
		it.each([
			["Scope.DEFAULT", "default"],
			["Scope.REQUEST", "request"],
			["Scope.TRANSIENT", "transient"]
		])("returns the scope of %s", (expression, expected) => {
			expect.assertions(1);

			expect(scope(expression)).toStrictEqual([expected]);
		});

		it.each([
			["a computed static key", 'Scope["REQUEST"]', COMMON_IMPORT],
			["a wrapped member", "(Scope.REQUEST as Scope)", COMMON_IMPORT],
			["an alias of the import", "Lifetime.REQUEST", 'import { Scope as Lifetime } from "@nestjs/common";'],
			["a namespace import", "nest.Scope.REQUEST", 'import * as nest from "@nestjs/common";']
		])("reads %s", (_, expression, declaration) => {
			expect.assertions(1);

			expect(scope(expression, declaration)).toStrictEqual(["request"]);
		});
	});

	describe("when the expression is anything else", () => {
		it.each([
			["a variable", "scope", COMMON_IMPORT],
			["the number behind a member", "2", COMMON_IMPORT],
			["a member the enum does not have", "Scope.SESSION", COMMON_IMPORT],
			["a computed key that is not static", "Scope[key]", COMMON_IMPORT],
			["the enum itself", "Scope", COMMON_IMPORT],
			["a Scope of another package", "Scope.REQUEST", 'import { Scope } from "./scope";'],
			["a local Scope", "Scope.REQUEST", "const Scope = { REQUEST: 2 };"],
			["a type-only import", "Scope.REQUEST", 'import type { Scope } from "@nestjs/common";'],
			["another export of the package", "Injectable.REQUEST", 'import { Injectable } from "@nestjs/common";']
		])("returns unknown for %s", (_, expression, declaration) => {
			expect.assertions(1);

			expect(scope(expression, declaration)).toStrictEqual(["unknown"]);
		});
	});
});
