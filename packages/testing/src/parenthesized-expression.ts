import type { ESTree } from "@oxlint/plugins";

/** A bare `ParenthesizedExpression` node around `expression`. */
export function parenthesizedExpression(expression: ESTree.Expression): ESTree.ParenthesizedExpression {
	return { expression, type: "ParenthesizedExpression" } as unknown as ESTree.ParenthesizedExpression;
}
