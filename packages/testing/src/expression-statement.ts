import type { ESTree } from "@oxlint/plugins";

/** A bare `ExpressionStatement` node evaluating `expression`. */
export function expressionStatement(expression: ESTree.Expression): ESTree.ExpressionStatement {
	return { expression, type: "ExpressionStatement" } as unknown as ESTree.ExpressionStatement;
}
