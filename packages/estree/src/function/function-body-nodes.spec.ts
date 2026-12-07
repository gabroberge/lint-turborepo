import { arrowFunctionExpression, blockStatement, emptyStatement, identifier } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { functionBodyNodes } from "./function-body-nodes";
import type { FunctionNode } from "./function-node";

describe(functionBodyNodes, () => {
	it("should return the statements of a block body", () => {
		expect.assertions(1);

		const statements = [emptyStatement(), emptyStatement()];

		expect(functionBodyNodes(arrowFunctionExpression(blockStatement(statements)))).toBe(statements);
	});

	it("should return the expression of an expression-bodied arrow", () => {
		expect.assertions(1);

		const expression = identifier("value");

		expect(functionBodyNodes(arrowFunctionExpression(expression))).toStrictEqual([expression]);
	});

	it("should return nothing for a function without a body", () => {
		expect.assertions(1);

		const declared = { body: null, type: "FunctionExpression" } as unknown as FunctionNode;

		expect(functionBodyNodes(declared)).toStrictEqual([]);
	});
});
