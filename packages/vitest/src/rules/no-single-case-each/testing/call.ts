import type { ESTree } from "@oxlint/plugins";

export function call(callee: ESTree.Expression, argument?: ESTree.Expression): ESTree.CallExpression {
	const callArguments = [argument].flat();

	return {
		arguments: callArguments,
		callee,
		optional: false,
		type: "CallExpression"
	} as unknown as ESTree.CallExpression;
}
