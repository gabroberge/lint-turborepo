import type ts from "typescript";
import { describe, expect, it } from "vitest";

import { fixtureClass } from "../testing/fixture-class";
import { fixtureProgram } from "../testing/fixture-program";
import { angularCompiler } from "./angular-compiler";
import type { ViewQueryFunction } from "./view-query-function";
import { viewQueryFunction } from "./view-query-function";

/** The callee of the call that initializes the field `member` of the `Queries` class of the fixture. */
function calleeOf(member: string): ts.Expression {
	const { ts } = angularCompiler();

	for (const element of fixtureClass("queries.ts", "Queries").members) {
		if (ts.isPropertyDeclaration(element) && element.name.getText() === member) {
			const { initializer } = element;

			if (initializer !== undefined && ts.isCallExpression(initializer)) {
				return initializer.expression;
			}
		}
	}

	throw new Error(`${member} is not initialized with a call`);
}

/** The view query function that initializes the field `member` of the `Queries` class of the fixture. */
function functionOf(member: string): ViewQueryFunction | null {
	const checker = fixtureProgram().compiler.getCurrentProgram().getTypeChecker();

	return viewQueryFunction(checker, calleeOf(member));
}

describe(viewQueryFunction, { timeout: 60_000 }, () => {
	it.each([
		["viewChild", "single", "viewChild"],
		["viewChild.required", "needed", "viewChild"],
		["viewChild under another import name", "aliased", "viewChild"],
		["viewChildren", "plural", "viewChildren"]
	])("tells %s", (_name, member, expected) => {
		expect.assertions(1);

		expect(functionOf(member)).toBe(expected);
	});

	it.each([
		["a content query", "content"],
		["another function of @angular/core", "unrelated"],
		["a function named viewChild that another module declares", "local"]
	])("gives nothing for %s", (_name, member) => {
		expect.assertions(1);

		expect(functionOf(member)).toBeNull();
	});
});
