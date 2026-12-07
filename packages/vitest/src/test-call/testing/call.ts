import type { ESTree } from "@oxlint/plugins";

export function call(
	callee: ESTree.Expression,
	...callArguments: (ESTree.Expression | ESTree.SpreadElement)[]
): ESTree.CallExpression {
	return {
		arguments: callArguments,
		callee,
		optional: false,
		type: "CallExpression"
	} as unknown as ESTree.CallExpression;
}
