import type { ESTree } from "@oxlint/plugins";

import type { FunctionNode } from "../function/function-node";
import { isInlineFunction } from "../function/is-inline-function";
import { unwrapExpression } from "../unwrap/unwrap-expression";
import { expressionArgument } from "./expression-argument";

/**
 * The last function written inline as an argument of the call, through
 * transparent wrappers, such as the body of `describe(title, () => {})`. A
 * function passed by reference, spread, or awaited is not written there.
 */
export function lastFunctionArgument(node: ESTree.CallExpression): FunctionNode | null {
	for (let index = node.arguments.length - 1; index >= 0; index--) {
		const argument = expressionArgument(node.arguments[index]);
		if (argument === null) {
			continue;
		}

		const unwrapped = unwrapExpression(argument);
		if (isInlineFunction(unwrapped)) {
			return unwrapped;
		}
	}

	return null;
}
