import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { functionBodyNodes } from "./function-body-nodes";
import type { FunctionNode } from "./function-node";

function emptyStatement(): ESTree.Statement {
	return { type: "EmptyStatement" } as ESTree.Statement;
}

function functionWithBody(body: ESTree.Node | null): FunctionNode {
	return { body, type: "FunctionExpression" } as unknown as FunctionNode;
}

describe(functionBodyNodes, () => {
	it("should return the statements of a block body", () => {
		expect.assertions(1);

		const statements = [emptyStatement(), emptyStatement()];

		expect(functionBodyNodes(functionWithBody({ body: statements, type: "BlockStatement" } as ESTree.Node))).toBe(
			statements
		);
	});

	it("should return the expression of an expression-bodied arrow", () => {
		expect.assertions(1);

		const expression = { name: "value", type: "Identifier" } as ESTree.Node;

		expect(functionBodyNodes(functionWithBody(expression))).toStrictEqual([expression]);
	});

	it("should return nothing for a function without a body", () => {
		expect.assertions(1);

		expect(functionBodyNodes(functionWithBody(null))).toStrictEqual([]);
	});
});
