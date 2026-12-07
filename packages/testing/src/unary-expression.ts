import type { ESTree } from "@oxlint/plugins";

/** A bare prefix `UnaryExpression` node. */
export function unaryExpression(operator: ESTree.UnaryOperator, argument: ESTree.Expression): ESTree.UnaryExpression {
	return { argument, operator, prefix: true, type: "UnaryExpression" } as unknown as ESTree.UnaryExpression;
}
