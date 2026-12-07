import type { ESTree } from "@oxlint/plugins";

export function unary(operator: ESTree.UnaryOperator, argument: ESTree.Expression): ESTree.UnaryExpression {
	return { argument, operator, prefix: true, type: "UnaryExpression" } as ESTree.UnaryExpression;
}
