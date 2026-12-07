import type { ESTree } from "@oxlint/plugins";

/** A bare, non-optional `CallExpression` node that calls `callee` with `args`. */
export function callExpression(callee: ESTree.Expression, args: ESTree.Argument[] = []): ESTree.CallExpression {
	return { arguments: args, callee, optional: false, type: "CallExpression" } as unknown as ESTree.CallExpression;
}
