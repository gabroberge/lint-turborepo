import type { ESTree } from "@oxlint/plugins";

export function call(callee: ESTree.Expression): ESTree.CallExpression {
	return { arguments: [], callee, optional: false, type: "CallExpression" } as unknown as ESTree.CallExpression;
}
