import { type FunctionNode, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

/**
 * The last function written inline as an argument of the call, such as the
 * body of `describe` or `beforeEach`. A function passed by reference is not
 * written there.
 */
export function lastFunctionArgument(node: ESTree.CallExpression): FunctionNode | null {
	for (let index = node.arguments.length - 1; index >= 0; index--) {
		const argument = node.arguments[index];
		if (argument === undefined || argument.type === "SpreadElement") {
			continue;
		}

		const unwrapped = unwrapExpression(argument);
		if (unwrapped.type === "FunctionExpression" || unwrapped.type === "ArrowFunctionExpression") {
			return unwrapped;
		}
	}

	return null;
}
