import ts from "typescript";
import { describe, expect, it } from "vitest";

import { typedFile } from "../testing/typed-file";
import { isShortCircuit } from "./is-short-circuit";

/** Whether the expression of the statement `code` is a short-circuit. */
function shortCircuits(code: string): boolean {
	const [statement] = typedFile(code).sourceFile.statements;
	if (statement === undefined || !ts.isExpressionStatement(statement)) {
		throw new Error("shortCircuits: the code is not an expression statement");
	}

	return isShortCircuit(ts, statement.expression);
}

describe(isShortCircuit, () => {
	describe("when the right operand runs under a condition", () => {
		it.each([["a && b;"], ["a || b;"], ["a ?? b;"]])("is true for %s", (code) => {
			expect.assertions(1);

			expect(shortCircuits(code)).toBe(true);
		});
	});

	describe("when the node is anything else", () => {
		it.each([["a = b;"], ["a + b;"], ["a &&= b;"], ["a(b);"]])("is false for %s", (code) => {
			expect.assertions(1);

			expect(shortCircuits(code)).toBe(false);
		});
	});
});
