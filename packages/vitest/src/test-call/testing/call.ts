import type { ESTree } from "@oxlint/plugins";

export function call(callee: ESTree.Expression, args: ESTree.Argument[] = []): ESTree.CallExpression {
	return { arguments: args, callee, optional: false, type: "CallExpression" } as unknown as ESTree.CallExpression;
}
