import type { ESTree } from "@oxlint/plugins";

import { parentOf } from "../traverse/parent-of";
import { unwrapExpression } from "../unwrap/unwrap-expression";

/**
 * The call that receives `node` as an argument, through transparent wrappers
 * such as parentheses or `as`, found through `parent`. `null` when `node` is
 * the callee or sits anywhere else.
 */
export function callOfArgument(node: ESTree.Node): ESTree.CallExpression | null {
	let argument: ESTree.Node = node;
	let current = parentOf(node);

	while (current !== null && current.type !== "CallExpression" && unwrapExpression(current) === node) {
		argument = current;
		current = parentOf(current);
	}

	if (current?.type !== "CallExpression") {
		return null;
	}

	if (!current.arguments.some((candidate) => candidate === argument)) {
		return null;
	}

	return current;
}
