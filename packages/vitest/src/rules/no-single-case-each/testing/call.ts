import type { ESTree } from "@oxlint/plugins";

import { callArguments } from "./call-arguments";

export function call(callee: ESTree.Expression, argument?: ESTree.Expression): ESTree.CallExpression {
	return {
		arguments: callArguments(argument),
		callee,
		optional: false,
		type: "CallExpression"
	} as unknown as ESTree.CallExpression;
}
