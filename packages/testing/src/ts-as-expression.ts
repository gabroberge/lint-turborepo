import type { ESTree } from "@oxlint/plugins";

/** A bare `TSAsExpression` node around `expression`, such as `expression as const`, without its type annotation. */
export function tsAsExpression(expression: ESTree.Expression): ESTree.TSAsExpression {
	return { expression, type: "TSAsExpression" } as unknown as ESTree.TSAsExpression;
}
