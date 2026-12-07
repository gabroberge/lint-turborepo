import type { Expression } from "typescript";
import { isVariableStatement, SyntaxKind } from "typescript";
import { describe, expect, it } from "vitest";

import { sourceFrom } from "../source/source-from";
import { unwrapExpression } from "./unwrap-expression";

function initializerOf(code: string): Expression {
	const [statement] = sourceFrom(code).statements;
	if (statement === undefined || !isVariableStatement(statement)) {
		throw new Error("initializerOf: expected a variable statement");
	}

	const initializer = statement.declarationList.declarations[0]?.initializer;
	if (initializer === undefined) {
		throw new Error("initializerOf: expected an initializer");
	}

	return initializer;
}

describe(unwrapExpression, () => {
	it.each([
		["parentheses", "const unwrapped = (value);"],
		["an as expression", "const unwrapped = value as Dto;"],
		["a non-null assertion", "const unwrapped = value!;"],
		["a satisfies expression", "const unwrapped = value satisfies Dto;"],
		["a type assertion", "const unwrapped = <Dto>value;"],
		["nested wrappers", "const unwrapped = ((value as Dto)!);"]
	])("strips %s", (_kind, code) => {
		expect.assertions(1);

		expect(unwrapExpression(initializerOf(code)).getText()).toBe("value");
	});

	it("keeps an expression that is not wrapped", () => {
		expect.assertions(1);

		expect(unwrapExpression(initializerOf("const unwrapped = read(value);")).kind).toBe(SyntaxKind.CallExpression);
	});
});
