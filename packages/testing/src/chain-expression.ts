import type { ESTree } from "@oxlint/plugins";

/** A bare `ChainExpression` node wrapping an optional `expression`. */
export function chainExpression(expression: ESTree.CallExpression | ESTree.MemberExpression): ESTree.ChainExpression {
	return { expression, type: "ChainExpression" } as unknown as ESTree.ChainExpression;
}
