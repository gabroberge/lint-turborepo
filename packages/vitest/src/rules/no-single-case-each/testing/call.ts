import type { ESTree } from "@oxlint/plugins";

export function call(callee: ESTree.Expression, argument?: ESTree.Expression): ESTree.CallExpression {
	const callArguments: ESTree.Expression[] = [];
	if (argument !== undefined) {
		callArguments.push(argument);
	}

	return {
		arguments: callArguments,
		callee,
		optional: false,
		type: "CallExpression"
	} as unknown as ESTree.CallExpression;
}
